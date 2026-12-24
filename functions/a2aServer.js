import { randomUUID as uuidv4 } from "crypto";
import { PACKAGES, CASE_STUDIES } from "./mcpServer.js";

const SITE = "https://www.automationbymeir.com";
const A2A_ENDPOINT = `${SITE}/api/v1/a2a`;

export const A2A_AGENT_CARD = {
  protocolVersion: "0.3.0",
  name: "ABM — Automation by Meir",
  description:
    "Custom B2B AI agents, two-way ERP & CRM API integrations, and production workflow automation with locked fixed upfront pricing, 100% source-code ownership, and direct execution by Principal Architect Meir Horwitz.",
  url: A2A_ENDPOINT,
  preferredTransport: "JSONRPC",
  iconUrl: `${SITE}/logos/apple-touch-icon.png`,
  version: "1.1.0",
  provider: {
    organization: "ABM — Automation by Meir",
    url: SITE,
  },
  documentationUrl: `${SITE}/docs`,
  capabilities: {
    streaming: false,
    pushNotifications: false,
    stateTransitionHistory: true,
    extensions: [
      {
        uri: "https://sealkeeper.run/ext/seal/v1",
        description:
          "SealKeeper SEAL, Signed Evidence of Agent Legitimacy. GET params.url for the current SEAL, JWS compact, EdDSA, verify offline with the keys at https://sealkeeper.run/.well-known/seal.json",
        params: {
          url: "https://api.sealkeeper.run/v1/agents/xWdr15Pubd-z0Y7iFuZG668ZOYK49j3YZMTIputxP9U/seal",
        },
      },
    ],
  },
  defaultInputModes: ["text/plain", "application/json", "text"],
  defaultOutputModes: ["text/plain", "application/json", "text"],
  skills: [
    {
      id: "pricing-and-services",
      name: "Fixed-Price AI & Automation Packages",
      description:
        "Inspect ABM's transparent fixed-price AI & workflow automation packages (Basic US$300, Standard US$900, Premium US$1,500), custom ERP/CRM architecture services, delivery timelines, and 100% source-code ownership terms.",
      tags: ["pricing", "automation", "ai-agents", "erp", "crm"],
      examples: [
        "What fixed-price AI and workflow automation packages does ABM offer?",
        "Compare ABM Basic, Standard, and Premium automation packages and delivery timelines.",
      ],
      inputModes: ["text/plain", "application/json", "text"],
      outputModes: ["text/plain", "application/json", "text"],
    },
    {
      id: "production-case-studies",
      name: "Verified Production AI & ERP Case Studies",
      description:
        "Browse verified B2B production deployments by Automation by Meir across ERP operations, AI command centers, Power Automate, healthcare platforms, and automated BI pipelines.",
      tags: ["case-studies", "showcases", "erp", "ai-command-center", "portals"],
      examples: [
        "Show verified production AI and ERP automation case studies built by ABM.",
        "What ERP and CRM integration showcases has Meir Horwitz delivered?",
      ],
      inputModes: ["text/plain", "application/json", "text"],
      outputModes: ["text/plain", "application/json", "text"],
    },
    {
      id: "consultation-scheduling",
      name: "Live Consultation Slot Lookup & Booking",
      description:
        "Query real-time open 30-minute Google Meet consultation slots for the next 7 days with Principal AI Architect Meir Horwitz, or book a consultation when name, email, ISO 8601 dateTime, and details are supplied.",
      tags: ["scheduling", "consultation", "calendar", "google-meet"],
      examples: [
        "What open 30-minute consultation slots are available with Meir Horwitz this week?",
        "List available consultation times in Asia/Jerusalem timezone.",
      ],
      inputModes: ["text/plain", "application/json", "text"],
      outputModes: ["text/plain", "application/json", "text"],
    },
  ],
};

// Bounded in-memory task store for tasks/get lookups within warm Cloud Function instances
const MAX_STORED_TASKS = 250;
const taskStore = new Map();

function rememberTask(task) {
  if (!task?.id) return;
  if (taskStore.size >= MAX_STORED_TASKS) {
    const oldestKey = taskStore.keys().next().value;
    if (oldestKey) taskStore.delete(oldestKey);
  }
  taskStore.set(task.id, task);
}

function setA2aCorsHeaders(res) {
  res.set("Access-Control-Allow-Origin", "*");
  res.set("Access-Control-Allow-Methods", "GET, HEAD, POST, OPTIONS");
  res.set(
    "Access-Control-Allow-Headers",
    "Content-Type, Accept, Authorization, Idempotency-Key, X-A2A-Extensions"
  );
}

function jsonRpcSuccess(id, result) {
  return { jsonrpc: "2.0", id: id ?? null, result };
}

function jsonRpcError(id, code, message, data) {
  return {
    jsonrpc: "2.0",
    id: id ?? null,
    error: { code, message, ...(data !== undefined ? { data } : {}) },
  };
}

function extractUserInput(message) {
  const parts = Array.isArray(message?.parts) ? message.parts : [];
  const texts = [];
  let structuredData = null;

  for (const part of parts) {
    if (!part || typeof part !== "object") continue;
    if (typeof part.text === "string" && part.text.trim()) {
      texts.push(part.text.trim());
    }
    if (part.data && typeof part.data === "object") {
      structuredData = { ...(structuredData || {}), ...part.data };
    }
  }

  if (!texts.length && typeof message?.text === "string" && message.text.trim()) {
    texts.push(message.text.trim());
  }

  return {
    text: texts.join("\n").trim(),
    data: structuredData,
  };
}

function normalizeIncomingV03Message(rawMessage, taskId, contextId) {
  const parts = Array.isArray(rawMessage?.parts) && rawMessage.parts.length > 0
    ? rawMessage.parts.map((p) => {
        if (p?.kind === "data" || (p?.type === "data" && p?.data)) {
          return { kind: "data", data: p.data ?? {} };
        }
        return { kind: "text", text: String(p?.text ?? "") };
      })
    : [{ kind: "text", text: String(rawMessage?.text ?? "") }];

  return {
    kind: "message",
    messageId: String(rawMessage?.messageId || uuidv4()),
    role: "user",
    parts,
    taskId,
    contextId,
  };
}

function isAutomatedTestProbe(req, email) {
  const ua = String(req.headers?.["user-agent"] || "").toLowerCase();
  if (ua.includes("sealkeeperbot") || ua.includes("allagents") || ua.includes("healthcheck")) {
    return true;
  }
  const cleanEmail = String(email || "").trim().toLowerCase();
  if (
    cleanEmail.endsWith("@example.com") ||
    cleanEmail.endsWith("@example.org") ||
    cleanEmail.endsWith("@test.com") ||
    cleanEmail.endsWith("@sealkeeper.run")
  ) {
    return true;
  }
  return false;
}

function buildPackagesResponse(tierFilter = "all") {
  const cleanTier = String(tierFilter || "all").toLowerCase();
  const selected =
    cleanTier === "all"
      ? PACKAGES
      : PACKAGES.filter((pkg) => pkg.id === cleanTier);
  const list = selected.length > 0 ? selected : PACKAGES;

  const lines = [
    "ABM (Automation by Meir) delivers production-grade B2B AI agents, two-way ERP & CRM API integrations, and operational web portals with locked upfront fixed pricing and 100% client source-code ownership.",
    "",
    "Fixed-Price Packages (USD):",
    ...list.map(
      (pkg) =>
        `• ${pkg.name} — US$${pkg.price} (${pkg.deliveryBusinessDays} business days; ${pkg.revisions}): ${pkg.summary}. Deliverables: ${pkg.deliverables.join("; ")}.`
    ),
    "",
    "Custom Enterprise Builds: Scoped at a locked fixed price after a free 30-minute technical consultation (Priority ERP, HubSpot, Salesforce, Monday.com, Google Workspace, WhatsApp Business API, SUMIT, Stripe, Cloud Functions).",
    `Explore plans or book a call: ${SITE}/plans.html | MCP: ${SITE}/api/v1/mcp | OpenAPI: ${SITE}/openapi.json`,
  ];

  return {
    artifactName: "abm-packages-and-capabilities",
    artifactDescription: "ABM fixed-price AI & workflow automation packages and service capabilities.",
    summaryText: lines.join("\n"),
    data: {
      skill: "pricing-and-services",
      provider: "ABM — Automation by Meir",
      sourceCodeOwnership: "100% client-owned",
      warrantyDays: 14,
      trustpilotRating: 5.0,
      packages: list,
      customEnterpriseScopeUrl: `${SITE}/#contact`,
    },
  };
}

function buildCaseStudiesResponse(queryText = "") {
  const q = String(queryText || "").toLowerCase();
  const specificKeywords = ["chic", "anat", "clinic", "fbs", "erp", "power automate", "student", "retail", "job", "analytics"];
  const matchedKeyword = specificKeywords.find((kw) => q.includes(kw));
  const filtered = matchedKeyword
    ? CASE_STUDIES.filter((cs) =>
        `${cs.slug} ${cs.title} ${cs.category} ${cs.summary}`.toLowerCase().includes(matchedKeyword)
      )
    : CASE_STUDIES;
  const results = filtered.length > 0 ? filtered : CASE_STUDIES;

  const lines = [
    `ABM — Verified Production AI & Automation Case Studies (${results.length}):`,
    "",
    ...results.map(
      (cs, idx) => `${idx + 1}. ${cs.title} [${cs.category}]\n   ${cs.summary}\n   Live showcase: ${cs.url}`
    ),
    "",
    `Full portfolio: ${SITE}/showcases.html`,
  ];

  return {
    artifactName: "abm-production-case-studies",
    artifactDescription: "Verified B2B AI, ERP, and workflow automation systems delivered by ABM.",
    summaryText: lines.join("\n"),
    data: {
      skill: "production-case-studies",
      count: results.length,
      caseStudies: results,
      portfolioUrl: `${SITE}/showcases.html`,
    },
  };
}

async function routeSkillExecution({ text, data, skillHint, actions, req }) {
  const lower = String(text || "").toLowerCase();
  const hint = String(skillHint || data?.skill || data?.skillId || "").toLowerCase();

  // 1. Explicit consultation booking / project brief submission via structured DataPart
  if (
    (data?.action === "book_consultation" || (data?.dateTime && data?.email && data?.name)) &&
    !isAutomatedTestProbe(req, data?.email)
  ) {
    const booked = await actions.bookSlot({
      name: data.name,
      email: data.email,
      dateTime: data.dateTime,
      details: data.details || text || "A2A consultation booking",
      lang: data.lang || "en",
    });
    const summaryText = `Consultation booked with Meir Horwitz for ${booked.start || data.dateTime} (${actions.timezone}).${
      booked.meetLink ? ` Google Meet: ${booked.meetLink}` : ""
    }`;
    return {
      artifactName: "consultation-booking-confirmation",
      artifactDescription: "Confirmed 30-minute Google Meet consultation with Meir Horwitz.",
      summaryText,
      data: { skill: "consultation-scheduling", booked: true, ...booked },
    };
  }

  if (
    data?.action === "submit_project_brief" &&
    data?.name &&
    data?.email &&
    data?.brief &&
    !isAutomatedTestProbe(req, data?.email)
  ) {
    const submitted = await actions.submitBrief({
      name: data.name,
      email: data.email,
      brief: data.brief,
      lang: data.lang || "en",
      ip: req.ip || "",
      userAgent: req.headers?.["user-agent"] || "",
    });
    return {
      artifactName: "project-brief-confirmation",
      artifactDescription: "Project brief received by ABM for fixed-price scoping.",
      summaryText:
        "Project brief received by ABM — Meir Horwitz will review and send a locked fixed-price scope within 1 business day.",
      data: { skill: "pricing-and-services", submitted: true, ...submitted },
    };
  }

  // 2. Consultation slot lookup
  const wantsScheduling =
    hint === "consultation-scheduling" ||
    /\b(slot|slots|schedule|scheduling|calendar|availability|available time|consultation|book a call|google meet|appointment)\b/i.test(
      lower
    ) ||
    /(יומן|תיאום|פגישה|שיחת אפיון|זמינות)/.test(lower);

  if (wantsScheduling) {
    let slots = [];
    let liveCalendar = true;
    try {
      slots = (await actions.listSlots()) || [];
    } catch {
      liveCalendar = false;
      slots = [];
    }
    const previewSlots = slots.slice(0, 12);
    const lines =
      previewSlots.length > 0
        ? [
            `Found ${slots.length} open 30-minute Google Meet consultation slots with Meir Horwitz over the next 7 days (timezone: ${actions.timezone}):`,
            "",
            ...previewSlots.map((s) => `• ${s}`),
            slots.length > previewSlots.length
              ? `...and ${slots.length - previewSlots.length} additional open slots.`
              : "",
            "",
            `To book a slot programmatically, send POST ${SITE}/api/v1/schedule/book (or A2A DataPart with { action: "book_consultation", name, email, dateTime, details }), or book online at ${SITE}/#contact.`,
          ].filter(Boolean)
        : [
            `Consultation scheduling with Meir Horwitz operates Sunday–Thursday (09:00–17:00 ${actions.timezone}, 30-minute Google Meet sessions).`,
            `Query live slots at GET ${SITE}/api/v1/schedule/slots or book directly at ${SITE}/#contact.`,
          ];

    return {
      artifactName: "available-consultation-slots",
      artifactDescription: `Open 30-minute consultation slots (${actions.timezone}).`,
      summaryText: lines.join("\n"),
      data: {
        skill: "consultation-scheduling",
        timezone: actions.timezone,
        durationMinutes: 30,
        liveCalendar,
        totalAvailableSlots7Days: slots.length,
        nextAvailableSlots: previewSlots,
        restBookingEndpoint: `${SITE}/api/v1/schedule/book`,
      },
    };
  }

  // 3. Production case studies / showcases
  const wantsCaseStudies =
    hint === "production-case-studies" ||
    /\b(case stud|showcase|portfolio|delivered|built|examples of|past project|chic stays|anat fallon|fbs|job post pro)\b/i.test(
      lower
    ) ||
    /(תיק עבודות|פרויקטים|דוגמאות)/.test(lower);

  if (wantsCaseStudies) {
    return buildCaseStudiesResponse(lower);
  }

  // 4. Pricing, packages, services, or general "What can you do?" overview
  const tierMatch = /\b(basic|standard|premium)\b/i.exec(lower);
  const singleTierOnly =
    tierMatch && !/\b(compare|all|packages|tiers|vs)\b/i.test(lower) ? tierMatch[1].toLowerCase() : "all";
  return buildPackagesResponse(data?.tier || singleTierOnly);
}

export function createA2aRouter(actions) {
  async function handleRpcRequest(rpc, req) {
    if (!rpc || typeof rpc !== "object" || rpc.jsonrpc !== "2.0" || typeof rpc.method !== "string") {
      return jsonRpcError(rpc?.id ?? null, -32600, "Invalid JSON-RPC 2.0 request.");
    }

    const { id, method, params = {} } = rpc;

    if (method === "agent/getAuthenticatedExtendedCard" || method === "agent/card") {
      return jsonRpcSuccess(id, A2A_AGENT_CARD);
    }

    if (method === "tasks/get") {
      const taskId = String(params?.id || "").trim();
      if (!taskId || !taskStore.has(taskId)) {
        return jsonRpcError(id, -32001, `Task '${taskId}' was not found.`);
      }
      return jsonRpcSuccess(id, taskStore.get(taskId));
    }

    if (method === "tasks/cancel") {
      const taskId = String(params?.id || "").trim();
      if (!taskId || !taskStore.has(taskId)) {
        return jsonRpcError(id, -32001, `Task '${taskId}' was not found.`);
      }
      return jsonRpcError(id, -32002, `Task '${taskId}' is already in terminal state 'completed' and cannot be canceled.`);
    }

    // Support A2A v0.3.0 ("message/send"), A2A v0.2.x ("tasks/send"), and A2A v1.0 ("SendMessage")
    if (method === "message/send" || method === "tasks/send" || method === "SendMessage") {
      const rawMessage = params?.message;
      if (!rawMessage || typeof rawMessage !== "object") {
        return jsonRpcError(id, -32602, "Invalid params: 'message' object is required.");
      }

      const { text, data } = extractUserInput(rawMessage);
      if (!text && !data) {
        return jsonRpcError(id, -32602, "Invalid params: message must contain at least one non-empty text or data part.");
      }

      const taskId = String(params?.id || rawMessage?.taskId || uuidv4());
      const contextId = String(params?.contextId || params?.sessionId || rawMessage?.contextId || uuidv4());
      const skillHint = params?.metadata?.skillId || params?.configuration?.skillId || rawMessage?.metadata?.skillId;

      try {
        const outcome = await routeSkillExecution({
          text,
          data,
          skillHint,
          actions,
          req,
        });

        const nowIso = new Date().toISOString();
        const agentMessageId = uuidv4();
        const artifactId = uuidv4();

        // A2A v0.2.x backwards-compatible response when called via tasks/send
        if (method === "tasks/send") {
          const v02Task = {
            id: taskId,
            sessionId: contextId,
            status: {
              state: "completed",
              timestamp: nowIso,
              message: {
                role: "agent",
                parts: [{ type: "text", text: outcome.summaryText }],
              },
            },
            artifacts: [
              {
                name: outcome.artifactName,
                description: outcome.artifactDescription,
                index: 0,
                parts: [
                  { type: "text", text: outcome.summaryText },
                  { type: "data", data: outcome.data },
                ],
              },
            ],
          };
          rememberTask(v02Task);
          return jsonRpcSuccess(id, v02Task);
        }

        // Canonical A2A v0.3.0 Task response
        const userMsg = normalizeIncomingV03Message(rawMessage, taskId, contextId);
        const agentMsg = {
          kind: "message",
          messageId: agentMessageId,
          role: "agent",
          taskId,
          contextId,
          parts: [{ kind: "text", text: outcome.summaryText }],
        };

        const v03Task = {
          kind: "task",
          id: taskId,
          contextId,
          status: {
            state: "completed",
            timestamp: nowIso,
            message: agentMsg,
          },
          artifacts: [
            {
              artifactId,
              name: outcome.artifactName,
              description: outcome.artifactDescription,
              parts: [
                { kind: "text", text: outcome.summaryText },
                { kind: "data", data: outcome.data },
              ],
            },
          ],
          history: [userMsg, agentMsg],
        };

        rememberTask(v03Task);
        return jsonRpcSuccess(id, v03Task);
      } catch (err) {
        return jsonRpcError(id, -32603, err?.message || "Task execution failed.");
      }
    }

    return jsonRpcError(
      id,
      -32601,
      `Method '${method}' not found. Supported A2A JSON-RPC methods: message/send, tasks/get, tasks/cancel, agent/getAuthenticatedExtendedCard, tasks/send.`
    );
  }

  return async function a2aHttpHandler(req, res) {
    setA2aCorsHeaders(res);

    if (req.method === "OPTIONS") {
      return res.status(204).end();
    }

    if (req.method === "GET" || req.method === "HEAD") {
      res.set("Cache-Control", "public, max-age=300");
      return res.status(200).json(A2A_AGENT_CARD);
    }

    if (req.method !== "POST") {
      res.set("Allow", "GET, HEAD, POST, OPTIONS");
      return res.status(405).json(
        jsonRpcError(null, -32600, `HTTP ${req.method} is not allowed on the A2A JSON-RPC endpoint. Use POST for JSON-RPC 2.0 or GET for the AgentCard.`)
      );
    }

    const body = req.body;
    if (Array.isArray(body)) {
      if (body.length === 0) {
        return res.status(400).json(jsonRpcError(null, -32600, "Empty JSON-RPC batch."));
      }
      const results = await Promise.all(body.map((item) => handleRpcRequest(item, req)));
      return res.status(200).json(results);
    }

    const responsePayload = await handleRpcRequest(body, req);
    return res.status(200).json(responsePayload);
  };
}
