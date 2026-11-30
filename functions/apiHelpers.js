import crypto from "crypto";

const SITE = "https://www.automationbymeir.com";
export const CURRENT_API_VERSION = "2026-11-30";
export const LEGACY_SUNSET_HTTP_DATE = "Fri, 31 Dec 2027 23:59:59 GMT";
export const LEGACY_DEPRECATION_EPOCH = "@1830297599";

// Fast in-memory idempotency cache (paired with Firestore persistence across instances)
const memoryIdempotencyCache = new Map();
const IDEMPOTENCY_TTL_MS = 24 * 60 * 60 * 1000;

/**
 * Send a structured, RFC 9457-compliant JSON error response (`application/problem+json`)
 * that also includes `code`, `message`, `hint`, `success: false`, and `error`
 * so both strict RFC 9457 clients, AI agents, and legacy UI callers parse it cleanly.
 */
export function sendApiError(
  res,
  req,
  {
    status = 400,
    code = "BAD_REQUEST",
    title = "Bad Request",
    message = "The request could not be processed.",
    hint = "Review the request payload against https://www.automationbymeir.com/openapi.json and https://www.automationbymeir.com/docs.",
    invalidParams = undefined,
  } = {}
) {
  const slug = String(code || "error")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");
  const instance = String(req?.originalUrl || req?.url || req?.path || "/api").split("?")[0];

  const payload = {
    type: `${SITE}/docs#error-${slug}`,
    title,
    status,
    code,
    message,
    detail: message,
    hint,
    instance,
    ...(Array.isArray(invalidParams) && invalidParams.length ? { invalidParams } : {}),
    success: false,
    error: message,
  };

  res
    .status(status)
    .set("Content-Type", "application/problem+json; charset=utf-8")
    .set("Cache-Control", "no-store")
    .send(JSON.stringify(payload));
}

/**
 * Attach REST API versioning headers on every /api/* response, and emit
 * RFC 9745 Deprecation + RFC 8594 Sunset headers when unversioned legacy
 * /api/schedule/* paths are called instead of /api/v1/schedule/*.
 */
export function apiVersioningMiddleware(req, res, next) {
  const urlPath = String(req.originalUrl || req.url || "");
  res.set("API-Version", CURRENT_API_VERSION);
  res.set("X-API-Version", "v1");
  res.set("X-Deprecation-Policy", `${SITE}/docs#versioning`);

  const isLegacyUnversioned =
    urlPath.startsWith("/api/schedule") ||
    (!urlPath.startsWith("/api/v1") && !urlPath.startsWith("/api/mcp") && !urlPath.startsWith("/mcp") && urlPath !== "/api" && urlPath !== "/api/");

  if (isLegacyUnversioned && urlPath.startsWith("/api/schedule")) {
    const successor = urlPath.replace(/^\/api\/schedule/, "/api/v1/schedule");
    res.set("Deprecation", LEGACY_DEPRECATION_EPOCH);
    res.set("Sunset", LEGACY_SUNSET_HTTP_DATE);
    res.append(
      "Link",
      `<${successor}>; rel="successor-version", <${SITE}/docs#versioning>; rel="deprecation"; type="text/html"`
    );
  }

  next();
}

function hashPayload(req) {
  const h = crypto.createHash("sha256");
  h.update(req.method || "POST");
  h.update(":");
  // Normalize /api/schedule/foo and /api/v1/schedule/foo to same logical operation
  const normPath = String(req.originalUrl || req.path || "")
    .split("?")[0]
    .replace(/^\/api\/v1\//, "/api/");
  h.update(normPath);
  h.update(":");
  if (req.body && typeof req.body === "object") {
    h.update(JSON.stringify(req.body));
  } else if (req.rawBody) {
    h.update(req.rawBody);
  }
  return h.digest("hex");
}

/**
 * Idempotency-Key middleware for POST/PUT/PATCH write operations.
 * Replays stored responses on network retries without duplicating side effects,
 * and returns 422 IDEMPOTENCY_KEY_CONFLICT if the same key is reused with different parameters.
 */
export function createIdempotencyMiddleware(db, logger) {
  return async function idempotencyMiddleware(req, res, next) {
    if (!["POST", "PUT", "PATCH"].includes(req.method)) {
      return next();
    }

    const rawKey = req.headers["idempotency-key"];
    if (!rawKey) {
      return next();
    }

    const key = String(rawKey).trim();
    if (key.length < 1 || key.length > 255) {
      return sendApiError(res, req, {
        status: 400,
        code: "INVALID_IDEMPOTENCY_KEY",
        title: "Invalid Idempotency-Key Header",
        message: "Idempotency-Key must be between 1 and 255 characters.",
        hint: "Pass a unique UUID v4 or client-generated token in the Idempotency-Key header (1-255 chars).",
      });
    }

    const docId = crypto.createHash("sha256").update(key).digest("hex");
    const fingerprint = hashPayload(req);
    const now = Date.now();

    // 1. Check in-memory cache first
    let existing = memoryIdempotencyCache.get(docId);
    if (existing && now - existing.createdAtMs > IDEMPOTENCY_TTL_MS) {
      memoryIdempotencyCache.delete(docId);
      existing = null;
    }

    // 2. Check Firestore if not in memory
    if (!existing && db) {
      try {
        const snap = await db.collection("api_idempotency_keys").doc(docId).get();
        if (snap.exists) {
          const data = snap.data();
          if (data && now - (data.createdAtMs || 0) <= IDEMPOTENCY_TTL_MS) {
            existing = data;
            memoryIdempotencyCache.set(docId, existing);
          }
        }
      } catch (err) {
        logger?.warn?.("Idempotency Firestore read skipped", { error: err.message });
      }
    }

    if (existing) {
      if (existing.fingerprint !== fingerprint) {
        return sendApiError(res, req, {
          status: 422,
          code: "IDEMPOTENCY_KEY_CONFLICT",
          title: "Idempotency Key Conflict",
          message:
            "The provided Idempotency-Key was already used with a different request payload.",
          hint: "Generate a fresh UUID for each distinct write operation, or resend the exact original request body when retrying.",
        });
      }

      res.set("Idempotency-Key", key);
      res.set("Idempotent-Replayed", "true");
      res.set("Content-Type", existing.contentType || "application/json; charset=utf-8");
      return res.status(existing.statusCode || 200).send(existing.body);
    }

    // Intercept outgoing response to persist 2xx results
    res.set("Idempotency-Key", key);
    res.set("Idempotent-Replayed", "false");

    const origJson = res.json.bind(res);
    res.json = function (bodyObj) {
      const statusCode = res.statusCode || 200;
      const serialized = JSON.stringify(bodyObj);
      if (statusCode >= 200 && statusCode < 300) {
        const record = {
          fingerprint,
          statusCode,
          contentType: "application/json; charset=utf-8",
          body: serialized,
          createdAtMs: Date.now(),
        };
        memoryIdempotencyCache.set(docId, record);
        if (db) {
          db.collection("api_idempotency_keys")
            .doc(docId)
            .set(record)
            .catch((err) => logger?.warn?.("Idempotency Firestore write skipped", { error: err.message }));
        }
      }
      return origJson(bodyObj);
    };

    return next();
  };
}
