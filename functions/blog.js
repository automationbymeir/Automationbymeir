// functions/blog.js - Opinly-powered bilingual SSR blog & dynamic XML sitemap for automationbymeir.com
// Fetches all published posts via cursor pagination from the Opinly headless CMS REST API
// (https://sdk.opinly.ai/v1) and renders ABM-redesigned SEO pages at /blog (EN), /he/blog (HE),
// /blog/:slug (canonical article SSR), and /sitemap.xml (dynamic bilingual XML sitemap).

import functions from "firebase-functions";
import { getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { sendAgentFriendly404 } from "./notFound.js";
import { HEBREW_CORNERSTONE_POSTS } from "./hebrewCornerstonePosts.js";

const OPINLY_API = "https://sdk.opinly.ai/v1";
const SITE = "https://www.automationbymeir.com";
const CACHE_TTL_MS = 5 * 60 * 1000;
const POSTS_PER_PAGE = 36;

const cache = new Map();
function cached(key, ttl, produce) {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < ttl) return Promise.resolve(hit.value);
  return produce().then((value) => {
    cache.set(key, { at: Date.now(), value });
    return value;
  });
}

async function opinlyFetch(path) {
  const key = process.env.OPINLY_API_KEY;
  if (!key) return { __nokey: true };
  const res = await fetch(`${OPINLY_API}${path}`, {
    headers: { Authorization: `Bearer ${key}`, Accept: "application/json" },
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Opinly API ${res.status} for ${path}: ${body.slice(0, 200)}`);
  }
  return res.json();
}

// Firestore post store support (from import-opinly-posts workflow) + Opinly live cursor-paginated feed
function blogDb() {
  if (!getApps().length) initializeApp();
  return getFirestore();
}

async function storePosts(coll = "blogPosts") {
  const snap = await blogDb().collection(coll).orderBy("firstPublishedAt", "desc").limit(300).get();
  const now = Date.now();
  return snap.docs
    .map((d) => d.data())
    .filter((p) => p && p.status === "published" && p.slug && Date.parse(p.firstPublishedAt) <= now);
}

async function storePost(slug, coll = "blogPosts") {
  const d = await blogDb().collection(coll).doc(slug).get();
  if (!d.exists) return null;
  const p = d.data();
  if (!p || p.status !== "published" || Date.parse(p.firstPublishedAt) > Date.now()) return null;
  return p;
}

// Cursor-paginated fetcher retrieving 100% of published posts (merges Firestore + Opinly API without 24-post ceiling)
async function fetchAllPosts(storeOnly = false) {
  return cached(storeOnly ? "all_posts:store" : "all_posts", CACHE_TTL_MS, async () => {
    const all = [];
    const seen = new Set();

    const fsRows = await storePosts(storeOnly ? "blogPostsStaging" : "blogPosts").catch((e) => {
      console.error("firestore posts read failed, falling back", e.message);
      return [];
    });
    for (const p of fsRows || []) {
      if (p && p.slug && !seen.has(p.slug)) {
        seen.add(p.slug);
        all.push(p);
      }
    }
    for (const p of HEBREW_CORNERSTONE_POSTS) {
      if (p && p.slug && !seen.has(p.slug)) {
        seen.add(p.slug);
        all.push(p);
      }
    }
    if (storeOnly) {
      return all.sort((a, b) => (Date.parse(b.firstPublishedAt || 0) || 0) - (Date.parse(a.firstPublishedAt || 0) || 0));
    }

    let cursor = null;
    for (let pageIdx = 0; pageIdx < 20; pageIdx += 1) {
      const qs = `/content/posts?limit=100&sort=newest${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""}`;
      const data = await opinlyFetch(qs).catch((e) => ({ __error: e.message }));
      if (!data || data.__nokey || data.__error || !Array.isArray(data.data) || data.data.length === 0) {
        break;
      }
      for (const p of data.data) {
        if (p && p.slug && !seen.has(p.slug)) {
          seen.add(p.slug);
          all.push(p);
        }
      }
      const next =
        data.next_cursor ||
        data.nextCursor ||
        (data.pagination && (data.pagination.next_cursor || data.pagination.nextCursor)) ||
        (data.meta && (data.meta.next_cursor || data.meta.nextCursor)) ||
        null;
      if (!next || seen.has(`__cursor:${next}`)) break;
      seen.add(`__cursor:${next}`);
      cursor = next;
    }
    return all.sort((a, b) => (Date.parse(b.firstPublishedAt || 0) || 0) - (Date.parse(a.firstPublishedAt || 0) || 0));
  });
}

const SITEMAP_BILINGUAL_PAIRS = [
  ["/", "/he/", "1.0"],
  ["/plans.html", "/he/plans.html", "0.9"],
  ["/showcases.html", "/he/showcases.html", "0.9"],
  ["/services/ai-powered-systems.html", "/he/services/ai-powered-systems.html", "0.9"],
  ["/services/api-integration.html", "/he/services/api-integration.html", "0.9"],
  ["/services/process-automation.html", "/he/services/process-automation.html", "0.9"],
  ["/services/document-generation.html", "/he/services/document-generation.html", "0.9"],
  ["/services/data-dashboards.html", "/he/services/data-dashboards.html", "0.9"],
  ["/services/web-development.html", "/he/services/web-development.html", "0.9"],
  ["/blog", "/he/blog", "0.85"],
  ["/about-me.html", "/he/about-me.html", "0.8"],
  ["/why-automation.html", "/he/why-automation.html", "0.8"],
  ["/showcase-chic-stays-command-center.html", "/he/showcase-chic-stays-command-center.html", "0.85"],
  ["/showcase-fbs-erp-automation.html", "/he/showcase-fbs-erp-automation.html", "0.8"],
  ["/showcase-dr-anat-fallon.html", "/he/showcase-dr-anat-fallon.html", "0.8"],
  ["/showcase-dreamcoach.html", "/he/showcase-dreamcoach.html", "0.85"],
  ["/showcase-power-automate.html", "/he/showcase-power-automate.html", "0.75"],
  ["/showcase-retail-data-platform.html", "/he/showcase-retail-data-platform.html", "0.75"],
  ["/showcase-job-post-pro.html", "/he/showcase-job-post-pro.html", "0.75"],
  ["/showcase2.html", "/he/showcase2.html", "0.75"],
];

const SITEMAP_SINGLE_URLS = [
  ["/automation-playground.html", "0.7"],
  ["/docs", "0.65"],
  ["/mcp", "0.6"],
  ["/sdk", "0.6"],
];

const STATIC_LASTMOD = "2026-12-22";

function isoDateOnly(raw) {
  if (!raw) return new Date().toISOString().slice(0, 10);
  try {
    const d = new Date(raw);
    return Number.isNaN(d.getTime()) ? new Date().toISOString().slice(0, 10) : d.toISOString().slice(0, 10);
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

async function renderSitemap() {
  const posts = await fetchAllPosts().catch(() => []);
  const today = STATIC_LASTMOD;
  const urls = [];

  for (const [enPath, hePath, priority] of SITEMAP_BILINGUAL_PAIRS) {
    const enUrl = `${SITE}${enPath}`;
    const heUrl = `${SITE}${hePath}`;
    const xhtml = `
    <xhtml:link rel="alternate" hreflang="en" href="${esc(enUrl)}"/>
    <xhtml:link rel="alternate" hreflang="he" href="${esc(heUrl)}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${esc(enUrl)}"/>`;
    urls.push(`  <url>
    <loc>${esc(enUrl)}</loc>${xhtml}
    <lastmod>${today}</lastmod>
    <priority>${priority}</priority>
  </url>`);
    urls.push(`  <url>
    <loc>${esc(heUrl)}</loc>${xhtml}
    <lastmod>${today}</lastmod>
    <priority>${priority}</priority>
  </url>`);
  }

  for (const [singlePath, priority] of SITEMAP_SINGLE_URLS) {
    urls.push(`  <url>
    <loc>${esc(`${SITE}${singlePath}`)}</loc>
    <lastmod>${today}</lastmod>
    <priority>${priority}</priority>
  </url>`);
  }

  for (const p of posts) {
    if (!p || !p.slug) continue;
    const loc = `${SITE}/blog/${encodeURIComponent(p.slug)}`;
    const lastmod = isoDateOnly(p.modifiedAt || p.updatedAt || p.firstPublishedAt);
    urls.push(`  <url>
    <loc>${esc(loc)}</loc>
    <lastmod>${lastmod}</lastmod>
    <priority>0.75</priority>
  </url>`);
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>`;
}

function imageUrl(file) {
  if (!file || !file.fileKey) return null;
  if (/^https:\/\//i.test(file.fileKey)) return file.fileKey;
  const ns = process.env.OPINLY_CDN_NAMESPACE || "";
  return ns ? `https://cdn.opinly.ai/${ns}/${file.fileKey}` : null;
}

// ---- XSS hygiene: escape every CMS-sourced string; allowlist-render Tiptap JSON ----
function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeUrl(u) {
  const s = String(u ?? "");
  return /^https:\/\//i.test(s) || s.startsWith("/") ? s : "";
}

function renderMarks(text, marks) {
  let out = esc(text);
  for (const m of marks || []) {
    if (m.type === "bold") out = `<strong>${out}</strong>`;
    else if (m.type === "italic") out = `<em>${out}</em>`;
    else if (m.type === "strike") out = `<s>${out}</s>`;
    else if (m.type === "code") out = `<code>${out}</code>`;
    else if (m.type === "link") {
      const href = safeUrl(m.attrs && m.attrs.href);
      out = href ? `<a href="${esc(href)}" rel="noopener">${out}</a>` : out;
    }
  }
  return out;
}

function renderNode(node) {
  if (!node || typeof node !== "object") return "";
  const kids = (node.content || []).map(renderNode).join("");
  switch (node.type) {
    case "doc":
      return kids;
    case "paragraph":
      return kids.trim() ? `<p>${kids}</p>` : "";
    case "heading": {
      // Strictly demote any inner H1 in CMS content to H2 so each page has exactly one H1
      const lvl = Math.min(4, Math.max(2, (node.attrs && node.attrs.level) || 2));
      return `<h${lvl}>${kids}</h${lvl}>`;
    }
    case "text":
      return renderMarks(node.text || "", node.marks);
    case "hardBreak":
      return "<br>";
    case "bulletList":
      return `<ul>${kids}</ul>`;
    case "orderedList":
      return `<ol>${kids}</ol>`;
    case "listItem":
      return `<li>${kids}</li>`;
    case "blockquote":
      return `<blockquote>${kids}</blockquote>`;
    case "codeBlock":
      return `<pre><code>${kids}</code></pre>`;
    case "horizontalRule":
      return "<hr>";
    case "table":
      return `<div class="table-wrap"><table>${kids}</table></div>`;
    case "tableRow":
      return `<tr>${kids}</tr>`;
    case "tableCell":
      return `<td>${kids}</td>`;
    case "tableHeader":
      return `<th>${kids}</th>`;
    case "image": {
      const src = safeUrl((node.attrs && node.attrs.src) || imageUrl(node.attrs) || "");
      if (!src) return "";
      const alt = esc((node.attrs && node.attrs.alt) || "");
      return `<figure><img src="${esc(src)}" alt="${alt}" loading="lazy"></figure>`;
    }
    default:
      return kids;
  }
}

function renderContent(tiptap) {
  try {
    return renderNode(tiptap);
  } catch {
    return "";
  }
}

const HEBREW_RE = /[\u0590-\u05FF]/;
function isHebrew(...texts) {
  return texts.some((t) => typeof t === "string" && HEBREW_RE.test(t));
}

const SERVICE_CATALOG = [
  {
    slug: "ai-powered-systems.html",
    keywords: /ai|agent|llm|gpt|claude|gemini|whatsapp|וואטסאפ|סוכן|סוכני|בינה מלאכותית/i,
    enTitle: "Custom AI Agents & LLM Systems",
    enDesc: "Production OpenAI, Claude & Gemini agents wired into your emails, PDFs, WhatsApp, and ERP.",
    heTitle: "פיתוח סוכני AI ומערכות LLM",
    heDesc: "סוכני AI לעסקים שמפענחים מיילים, מסמכי PDF והודעות וואטסאפ ומבצעים פעולות במערכות העסק.",
  },
  {
    slug: "api-integration.html",
    keywords: /crm|erp|api|priority|פריוריטי|חשבשבת|monday|hubspot|אינטגרצ|חיבור|סנכרון/i,
    enTitle: "ERP, CRM & Custom API Integration",
    enDesc: "Resilient two-way REST & webhook integrations connecting CRM, ERP, billing, and commerce.",
    heTitle: "אינטגרציות API,‏ ERP ו־CRM",
    heDesc: "חיבור דו־כיווני אמין בין פריוריטי, חשבשבת, Monday.com,‏ HubSpot, וואטסאפ ומערכות סליקה.",
  },
  {
    slug: "process-automation.html",
    keywords: /workflow|process|power automate|make|n8n|zapier|apps script|תהליך|תהליכים|אוטומציה|ספק|diy/i,
    enTitle: "Business Process & Workflow Automation",
    enDesc: "End-to-end orchestration across Power Automate, Google Apps Script, n8n, Make, and cloud code.",
    heTitle: "אוטומציה לעסקים וייעול תהליכים",
    heDesc: "מומחה Power Automate,‏ Google Apps Script,‏ Make ו־n8n לחיסכון של עשרות שעות עבודה בשבוע.",
  },
  {
    slug: "document-generation.html",
    keywords: /invoice|quote|proposal|pdf|document|contract|חשבוני|הצעות מחיר|מסמכ|חוזים/i,
    enTitle: "Automated Proposals, Contracts & Invoices",
    enDesc: "Generate pixel-perfect PDF quotes, e-signature contracts, and ERP invoices in seconds.",
    heTitle: "אוטומציית מסמכים, הצעות מחיר וחשבוניות",
    heDesc: "הפקה אוטומטית של הצעות מחיר ב־PDF, חוזים לחתימה דיגיטלית וחשבוניות מס מתוך ה־CRM וה־ERP.",
  },
  {
    slug: "data-dashboards.html",
    keywords: /roi|dashboard|bi|bigquery|data|analytics|cost|דשבורד|דוחות|נתונים|עלות|רווח/i,
    enTitle: "Executive BI Dashboards & BigQuery",
    enDesc: "Replace manual spreadsheet reporting with live BigQuery & executive KPI command centers.",
    heTitle: "בניית דשבורד ניהולי ואוטומציית BI",
    heDesc: "איחוד נתוני מכירות, גבייה וקמפיינים למסך הנהלה חי ב־BigQuery,‏ Looker Studio או פורטל מותאם.",
  },
  {
    slug: "web-development.html",
    keywords: /portal|web|site|lead|לידים|אתר|פורטל/i,
    enTitle: "Custom Portals & Showcase Websites",
    enDesc: "High-converting brand websites, client portals, and internal tools with built-in SEO & CRM sync.",
    heTitle: "בניית אתרי תדמית פרימיום ופורטל לקוחות",
    heDesc: "פיתוח פורטלים עסקיים ואתרי תדמית מהירים עם SEO טכני מובנה וחיבור אוטומטי ל־CRM ולוואטסאפ.",
  },
];

function matchServicesForPost(text, he, count = 3) {
  const scored = SERVICE_CATALOG.map((svc, idx) => ({
    svc,
    score: (svc.keywords.test(text) ? 10 : 0) - idx * 0.1,
  })).sort((a, b) => b.score - a.score);
  const base = he ? "/he/services/" : "/services/";
  return scored.slice(0, count).map(({ svc }) => ({
    href: `${base}${svc.slug}`,
    title: he ? svc.heTitle : svc.enTitle,
    desc: he ? svc.heDesc : svc.enDesc,
  }));
}

function fmtDate(iso, he) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString(he ? "he-IL" : "en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return "";
  }
}

function pageShell({
  title,
  description,
  canonical,
  ogType = "website",
  ogImage,
  hreflangEn,
  hreflangHe,
  langToggleHref,
  jsonLd,
  body,
  he,
}) {
  const ogImg = ogImage || `${SITE}/logos/og-image.png`;
  const arrow = he ? "←" : "→";
  const hreflangTags =
    hreflangEn && hreflangHe
      ? `  <link rel="alternate" hreflang="en" href="${esc(hreflangEn)}">
  <link rel="alternate" hreflang="he" href="${esc(hreflangHe)}">
  <link rel="alternate" hreflang="x-default" href="${esc(hreflangEn)}">`
      : "";

  const headerHtml = he
    ? `  <header class="top-bar">
    <a href="/he/" class="brand-link" aria-label="ABM — דף הבית">
      <img src="/abm_logo.svg" alt="ABM — Automation by Meir" class="abm-brand-img" width="116" height="48">
    </a>
    <nav class="primary-nav" aria-label="ניווט ראשי">
      <a href="/he/showcases.html">תיקי עבודות</a>
      <a href="/he/plans.html">תוכניות ומחירים</a>
      <a href="/he/#services">שירותים</a>
      <a href="/he/about-me.html">אודות</a>
      <a href="/he/blog" aria-current="page">בלוג</a>
      <a href="/he/#contact">יצירת קשר</a>
    </nav>
    <div class="header-actions">
      <a href="${esc(langToggleHref || "/blog")}" class="lang-pill" lang="en" hreflang="en" aria-label="English">EN</a>
      <a href="/he/#contact" class="header-cta">שיחת ייעוץ חינם</a>
      <button type="button" id="drawer-open" class="drawer-trigger" aria-label="פתיחת תפריט" aria-expanded="false" aria-controls="site-drawer">
        <span class="drawer-trigger-label">תפריט</span>
        <span class="burger-lines" aria-hidden="true"><span></span><span></span></span>
      </button>
    </div>
  </header>

  <dialog class="Drawer" id="site-drawer" aria-label="תפריט ניווט">
    <div class="Drawer-scroller">
      <nav class="Drawer-sheet" aria-label="ניווט מלא">
        <div>
          <div class="drawer-top">
            <img src="/abm_logo.svg" alt="ABM" class="abm-brand-img" width="96" height="40">
            <button type="button" id="drawer-close" class="drawer-close-btn" aria-label="סגירת תפריט" autofocus>✕</button>
          </div>
          <div class="drawer-nav-groups">
            <div>
              <div class="drawer-group-label">שירותי ליבה</div>
              <ul class="drawer-links">
                <li><a href="/he/services/ai-powered-systems.html">פיתוח סוכני AI ומערכות LLM <span>←</span></a></li>
                <li><a href="/he/services/api-integration.html">אינטגרציות API,‏ ERP ו־CRM <span>←</span></a></li>
                <li><a href="/he/services/process-automation.html">אוטומציה של תהליכים עסקיים <span>←</span></a></li>
                <li><a href="/he/services/document-generation.html">אוטומציית מסמכים והצעות מחיר <span>←</span></a></li>
                <li><a href="/he/services/data-dashboards.html">בניית דשבורדים ו־BI ניהולי <span>←</span></a></li>
                <li><a href="/he/services/web-development.html">פיתוח פורטלים ואתרי תדמית <span>←</span></a></li>
              </ul>
            </div>
            <div>
              <div class="drawer-group-label">ניווט באתר</div>
              <ul class="drawer-links drawer-sublinks">
                <li><a href="/he/">דף הבית</a></li>
                <li><a href="/he/showcases.html">תיקי עבודות</a></li>
                <li><a href="/he/plans.html">תוכניות ומחירים</a></li>
                <li><a href="/he/about-me.html">אודות מאיר הורביץ</a></li>
                <li><a href="/he/blog" aria-current="page">בלוג בעברית</a></li>
                <li><a href="/blog" lang="en">English Blog</a></li>
                <li><a href="/he/#contact">תיאום שיחת ייעוץ חינם</a></li>
              </ul>
            </div>
          </div>
        </div>
        <div class="drawer-footer">
          <a href="mailto:service@automationbymeir.com" style="color:var(--brand-mint);">service@automationbymeir.com</a>
          <a href="https://wa.me/972544639636" target="_blank" rel="noopener noreferrer" style="color:#6DFF9E;" dir="ltr">WhatsApp · +972-54-463-9636 ↗</a>
        </div>
      </nav>
    </div>
  </dialog>`
    : `  <header class="top-bar">
    <a href="/" class="brand-link" aria-label="ABM — Automation by Meir Home">
      <img src="/abm_logo.svg" alt="ABM — Automation by Meir" class="abm-brand-img" width="116" height="48">
    </a>
    <nav class="primary-nav" aria-label="Primary">
      <a href="/showcases.html">Showcases</a>
      <a href="/plans.html">Plans</a>
      <a href="/#services">Services</a>
      <a href="/about-me.html">About</a>
      <a href="/blog" aria-current="page">Blog</a>
      <a href="/#contact">Contact</a>
    </nav>
    <div class="header-actions">
      <a href="${esc(langToggleHref || "/he/blog")}" class="lang-pill" lang="he" hreflang="he" aria-label="עברית">עב</a>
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
              <div class="drawer-group-label">Core Services</div>
              <ul class="drawer-links">
                <li><a href="/services/ai-powered-systems.html">AI Agents &amp; LLM Systems <span>→</span></a></li>
                <li><a href="/services/api-integration.html">ERP, CRM &amp; API Integration <span>→</span></a></li>
                <li><a href="/services/process-automation.html">Process &amp; Workflow Automation <span>→</span></a></li>
                <li><a href="/services/document-generation.html">Automated Document Pipelines <span>→</span></a></li>
                <li><a href="/services/data-dashboards.html">Executive BI &amp; Data Dashboards <span>→</span></a></li>
                <li><a href="/services/web-development.html">Custom Web Apps &amp; Brand Sites <span>→</span></a></li>
              </ul>
            </div>
            <div>
              <div class="drawer-group-label">Explore ABM</div>
              <ul class="drawer-links drawer-sublinks">
                <li><a href="/">Home</a></li>
                <li><a href="/showcases.html">Showcases &amp; Case Studies</a></li>
                <li><a href="/plans.html">Plans &amp; Fixed Pricing</a></li>
                <li><a href="/about-me.html">About Meir Horwitz</a></li>
                <li><a href="/blog" aria-current="page">English Blog</a></li>
                <li><a href="/he/blog" lang="he">בלוג בעברית</a></li>
                <li><a href="/#contact">Book a Free Consultation</a></li>
              </ul>
            </div>
          </div>
        </div>
        <div class="drawer-footer">
          <a href="mailto:service@automationbymeir.com" style="color:var(--brand-mint);">service@automationbymeir.com</a>
          <a href="https://wa.me/972544639636" target="_blank" rel="noopener noreferrer" style="color:#6DFF9E;">WhatsApp: +972-54-463-9636 ↗</a>
        </div>
      </nav>
    </div>
  </dialog>`;

  const footerHtml = he
    ? `  <footer class="arch-footer">
    <div class="arch-footer-top">
      <a href="/he/" class="brand-link" aria-label="ABM דף הבית">
        <img src="/abm_logo.svg" alt="ABM — Automation by Meir" class="abm-brand-img" width="104" height="44">
      </a>
      <nav class="arch-footer-nav" aria-label="ניווט תחתון">
        <a href="/he/showcases.html">תיקי עבודות</a>
        <a href="/he/plans.html">תוכניות ומחירים</a>
        <a href="/he/about-me.html">אודות מאיר הורביץ</a>
        <a href="/he/blog">בלוג עברית</a>
        <a href="/blog" lang="en">English Blog</a>
        <a href="/" lang="en">English</a>
      </nav>
      <a href="#top" class="back-to-top">חזרה למעלה ↑</a>
    </div>
    <div class="arch-footer-bottom">
      <span>© 2026 ABM — Automation by Meir · מאיר הורביץ. כל הזכויות שמורות.</span>
      <div class="arch-footer-legal">
        <a href="/privacy-policy.html">מדיניות פרטיות</a>
        <a href="/terms.html">תנאי שימוש</a>
      </div>
    </div>
  </footer>`
    : `  <footer class="arch-footer">
    <div class="arch-footer-top">
      <a href="/" class="brand-link" aria-label="ABM Home">
        <img src="/abm_logo.svg" alt="ABM — Automation by Meir" class="abm-brand-img" width="104" height="44">
      </a>
      <nav class="arch-footer-nav" aria-label="Footer">
        <a href="/showcases.html">Showcases</a>
        <a href="/plans.html">Plans &amp; Pricing</a>
        <a href="/about-me.html">About Meir</a>
        <a href="/blog">Blog</a>
        <a href="/docs">API Docs</a>
        <a href="/he/blog" lang="he">בלוג בעברית</a>
      </nav>
      <a href="#top" class="back-to-top">Back to Top ↑</a>
    </div>
    <div class="arch-footer-bottom">
      <span>© 2026 ABM — Automation by Meir. All rights reserved.</span>
      <div class="arch-footer-legal">
        <a href="/privacy-policy.html">Privacy Policy</a>
        <a href="/terms.html">Terms of Service</a>
      </div>
    </div>
  </footer>`;

  return `<!DOCTYPE html>
<html lang="${he ? "he" : "en"}"${he ? ' dir="rtl"' : ""}>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <script src="/analytics.js"></script>
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${esc(canonical)}">
${hreflangTags}
  <link rel="icon" href="/favicon.ico?v=2" sizes="48x48">
  <link rel="icon" type="image/svg+xml" href="/logos/favicon.svg?v=2">
  <link rel="icon" type="image/png" sizes="96x96" href="/logos/favicon-96x96.png?v=2">
  <link rel="icon" type="image/png" sizes="48x48" href="/logos/favicon-48x48.png?v=2">
  <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=2">
  <link rel="manifest" href="/site.webmanifest">
  <link rel="ard" href="${SITE}/.well-known/ard.json" type="application/json">
  <link rel="describedby" href="${SITE}/llms.txt" type="text/plain">
  <meta property="og:type" content="${esc(ogType)}">
  <meta property="og:site_name" content="ABM — Automation by Meir">
  <meta property="og:locale" content="${he ? "he_IL" : "en_US"}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${esc(canonical)}">
  <meta property="og:image" content="${esc(ogImg)}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:ital,wght@0,200..700;1,300..600&family=IBM+Plex+Sans+Hebrew:wght@200;300;400;500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/abm-redesign.css">
  <script src="/webmcp.js" defer></script>
  ${jsonLd ? `<script type="application/ld+json">${jsonLd}</script>` : ""}
  <style>
    ${he ? "body { font-family: 'IBM Plex Sans Hebrew', 'IBM Plex Sans', sans-serif !important; direction: rtl; }" : ""}
    .blog-wrap {
      max-width: 1120px;
      margin: 0 auto;
      padding: clamp(2.5rem, 5vw, 4.5rem) clamp(20px, 6vw, 96px) 5rem;
    }
    .blog-article-wrap {
      max-width: 820px;
      margin: 0 auto;
      padding: clamp(2.25rem, 4.5vw, 4rem) clamp(20px, 5vw, 48px) 5rem;
    }
    .blog-breadcrumb {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.83rem;
      color: #9DA5B4;
      margin-bottom: 1.5rem;
    }
    .blog-breadcrumb a { color: #9DA5B4; text-decoration: none; }
    .blog-breadcrumb a:hover { color: #72FFA3; }
    .blog-lang-tabs {
      display: inline-flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 2rem;
      background: #13151B;
      padding: 6px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.08);
    }
    .blog-lang-tab {
      padding: 8px 18px;
      border-radius: 999px;
      font-size: 0.86rem;
      font-weight: 500;
      text-decoration: none;
      color: #A4A8B6;
      transition: background 0.2s ease, color 0.2s ease;
    }
    .blog-lang-tab.is-active {
      background: #FFFFFF;
      color: #0D0E11;
      font-weight: 600;
    }
    .blog-lang-tab:not(.is-active):hover { color: #72FFA3; }
    .blog-hero h1 {
      font-size: clamp(2rem, 4.4vw, 3.25rem);
      font-weight: 300;
      line-height: 1.15;
      letter-spacing: -0.025em;
      margin: 0 0 0.85rem;
    }
    .blog-hero p.sub {
      color: #A4A8B6;
      font-size: 1.06rem;
      max-width: 680px;
      line-height: 1.65;
      margin: 0 0 2rem;
    }
    .blog-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(310px, 1fr));
      gap: 24px;
    }
    .blog-card {
      background: #13151B;
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 16px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      transition: border-color 0.2s ease, transform 0.2s ease;
    }
    .blog-card:hover {
      border-color: rgba(114, 255, 163, 0.42);
      transform: translateY(-3px);
    }
    .blog-card img {
      width: 100%;
      aspect-ratio: 16/9;
      object-fit: cover;
      display: block;
      background: #191C24;
    }
    .blog-card-body {
      padding: 20px 22px 24px;
      display: flex;
      flex-direction: column;
      flex: 1;
    }
    .blog-meta {
      color: #8E97A8;
      font-size: 0.82rem;
      margin-bottom: 10px;
    }
    .blog-card h2 {
      margin: 0 0 10px;
      font-size: 1.2rem;
      line-height: 1.38;
      font-weight: 600;
    }
    .blog-card h2 a { color: #F3F5F8; text-decoration: none; }
    .blog-card h2 a:hover { color: #72FFA3; }
    .blog-card p {
      color: #B4BCCB;
      font-size: 0.92rem;
      line-height: 1.6;
      margin: 0 0 16px;
      flex: 1;
    }
    .blog-read-more {
      font-size: 0.85rem;
      font-weight: 500;
      color: #72FFA3;
      text-decoration: none;
    }
    article.blog-post h1 {
      font-size: clamp(1.9rem, 3.8vw, 2.75rem);
      line-height: 1.22;
      font-weight: 400;
      letter-spacing: -0.02em;
      margin: 0 0 14px;
    }
    article.blog-post img.hero {
      width: 100%;
      border-radius: 16px;
      margin: 24px 0 32px;
      border: 1px solid rgba(255, 255, 255, 0.08);
    }
    article.blog-post .content {
      line-height: 1.82;
      color: #E2E6EF;
      font-size: 1.06rem;
    }
    article.blog-post .content h2 {
      margin-top: 2.5rem;
      margin-bottom: 0.85rem;
      font-size: 1.55rem;
      font-weight: 500;
      color: #FFFFFF;
    }
    article.blog-post .content h3 {
      margin-top: 1.9rem;
      margin-bottom: 0.65rem;
      font-size: 1.24rem;
      font-weight: 600;
      color: #F3F5F8;
    }
    article.blog-post .content a { color: #72FFA3; }
    article.blog-post .content pre {
      background: #13151B;
      border: 1px solid rgba(255, 255, 255, 0.1);
      padding: 16px 18px;
      border-radius: 12px;
      overflow-x: auto;
      direction: ltr;
      text-align: left;
    }
    article.blog-post .content code {
      background: #191C24;
      color: #72FFA3;
      padding: 2px 6px;
      border-radius: 6px;
      font-size: 0.92em;
    }
    article.blog-post .content pre code { padding: 0; background: none; color: #E2E6EF; }
    article.blog-post .content blockquote {
      border-inline-start: 3px solid #34B1FF;
      background: rgba(52, 177, 255, 0.06);
      border-radius: 0 12px 12px 0;
      margin: 26px 0;
      padding: 14px 20px;
      color: #D0D7E4;
    }
    .table-wrap { overflow-x: auto; margin: 24px 0; }
    article.blog-post .content table {
      border-collapse: collapse;
      width: 100%;
      font-size: 0.94rem;
    }
    article.blog-post .content th,
    article.blog-post .content td {
      border: 1px solid rgba(255, 255, 255, 0.12);
      padding: 10px 14px;
      text-align: start;
    }
    article.blog-post .content th { background: #191C24; color: #FFFFFF; }
    article.blog-post .content th p,
    article.blog-post .content td p { margin: 0; }
    .post-author-card {
      display: flex;
      align-items: center;
      gap: 16px;
      background: #13151B;
      border: 1px solid rgba(255, 255, 255, 0.09);
      border-radius: 16px;
      padding: 20px 22px;
      margin-top: 44px;
    }
    .post-author-card img {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      object-fit: cover;
      border: 2px solid rgba(114, 255, 163, 0.4);
      flex-shrink: 0;
    }
    .post-services-box {
      margin-top: 40px;
      padding: 28px;
      background: #13151B;
      border: 1px solid rgba(52, 177, 255, 0.24);
      border-radius: 18px;
    }
    .post-services-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 14px;
      margin-top: 16px;
    }
    .post-service-link {
      display: block;
      background: #0D0E11;
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 12px;
      padding: 16px;
      text-decoration: none;
      color: #F3F5F8;
      transition: border-color 0.2s ease;
    }
    .post-service-link:hover { border-color: #72FFA3; }
    .post-service-link strong { display: block; font-size: 0.96rem; margin-bottom: 6px; color: #72FFA3; }
    .post-service-link span { display: block; font-size: 0.84rem; color: #A4A8B6; line-height: 1.5; }
    .blog-pagination {
      display: flex;
      justify-content: center;
      gap: 10px;
      margin-top: 36px;
      flex-wrap: wrap;
    }
    .blog-page-link {
      padding: 8px 16px;
      border-radius: 999px;
      background: #13151B;
      border: 1px solid rgba(255, 255, 255, 0.1);
      color: #F3F5F8;
      text-decoration: none;
      font-size: 0.88rem;
    }
    .blog-page-link.is-active { background: #72FFA3; color: #0D0E11; font-weight: 600; }
    .empty {
      color: #A4A8B6;
      background: #13151B;
      border: 1px dashed rgba(255, 255, 255, 0.15);
      border-radius: 16px;
      padding: 48px 24px;
      text-align: center;
    }
  </style>
</head>
<body id="top">
${headerHtml}
  <main>${body}</main>
${footerHtml}
  <script type="module" src="/abm-redesign.js"></script>
</body>
</html>`;
}

async function renderIndex({ he, pageNum = 1, storeOnly = false }) {
  const allPosts = await fetchAllPosts(storeOnly).catch(() => []);
  const hePosts = allPosts.filter((p) => isHebrew(p.title, p.description));
  const enPosts = allPosts.filter((p) => !isHebrew(p.title, p.description));
  const activeList = he ? hePosts : enPosts;

  const totalPages = Math.max(1, Math.ceil(activeList.length / POSTS_PER_PAGE));
  const safePage = Math.min(totalPages, Math.max(1, pageNum));
  const slice = activeList.slice((safePage - 1) * POSTS_PER_PAGE, safePage * POSTS_PER_PAGE);

  const basePath = he ? "/he/blog" : "/blog";
  const canonical = safePage > 1 ? `${SITE}${basePath}?page=${safePage}` : `${SITE}${basePath}`;

  const title = he
    ? "בלוג אוטומציה לעסקים, סוכני AI ואינטגרציות ERP | ABM — מאיר הורביץ"
    : "AI Agents, ERP & Workflow Automation Blog | ABM — Meir Horwitz";
  const description = he
    ? "מדריכים מעשיים, ניתוחי עלות-תועלת (ROI) וארכיטקטורת מערכות לעסקים בישראל: פיתוח סוכני AI, חיבורי CRM ו-ERP, אוטומציית וואטסאפ וחשבוניות."
    : "Practical engineering guides and ROI breakdowns on custom AI agents, ERP & CRM integrations, Power Automate, Apps Script, and workflow automation.";

  const h1 = he
    ? "בלוג אוטומציה עסקית, סוכני AI ואינטגרציות"
    : "AI & Workflow Automation Engineering Insights";

  const arrow = he ? "←" : "→";
  const cards = slice
    .map((p) => {
      const img = imageUrl(p.titleFile);
      return `<article class="blog-card">
        ${
          img
            ? `<a href="/blog/${esc(p.slug)}"><img src="${esc(img)}" alt="${esc((p.titleFile && p.titleFile.altText) || p.title)}" loading="lazy"></a>`
            : ""
        }
        <div class="blog-card-body">
          <div class="blog-meta">${esc(fmtDate(p.firstPublishedAt, he))}${p.category ? " · " + esc(p.category.name) : ""}</div>
          <h2><a href="/blog/${esc(p.slug)}">${esc(p.title)}</a></h2>
          <p>${esc(p.description || "")}</p>
          <a href="/blog/${esc(p.slug)}" class="blog-read-more">${he ? "לקריאת המאמר המלא" : "Read Article"} ${arrow}</a>
        </div>
      </article>`;
    })
    .join("");

  let paginationHtml = "";
  if (totalPages > 1) {
    const links = [];
    for (let i = 1; i <= totalPages; i += 1) {
      const href = i === 1 ? basePath : `${basePath}?page=${i}`;
      links.push(
        `<a class="blog-page-link${i === safePage ? " is-active" : ""}" href="${href}">${i}</a>`
      );
    }
    paginationHtml = `<nav class="blog-pagination" aria-label="${he ? "דפדוף במאמרים" : "Blog pagination"}">${links.join("")}</nav>`;
  }

  const servicePills = SERVICE_CATALOG.map((svc) => {
    const sHref = `${he ? "/he/services/" : "/services/"}${svc.slug}`;
    const sLabel = he ? svc.heTitle : svc.enTitle;
    return `<a href="${sHref}" class="text-link" style="padding:8px 14px;background:#13151B;border:1px solid rgba(255,255,255,0.09);border-radius:999px;font-size:0.84rem;">${esc(sLabel)} ${arrow}</a>`;
  }).join("");

  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Blog",
        "@id": `${SITE}${basePath}#blog`,
        "name": title,
        "description": description,
        "url": `${SITE}${basePath}`,
        "inLanguage": he ? "he-IL" : "en-US",
        "publisher": {
          "@type": "Organization",
          "@id": `${SITE}/#organization`,
          "name": "ABM — Automation by Meir",
          "url": `${SITE}${he ? "/he/" : "/"}`,
        },
      },
      {
        "@type": "BreadcrumbList",
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": he ? "דף הבית" : "Home",
            "item": `${SITE}${he ? "/he/" : "/"}`,
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": he ? "בלוג אוטומציה ו-AI" : "Blog",
            "item": `${SITE}${basePath}`,
          },
        ],
      },
    ],
  }).replace(/</g, "\\u003c");

  const body = `<div class="blog-wrap">
    <nav class="blog-breadcrumb" aria-label="${he ? "פירורי לחם" : "Breadcrumb"}">
      <a href="${he ? "/he/" : "/"}">${he ? "דף הבית" : "Home"}</a>
      <span aria-hidden="true">/</span>
      <span aria-current="page">${he ? "בלוג" : "Blog"}</span>
    </nav>

    <div class="blog-hero">
      <div class="eyebrow">${he ? "ABM · מאמרים ומדריכים מעשיים" : "ABM · Engineering & ROI Guides"}</div>
      <h1>${esc(h1)}</h1>
      <p class="sub">${esc(description)}</p>
      <div class="blog-lang-tabs" role="navigation" aria-label="${he ? "בחירת שפת מאמרים" : "Article language filter"}">
        <a href="/he/blog" class="blog-lang-tab${he ? " is-active" : ""}" lang="he">מאמרים בעברית (${hePosts.length})</a>
        <a href="/blog" class="blog-lang-tab${!he ? " is-active" : ""}" lang="en">English Articles (${enPosts.length})</a>
      </div>
    </div>

    ${
      slice.length
        ? `<div class="blog-grid">${cards}</div>${paginationHtml}`
        : `<div class="empty"><p>${he ? "מאמרים חדשים עולים בקרוב." : "New articles are on the way."}</p></div>`
    }

    <section style="margin-top:56px;padding-top:36px;border-top:1px solid rgba(255,255,255,0.08);">
      <div class="eyebrow">${he ? "שירותי ABM" : "Explore ABM Capabilities"}</div>
      <h2 style="font-size:1.45rem;font-weight:400;margin:6px 0 16px;">${
        he ? "מחפשים ליישם אוטומציה או סוכן AI בעסק שלכם?" : "Ready to implement automation in your business?"
      }</h2>
      <div style="display:flex;flex-wrap:wrap;gap:10px;">${servicePills}</div>
    </section>
  </div>`;

  return pageShell({
    title,
    description,
    canonical,
    hreflangEn: `${SITE}/blog`,
    hreflangHe: `${SITE}/he/blog`,
    langToggleHref: he ? "/blog" : "/he/blog",
    jsonLd,
    body,
    he,
  });
}

async function renderPost(slug, storeOnly = false) {
  const builtin = HEBREW_CORNERSTONE_POSTS.find((p) => p.slug === slug) || null;
  const post = await cached(`post${storeOnly ? ":store" : ""}:${slug}`, CACHE_TTL_MS, () =>
    storePost(slug, storeOnly ? "blogPostsStaging" : "blogPosts")
      .catch((e) => {
        console.error("firestore post read failed, falling back", e.message);
        return null;
      })
      .then((r) => r || builtin || (storeOnly ? null : opinlyFetch(`/content/post?slug=${encodeURIComponent(slug)}`)))
      .catch((e) => builtin || ({ __error: e.message }))
  );
  if (!post || post.__nokey || post.__error || !post.slug) return null;

  const hero = imageUrl(post.titleFile);
  const contentHtml =
    typeof post.contentHtml === "string" && post.contentHtml
      ? post.contentHtml
      : renderContent(post.content);
  const he = isHebrew(post.title, post.metaDescription || post.description);
  const arrow = he ? "←" : "→";
  const blogHubHref = he ? "/he/blog" : "/blog";
  const homeHref = he ? "/he/" : "/";
  const aboutHref = he ? "/he/about-me.html" : "/about-me.html";
  const contactHref = he ? "/he/#contact" : "/#contact";
  const plansHref = he ? "/he/plans.html" : "/plans.html";

  const validFaqs = Array.isArray(post.faqs)
    ? post.faqs.filter((f) => f && f.question && f.answer)
    : [];

  const faqHtml = validFaqs.length
    ? `<section id="faq" style="margin-top:44px;">
        <div class="eyebrow">${he ? "שאלות נפוצות" : "FAQ"}</div>
        <h2 style="font-size:1.5rem;font-weight:500;margin:6px 0 18px;">${
          he ? "שאלות ותשובות מרכזיות" : "Frequently Asked Questions"
        }</h2>
        <div class="accordion">
          ${validFaqs
            .map(
              (f, idx) =>
                `<details${idx === 0 ? " open" : ""}><summary>${esc(f.question)}</summary><p class="faq-answer">${esc(f.answer)}</p></details>`
            )
            .join("")}
        </div>
      </section>`
    : "";

  const matchedServices = matchServicesForPost(
    `${post.title || ""} ${post.metaDescription || post.description || ""}`,
    he,
    3
  );
  const serviceCardsHtml = matchedServices
    .map(
      (s) => `<a href="${s.href}" class="post-service-link">
        <strong>${esc(s.title)} ${arrow}</strong>
        <span>${esc(s.desc)}</span>
      </a>`
    )
    .join("");

  // Also link 2 related articles in the same language for crawl depth
  const allPosts = await fetchAllPosts(storeOnly).catch(() => []);
  const siblingPosts = allPosts
    .filter((p) => p.slug !== post.slug && isHebrew(p.title, p.description) === he)
    .slice(0, 2);
  const relatedPostsHtml = siblingPosts.length
    ? `<section style="margin-top:36px;">
        <h2 style="font-size:1.25rem;font-weight:500;margin:0 0 14px;">${
          he ? "מאמרים נוספים שיעניינו אתכם" : "Related Engineering Articles"
        }</h2>
        <div class="post-services-grid">
          ${siblingPosts
            .map(
              (rp) => `<a href="/blog/${esc(rp.slug)}" class="post-service-link">
                <strong>${esc(rp.title)} ${arrow}</strong>
                <span>${esc((rp.description || "").slice(0, 130))}</span>
              </a>`
            )
            .join("")}
        </div>
      </section>`
    : "";

  const authorName = he ? "מאיר הורביץ" : (post.author && post.author.name) || "Meir Horwitz";
  const graph = [
    {
      "@type": "BlogPosting",
      "@id": `${SITE}/blog/${post.slug}#article`,
      "headline": post.title,
      "description": post.metaDescription || post.description || "",
      "inLanguage": he ? "he-IL" : "en-US",
      "datePublished": post.firstPublishedAt,
      "dateModified": post.modifiedAt || post.firstPublishedAt,
      "author": {
        "@type": "Person",
        "@id": `${SITE}${aboutHref}#meir`,
        "name": authorName,
        "url": `${SITE}${aboutHref}`,
        "sameAs": [
          "https://www.linkedin.com/in/meir-horwitz/",
          "https://github.com/automationbymeir",
        ],
      },
      "publisher": {
        "@type": "Organization",
        "@id": `${SITE}/#organization`,
        "name": "ABM — Automation by Meir",
        "url": `${SITE}${homeHref}`,
        "logo": {
          "@type": "ImageObject",
          "url": `${SITE}/logos/favicon-512x512.png`,
        },
      },
      "image": hero || `${SITE}/logos/og-image.png`,
      "mainEntityOfPage": `${SITE}/blog/${post.slug}`,
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": he ? "דף הבית" : "Home",
          "item": `${SITE}${homeHref}`,
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": he ? "בלוג" : "Blog",
          "item": `${SITE}${blogHubHref}`,
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": post.title,
          "item": `${SITE}/blog/${post.slug}`,
        },
      ],
    },
  ];

  if (validFaqs.length) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${SITE}/blog/${post.slug}#faq`,
      "mainEntity": validFaqs.map((f) => ({
        "@type": "Question",
        "name": f.question,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": f.answer,
        },
      })),
    });
  }

  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": graph,
  }).replace(/</g, "\\u003c");

  const body = `<div class="blog-article-wrap">
    <nav class="blog-breadcrumb" aria-label="${he ? "פירורי לחם" : "Breadcrumb"}">
      <a href="${homeHref}">${he ? "דף הבית" : "Home"}</a>
      <span aria-hidden="true">/</span>
      <a href="${blogHubHref}">${he ? "בלוג" : "Blog"}</a>
      <span aria-hidden="true">/</span>
      <span aria-current="page">${esc(post.title)}</span>
    </nav>

    <article class="blog-post">
      <h1>${esc(post.title)}</h1>
      <div class="blog-meta">
        ${esc(fmtDate(post.firstPublishedAt, he))} · <a href="${aboutHref}" style="color:#72FFA3;text-decoration:none;">${esc(authorName)}</a>${
          post.category ? " · " + esc(post.category.name) : ""
        }
      </div>
      ${
        hero
          ? `<img class="hero" src="${esc(hero)}" alt="${esc((post.titleFile && post.titleFile.altText) || post.title)}">`
          : ""
      }
      <div class="content">${contentHtml}</div>
      ${faqHtml}

      <aside class="post-author-card" aria-label="${he ? "אודות המחבר" : "About the author"}">
        <img src="/profile.jpeg" alt="${esc(authorName)}" width="60" height="60" loading="lazy">
        <div>
          <strong style="display:block;font-size:1rem;margin-bottom:4px;">
            <a href="${aboutHref}" style="color:#FFFFFF;text-decoration:none;">${esc(authorName)}</a>
          </strong>
          <span style="display:block;font-size:0.88rem;color:#A4A8B6;line-height:1.55;">
            ${
              he
                ? "מייסד וארכיטקט אוטומציה ו־AI ראשי ב־ABM. יותר מ־8 שנות ניסיון בתכנון ופיתוח סוכני AI, חיבורי ERP/CRM ומערכות ענן לעסקים במחיר פיקס."
                : "Founder & Principal Automation Architect at ABM. 8+ years engineering custom AI agents, ERP/CRM integrations, and cloud workflows at fixed upfront pricing."
            }
          </span>
        </div>
      </aside>

      <section class="post-services-box" aria-label="${he ? "שירותים קשורים" : "Related ABM Services"}">
        <div class="eyebrow">${he ? "יישום בעסק שלכם" : "Turn Insight Into Production"}</div>
        <h2 style="font-size:1.38rem;font-weight:500;margin:6px 0 8px;">${
          he
            ? "רוצים לבנות מערכת כזו בעסק שלכם — במחיר פיקס ובעלות מלאה על הקוד?"
            : "Want this workflow engineered for your business at a locked fixed price?"
        }</h2>
        <p style="color:#B4BCCB;font-size:0.94rem;margin:0 0 16px;line-height:1.6;">
          ${
            he
              ? "תאמו שיחת אפיון חינם של 30 דקות ישירות עם מאיר הורביץ או עיינו בדפי השירות הרלוונטיים:"
              : "Book a free 30-minute architecture call directly with Meir Horwitz or explore the relevant ABM service pages:"
          }
        </p>
        <div style="display:flex;flex-wrap:wrap;gap:12px;margin-bottom:18px;">
          <a href="${contactHref}" class="btn-primary" style="text-decoration:none;">${
            he ? "תיאום שיחת ייעוץ חינם (30 דק׳) ←" : "Book Free 30-Min Call →"
          }</a>
          <a href="${plansHref}" class="btn-secondary" style="text-decoration:none;">${
            he ? "מחירון וחבילות פיקס" : "Fixed-Price Plans"
          }</a>
        </div>
        <div class="post-services-grid">${serviceCardsHtml}</div>
      </section>

      ${relatedPostsHtml}
    </article>
  </div>`;

  return pageShell({
    title: post.metaTitle || `${post.title} | ABM — ${he ? "מאיר הורביץ" : "Automation by Meir"}`,
    description: post.metaDescription || post.description || "",
    canonical: `${SITE}/blog/${post.slug}`,
    ogType: "article",
    ogImage: hero,
    langToggleHref: he ? "/blog" : "/he/blog",
    jsonLd,
    body,
    he,
  });
}

const makeBlog = (storeOnly = false) =>
  functions
    .region("us-central1")
    .runWith({ timeoutSeconds: 30, memory: "256MB" })
    .https.onRequest(async (req, res) => {
      const xfHost = String(req.headers?.["x-forwarded-host"] || req.hostname || "")
        .split(",")[0]
        .trim()
        .toLowerCase();
      if (xfHost === "automationbymeir.web.app" || xfHost === "automationbymeir.firebaseapp.com") {
        res.redirect(301, `${SITE}${req.originalUrl || req.url || "/"}`);
        return;
      }

      if (req.path === "/sitemap.xml") {
        res.set("Content-Type", "application/xml; charset=utf-8");
        res.set("Cache-Control", "public, max-age=900");
        res.status(200).send(await renderSitemap());
        return;
      }

      res.set("Cache-Control", "public, max-age=300");
      try {
        const parts = req.path.split("/").filter(Boolean);
        const pageNum = parseInt(String(req.query?.page || "1"), 10) || 1;

        if (parts.length === 1 && parts[0] === "blog") {
          res.status(200).send(await renderIndex({ he: false, pageNum, storeOnly }));
          return;
        }

        if (parts.length === 2 && parts[0] === "he" && parts[1] === "blog") {
          res.status(200).send(await renderIndex({ he: true, pageNum, storeOnly }));
          return;
        }

        if (parts.length === 3 && parts[0] === "he" && parts[1] === "blog") {
          res.redirect(301, `${SITE}/blog/${encodeURIComponent(parts[2])}`);
          return;
        }

        if (parts.length === 2 && parts[0] === "blog") {
          const html = await renderPost(parts[1], storeOnly);
          if (html) {
            res.status(200).send(html);
          } else {
            sendAgentFriendly404(req, res);
          }
          return;
        }

        sendAgentFriendly404(req, res);
      } catch (e) {
        console.error("blog render failed", e);
        const isHePath = req.path.startsWith("/he/");
        res.status(200).send(
          pageShell({
            title: isHePath ? "בלוג אוטומציה ו-AI | ABM" : "Blog | ABM — Automation by Meir",
            description: isHePath
              ? "מדריכים מעשיים על אוטומציה עסקית וסוכני AI."
              : "Practical automation notes from Automation by Meir.",
            canonical: `${SITE}${isHePath ? "/he/blog" : "/blog"}`,
            he: isHePath,
            body: `<div class="blog-wrap"><div class="empty"><p>${
              isHePath ? "המאמרים ייטענו מיד. נסו לרענן בעוד רגע." : "Posts are loading. Please refresh in a moment."
            }</p></div></div>`,
          })
        );
      }
    });

export const blog = makeBlog(false);
export const blogTest = makeBlog(true);
