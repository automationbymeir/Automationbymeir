// ============================================================================
// ABM — WebMCP In-Page Tool Registration (W3C Web Model Context Protocol)
// Exposes structured site capabilities via document.modelContext.registerTool()
// with navigator.modelContext used strictly as a trailing compatibility fallback.
// ============================================================================

(function initAbmWebMcp() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (window.__abmWebMcpRegistered) return;

  const SITE_URL = 'https://www.automationbymeir.com';
  const SCHEDULE_API_BASES = [
    '/api/v1/schedule',
    '/api/schedule',
    'https://us-central1-automationbymeir.cloudfunctions.net/schedule/api/v1/schedule',
  ];

  async function callScheduleApi(path, options) {
    let lastError;
    for (const base of SCHEDULE_API_BASES) {
      try {
        const res = await fetch(base + path, {
          ...(options || {}),
          headers: {
            Accept: 'application/json',
            ...((options && options.headers) || {}),
          },
        });
        const ct = (res.headers.get('content-type') || '').toLowerCase();
        if (!ct.includes('json')) continue;
        const data = await res.json();
        if (!res.ok || !data || !data.success) {
          lastError = new Error((data && (data.message || data.error)) || 'HTTP ' + res.status);
          continue;
        }
        return data;
      } catch (err) {
        lastError = err;
      }
    }
    throw lastError || new Error('Unable to reach ABM scheduling service.');
  }

  function textResult(payload) {
    return {
      content: [
        {
          type: 'text',
          text: typeof payload === 'string' ? payload : JSON.stringify(payload, null, 2),
        },
      ],
    };
  }

  const PACKAGES = [
    {
      id: 'basic',
      name: 'Basic · QuickWin',
      price: 300,
      currency: 'USD',
      deliveryBusinessDays: 2,
      rushOption: '1-day rush (+US$30)',
      revisions: 'Quoted separately',
      summary: 'Prompt Engineering & Single-Workflow Kickstart',
      deliverables: [
        'Focused 1-on-1 discovery session to map workflow goals',
        'Integration of an AI model (Claude, Gemini, or OpenAI) into an existing app or workspace',
        'Database or spreadsheet connection',
        'Full source code with clear inline comments',
        'Live delivery walkthrough',
      ],
      checkoutUrl: SITE_URL + '/plans.html',
    },
    {
      id: 'standard',
      name: 'Standard · BuildOut',
      mostPopular: true,
      price: 900,
      currency: 'USD',
      deliveryBusinessDays: 7,
      rushOption: '5-day rush (+US$50)',
      revisions: '1 full revision round included',
      summary: 'Complete AI Integration & End-to-End Support',
      deliverables: [
        'In-depth multi-step workflow and bottleneck analysis',
        'Core prompt architecture with Claude, Gemini, or ChatGPT',
        'Integration of AI models into your app and database with error handling',
        'Full source code, technical documentation, and Loom walkthroughs',
        '1 full revision round included',
      ],
      checkoutUrl: SITE_URL + '/plans.html',
    },
    {
      id: 'premium',
      name: 'Premium · Multi-System',
      price: 1500,
      currency: 'USD',
      deliveryBusinessDays: 10,
      rushOption: '7-day rush (+US$100)',
      revisions: '2 full revision rounds included',
      summary: 'Full-Stack Multi-System AI & ERP Orchestration',
      deliverables: [
        'Comprehensive multi-department workflow optimization and architecture',
        'Advanced prompt engineering and multi-platform connectors (ERP / CRM / Cloud)',
        'Database integration with automated validation gates',
        'Full source code, engineering documentation, and live team training',
        '2 full revision rounds included',
      ],
      checkoutUrl: SITE_URL + '/plans.html',
    },
  ];

  const CASE_STUDIES = [
    {
      slug: 'chic-stays-command-center',
      title: 'Chic Stays — Luxury Travel AI Command Center',
      category: 'AI Command Center · Luxury Hospitality (US)',
      summary: 'Bespoke Client 360° CRM, Claude Sonnet 5.5 concierge agent, strictly Draft-Only 8-mailbox Gmail studio, live 1:1 editable Canva folio builder, PCI-safe booking & Stripe reconciliation, and partner financial controls.',
      url: SITE_URL + '/showcase-chic-stays-command-center.html',
      hebrewUrl: SITE_URL + '/he/showcase-chic-stays-command-center.html',
    },
    {
      slug: 'dr-anat-fallon-clinic-platform',
      title: 'Dr. Anat Fallon — Clinical Web & Conversion Platform',
      category: 'Custom Web Platform · Healthcare',
      summary: 'Bespoke RTL luxury medical site (dranatfallon.com) with an interactive Before/After & anatomical CC dosage viewer, 17-treatment catalog, and WhatsApp consultation flow.',
      url: SITE_URL + '/showcase-dr-anat-fallon.html',
      hebrewUrl: SITE_URL + '/he/showcase-dr-anat-fallon.html',
    },
    {
      slug: 'dreamcoach-ai-dream-studio',
      title: 'DreamCoach — Bilingual AI Depth-Psychology SaaS & Growth Engine',
      category: 'Consumer AI SaaS · Web, iOS & Android',
      summary: 'Bilingual Lucid Dawn dream studio (dream-analytics.com) uniting 60fps WebGL water physics, Jung/Freud/Gestalt synthesis, a 42-Symbol Atlas, printable Dream Book PDFs, autonomous Remotion Reels/Shorts, and native mobile apps.',
      url: SITE_URL + '/showcase-dreamcoach.html',
      hebrewUrl: SITE_URL + '/he/showcase-dreamcoach.html',
    },
    {
      slug: 'fbs-erp-automation',
      title: 'FBS ERP & Operations Automation',
      category: 'ERP & Operations',
      summary: 'Multi-department ERP synchronization and automated operational pipelines eliminating manual double-entry.',
      url: SITE_URL + '/showcase-fbs-erp-automation.html',
      hebrewUrl: SITE_URL + '/he/showcase-fbs-erp-automation.html',
    },
    {
      slug: 'automated-student-onboarding',
      title: 'Automated Student Onboarding',
      category: 'Microsoft Power Automate',
      summary: 'End-to-end onboarding pipeline automating intake forms, document provisioning, permissions, and notifications.',
      url: SITE_URL + '/showcase-power-automate.html',
      hebrewUrl: SITE_URL + '/he/showcase-power-automate.html',
    },
    {
      slug: 'retail-data-intelligence',
      title: 'Retail Data Intelligence Platform',
      category: 'Data Engineering & BI',
      summary: 'Automated retail POS and inventory ETL normalizing multi-store feeds into executive dashboards.',
      url: SITE_URL + '/showcase-retail-data-platform.html',
      hebrewUrl: SITE_URL + '/he/showcase-retail-data-platform.html',
    },
    {
      slug: 'job-post-pro',
      title: 'Job Post Pro',
      category: 'AI Workflow',
      summary: 'AI-driven recruitment requisition drafting, structured formatting, and multi-channel publishing workflow.',
      url: SITE_URL + '/showcase-job-post-pro.html',
      hebrewUrl: SITE_URL + '/he/showcase-job-post-pro.html',
    },
    {
      slug: 'business-analytics-system',
      title: 'Business Analytics System',
      category: 'Dashboards & Reporting',
      summary: 'Automated cross-channel financial and operational KPI aggregation system.',
      url: SITE_URL + '/showcase2.html',
      hebrewUrl: SITE_URL + '/he/showcase2.html',
    },
  ];

  const TOOLS = [
    {
      name: 'get_services_and_pricing',
      title: 'Get ABM Services & Fixed-Price Packages',
      description:
        'Retrieve ABM (Automation by Meir) capabilities, fixed-price USD automation packages (Basic US$300, Standard US$900, Premium US$1,500), delivery timelines, 14-day warranty terms, and direct contact channels.',
      inputSchema: {
        type: 'object',
        properties: {
          tier: {
            type: 'string',
            enum: ['all', 'basic', 'standard', 'premium'],
            description: 'Optional package tier filter (defaults to "all").',
          },
        },
        additionalProperties: false,
      },
      annotations: { readOnlyHint: true },
      async execute(args) {
        const tier = (args && args.tier) || 'all';
        const packages =
          tier === 'all' ? PACKAGES : PACKAGES.filter((pkg) => pkg.id === tier);
        return textResult({
          organization: 'ABM — Automation by Meir',
          principalArchitect: 'Meir Horwitz',
          pricingModel: 'Locked upfront fixed-price (taxes and payment gateway fees excluded)',
          guarantees: [
            '100% client source-code ownership',
            '14-day free post-delivery fix warranty',
            'Direct execution by one senior architect (no junior handoffs)',
          ],
          packages,
          customScopes:
            'Enterprise ERP integrations, custom portals, and multi-agent pipelines are quoted at a fixed upfront price after a free 30-minute consultation.',
          pricingPageUrl: SITE_URL + '/pricing',
          contact: {
            email: 'service@automationbymeir.com',
            whatsapp: 'https://wa.me/972544639636',
            phone: '+972-54-463-9636',
          },
        });
      },
    },
    {
      name: 'get_case_studies',
      title: 'Search ABM Production Case Studies',
      description:
        'List verified AI, ERP, Power Automate, and data pipeline systems built by Automation by Meir, optionally filtered by keyword.',
      inputSchema: {
        type: 'object',
        properties: {
          query: {
            type: 'string',
            description: 'Optional keyword to filter case studies (e.g., "ERP", "Power Automate", "retail", "AI").',
          },
        },
        additionalProperties: false,
      },
      annotations: { readOnlyHint: true },
      async execute(args) {
        const q = String((args && args.query) || '').trim().toLowerCase();
        const matches = q
          ? CASE_STUDIES.filter((cs) =>
              (cs.title + ' ' + cs.category + ' ' + cs.summary).toLowerCase().includes(q)
            )
          : CASE_STUDIES;
        return textResult({
          count: matches.length,
          showcasesIndexUrl: SITE_URL + '/showcases.html',
          caseStudies: matches,
        });
      },
    },
    {
      name: 'get_available_consultation_slots',
      title: 'Get Available 30-Minute Consultation Slots',
      description:
        'Fetch real-time open 30-minute consultation time slots over the next 7 days from Meir Horwitz’s calendar.',
      inputSchema: {
        type: 'object',
        properties: {
          limit: {
            type: 'integer',
            minimum: 1,
            maximum: 100,
            description: 'Maximum number of upcoming ISO 8601 slots to return (default 24).',
          },
        },
        additionalProperties: false,
      },
      annotations: { readOnlyHint: true },
      async execute(args) {
        const limit = Math.min(100, Math.max(1, Number((args && args.limit) || 24)));
        const data = await callScheduleApi('/slots');
        const allSlots = Array.isArray(data.slots) ? data.slots : [];
        return textResult({
          durationMinutes: 30,
          timezone: 'Asia/Jerusalem',
          totalAvailableSlots: allSlots.length,
          slots: allSlots.slice(0, limit),
        });
      },
    },
    {
      name: 'book_consultation',
      title: 'Book a Free 30-Minute Consultation',
      description:
        'Schedule a free 30-minute Google Meet consultation with Meir Horwitz using an available ISO 8601 slot from get_available_consultation_slots.',
      inputSchema: {
        type: 'object',
        properties: {
          name: {
            type: 'string',
            description: 'Attendee full name.',
          },
          email: {
            type: 'string',
            description: 'Attendee email address where the Google Meet invitation will be sent.',
          },
          dateTime: {
            type: 'string',
            description: 'ISO 8601 date-time string chosen from get_available_consultation_slots.',
          },
          details: {
            type: 'string',
            description: 'Summary of the business workflow, systems, or automation objective.',
          },
          lang: {
            type: 'string',
            enum: ['en', 'he'],
            description: 'Preferred confirmation email language ("en" or "he").',
          },
        },
        required: ['name', 'email', 'dateTime'],
        additionalProperties: false,
      },
      annotations: { readOnlyHint: false },
      async execute(args) {
        const payload = {
          name: String(args.name || '').trim(),
          email: String(args.email || '').trim(),
          dateTime: String(args.dateTime || '').trim(),
          details: String(args.details || '').trim(),
          lang: args.lang === 'he' ? 'he' : document.documentElement.lang === 'he' ? 'he' : 'en',
        };
        const result = await callScheduleApi('/book', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        return textResult({
          success: true,
          message: result.message || 'Consultation scheduled successfully.',
          meetLink: result.meetLink || null,
          attendee: payload.email,
          dateTime: payload.dateTime,
        });
      },
    },
    {
      name: 'submit_project_brief',
      title: 'Submit Project Brief for Fixed-Price Quote',
      description:
        'Send an asynchronous project inquiry or technical brief directly to Meir Horwitz to receive a locked fixed-price proposal within 1 business day.',
      inputSchema: {
        type: 'object',
        properties: {
          name: {
            type: 'string',
            description: 'Sender full name.',
          },
          email: {
            type: 'string',
            description: 'Sender email address for the quote reply.',
          },
          details: {
            type: 'string',
            description: 'Description of the manual workflow, tools/ERPs involved, and desired outcome.',
          },
          lang: {
            type: 'string',
            enum: ['en', 'he'],
            description: 'Preferred language for confirmation ("en" or "he").',
          },
        },
        required: ['name', 'email', 'details'],
        additionalProperties: false,
      },
      annotations: { readOnlyHint: false },
      async execute(args) {
        const fd = new FormData();
        fd.append('name', String(args.name || '').trim());
        fd.append('email', String(args.email || '').trim());
        fd.append('details', String(args.details || '').trim());
        fd.append('brief', String(args.details || '').trim());
        fd.append(
          'lang',
          args.lang === 'he' ? 'he' : document.documentElement.lang === 'he' ? 'he' : 'en'
        );
        const result = await callScheduleApi('/brief', {
          method: 'POST',
          body: fd,
        });
        return textResult({
          success: true,
          message: result.message || 'Project brief submitted. Meir Horwitz will reply within 1 business day.',
        });
      },
    },
    {
      name: 'request_automation_checklist',
      title: 'Request 10-Point Business Automation Checklist',
      description:
        'Email ABM’s 10-Point Business Automation Checklist to the specified recipient address.',
      inputSchema: {
        type: 'object',
        properties: {
          email: {
            type: 'string',
            description: 'Recipient email address.',
          },
          name: {
            type: 'string',
            description: 'Optional recipient first or full name.',
          },
        },
        required: ['email'],
        additionalProperties: false,
      },
      annotations: { readOnlyHint: false },
      async execute(args) {
        const result = await callScheduleApi('/checklist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: String(args.email || '').trim(),
            name: String(args.name || '').trim(),
          }),
        });
        return textResult({
          success: true,
          message: result.message || 'Checklist sent successfully.',
        });
      },
    },
  ];

  async function registerAllTools() {
    if (window.__abmWebMcpRegistered) return;

    const controller = new AbortController();
    window.__abmWebMcpAbortController = controller;

    if (document.modelContext && typeof document.modelContext.registerTool === 'function') {
      window.__abmWebMcpRegistered = true;
      for (const tool of TOOLS) {
        try {
          await document.modelContext.registerTool(tool, { signal: controller.signal });
        } catch {
          try {
            await document.modelContext.registerTool(tool);
          } catch {}
        }
      }
      return;
    }

    // Trailing compatibility fallback for early browser builds exposing navigator.modelContext
    if (navigator.modelContext && typeof navigator.modelContext.registerTool === 'function') {
      window.__abmWebMcpRegistered = true;
      for (const tool of TOOLS) {
        try {
          await navigator.modelContext.registerTool(tool, { signal: controller.signal });
        } catch {
          try {
            await navigator.modelContext.registerTool(tool);
          } catch {}
        }
      }
    }
  }

  registerAllTools();

  if (!window.__abmWebMcpRegistered) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => { registerAllTools(); }, { once: true });
    }
    window.addEventListener('load', () => { registerAllTools(); }, { once: true });
  }
})();
