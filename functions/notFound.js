import functions from "firebase-functions";

const SITE = "https://www.automationbymeir.com";

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizePath(raw) {
  const cleaned = String(raw || "/")
    .split("?")[0]
    .replace(/[\r\n\t`\u0000-\u001F\u007F<>]/g, "")
    .slice(0, 180);
  return cleaned.startsWith("/") ? cleaned : `/${cleaned}`;
}

export function renderMarkdown404(reqPath) {
  const safePath = sanitizePath(reqPath);
  return `# 404 — Page Not Found

The requested URL \`${safePath}\` does not exist on **ABM — Automation by Meir** (${SITE}).

## Navigation & Machine-Readable Resources

- [AI Navigation Index (llms.txt)](${SITE}/llms.txt): Concise Markdown index of ABM services, fixed-price plans, case studies, and APIs.
- [Full AI Context (llms-full.txt)](${SITE}/llms-full.txt): Complete reference documentation of packages, capabilities, and scheduling endpoints.
- [Agentic Resource Discovery](${SITE}/.well-known/ard.json): ARD manifest of ABM APIs and WebMCP tools.
- [OpenAPI 3.1 Specification](${SITE}/openapi.json): Public consultation scheduling and brief submission schema.
- [XML Sitemap](${SITE}/sitemap.xml): Canonical list of all public pages.
- [Plans & Fixed-Price Pricing](${SITE}/pricing): Transparent automation packages starting at US$300.
- [Showcases & Case Studies](${SITE}/showcases.html): Production AI and ERP automation systems.
- [Homepage](${SITE}/): Main overview and free 30-minute consultation booking.
`;
}

export function renderHtml404(reqPath) {
  const safePath = escapeHtml(sanitizePath(reqPath));
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>404 — Page Not Found | ABM — Automation by Meir</title>
  <meta name="robots" content="noindex">
  <link rel="icon" href="/favicon.ico" sizes="48x48">
  <link rel="icon" type="image/svg+xml" href="/logos/favicon.svg">
  <link rel="icon" type="image/png" sizes="96x96" href="/logos/favicon-96x96.png">
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
  <link rel="ard" href="${SITE}/.well-known/ard.json" type="application/json">
  <link rel="describedby" href="${SITE}/llms.txt" type="text/plain">
  <script src="/webmcp.js" defer></script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@300;400;500;600&display=swap" rel="stylesheet">
  <style>
    :root {
      color-scheme: dark;
    }
    * { box-sizing: border-box; }
    body {
      font-family: 'IBM Plex Sans', -apple-system, BlinkMacSystemFont, sans-serif;
      background: #0D0E11;
      color: #F3F5F8;
      margin: 0;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
    }
    .card {
      max-width: 560px;
      width: 100%;
      background: #13151B;
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 18px;
      padding: 40px 36px;
      text-align: left;
    }
    .code {
      display: inline-block;
      font-size: 0.78rem;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #34B1FF;
      margin-bottom: 12px;
      font-weight: 600;
    }
    h1 {
      font-size: 2rem;
      font-weight: 500;
      margin: 0 0 12px;
      letter-spacing: -0.02em;
    }
    p {
      color: #9DA5B4;
      line-height: 1.6;
      margin: 0 0 24px;
      font-size: 0.98rem;
    }
    code {
      background: #191C24;
      color: #72FFA3;
      padding: 2px 7px;
      border-radius: 6px;
      font-size: 0.88rem;
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin-bottom: 24px;
    }
    a.btn-primary {
      background: #FFFFFF;
      color: #0D0E11;
      font-weight: 600;
      padding: 12px 22px;
      border-radius: 999px;
      text-decoration: none;
      font-size: 0.92rem;
    }
    a.btn-secondary {
      background: #191C24;
      color: #F3F5F8;
      border: 1px solid rgba(255, 255, 255, 0.12);
      font-weight: 500;
      padding: 12px 20px;
      border-radius: 999px;
      text-decoration: none;
      font-size: 0.92rem;
    }
    .meta-links {
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      padding-top: 18px;
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      font-size: 0.85rem;
    }
    .meta-links a {
      color: #72FFA3;
      text-decoration: none;
    }
    .meta-links a:hover {
      text-decoration: underline;
    }
  </style>
</head>
<body>
  <main class="card">
    <img src="/abm_logo.svg" alt="ABM — Automation by Meir" height="38" style="display:block;margin-bottom:24px;">
    <div class="code">Error 404 · Resource Not Found</div>
    <h1>This page doesn’t exist.</h1>
    <p>The requested path <code>${safePath}</code> could not be found on <strong>automationbymeir.com</strong>. Use the links below to navigate to our active pages or machine-readable indexes.</p>
    <div class="actions">
      <a class="btn-primary" href="/">Back to Homepage</a>
      <a class="btn-secondary" href="/pricing">Plans &amp; Pricing</a>
      <a class="btn-secondary" href="/showcases.html">Showcases</a>
    </div>
    <nav class="meta-links" aria-label="Site indexes">
      <a href="/llms.txt">llms.txt</a>
      <a href="/sitemap.xml">Sitemap</a>
      <a href="/.well-known/ard.json">ARD Manifest</a>
      <a href="mailto:service@automationbymeir.com">service@automationbymeir.com</a>
    </nav>
  </main>
</body>
</html>`;
}

export function sendAgentFriendly404(req, res) {
  const xfHost = String(req.headers?.["x-forwarded-host"] || req.hostname || "")
    .split(",")[0]
    .trim()
    .toLowerCase();
  if (xfHost === "automationbymeir.web.app" || xfHost === "automationbymeir.firebaseapp.com") {
    res.redirect(301, `${SITE}${sanitizePath(req.originalUrl || req.url || "/")}`);
    return;
  }

  const reqPath = req.originalUrl || req.url || req.path || "/";
  const accept = String(req.headers?.accept || "").toLowerCase();

  res.set("Cache-Control", "no-store");
  res.set("Vary", "Accept");
  res.set(
    "Link",
    '</llms.txt>; rel="llms-txt"; type="text/plain", </.well-known/ard.json>; rel="ard"; type="application/json", </sitemap.xml>; rel="sitemap"; type="application/xml"'
  );

  if (accept.includes("text/markdown") || accept.includes("text/x-markdown")) {
    res
      .status(404)
      .set("Content-Type", "text/markdown; charset=utf-8")
      .send(renderMarkdown404(reqPath));
    return;
  }

  if (accept.includes("application/json") && !accept.includes("text/html")) {
    res.status(404).json({
      success: false,
      status: 404,
      error: `The requested path '${sanitizePath(reqPath)}' does not exist on automationbymeir.com.`,
      llmsTxt: `${SITE}/llms.txt`,
      sitemap: `${SITE}/sitemap.xml`,
      ard: `${SITE}/.well-known/ard.json`,
      openapi: `${SITE}/openapi.json`,
    });
    return;
  }

  res
    .status(404)
    .set("Content-Type", "text/html; charset=utf-8")
    .send(renderHtml404(reqPath));
}

export const notFound = functions
  .region("us-central1")
  .runWith({ timeoutSeconds: 15, memory: "256MB" })
  .https.onRequest((req, res) => {
    sendAgentFriendly404(req, res);
  });
