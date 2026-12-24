// Consent-gated analytics & ad conversion loader (Google Consent Mode v2 + GA4 + Google Ads + Meta + Clarity).
// Optimized for Core Web Vitals (LCP & <200ms INP): yields to Next Paint before booting third-party scripts.
// Compliant with EU/EEA, UK & CH Consent Mode v2 while enabling idle Clarity & GA4 measurement in US/IL/RoW.
(function () {
  try {
    var host = window.location && window.location.hostname;
    if (host === 'automationbymeir.web.app' || host === 'automationbymeir.firebaseapp.com') {
      window.location.replace(
        'https://www.automationbymeir.com' +
          window.location.pathname +
          window.location.search +
          window.location.hash
      );
      return;
    }
  } catch (e) {}

  var CONSENT_KEY = 'abm_cookie_consent';
  var GA4_ID = 'G-D8GQDGVR08';
  var GOOGLE_ADS_ID = 'AW-18002010635';
  var META_PIXEL_ID = '1951179702569411';
  var CLARITY_ID = 'sxaf839npz';
  window.ABM_META_PIXEL_ID = META_PIXEL_ID;

  var googleLoaded = false;
  var metaLoaded = false;
  var clarityLoaded = false;
  var opinlyLoaded = false;

  // Yield past the next browser paint frame so click handlers (e.g. Cookie Accept) achieve <50ms INP
  function afterNextPaint(fn) {
    if (typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(function () {
        setTimeout(fn, 0);
      });
    } else {
      setTimeout(fn, 16);
    }
  }

  // Schedule non-critical observability scripts during browser idle time after window load
  function runWhenIdleAfterLoad(fn, delayMs) {
    var schedule = function () {
      if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(fn, { timeout: delayMs || 2500 });
      } else {
        setTimeout(fn, delayMs || 600);
      }
    };
    if (document.readyState === 'complete') {
      setTimeout(schedule, 120);
    } else {
      window.addEventListener('load', function () {
        setTimeout(schedule, 180);
      }, { once: true });
    }
  }

  // Initialize dataLayer & gtag queue immediately for Google Consent Mode v2
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  var savedConsent = null;
  try { savedConsent = localStorage.getItem(CONSENT_KEY); } catch (e) {}

  // EEA + UK + CH strict default: denied until explicit accept.
  var EEA_UK_REGIONS = [
    'AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT',
    'LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','GB','CH'
  ];

  gtag('consent', 'default', {
    ad_storage: savedConsent === 'true' ? 'granted' : 'denied',
    ad_user_data: savedConsent === 'true' ? 'granted' : 'denied',
    ad_personalization: savedConsent === 'true' ? 'granted' : 'denied',
    analytics_storage: savedConsent === 'true' ? 'granted' : 'denied',
    region: EEA_UK_REGIONS,
    wait_for_update: 500
  });

  // US, Israel & Rest-of-World default (unless visitor explicitly declined)
  gtag('consent', 'default', {
    ad_storage: savedConsent === 'false' ? 'denied' : 'granted',
    ad_user_data: savedConsent === 'false' ? 'denied' : 'granted',
    ad_personalization: savedConsent === 'false' ? 'denied' : 'granted',
    analytics_storage: savedConsent === 'false' ? 'denied' : 'granted'
  });

  // Preserve gclid/wbraid across internal navigation when ad_storage is denied
  gtag('set', 'url_passthrough', true);
  gtag('set', 'ads_data_redaction', true);

  function loadGoogleTagScript() {
    if (googleLoaded || document.getElementById('abm-gtag-js')) return;
    googleLoaded = true;
    var ga = document.createElement('script');
    ga.id = 'abm-gtag-js';
    ga.async = true;
    ga.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA4_ID;
    document.head.appendChild(ga);
    gtag('js', new Date());
    gtag('config', GA4_ID, { anonymize_ip: true });
    gtag('config', GOOGLE_ADS_ID, { allow_enhanced_conversions: true });
  }

  function isLikelyEeaUkTimezone() {
    try {
      var tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || '');
      return tz.indexOf('Europe/') === 0 || tz === 'Atlantic/Reykjavik' || tz === 'Atlantic/Canary';
    } catch (e) {
      return true;
    }
  }

  function loadMetaPixel() {
    if (metaLoaded) return;
    try {
      var metaId = window.ABM_META_PIXEL_ID || META_PIXEL_ID;
      if (!metaId) return;
      metaLoaded = true;
      if (!window.fbq) {
        !(function (f, b, e, v, n, t, s) {
          if (f.fbq) return;
          n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
          if (!f._fbq) f._fbq = n;
          n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
          t = b.createElement(e); t.async = !0; t.src = v;
          s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
        })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      }
      window.fbq('consent', 'grant');
      window.fbq('init', metaId);
      window.fbq('track', 'PageView');
    } catch (e) {}
  }

  function loadClarityScript() {
    if (clarityLoaded) return;
    clarityLoaded = true;
    try {
      (function (c, l, a, r, i, t, y) {
        c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
        t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
        y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
      })(window, document, 'clarity', 'script', CLARITY_ID);
    } catch (e) {}
  }

  function loadOpinlyScript() {
    if (opinlyLoaded) return;
    opinlyLoaded = true;
    try {
      var opinly = document.createElement('script');
      opinly.async = true;
      opinly.src = 'https://static.opinly.ai/p.js';
      opinly.setAttribute('data-key', 'pk-Stb7vvt1BQWA0LL8K8a9y6g0qIqzcAx0q8p91Po');
      document.head.appendChild(opinly);
    } catch (e) {}
  }

  // Staggered loader: never injects 4 heavy third-party SDKs in a single main-thread task
  function loadThirdPartyPixelsStaggered() {
    afterNextPaint(function () {
      loadGoogleTagScript();
      setTimeout(loadMetaPixel, 60);
      runWhenIdleAfterLoad(function () {
        loadClarityScript();
        setTimeout(loadOpinlyScript, 220);
      }, 1800);
    });
  }

  function grantConsent() {
    gtag('consent', 'update', {
      ad_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted',
      analytics_storage: 'granted'
    });
    loadThirdPartyPixelsStaggered();
  }

  function denyConsent() {
    gtag('consent', 'update', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'denied'
    });
    if (typeof window.fbq === 'function') {
      try { window.fbq('consent', 'revoke'); } catch (e) {}
    }
  }

  // Exposed hooks for cookie banners across all pages
  window.abmLoadAnalytics = grantConsent;
  window.abmGrantConsent = grantConsent;
  window.abmDenyConsent = denyConsent;

  // Load WebMCP in-page agent tools once if not already present in DOM (cookie-free, zero tracking).
  function ensureWebMcp() {
    try {
      if (window.__abmWebMcpScriptInjected || window.__abmWebMcpRegistered) return;
      if (document.querySelector && document.querySelector('script[src*="/webmcp.js"]')) {
        window.__abmWebMcpScriptInjected = true;
        return;
      }
      window.__abmWebMcpScriptInjected = true;
      var wmcp = document.createElement('script');
      wmcp.defer = true;
      wmcp.src = '/webmcp.js';
      document.head.appendChild(wmcp);
    } catch (e) {}
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ensureWebMcp, { once: true });
  } else {
    ensureWebMcp();
  }

  // Boot policy:
  // 1. Explicit decline -> load nothing.
  // 2. Explicit accept -> staggered load of all analytics & pixels after paint/idle.
  // 3. EEA/UK/CH without consent yet -> strictly zero pixels (cookieless Google Consent Mode v2 only on paid LPs).
  // 4. US, Israel & RoW without decline -> load attribution tags + post-load idle Clarity & GA4 across LPs and site.
  var isAdsLp = /^\/(he\/)?(lp(\/|$)|landing-page-ads\.html)/.test(window.location.pathname || '');
  if (savedConsent === 'false') {
    return;
  }
  if (savedConsent === 'true') {
    loadThirdPartyPixelsStaggered();
  } else if (isLikelyEeaUkTimezone()) {
    if (isAdsLp) {
      loadGoogleTagScript();
    }
  } else {
    if (isAdsLp) {
      loadGoogleTagScript();
      loadMetaPixel();
      runWhenIdleAfterLoad(loadClarityScript, 2000);
    } else {
      runWhenIdleAfterLoad(function () {
        loadGoogleTagScript();
        setTimeout(loadClarityScript, 180);
        setTimeout(loadOpinlyScript, 400);
      }, 1800);
    }
  }
})();
