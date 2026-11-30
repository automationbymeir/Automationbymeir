export const MCP_DOCS_HTML = `<!DOCTYPE html>
<html lang="en">

<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <script src="/analytics.js"></script>
  <title>Automation by Meir MCP Server | ABM Model Context Protocol</title>
  <meta name="description"
    content="Connect Claude, ChatGPT, Cursor, or custom AI agents to the Automation by Meir MCP Server over Streamable HTTP to inspect pricing, browse case studies, check open slots, and book consultations.">
  <link rel="canonical" href="https://www.automationbymeir.com/mcp">
  <link rel="ard" href="https://www.automationbymeir.com/.well-known/ard.json" type="application/json">
  <link rel="describedby" href="https://www.automationbymeir.com/llms.txt" type="text/plain">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="ABM — Automation by Meir">
  <meta property="og:title" content="Automation by Meir MCP Server | Streamable HTTP">
  <meta property="og:description" content="Remote Model Context Protocol (MCP) server for Automation by Meir (ABM).">
  <meta property="og:url" content="https://www.automationbymeir.com/mcp">
  <meta property="og:image" content="https://www.automationbymeir.com/logos/og-image.png">
  <link rel="icon" type="image/svg+xml" href="/logos/favicon.svg">
  <link rel="apple-touch-icon" href="/logos/apple-touch-icon.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@300;400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/abm-redesign.css">
  <script src="/webmcp.js" defer></script>
  <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      "name": "Automation by Meir MCP Server",
      "applicationCategory": "DeveloperApplication",
      "operatingSystem": "All",
      "url": "https://www.automationbymeir.com/mcp",
      "description": "Remote Streamable HTTP Model Context Protocol (MCP) server exposing ABM pricing, case studies, live consultation availability, and Google Meet booking.",
      "author": {
        "@type": "Organization",
        "name": "ABM — Automation by Meir",
        "url": "https://www.automationbymeir.com/",
        "sameAs": ["https://github.com/automationbymeir"]
      },
      "offers": {
        "@type": "Offer",
        "price": "0.00",
        "priceCurrency": "USD"
      }
    }
  </script>
  <style>
    .dev-container { max-width: 1040px; margin: 0 auto; padding: 32px 24px 96px; }
    .dev-grid { display: grid; gap: 28px; margin-top: 32px; }
    .dev-card { background: #13151B; border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 16px; padding: 28px 30px; }
    .dev-card h2 { margin: 0 0 12px; font-size: 1.38rem; font-weight: 500; color: #F3F5F8; }
    .dev-card h3 { margin: 20px 0 8px; font-size: 1rem; font-weight: 600; color: #72FFA3; font-family: 'IBM Plex Mono', monospace; }
    .dev-card p, .dev-card li { color: #B4BCCB; line-height: 1.68; font-size: 0.96rem; }
    .dev-pre {
      background: #0D0E11;
      border: 1px solid rgba(255, 255, 255, 0.09);
      border-radius: 12px;
      padding: 16px 18px;
      overflow-x: auto;
      font-family: 'IBM Plex Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.85rem;
      line-height: 1.6;
      color: #E5ECF6;
      margin: 12px 0 0;
    }
    .dev-links-bar { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 22px; }
    .dev-pill {
      display: inline-flex; align-items: center; gap: 6px; padding: 9px 16px;
      border-radius: 999px; background: #191C24; border: 1px solid rgba(255, 255, 255, 0.12);
      color: #F3F5F8; text-decoration: none; font-size: 0.88rem; font-weight: 500;
    }
    .dev-pill:hover { border-color: #34B1FF; color: #34B1FF; }
    code.inline { font-family: 'IBM Plex Mono', monospace; background: #191C24; color: #72FFA3; padding: 2px 6px; border-radius: 5px; font-size: 0.86em; }
  </style>
</head>

<body id="top">
  <header class="top-bar">
    <a href="/" class="brand-link" aria-label="ABM — Automation by Meir Home">
      <img src="/abm_logo.svg" alt="ABM — Automation by Meir" class="abm-brand-img" width="116" height="48">
    </a>
    <nav class="primary-nav" aria-label="Primary">
      <a href="/showcases.html">Showcases</a>
      <a href="/plans.html">Plans</a>
      <a href="/docs">API Docs</a>
      <a href="/mcp" aria-current="page">MCP Server</a>
      <a href="/#contact">Contact</a>
    </nav>
    <div class="header-actions">
      <a href="/he/" class="lang-pill" lang="he" hreflang="he" aria-label="עברית">עב</a>
      <a href="/#contact" class="header-cta">Book Free Call</a>
      <button type="button" id="drawer-open" class="drawer-trigger" aria-label="Open menu" aria-expanded="false" aria-controls="site-drawer">
        <span class="drawer-trigger-label">Menu</span>
        <span class="burger-lines" aria-hidden="true"><span></span><span></span></span>
      </button>
    </div>
  </header>

  <dialog class="Drawer" id="site-drawer" aria-label="Site navigation">
    <div class="Drawer-scroller">
      <nav class="Drawer-sheet" aria-label="Full navigation">
        <div>
          <div class="drawer-top">
            <img src="/abm_logo.svg" alt="ABM" class="abm-brand-img" width="96" height="40">
            <button type="button" id="drawer-close" class="drawer-close-btn" aria-label="Close menu" autofocus>✕</button>
          </div>
          <div class="drawer-nav-groups">
            <div>
              <div class="drawer-group-label">Developer Platform</div>
              <ul class="drawer-links">
                <li><a href="/mcp" aria-current="page">MCP Server <span>→</span></a></li>
                <li><a href="/docs">API Documentation <span>→</span></a></li>
                <li><a href="/sdk">SDK &amp; CLI Tools <span>→</span></a></li>
                <li><a href="/.well-known/mcp/server-card.json">MCP Server Card <span>→</span></a></li>
                <li><a href="https://github.com/automationbymeir" target="_blank" rel="noopener noreferrer">GitHub Organization <span>↗</span></a></li>
              </ul>
            </div>
          </div>
        </div>
      </nav>
    </div>
  </dialog>

  <main>
    <section class="page-hero" aria-labelledby="mcp-heading">
      <div class="page-hero-inner">
        <div class="eyebrow">Model Context Protocol · Streamable HTTP</div>
        <h1 class="page-hero-title" id="mcp-heading">Automation by Meir MCP Server</h1>
        <p class="page-hero-sub">
          Connect Claude, ChatGPT, Cursor, Windsurf, or any MCP-compatible agent natively to ABM over Streamable HTTP — zero local install or API key required.
        </p>
        <div class="dev-links-bar">
          <a class="dev-pill" href="/.well-known/mcp/server-card.json">SEP-2127 Server Card (JSON)</a>
          <a class="dev-pill" href="/docs">REST API v1 Docs</a>
          <a class="dev-pill" href="/sdk">SDK &amp; CLI Guide</a>
          <a class="dev-pill" href="https://github.com/automationbymeir" target="_blank" rel="noopener noreferrer">GitHub · automationbymeir ↗</a>
        </div>
      </div>
    </section>

    <div class="dev-container">
      <div class="dev-grid">
        <section class="dev-card">
          <h2>1. Streamable HTTP Connection Details</h2>
          <ul>
            <li><strong>Server Name:</strong> <code class="inline">com.automationbymeir/abm-mcp-server</code></li>
            <li><strong>Transport:</strong> Streamable HTTP (<code class="inline">POST</code> JSON-RPC 2.0 + optional SSE)</li>
            <li><strong>Primary Endpoint:</strong> <code class="inline">https://www.automationbymeir.com/api/v1/mcp</code> (also mounted at <code class="inline">POST https://www.automationbymeir.com/mcp</code>)</li>
            <li><strong>Server Card Manifest:</strong> <code class="inline">https://www.automationbymeir.com/.well-known/mcp/server-card.json</code></li>
            <li><strong>Supported Protocol Versions:</strong> <code class="inline">2025-11-25</code>, <code class="inline">2025-06-18</code>, <code class="inline">2025-03-26</code></li>
          </ul>
          <pre class="dev-pre">{
  "mcpServers": {
    "automation-by-meir": {
      "type": "streamable-http",
      "url": "https://www.automationbymeir.com/api/v1/mcp"
    }
  }
}</pre>
        </section>

        <section class="dev-card">
          <h2>2. Exposed MCP Tools</h2>
          <h3>get_services_and_pricing</h3>
          <p>Read-only lookup of ABM capabilities, fixed-price USD tiers (Basic US$300, Standard US$900, Premium US$1,500), delivery timelines, and 14-day warranty.</p>

          <h3>get_case_studies</h3>
          <p>Search verified production automation case studies (ERP, Power Automate, Retail BI, AI pipelines) by keyword.</p>

          <h3>list_consultation_slots</h3>
          <p>Fetch live open 30-minute consultation slots for the next 7 days directly from Meir Horwitz’s Google Calendar.</p>

          <h3>book_consultation</h3>
          <p>Schedule a free 30-minute Google Meet consultation and email calendar invites to both parties.</p>

          <h3>submit_project_brief</h3>
          <p>Submit an asynchronous project scope or technical brief for a locked fixed-price proposal within 1 business day.</p>

          <h3>request_automation_checklist</h3>
          <p>Dispatch ABM’s 10-Point Business Automation Checklist to a specified email address.</p>
        </section>

        <section class="dev-card">
          <h2>3. Quick Verification via curl</h2>
          <pre class="dev-pre">curl -sS -X POST https://www.automationbymeir.com/api/v1/mcp \\
  -H "Content-Type: application/json" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-11-25","capabilities":{},"clientInfo":{"name":"demo","version":"1.0.0"}}}'</pre>
        </section>
      </div>
    </div>
  </main>

  <footer class="arch-footer">
    <div class="arch-footer-top">
      <a href="/" class="brand-link" aria-label="ABM Home">
        <img src="/abm_logo.svg" alt="ABM — Automation by Meir" class="abm-brand-img" width="104" height="44">
      </a>
      <nav class="arch-footer-nav" aria-label="Footer">
        <a href="/">Home</a>
        <a href="/pricing">Plans &amp; Pricing</a>
        <a href="/docs">API Docs</a>
        <a href="/mcp" aria-current="page">MCP Server</a>
        <a href="/sdk">SDK &amp; CLI</a>
        <a href="https://github.com/automationbymeir" target="_blank" rel="noopener noreferrer">GitHub</a>
      </nav>
      <a href="#top" class="back-to-top">Back to Top ↑</a>
    </div>
  </footer>

  <script type="module" src="/abm-redesign.js"></script>
</body>

</html>`;

export const MCP_DOCS_MARKDOWN = `# Automation by Meir MCP Server

Connect AI agents (Claude, ChatGPT, Cursor, Windsurf, MCP Inspector) natively to **ABM — Automation by Meir** over Streamable HTTP.

- **Server Identifier:** \`com.automationbymeir/abm-mcp-server\`
- **Streamable HTTP Endpoint:** \`https://www.automationbymeir.com/api/v1/mcp\` (also \`POST https://www.automationbymeir.com/mcp\`)
- **SEP-2127 Server Card:** \`https://www.automationbymeir.com/.well-known/mcp/server-card.json\`
- **REST API Docs:** \`https://www.automationbymeir.com/docs\`
- **GitHub:** \`https://github.com/automationbymeir\`

## Client Configuration

\`\`\`json
{
  "mcpServers": {
    "automation-by-meir": {
      "type": "streamable-http",
      "url": "https://www.automationbymeir.com/api/v1/mcp"
    }
  }
}
\`\`\`

## Exposed Tools

- \`get_services_and_pricing\`: Inspect fixed-price USD tiers (Basic US$300, Standard US$900, Premium US$1,500) and guarantees.
- \`get_case_studies\`: Search verified ABM production case studies.
- \`list_consultation_slots\`: Fetch live 30-minute consultation slots over the next 7 days.
- \`book_consultation\`: Schedule a free 30-minute Google Meet consultation with Meir Horwitz.
- \`submit_project_brief\`: Submit a project brief for a locked fixed-price quote.
- \`request_automation_checklist\`: Email the 10-Point Business Automation Checklist.
`;
