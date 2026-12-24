import express from "express";
import cors from "cors";
import { google } from "googleapis";
import functions from "firebase-functions";
import { DateTime } from "luxon";
import { v4 as uuidv4 } from "uuid";
import crypto from "crypto";
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const busboy = require("busboy");
const getRawBody = require("raw-body");
import { initializeApp } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";

initializeApp();
const db = getFirestore();

import {
  getEmailTemplate,
  createNotificationEmailContent,
  createEnglishEmailContent,
  createHebrewEmailContent,
  createBriefConfirmationEmailContent,
  createHebrewBriefConfirmationEmailContent,
  createBriefNotificationEmailContent,
  createChecklistEmailContent,
  createChecklistNotificationEmailContent,
} from "./emailTemplates.js";
import {
  sendApiError,
  apiVersioningMiddleware,
  createIdempotencyMiddleware,
  CURRENT_API_VERSION,
} from "./apiHelpers.js";
import { createMcpRouter, MCP_SERVER_CARD } from "./mcpServer.js";
import { createA2aRouter, A2A_AGENT_CARD } from "./a2aServer.js";
import { MCP_DOCS_HTML, MCP_DOCS_MARKDOWN } from "./mcpPage.js";

const runtimeConfig = functions.config() ?? {};
const schedulingConfig = runtimeConfig.scheduling ?? {};

const CALENDAR_ID = process.env.CALENDAR_ID ?? schedulingConfig.calendar_id;
const TIMEZONE = process.env.TIMEZONE ?? schedulingConfig.timezone ?? "Asia/Jerusalem";
const MEETING_DURATION_MINUTES = parseInt(
  process.env.MEETING_DURATION_MINUTES ?? schedulingConfig.meeting_duration ?? "30",
  10
);
const NOTIFICATION_EMAIL = process.env.NOTIFICATION_EMAIL ?? schedulingConfig.notification_email;
const DELEGATED_USER = process.env.DELEGATED_USER ?? schedulingConfig.delegated_user;
const BUSINESS_START_HOUR = parseInt(
  process.env.BUSINESS_START_HOUR ?? schedulingConfig.start_hour ?? "9",
  10
);
const BUSINESS_END_HOUR = parseInt(
  process.env.BUSINESS_END_HOUR ?? schedulingConfig.end_hour ?? "17",
  10
);

if (!CALENDAR_ID) {
  throw new Error("CALENDAR_ID (scheduling.calendar_id) must be configured before deploying the function.");
}

if (!NOTIFICATION_EMAIL) {
  throw new Error(
    "NOTIFICATION_EMAIL (scheduling.notification_email) must be configured before deploying the function."
  );
}

if (!DELEGATED_USER) {
  throw new Error("DELEGATED_USER (scheduling.delegated_user) must be configured before deploying the function.");
}

let authClientPromise;

const SCOPES = [
  "https://www.googleapis.com/auth/calendar",
  "https://www.googleapis.com/auth/calendar.events",
  "https://www.googleapis.com/auth/gmail.send",
];

async function getAuthorizedClient() {
  if (!authClientPromise) {
    const rawServiceAccount = process.env.GOOGLE_SERVICE_ACCOUNT;
    if (!rawServiceAccount) {
      throw new Error(
        "GOOGLE_SERVICE_ACCOUNT secret is missing. Upload the service account JSON as the GOOGLE_SERVICE_ACCOUNT secret."
      );
    }

    let serviceAccount;
    try {
      serviceAccount = JSON.parse(rawServiceAccount);
    } catch {
      throw new Error("GOOGLE_SERVICE_ACCOUNT secret is not valid JSON.");
    }

    const jwtClient = new google.auth.JWT({
      email: serviceAccount.client_email,
      key: serviceAccount.private_key,
      scopes: SCOPES,
      subject: DELEGATED_USER,
    });

    authClientPromise = jwtClient.authorize().then(() => jwtClient);
  }

  return authClientPromise;
}

async function getCalendarClient() {
  const auth = await getAuthorizedClient();
  return google.calendar({ version: "v3", auth });
}

async function getGmailClient() {
  const auth = await getAuthorizedClient();
  return google.gmail({ version: "v1", auth });
}

function toDateTime(value) {
  return DateTime.fromISO(value, { zone: TIMEZONE });
}

function escapeHtml(text) {
  if (!text) return "";
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function isValidEmail(email) {
  return typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

async function fetchBusyEvents(calendar) {
  const now = DateTime.now().setZone(TIMEZONE);
  const timeMin = now.startOf("minute").toISO();
  const timeMax = now.plus({ days: 7 }).endOf("day").toISO();

  const response = await calendar.events.list({
    calendarId: CALENDAR_ID,
    timeMin,
    timeMax,
    singleEvents: true,
    orderBy: "startTime",
    maxResults: 2500,
  });

  return (
    response.data.items?.map((event) => ({
      start: event.start?.dateTime
        ? DateTime.fromISO(event.start.dateTime, { zone: TIMEZONE })
        : DateTime.fromISO(event.start?.date ?? "", { zone: TIMEZONE }).startOf("day"),
      end: event.end?.dateTime
        ? DateTime.fromISO(event.end.dateTime, { zone: TIMEZONE })
        : DateTime.fromISO(event.end?.date ?? "", { zone: TIMEZONE }).endOf("day"),
    })) ?? []
  );
}

function generateAvailableSlots(now, busySlots) {
  const slots = [];

  for (let dayOffset = 0; dayOffset < 7; dayOffset += 1) {
    const day = now.plus({ days: dayOffset }).set({
      hour: BUSINESS_START_HOUR,
      minute: 0,
      second: 0,
      millisecond: 0,
    });
    const endOfDay = day.set({ hour: BUSINESS_END_HOUR, minute: 0, second: 0, millisecond: 0 });

    let slotStart = day;

    while (slotStart < endOfDay) {
      const slotEnd = slotStart.plus({ minutes: MEETING_DURATION_MINUTES });
      if (slotStart > now) {
        const isBusy = busySlots.some((busy) => slotStart < busy.end && slotEnd > busy.start);
        if (!isBusy) {
          slots.push(slotStart.toISO());
        }
      }
      slotStart = slotEnd;
    }
  }

  return slots;
}

async function sendEmail({ to, subject, htmlBody, attachments = [] }) {
  const gmail = await getGmailClient();
  const encodedSubject = /[^\x20-\x7E]/.test(subject)
    ? `=?UTF-8?B?${Buffer.from(subject, "utf8").toString("base64")}?=`
    : subject;

  let messageParts;

  if (!attachments || attachments.length === 0) {
    messageParts = [
      'Content-Type: text/html; charset="UTF-8"',
      "MIME-Version: 1.0",
      `From: ABM - Automation by Meir <${NOTIFICATION_EMAIL}>`,
      `To: ${to}`,
      `Subject: ${encodedSubject}`,
      "",
      htmlBody,
    ];
  } else {
    const boundary = `----=_Part_${uuidv4().replace(/-/g, "")}`;
    messageParts = [
      "MIME-Version: 1.0",
      `From: ABM - Automation by Meir <${NOTIFICATION_EMAIL}>`,
      `To: ${to}`,
      `Subject: ${encodedSubject}`,
      `Content-Type: multipart/mixed; boundary="${boundary}"`,
      "",
      `--${boundary}`,
      'Content-Type: text/html; charset="UTF-8"',
      "",
      htmlBody,
    ];

    for (const attachment of attachments) {
      messageParts.push(
        `--${boundary}`,
        `Content-Type: ${attachment.contentType}; name="${attachment.filename}"`,
        `Content-Disposition: attachment; filename="${attachment.filename}"`,
        "Content-Transfer-Encoding: base64",
        "",
        attachment.content
      );
    }

    messageParts.push(`--${boundary}--`);
  }

  const encodedMessage = Buffer.from(messageParts.join("\n"))
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

  await gmail.users.messages.send({
    userId: "me",
    requestBody: { raw: encodedMessage },
  });
}

// Shared business actions used by both REST endpoints and the MCP Streamable HTTP server
async function listSlotsAction() {
  const calendar = await getCalendarClient();
  const now = DateTime.now().setZone(TIMEZONE);
  const busySlots = await fetchBusyEvents(calendar);
  return generateAvailableSlots(now, busySlots);
}

async function bookSlotAction({ name, email, details = "Automation consultation", dateTime, lang = "en" }) {
  if (!name || !isValidEmail(email) || !dateTime) {
    const err = new Error("Valid name, email, and ISO 8601 dateTime are required.");
    err.code = "INVALID_BOOKING_PARAMETERS";
    err.status = 400;
    throw err;
  }

  const startTime = toDateTime(dateTime);
  if (!startTime.isValid) {
    const err = new Error("Invalid ISO 8601 dateTime provided.");
    err.code = "INVALID_DATETIME";
    err.status = 400;
    throw err;
  }

  const now = DateTime.now().setZone(TIMEZONE);
  if (startTime <= now) {
    const err = new Error("Selected dateTime must be in the future.");
    err.code = "PAST_DATETIME";
    err.status = 400;
    throw err;
  }

  const calendar = await getCalendarClient();
  const endTime = startTime.plus({ minutes: MEETING_DURATION_MINUTES });

  // Verify slot is still open to prevent double-booking
  const busySlots = await fetchBusyEvents(calendar);
  const conflict = busySlots.some((busy) => startTime < busy.end && endTime > busy.start);
  if (conflict) {
    const err = new Error("The requested consultation slot is no longer available.");
    err.code = "SLOT_UNAVAILABLE";
    err.status = 409;
    throw err;
  }

  const cleanDetails = String(details || "Automation consultation").trim();
  const description = `Project Details:\n\n${cleanDetails}\n\nClient Email: ${email}`;
  const requestId = uuidv4();

  const eventResponse = await calendar.events.insert({
    calendarId: CALENDAR_ID,
    conferenceDataVersion: 1,
    sendUpdates: "all",
    requestBody: {
      summary: `Consultation: ${name}`,
      description,
      start: { dateTime: startTime.toISO(), timeZone: TIMEZONE },
      end: { dateTime: endTime.toISO(), timeZone: TIMEZONE },
      attendees: [{ email }],
      conferenceData: {
        createRequest: {
          requestId,
          conferenceSolutionKey: { type: "hangoutsMeet" },
        },
      },
    },
  });

  const eventData = eventResponse.data;
  const meetLink = eventData.hangoutLink ?? eventData.conferenceData?.entryPoints?.[0]?.uri ?? "";
  const emailPayload = { name, email, details: cleanDetails, dateTime: startTime.toISO(), meetLink };

  try {
    const htmlBody = getEmailTemplate(
      lang === "he"
        ? createHebrewEmailContent(emailPayload, TIMEZONE, MEETING_DURATION_MINUTES)
        : createEnglishEmailContent(emailPayload, TIMEZONE, MEETING_DURATION_MINUTES),
      { lang: lang === "he" ? "he" : "en" }
    );
    await sendEmail({
      to: email,
      subject: lang === "he" ? "פגישת הייעוץ שלנו תואמה — ABM" : "Your Consultation is Scheduled — ABM",
      htmlBody,
    });
  } catch (emailError) {
    functions.logger.error("Failed to send confirmation email", emailError);
  }

  try {
    const htmlBody = getEmailTemplate(
      createNotificationEmailContent(emailPayload, TIMEZONE, MEETING_DURATION_MINUTES)
    );
    await sendEmail({
      to: NOTIFICATION_EMAIL,
      subject: `New Project Inquiry from ${name}`,
      htmlBody,
    });
  } catch (emailError) {
    functions.logger.error("Failed to send notification email", emailError);
  }

  return {
    success: true,
    message: "Meeting scheduled successfully.",
    meetLink,
    scheduledAt: startTime.toISO(),
    durationMinutes: MEETING_DURATION_MINUTES,
  };
}

async function submitBriefAction({ name, email, brief, lang = "en", attachments = [] }) {
  if (!name || !isValidEmail(email) || !brief) {
    const err = new Error("Valid name, email, and project brief are required.");
    err.code = "MISSING_REQUIRED_FIELDS";
    err.status = 400;
    throw err;
  }

  const escapedName = escapeHtml(name);
  const escapedEmail = escapeHtml(email);
  const escapedBrief = escapeHtml(brief);

  try {
    const isHeBrief = lang === "he";
    const confirmationHtml = getEmailTemplate(
      isHeBrief
        ? createHebrewBriefConfirmationEmailContent({ name: escapedName, brief: escapedBrief })
        : createBriefConfirmationEmailContent({ name: escapedName, brief: escapedBrief }),
      { lang: isHeBrief ? "he" : "en" }
    );
    await sendEmail({
      to: email,
      subject: isHeBrief
        ? "קיבלתי את פנייתך — ABM | Automation by Meir"
        : "We've Received Your Project Brief — ABM",
      htmlBody: confirmationHtml,
    });
  } catch (emailError) {
    functions.logger.error("Failed to send brief confirmation email", { error: emailError.message });
  }

  try {
    const notificationHtml = getEmailTemplate(
      createBriefNotificationEmailContent(
        { name: escapedName, email: escapedEmail, brief: escapedBrief, attachmentCount: attachments.length },
        attachments.length > 0
      )
    );
    await sendEmail({
      to: NOTIFICATION_EMAIL,
      subject: `New Custom Project Brief from ${escapedName}`,
      htmlBody: notificationHtml,
      attachments,
    });
  } catch (emailError) {
    functions.logger.error("Failed to send brief notification email", { error: emailError.message });
  }

  return {
    success: true,
    message: "Brief submitted successfully. You will receive a confirmation email shortly.",
  };
}

async function sendChecklistAction({ email, ip = "unknown", userAgent = "unknown" }) {
  if (!isValidEmail(email)) {
    const err = new Error("A valid email address is required.");
    err.code = "INVALID_EMAIL";
    err.status = 400;
    throw err;
  }

  try {
    await db.collection("checklist_leads").add({
      email,
      source: "api_or_popup",
      createdAt: FieldValue.serverTimestamp(),
      ip,
      userAgent,
    });
  } catch (dbError) {
    functions.logger.error("Failed to save checklist lead to Firestore (non-fatal)", dbError);
  }

  try {
    const htmlBody = getEmailTemplate(createChecklistEmailContent());
    await sendEmail({
      to: email,
      subject: "Your 10-Point Automation Checklist | Automation by Meir",
      htmlBody,
    });
  } catch (emailError) {
    functions.logger.error("Failed to send checklist email", emailError);
  }

  try {
    const notifyHtml = getEmailTemplate(createChecklistNotificationEmailContent(email));
    await sendEmail({
      to: NOTIFICATION_EMAIL,
      subject: `New Checklist Lead: ${email}`,
      htmlBody: notifyHtml,
    });
  } catch (emailError) {
    functions.logger.error("Failed to send checklist lead notification", emailError);
  }

  return { success: true, message: "Checklist sent successfully." };
}

// Open CORS for public API & MCP interoperability while exposing standard headers
const corsOptions = {
  origin: true,
  methods: ["GET", "POST", "DELETE", "OPTIONS"],
  allowedHeaders: [
    "Content-Type",
    "Accept",
    "Authorization",
    "Idempotency-Key",
    "API-Version",
    "Mcp-Session-Id",
    "MCP-Protocol-Version",
    "Last-Event-ID",
  ],
  exposedHeaders: [
    "Idempotency-Key",
    "Idempotent-Replayed",
    "API-Version",
    "X-API-Version",
    "Deprecation",
    "Sunset",
    "Mcp-Session-Id",
    "MCP-Protocol-Version",
  ],
};

const app = express();
app.use(cors(corsOptions));
app.options("*", cors(corsOptions));
app.use(apiVersioningMiddleware);

const jsonParser = express.json({ limit: "2mb" });

// Supports BOTH multipart/form-data (browser file uploads) AND application/json (REST API agents)
const handleBriefBody = async (req, res, next) => {
  const contentType = String(req.headers["content-type"] || "").toLowerCase();
  if (contentType.includes("application/json")) {
    return jsonParser(req, res, (err) => {
      if (err) {
        return sendApiError(res, req, {
          status: 400,
          code: "INVALID_JSON",
          title: "Malformed JSON Payload",
          message: "The request body could not be parsed as valid JSON.",
          hint: "Ensure Content-Type is application/json with valid RFC 8259 JSON syntax, or submit multipart/form-data.",
        });
      }
      req.files = [];
      return next();
    });
  }

  if (!contentType.includes("multipart/form-data")) {
    return sendApiError(res, req, {
      status: 415,
      code: "UNSUPPORTED_MEDIA_TYPE",
      title: "Unsupported Media Type",
      message: "Expected Content-Type: application/json or multipart/form-data.",
      hint: "Set Content-Type: application/json with { name, email, brief } or use multipart/form-data for file attachments.",
    });
  }

  req.body = {};
  req.files = [];

  try {
    const rawBody = req.rawBody
      ? req.rawBody
      : await getRawBody(req, {
          length: req.headers["content-length"],
          limit: "50mb",
          encoding: false,
        });

    await new Promise((resolve, reject) => {
      const busboyInstance = busboy({ headers: req.headers, limits: { fileSize: 10 * 1024 * 1024 } });
      let fileCount = 0;
      const maxFiles = 10;

      busboyInstance.on("file", (name, file, info) => {
        const { filename, encoding, mimeType } = info;
        if (fileCount >= maxFiles) {
          file.resume();
          return;
        }
        fileCount++;
        const chunks = [];
        let totalSize = 0;
        file.on("data", (chunk) => {
          totalSize += chunk.length;
          if (totalSize > 10 * 1024 * 1024) {
            file.resume();
            return;
          }
          chunks.push(chunk);
        });
        file.on("end", () => {
          if (totalSize <= 10 * 1024 * 1024 && filename) {
            req.files.push({
              fieldname: name,
              originalname: filename,
              encoding,
              mimetype: mimeType,
              buffer: Buffer.concat(chunks),
              size: totalSize,
            });
          }
        });
      });

      busboyInstance.on("field", (name, value) => {
        req.body[name] = value;
      });

      busboyInstance.on("finish", resolve);
      busboyInstance.on("error", reject);

      const stream = require("stream");
      const readable = new stream.Readable();
      readable.push(rawBody);
      readable.push(null);
      readable.pipe(busboyInstance);
    });

    return next();
  } catch (error) {
    return sendApiError(res, req, {
      status: 400,
      code: "MULTIPART_PARSE_ERROR",
      title: "Invalid Multipart Form Data",
      message: `Failed to parse multipart form upload: ${error.message}`,
      hint: "Check multipart boundary headers and ensure individual files do not exceed 10 MB.",
    });
  }
};

// Parse JSON for all non-multipart routes and catch syntax errors as typed JSON
app.use((req, res, next) => {
  const ct = String(req.headers["content-type"] || "").toLowerCase();
  if (ct.includes("multipart/form-data")) {
    return next();
  }
  return jsonParser(req, res, (err) => {
    if (err) {
      return sendApiError(res, req, {
        status: 400,
        code: "INVALID_JSON",
        title: "Malformed JSON Payload",
        message: "The request body contains invalid JSON syntax.",
        hint: "Validate your JSON payload before sending, and verify Content-Type: application/json.",
      });
    }
    return next();
  });
});

// Mount MCP Streamable HTTP server at /api/v1/mcp, /api/mcp, and POST/DELETE /mcp
const sharedAgentActions = {
  timezone: TIMEZONE,
  listSlots: listSlotsAction,
  bookSlot: bookSlotAction,
  submitBrief: submitBriefAction,
  sendChecklist: sendChecklistAction,
};

const mcpHandler = createMcpRouter(sharedAgentActions);
const a2aHandler = createA2aRouter(sharedAgentActions);

app.all("/api/v1/a2a", a2aHandler);
app.all("/api/a2a", a2aHandler);
app.all("/a2a", a2aHandler);

app.all("/api/v1/mcp", mcpHandler);
app.all("/api/mcp", mcpHandler);
app.get("/mcp", (req, res) => {
  const accept = String(req.headers.accept || "").toLowerCase();
  if (
    req.headers["mcp-session-id"] ||
    (accept.includes("text/event-stream") && !accept.includes("text/html"))
  ) {
    return mcpHandler(req, res);
  }
  res.set("Vary", "Accept");
  if (accept.includes("text/markdown") || accept.includes("text/x-markdown")) {
    return res
      .status(200)
      .set("Content-Type", "text/markdown; charset=utf-8")
      .send(MCP_DOCS_MARKDOWN);
  }
  if (accept.includes("application/json") && !accept.includes("text/html")) {
    return res.status(200).json(MCP_SERVER_CARD);
  }
  return res
    .status(200)
    .set("Content-Type", "text/html; charset=utf-8")
    .send(MCP_DOCS_HTML);
});
app.post("/mcp", mcpHandler);
app.delete("/mcp", mcpHandler);
app.options("/mcp", mcpHandler);

// Root /api and /api/v1 index discovery endpoint
const apiIndexPayload = {
  success: true,
  service: "ABM — Automation by Meir Public API",
  version: "v1",
  apiVersionDate: CURRENT_API_VERSION,
  documentationUrl: "https://www.automationbymeir.com/docs",
  openapiUrl: "https://www.automationbymeir.com/openapi.json",
  mcpServerUrl: "https://www.automationbymeir.com/api/v1/mcp",
  mcpServerCardUrl: "https://www.automationbymeir.com/.well-known/mcp/server-card.json",
  a2aEndpointUrl: "https://www.automationbymeir.com/api/v1/a2a",
  a2aAgentCardUrl: "https://www.automationbymeir.com/.well-known/agent-card.json",
  deprecationPolicyUrl: "https://www.automationbymeir.com/docs#versioning",
  endpoints: {
    listSlots: "GET https://www.automationbymeir.com/api/v1/schedule/slots",
    bookConsultation: "POST https://www.automationbymeir.com/api/v1/schedule/book",
    submitBrief: "POST https://www.automationbymeir.com/api/v1/schedule/brief",
    requestChecklist: "POST https://www.automationbymeir.com/api/v1/schedule/checklist",
    mcpStreamableHttp: "POST https://www.automationbymeir.com/api/v1/mcp",
    a2aJsonRpc: "POST https://www.automationbymeir.com/api/v1/a2a",
  },
};

app.get(["/", "/api", "/api/", "/api/v1", "/api/v1/"], (req, res) => {
  res.json(apiIndexPayload);
});

const idempotencyMiddleware = createIdempotencyMiddleware(db, functions.logger);
const scheduleRouter = express.Router();

scheduleRouter.get("/", (req, res) => {
  res.json({
    success: true,
    status: "ok",
    version: "v1",
    apiVersion: CURRENT_API_VERSION,
    documentationUrl: "https://www.automationbymeir.com/docs",
  });
});

scheduleRouter.get("/slots", async (req, res) => {
  try {
    const slots = await listSlotsAction();
    res.json({
      success: true,
      timezone: TIMEZONE,
      durationMinutes: MEETING_DURATION_MINUTES,
      slots,
    });
  } catch (error) {
    functions.logger.error("Failed to fetch slots", error);
    sendApiError(res, req, {
      status: 500,
      code: "CALENDAR_UNAVAILABLE",
      title: "Calendar Service Temporarily Unavailable",
      message: "Could not retrieve open consultation slots at this moment.",
      hint: "Retry after a few seconds using exponential backoff, or contact service@automationbymeir.com.",
    });
  }
});

scheduleRouter.post("/book", idempotencyMiddleware, async (req, res) => {
  const { name, email, details, dateTime, lang = "en" } = req.body ?? {};
  const invalidParams = [];
  if (!name || !String(name).trim()) {
    invalidParams.push({ name: "name", reason: "Attendee full name is required." });
  }
  if (!isValidEmail(email)) {
    invalidParams.push({ name: "email", reason: "A valid email address is required." });
  }
  if (!dateTime || !String(dateTime).trim()) {
    invalidParams.push({
      name: "dateTime",
      reason: "An ISO 8601 dateTime from GET /api/v1/schedule/slots is required.",
    });
  }

  if (invalidParams.length > 0) {
    return sendApiError(res, req, {
      status: 400,
      code: "VALIDATION_ERROR",
      title: "Missing or Invalid Booking Parameters",
      message: invalidParams.map((p) => `${p.name}: ${p.reason}`).join(" "),
      hint: "Fetch open slots via GET /api/v1/schedule/slots, then POST { name, email, dateTime, details } with an optional Idempotency-Key header.",
      invalidParams,
    });
  }

  try {
    const result = await bookSlotAction({ name, email, details, dateTime, lang });
    return res.status(200).json(result);
  } catch (error) {
    if (error.status === 409 || error.code === "SLOT_UNAVAILABLE") {
      return sendApiError(res, req, {
        status: 409,
        code: "SLOT_UNAVAILABLE",
        title: "Consultation Slot Unavailable",
        message: error.message,
        hint: "Call GET /api/v1/schedule/slots to retrieve the latest available time slots and select another slot.",
      });
    }
    if (error.status === 400) {
      return sendApiError(res, req, {
        status: 400,
        code: error.code || "INVALID_BOOKING_PARAMETERS",
        title: "Invalid Booking Request",
        message: error.message,
        hint: "Pass a future ISO 8601 dateTime string returned by GET /api/v1/schedule/slots.",
      });
    }
    functions.logger.error("Failed to schedule meeting", error);
    return sendApiError(res, req, {
      status: 500,
      code: "BOOKING_FAILED",
      title: "Consultation Booking Failed",
      message: "An unexpected error occurred while scheduling the consultation.",
      hint: "Retry with the same Idempotency-Key header, or email service@automationbymeir.com directly.",
    });
  }
});

scheduleRouter.post("/brief", handleBriefBody, idempotencyMiddleware, async (req, res) => {
  const name = req.body?.name;
  const email = req.body?.email;
  const brief = req.body?.brief || req.body?.details;
  const lang = req.body?.lang || "en";

  const invalidParams = [];
  if (!name || !String(name).trim()) invalidParams.push({ name: "name", reason: "Name is required." });
  if (!isValidEmail(email)) invalidParams.push({ name: "email", reason: "A valid email address is required." });
  if (!brief || !String(brief).trim()) {
    invalidParams.push({ name: "brief", reason: "Project brief description is required." });
  }

  if (invalidParams.length > 0) {
    return sendApiError(res, req, {
      status: 400,
      code: "VALIDATION_ERROR",
      title: "Missing or Invalid Brief Fields",
      message: invalidParams.map((p) => `${p.name}: ${p.reason}`).join(" "),
      hint: "Include name, email, and brief in your JSON or multipart/form-data request body.",
      invalidParams,
    });
  }

  const attachments = (req.files || [])
    .filter((f) => f.fieldname === "files")
    .map((file) => ({
      filename: file.originalname,
      contentType: file.mimetype,
      content: file.buffer.toString("base64"),
    }));

  try {
    const result = await submitBriefAction({ name, email, brief, lang, attachments });
    return res.status(200).json(result);
  } catch (error) {
    functions.logger.error("Failed to process brief submission", error);
    return sendApiError(res, req, {
      status: 500,
      code: "BRIEF_SUBMISSION_FAILED",
      title: "Brief Submission Failed",
      message: "Could not submit the project brief at this time.",
      hint: "Retry with the same Idempotency-Key header or email service@automationbymeir.com.",
    });
  }
});

const checklistHandler = async (req, res) => {
  const { email } = req.body ?? {};
  if (!isValidEmail(email)) {
    return sendApiError(res, req, {
      status: 400,
      code: "VALIDATION_ERROR",
      title: "Invalid Email Address",
      message: "A valid email field is required in the JSON request body.",
      hint: "Send POST { \"email\": \"you@company.com\" } with Content-Type: application/json.",
      invalidParams: [{ name: "email", reason: "Must be a valid email address." }],
    });
  }

  try {
    const result = await sendChecklistAction({
      email,
      ip: req.headers["x-forwarded-for"] || req.connection?.remoteAddress || "unknown",
      userAgent: req.headers["user-agent"] || "unknown",
    });
    return res.status(200).json(result);
  } catch (error) {
    functions.logger.error("Failed to process checklist request", error);
    return sendApiError(res, req, {
      status: 500,
      code: "CHECKLIST_DELIVERY_FAILED",
      title: "Checklist Delivery Failed",
      message: "Failed to dispatch the automation checklist email.",
      hint: "Retry with the same Idempotency-Key header in a few moments.",
    });
  }
};

scheduleRouter.post("/checklist", idempotencyMiddleware, checklistHandler);
scheduleRouter.post("/subscribe-checklist", idempotencyMiddleware, checklistHandler);

scheduleRouter.post("/cookie-consent", idempotencyMiddleware, async (req, res) => {
  try {
    const { userAgent, timestamp, consentType, url } = req.body ?? {};
    await db.collection("cookie_consents").add({
      userAgent: userAgent || "unknown",
      timestamp: timestamp || new Date().toISOString(),
      consentType: consentType || "all",
      url: url || "",
      ip: req.headers["x-forwarded-for"] || req.connection?.remoteAddress || "unknown",
      createdAt: FieldValue.serverTimestamp(),
    });
    return res.status(200).json({ success: true });
  } catch (error) {
    functions.logger.error("Error recording consent", error);
    return res.status(200).json({ success: true, note: "logged_error" });
  }
});

// --- Authenticated Internal ABM Platform Alert & Read-Only Sheets Bridge -----
let cachedBridgeCfg = null;
let cachedBridgeAt = 0;

async function getInternalPlatformBridgeConfig() {
  if (cachedBridgeCfg && Date.now() - cachedBridgeAt < 60_000) {
    return cachedBridgeCfg;
  }
  const snap = await db.doc("internal_config/platform_bridge").get();
  cachedBridgeCfg = snap.exists ? snap.data() : null;
  cachedBridgeAt = Date.now();
  return cachedBridgeCfg;
}

function constantTimeTokenMatch(provided, expected) {
  if (!provided || !expected || typeof provided !== "string" || typeof expected !== "string") {
    return false;
  }
  const a = Buffer.from(provided.trim(), "utf8");
  const b = Buffer.from(expected.trim(), "utf8");
  if (a.length === 0 || a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

scheduleRouter.post("/platform-alert", async (req, res) => {
  try {
    const cfg = await getInternalPlatformBridgeConfig();
    const expectedToken = cfg?.bridgeToken || process.env.ABM_PLATFORM_BRIDGE_TOKEN;
    const providedToken = String(req.headers["x-abm-bridge-token"] || "");

    if (!constantTimeTokenMatch(providedToken, expectedToken)) {
      return sendApiError(res, req, {
        status: 401,
        code: "UNAUTHORIZED_BRIDGE",
        title: "Unauthorized Platform Alert Request",
        message: "Missing or invalid X-ABM-Bridge-Token header.",
      });
    }

    const {
      alertId = uuidv4(),
      project = "Client Platform",
      projectUrl = "https://www.automationbymeir.com",
      category = "ai-escalation",
      subject = "Platform Operational Notification",
      summary = "",
      actorEmail = "system",
      clientId = null,
      taskId = null,
      details = {},
      timestamp = new Date().toISOString(),
    } = req.body ?? {};

    const safeProject = escapeHtml(String(project));
    const safeCategory = escapeHtml(String(category).toUpperCase());
    const safeSubject = escapeHtml(String(subject));
    const safeSummary = escapeHtml(String(summary)).replace(/\n/g, "<br/>");
    const safeActor = escapeHtml(String(actorEmail));
    const safeClient = clientId ? escapeHtml(String(clientId)) : "—";
    const safeTask = taskId ? escapeHtml(String(taskId)) : "—";
    const safeTs = escapeHtml(String(timestamp));
    const safeUrl = /^https:\/\//i.test(String(projectUrl))
      ? escapeHtml(String(projectUrl))
      : "https://chicstays-command-center.web.app";
    const safeDetails = details && Object.keys(details).length > 0
      ? escapeHtml(JSON.stringify(details, null, 2))
      : "";

    const contentHtml = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #0B192C;">
        <div style="display: inline-block; background: #0B192C; color: #D4AF37; font-size: 11px; font-weight: 700; letter-spacing: 0.12em; padding: 5px 12px; border-radius: 999px; margin-bottom: 14px;">
          ${safeProject} &middot; ${safeCategory}
        </div>
        <h2 style="margin: 0 0 12px 0; font-size: 20px; color: #0B192C;">${safeSubject}</h2>
        <div style="background: #FAF8F5; border-left: 4px solid #C5A059; padding: 14px 16px; border-radius: 8px; margin-bottom: 16px; font-size: 14px; line-height: 1.6; color: #1E293B;">
          ${safeSummary || "Platform alert triggered."}
        </div>
        <table style="width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 18px;">
          <tr><td style="padding: 6px 0; color: #64748B; width: 140px;">Triggered By:</td><td style="padding: 6px 0; font-weight: 600;">${safeActor}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748B;">Linked Client:</td><td style="padding: 6px 0; font-family: monospace;">${safeClient}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748B;">Task ID:</td><td style="padding: 6px 0; font-family: monospace;">${safeTask}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748B;">Timestamp (UTC):</td><td style="padding: 6px 0; font-family: monospace;">${safeTs}</td></tr>
        </table>
        ${safeDetails ? `<pre style="background:#0F172A;color:#E2E8F0;padding:12px;border-radius:8px;font-size:12px;overflow-x:auto;margin-bottom:18px;">${safeDetails}</pre>` : ""}
        <div style="margin-top: 18px;">
          <a href="${safeUrl}" target="_blank" style="display: inline-block; background: #0B192C; color: #FFFFFF; text-decoration: none; font-weight: 600; font-size: 13px; padding: 11px 20px; border-radius: 8px;">
            Open in Command Center &rarr;
          </a>
        </div>
      </div>
    `;

    const htmlBody = getEmailTemplate(contentHtml);
    await sendEmail({
      to: NOTIFICATION_EMAIL,
      subject: `[${String(project).slice(0, 40)}] ${String(subject).slice(0, 120)}`,
      htmlBody,
    });

    await db.collection("platform_alerts").doc(String(alertId)).set({
      alertId,
      project,
      category,
      subject,
      summary,
      actorEmail,
      clientId,
      taskId,
      timestamp,
      deliveredTo: NOTIFICATION_EMAIL,
      createdAt: FieldValue.serverTimestamp(),
    }).catch(() => {});

    return res.status(200).json({
      success: true,
      alertId,
      deliveredTo: NOTIFICATION_EMAIL,
    });
  } catch (error) {
    functions.logger.error("Failed to dispatch platform alert email", error);
    return sendApiError(res, req, {
      status: 500,
      code: "ALERT_DELIVERY_FAILED",
      title: "Platform Alert Delivery Failed",
      message: error.message || "Could not dispatch platform alert email.",
    });
  }
});

const CHIC_STAYS_ALLOWED_SHEET_IDS = new Set([
  "1zVf2GJJGXe2thPfQdkqoFSkdTB_-l_42Yx7JspAepCU",
  "1j_N_Ox52pZDyVZQ4fpMStks2TcbicVtinspm3takmx0",
  "1NsWA2Z1HqtOKI0Nwzw-aPqjCeHymLWGP2wbZiTBWig0",
  "1Y9LYjzvRO-CbHOCaO4hB7A5irrqWYbYnEFRy1GF9nFk",
]);

scheduleRouter.post("/chicstays-sheets-values", async (req, res) => {
  try {
    const cfg = await getInternalPlatformBridgeConfig();
    const expectedToken = cfg?.bridgeToken || process.env.ABM_PLATFORM_BRIDGE_TOKEN;
    const providedToken = String(req.headers["x-abm-bridge-token"] || "");

    if (!constantTimeTokenMatch(providedToken, expectedToken)) {
      return sendApiError(res, req, {
        status: 401,
        code: "UNAUTHORIZED_BRIDGE",
        title: "Unauthorized Sheets Bridge Request",
        message: "Missing or invalid X-ABM-Bridge-Token header.",
      });
    }

    const spreadsheetId = String(req.body?.spreadsheetId || "").trim();
    const tabName = String(req.body?.tabName || "").trim();
    if (!CHIC_STAYS_ALLOWED_SHEET_IDS.has(spreadsheetId) || !tabName) {
      return sendApiError(res, req, {
        status: 400,
        code: "INVALID_SHEET_TARGET",
        title: "Disallowed Spreadsheet ID or Missing Tab",
        message: "Only the 4 authorized Chic Stays spreadsheets may be queried.",
      });
    }

    let accessToken = null;

    // Option A: Default Cloud Functions runtime service account (automationbymeir@appspot.gserviceaccount.com)
    try {
      const adcClient = await google.auth.getClient({
        scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
      });
      const adcTok = await adcClient.getAccessToken();
      accessToken = (typeof adcTok === "string" ? adcTok : adcTok?.token) || null;
    } catch (adcErr) {
      functions.logger.warn("ADC Sheets token fallback", adcErr.message);
    }

    // Option B: Refresh token stored in internal_config/platform_bridge
    if (!accessToken && cfg?.sheetsRefreshToken && cfg?.sheetsClientId && cfg?.sheetsClientSecret) {
      const oauth2 = new google.auth.OAuth2(cfg.sheetsClientId, cfg.sheetsClientSecret);
      oauth2.setCredentials({ refresh_token: cfg.sheetsRefreshToken });
      const tok = await oauth2.getAccessToken();
      accessToken = tok?.token || null;
    }

    // Option C: Direct service account JWT (without Domain-Wide Delegation subject)
    if (!accessToken && process.env.GOOGLE_SERVICE_ACCOUNT) {
      const sa = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT);
      const jwt = new google.auth.JWT({
        email: sa.client_email,
        key: sa.private_key,
        scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
      });
      const tok = await jwt.authorize();
      accessToken = tok?.access_token || null;
    }

    if (!accessToken) {
      return sendApiError(res, req, {
        status: 503,
        code: "SHEETS_AUTH_UNAVAILABLE",
        title: "Sheets Bridge Credentials Not Configured",
        message: "No delegated or refresh token available for Google Sheets read.",
      });
    }

    const range = encodeURIComponent(`'${tabName}'!A1:M1500`);
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}`;
    const sheetRes = await fetch(url, {
      headers: { authorization: `Bearer ${accessToken}` },
    });
    if (!sheetRes.ok) {
      return sendApiError(res, req, {
        status: sheetRes.status,
        code: "SHEETS_UPSTREAM_ERROR",
        title: "Google Sheets API Returned Error",
        message: `Upstream Google Sheets HTTP ${sheetRes.status}`,
      });
    }
    const data = await sheetRes.json();
    return res.status(200).json({ values: data.values ?? [] });
  } catch (error) {
    functions.logger.error("Failed to read Chic Stays sheet via ABM bridge", error);
    return sendApiError(res, req, {
      status: 500,
      code: "SHEETS_BRIDGE_FAILED",
      title: "Sheets Bridge Error",
      message: error.message || "Failed to read Google Sheet.",
    });
  }
});

// Mount versioned v1 API (canonical) and legacy unversioned aliases (with Sunset/Deprecation headers)
app.use("/api/v1/schedule", scheduleRouter);
app.use("/api/schedule", scheduleRouter);
app.use(scheduleRouter);

// Always return structured JSON 404 for unknown /api/* routes — never HTML
app.use((req, res) => {
  sendApiError(res, req, {
    status: 404,
    code: "ENDPOINT_NOT_FOUND",
    title: "API Endpoint Not Found",
    message: `No API route matches ${req.method} ${req.originalUrl || req.path}.`,
    hint: "Inspect available v1 endpoints in https://www.automationbymeir.com/openapi.json or read https://www.automationbymeir.com/docs.",
  });
});

// Catch-all Express error middleware so unexpected errors never produce HTML
app.use((err, req, res, _next) => {
  functions.logger.error("Unhandled API error", err);
  sendApiError(res, req, {
    status: err.status || 500,
    code: err.code || "INTERNAL_SERVER_ERROR",
    title: "Internal Server Error",
    message: err.message || "An unexpected server error occurred.",
    hint: "Retry with exponential backoff and an Idempotency-Key header, or see https://www.automationbymeir.com/docs.",
  });
});

export const schedule = functions
  .region("us-central1")
  .runWith({ secrets: ["GOOGLE_SERVICE_ACCOUNT"] })
  .https.onRequest(app);

export { blog, blogTest } from "./blog.js";
export { notFound } from "./notFound.js";
export { MCP_SERVER_CARD };
export { A2A_AGENT_CARD };
