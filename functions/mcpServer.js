import { v4 as uuidv4 } from "uuid";

const SITE = "https://www.automationbymeir.com";
const SUPPORTED_VERSIONS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
const DEFAULT_PROTOCOL_VERSION = "2025-11-25";

export const MCP_SERVER_CARD = {
  $schema: "https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json",
  name: "com.automationbymeir/abm-mcp-server",
  title: "Automation by Meir MCP Server",
  version: "1.0.0",
  description:
    "Official Model Context Protocol (MCP) server for Automation by Meir (ABM). Inspect fixed-price AI & workflow automation packages, search verified ERP/Power Automate case studies, list live 30-minute consultation slots, schedule Google Meet consultations, and submit project briefs.",
  websiteUrl: `${SITE}/mcp`,
  repository: {
    url: "https://github.com/automationbymeir",
  },
  icons: [
    {
      src: `${SITE}/logos/apple-touch-icon.png`,
      mimeType: "image/png",
      sizes: "180x180",
    },
  ],
  remotes: [
    {
      type: "streamable-http",
      url: `${SITE}/api/v1/mcp`,
      supportedProtocolVersions: SUPPORTED_VERSIONS,
    },
    {
      type: "streamable-http",
      url: `${SITE}/mcp`,
      supportedProtocolVersions: SUPPORTED_VERSIONS,
    },
  ],
};

export const PACKAGES = [
  {
    id: "basic",
    name: "Basic · QuickWin",
    price: 300,
    currency: "USD",
    deliveryBusinessDays: 2,
    rushOption: "1-day rush (+US$30)",
    revisions: "Quoted separately",
    summary: "Prompt Engineering & Single-Workflow Kickstart",
    deliverables: [
      "Focused 1-on-1 discovery session to map workflow goals",
      "Integration of an AI model (Claude, Gemini, or OpenAI) into an existing app or workspace",
      "Database or spreadsheet connection",
      "Full source code with clear inline comments",
      "Live delivery walkthrough",
    ],
    checkoutUrl: `${SITE}/pricing`,
  },
  {
    id: "standard",
    name: "Standard · BuildOut",
    mostPopular: true,
    price: 900,
    currency: "USD",
    deliveryBusinessDays: 7,
    rushOption: "5-day rush (+US$50)",
    revisions: "1 full revision round included",
    summary: "Complete AI Integration & End-to-End Support",
    deliverables: [
      "In-depth multi-step workflow and bottleneck analysis",
      "Core prompt architecture with Claude, Gemini, or ChatGPT",
      "Integration of AI models into your app and database with error handling",
      "Full source code, technical documentation, and Loom walkthroughs",
      "1 full revision round included",
    ],
    checkoutUrl: `${SITE}/pricing`,
  },
  {
    id: "premium",
    name: "Premium · Multi-System",
    price: 1500,
    currency: "USD",
    deliveryBusinessDays: 10,
    rushOption: "7-day rush (+US$100)",
    revisions: "2 full revision rounds included",
    summary: "Full-Stack Multi-System AI & ERP Orchestration",
    deliverables: [
      "Comprehensive multi-department workflow optimization and architecture",
      "Advanced prompt engineering and multi-platform connectors (ERP / CRM / Cloud)",
      "Database integration with automated validation gates",
      "Full source code, engineering documentation, and live team training",
      "2 full revision rounds included",
    ],
    checkoutUrl: `${SITE}/pricing`,
  },
];

export const CASE_STUDIES = [
  {
    slug: "chic-stays-command-center",
    title: "Chic Stays — Luxury Travel AI Command Center",
    category: "AI Command Center · Luxury Hospitality (US)",
    summary:
      "Bespoke Client 360° CRM, Claude Sonnet 5.5 concierge agent, strictly Draft-Only 8-mailbox Gmail studio, live 1:1 editable Canva folio builder, PCI-safe booking & Stripe reconciliation, and partner financial visibility controls.",
    url: `${SITE}/showcase-chic-stays-command-center.html`,
  },
  {
    slug: "dr-anat-fallon-clinic-platform",
    title: "Dr. Anat Fallon — Clinical Web & Conversion Platform",
    category: "Custom Web Platform · Healthcare",
    summary:
      "Bespoke RTL luxury medical platform (dranatfallon.com) with an interactive Before/After & anatomical CC dosage viewer, 17-treatment catalog, and instant consultation intake.",
    url: `${SITE}/showcase-dr-anat-fallon.html`,
  },
  {
    slug: "dreamcoach-ai-dream-studio",
    title: "DreamCoach — Bilingual AI Depth-Psychology SaaS & Growth Engine",
    category: "Consumer AI SaaS · Web, iOS & Android",
    summary:
      "Bilingual Lucid Dawn dream studio (dream-analytics.com) uniting 60fps WebGL water physics, Jung/Freud/Gestalt readings, a 42-Symbol Atlas, printable Dream Book PDFs, automated Remotion Reels/Shorts, and iOS/Android apps.",
    url: `${SITE}/showcase-dreamcoach.html`,
  },
  {
    slug: "fbs-erp-automation",
    title: "FBS ERP & Operations Automation",
    category: "ERP & Operations",
    summary:
      "Multi-department ERP synchronization and automated operational pipelines eliminating manual double-entry.",
    url: `${SITE}/showcase-fbs-erp-automation.html`,
  },
  {
    slug: "automated-student-onboarding",
    title: "Automated Student Onboarding",
    category: "Microsoft Power Automate",
    summary:
      "End-to-end onboarding pipeline automating intake forms, document provisioning, permissions, and notifications.",
    url: `${SITE}/showcase-power-automate.html`,
  },
  {
    slug: "retail-data-intelligence",
    title: "Retail Data Intelligence Platform",
    category: "Data Engineering & BI",
    summary:
      "Automated retail POS and inventory ETL normalizing multi-store feeds into executive dashboards.",
    url: `${SITE}/showcase-retail-data-platform.html`,
  },
  {
    slug: "job-post-pro",
    title: "Job Post Pro",
    category: "AI Workflow",
    summary:
      "AI-driven recruitment requisition drafting, structured formatting, and multi-channel publishing workflow.",
    url: `${SITE}/showcase-job-post-pro.html`,
  },
  {
    slug: "business-analytics-system",
    title: "Business Analytics System",
    category: "Dashboards & Reporting",
    summary:
      "Automated cross-channel financial and operational KPI aggregation system.",
    url: `${SITE}/showcase2.html`,
  },
];

export const MCP_TOOLS = [
  {
    name: "get_services_and_pricing",
    title: "Get ABM Services & Fixed-Price Packages",
    description:
      "Retrieve Automation by Meir (ABM) capabilities, fixed-price USD packages (Basic US$300, Standard US$900, Premium US$1,500), delivery timelines, 14-day warranty, and contact details.",
    inputSchema: {
      type: "object",
      properties: {
        tier: {
          type: "string",
          enum: ["all", "basic", "standard", "premium"],
          description: "Optional package tier filter (defaults to 'all').",
        },
      },
      additionalProperties: false,
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  {
    name: "get_case_studies",
    title: "Search ABM Production Case Studies",
    description:
      "List verified AI, ERP, Power Automate, and data pipeline production systems delivered by Automation by Meir, optionally filtered by keyword.",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Optional keyword filter (e.g., 'ERP', 'Power Automate', 'retail', 'AI').",
        },
      },
      additionalProperties: false,
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  {
    name: "list_consultation_slots",
    title: "List Available 30-Minute Consultation Slots",
    description:
      "Fetch real-time open 30-minute consultation slots for the next 7 days from Meir Horwitz's Google Calendar.",
    inputSchema: {
      type: "object",
      properties: {
        limit: {
          type: "integer",
          minimum: 1,
          maximum: 100,
          description: "Maximum number of ISO 8601 slots to return (default 24).",
        },
      },
      additionalProperties: false,
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
  },
  {
    name: "book_consultation",
    title: "Book Free 30-Minute Consultation",
    description:
      "Schedule a free 30-minute Google Meet consultation with Principal Automation Architect Meir Horwitz using an available ISO 8601 slot from list_consultation_slots.",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string", description: "Attendee full name." },
        email: { type: "string", format: "email", description: "Attendee email address." },
        dateTime: {
          type: "string",
          format: "date-time",
          description: "ISO 8601 slot returned by list_consultation_slots.",
        },
        details: {
          type: "string",
          description: "Summary of the workflow, ERP/CRM systems, or automation objective.",
        },
        lang: {
          type: "string",
          enum: ["en", "he"],
          description: "Confirmation email language ('en' or 'he').",
        },
      },
      required: ["name", "email", "dateTime", "details"],
      additionalProperties: false,
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true,
    },
  },
  {
    name: "submit_project_brief",
    title: "Submit Project Brief for Fixed-Price Quote",
    description:
      "Send an asynchronous project inquiry or technical brief directly to Meir Horwitz to receive a locked fixed-price proposal within 1 business day.",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string", description: "Sender full name." },
        email: { type: "string", format: "email", description: "Sender email address." },
        brief: {
          type: "string",
          description: "Project scope, manual bottlenecks, tools involved, and desired outcome.",
        },
        lang: {
          type: "string",
          enum: ["en", "he"],
          description: "Confirmation email language ('en' or 'he').",
        },
      },
      required: ["name", "email", "brief"],
      additionalProperties: false,
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true,
    },
  },
  {
    name: "request_automation_checklist",
    title: "Request 10-Point Business Automation Checklist",
    description: "Email ABM's 10-Point Business Automation Checklist to the provided email address.",
    inputSchema: {
      type: "object",
      properties: {
        email: { type: "string", format: "email", description: "Recipient email address." },
      },
      required: ["email"],
      additionalProperties: false,
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
  },
];

const MCP_RESOURCES = [
  {
    uri: "abm://docs/llms-txt",
    name: "ABM AI Navigation Index",
    description: "Concise Markdown overview of ABM services, pricing, case studies, and APIs.",
    mimeType: "text/markdown",
  },
  {
    uri: "abm://pricing/packages",
    name: "ABM Fixed-Price Packages (USD)",
    description: "Structured JSON breakdown of Basic ($300), Standard ($900), and Premium ($1,500) tiers.",
    mimeType: "application/json",
  },
  {
    uri: "abm://case-studies/catalog",
    name: "ABM Verified Case Studies",
    description: "Production automation systems built by Meir Horwitz.",
    mimeType: "application/json",
  },
];

function setMcpCorsHeaders(res) {
  res.set("Access-Control-Allow-Origin", "*");
  res.set("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS");
  res.set(
    "Access-Control-Allow-Headers",
    "Content-Type, Accept, Authorization, Mcp-Session-Id, MCP-Protocol-Version, Last-Event-ID, Idempotency-Key"
  );
  res.set("Access-Control-Expose-Headers", "Mcp-Session-Id, MCP-Protocol-Version");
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

export function createMcpRouter(actions) {
  async function handleRpcMessage(msg, req, res) {
    if (!msg || typeof msg !== "object" || msg.jsonrpc !== "2.0" || typeof msg.method !== "string") {
      return jsonRpcError(msg?.id ?? null, -32600, "Invalid JSON-RPC 2.0 request.");
    }

    const { id, method, params = {} } = msg;
    const isNotification = id === undefined;

    if (isNotification) {
      return null;
    }

    switch (method) {
      case "initialize": {
        const requestedVersion = String(params?.protocolVersion || DEFAULT_PROTOCOL_VERSION);
        const negotiated = SUPPORTED_VERSIONS.includes(requestedVersion)
          ? requestedVersion
          : DEFAULT_PROTOCOL_VERSION;
        const sessionId = req.headers["mcp-session-id"] || uuidv4();
        res.set("Mcp-Session-Id", String(sessionId));
        res.set("MCP-Protocol-Version", negotiated);

        return jsonRpcSuccess(id, {
          protocolVersion: negotiated,
          capabilities: {
            tools: { listChanged: false },
            resources: { subscribe: false, listChanged: false },
            prompts: { listChanged: false },
          },
          serverInfo: {
            name: MCP_SERVER_CARD.name,
            title: MCP_SERVER_CARD.title,
            version: MCP_SERVER_CARD.version,
          },
          instructions:
            "Use get_services_and_pricing for fixed-price USD packages, get_case_studies for portfolio examples, list_consultation_slots for live availability, book_consultation to schedule a 30-minute Google Meet call, or submit_project_brief to request a custom quote.",
        });
      }

      case "ping":
        return jsonRpcSuccess(id, {});

      case "tools/list":
        return jsonRpcSuccess(id, { tools: MCP_TOOLS });

      case "resources/list":
        return jsonRpcSuccess(id, { resources: MCP_RESOURCES });

      case "resources/read": {
        const uri = String(params?.uri || "");
        if (uri === "abm://pricing/packages") {
          return jsonRpcSuccess(id, {
            contents: [
              {
                uri,
                mimeType: "application/json",
                text: JSON.stringify({ currency: "USD", packages: PACKAGES }, null, 2),
              },
            ],
          });
        }
        if (uri === "abm://case-studies/catalog") {
          return jsonRpcSuccess(id, {
            contents: [
              {
                uri,
                mimeType: "application/json",
                text: JSON.stringify({ caseStudies: CASE_STUDIES }, null, 2),
              },
            ],
          });
        }
        if (uri === "abm://docs/llms-txt") {
          return jsonRpcSuccess(id, {
            contents: [
              {
                uri,
                mimeType: "text/markdown",
                text: `# ABM — Automation by Meir\n\nCustom AI agents, ERP integrations, and workflow automation at fixed upfront prices (Basic US$300, Standard US$900, Premium US$1,500). Full index: ${SITE}/llms.txt | API Docs: ${SITE}/docs`,
              },
            ],
          });
        }
        return jsonRpcError(id, -32602, `Unknown resource URI: ${uri}`);
      }

      case "prompts/list":
        return jsonRpcSuccess(id, {
          prompts: [
            {
              name: "scope_automation_project",
              description:
                "Prepare a structured automation project brief for ABM fixed-price quoting.",
              arguments: [
                {
                  name: "current_workflow",
                  description: "Current manual process or bottleneck",
                  required: true,
                },
                {
                  name: "systems",
                  description: "Tools, ERPs, CRMs, or databases involved",
                  required: false,
                },
              ],
            },
          ],
        });

      case "prompts/get": {
        if (params?.name !== "scope_automation_project") {
          return jsonRpcError(id, -32602, `Unknown prompt: ${params?.name}`);
        }
        const wf = params?.arguments?.current_workflow || "<describe manual workflow>";
        const sys = params?.arguments?.systems || "<list tools/ERP/CRM>";
        return jsonRpcSuccess(id, {
          description: "Structured automation brief for Meir Horwitz (ABM)",
          messages: [
            {
              role: "user",
              content: {
                type: "text",
                text: `Help me scope an automation project with Automation by Meir (ABM).\nCurrent workflow: ${wf}\nSystems involved: ${sys}\nCheck ABM's fixed-price tiers using get_services_and_pricing and find an open consultation slot using list_consultation_slots.`,
              },
            },
          ],
        });
      }

      case "tools/call": {
        const toolName = String(params?.name || "");
        const args = params?.arguments && typeof params.arguments === "object" ? params.arguments : {};

        try {
          if (toolName === "get_services_and_pricing") {
            const tier = args.tier || "all";
            const filtered = tier === "all" ? PACKAGES : PACKAGES.filter((p) => p.id === tier);
            return jsonRpcSuccess(id, {
              content: [
                {
                  type: "text",
                  text: JSON.stringify(
                    {
                      organization: "ABM — Automation by Meir",
                      principalArchitect: "Meir Horwitz",
                      guarantees: [
                        "Locked upfront fixed-price scope",
                        "100% client source-code ownership",
                        "14-day free post-delivery fix warranty",
                      ],
                      packages: filtered,
                      pricingUrl: `${SITE}/pricing`,
                      apiDocsUrl: `${SITE}/docs`,
                    },
                    null,
                    2
                  ),
                },
              ],
              isError: false,
            });
          }

          if (toolName === "get_case_studies") {
            const q = String(args.query || "").trim().toLowerCase();
            const matches = q
              ? CASE_STUDIES.filter((cs) =>
                  `${cs.title} ${cs.category} ${cs.summary}`.toLowerCase().includes(q)
                )
              : CASE_STUDIES;
            return jsonRpcSuccess(id, {
              content: [
                {
                  type: "text",
                  text: JSON.stringify({ count: matches.length, caseStudies: matches }, null, 2),
                },
              ],
              isError: false,
            });
          }

          if (toolName === "list_consultation_slots") {
            const limit = Math.min(100, Math.max(1, Number(args.limit || 24)));
            const slots = await actions.listSlots();
            return jsonRpcSuccess(id, {
              content: [
                {
                  type: "text",
                  text: JSON.stringify(
                    {
                      durationMinutes: 30,
                      timezone: actions.timezone,
                      totalAvailableSlots: slots.length,
                      slots: slots.slice(0, limit),
                    },
                    null,
                    2
                  ),
                },
              ],
              isError: false,
            });
          }

          if (toolName === "book_consultation") {
            const result = await actions.bookSlot({
              name: args.name,
              email: args.email,
              dateTime: args.dateTime,
              details: args.details,
              lang: args.lang || "en",
            });
            return jsonRpcSuccess(id, {
              content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
              isError: false,
            });
          }

          if (toolName === "submit_project_brief") {
            const result = await actions.submitBrief({
              name: args.name,
              email: args.email,
              brief: args.brief,
              lang: args.lang || "en",
            });
            return jsonRpcSuccess(id, {
              content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
              isError: false,
            });
          }

          if (toolName === "request_automation_checklist") {
            const result = await actions.sendChecklist({ email: args.email });
            return jsonRpcSuccess(id, {
              content: [{ type: "text", text: JSON.stringify(result, null, 2) }],
              isError: false,
            });
          }

          return jsonRpcError(id, -32601, `Unknown tool: ${toolName}`);
        } catch (toolErr) {
          return jsonRpcSuccess(id, {
            content: [
              {
                type: "text",
                text: JSON.stringify(
                  {
                    error: toolErr.message || "Tool execution failed.",
                    code: toolErr.code || "TOOL_EXECUTION_ERROR",
                  },
                  null,
                  2
                ),
              },
            ],
            isError: true,
          });
        }
      }

      default:
        return jsonRpcError(id, -32601, `Method not found: ${method}`);
    }
  }

  return async function mcpStreamableHttpHandler(req, res) {
    setMcpCorsHeaders(res);
    res.set("Cache-Control", "no-store");

    if (req.method === "OPTIONS") {
      res.status(204).end();
      return;
    }

    if (req.method === "DELETE") {
      res.status(200).json({ status: "session_closed" });
      return;
    }

    if (req.method === "GET") {
      const accept = String(req.headers.accept || "").toLowerCase();
      // Per MCP Streamable HTTP spec: return 405 if client probes standalone SSE stream on GET
      if (req.headers["mcp-session-id"] || (accept.includes("text/event-stream") && !accept.includes("text/html"))) {
        res.set("Allow", "POST, DELETE, OPTIONS");
        res.status(405).json({
          jsonrpc: "2.0",
          error: {
            code: -32000,
            message:
              "Standalone GET SSE streams are not required; send JSON-RPC 2.0 requests via HTTP POST (Streamable HTTP transport).",
          },
          id: null,
        });
        return;
      }

      // Discovery probe on GET /api/v1/mcp -> return valid SEP-2127 MCP Server Card JSON
      res.status(200).json(MCP_SERVER_CARD);
      return;
    }

    if (req.method !== "POST") {
      res.set("Allow", "GET, POST, DELETE, OPTIONS");
      res.status(405).json(jsonRpcError(null, -32600, `HTTP method ${req.method} not allowed.`));
      return;
    }

    const body = req.body;
    if (!body || (typeof body !== "object" && !Array.isArray(body))) {
      res.status(400).json(jsonRpcError(null, -32700, "Parse error: expected JSON-RPC 2.0 payload."));
      return;
    }

    const incomingSession = req.headers["mcp-session-id"];
    if (incomingSession && !res.getHeader("Mcp-Session-Id")) {
      res.set("Mcp-Session-Id", String(incomingSession));
    }

    if (Array.isArray(body)) {
      const responses = [];
      for (const item of body) {
        const r = await handleRpcMessage(item, req, res);
        if (r) responses.push(r);
      }
      if (responses.length === 0) {
        res.status(202).end();
        return;
      }
      res.status(200).json(responses);
      return;
    }

    const response = await handleRpcMessage(body, req, res);
    if (!response) {
      res.status(202).end();
      return;
    }

    const accept = String(req.headers.accept || "").toLowerCase();
    if (accept.includes("text/event-stream") && !accept.includes("application/json")) {
      res.status(200).set("Content-Type", "text/event-stream; charset=utf-8");
      res.write(`event: message\ndata: ${JSON.stringify(response)}\n\n`);
      res.end();
      return;
    }

    res.status(200).json(response);
  };
}
