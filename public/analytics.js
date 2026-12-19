// Consent-gated analytics & ad conversion loader (Google Consent Mode v2 + GA4 + Google Ads + Clarity).
// Compliant with EU/EEA & UK Consent Mode v2 while preserving cookieless attribution modeling (url_passthrough).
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
  window.ABM_META_PIXEL_ID = META_PIXEL_ID;
  var loaded = false;
  var metaLoaded = false;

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

  // US & Rest-of-World default (unless visitor explicitly declined)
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
    if (document.getElementById('abm-gtag-js')) return;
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

  function loadThirdPartyPixels() {
    if (loaded) return;
    loaded = true;

    loadGoogleTagScript();
    loadMetaPixel();

    // Opinly Analytics Pixel
    try {
      var opinly = document.createElement('script');
      opinly.async = true;
      opinly.src = 'https://static.opinly.ai/p.js';
      opinly.setAttribute('data-key', 'pk-Stb7vvt1BQWA0LL8K8a9y6g0qIqzcAx0q8p91Po');
      document.head.appendChild(opinly);
    } catch (e) {}

    // Microsoft Clarity
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', 'sxaf839npz');
  }

  function grantConsent() {
    gtag('consent', 'update', {
      ad_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted',
      analytics_storage: 'granted'
    });
    loadThirdPartyPixels();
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

  // Load WebMCP in-page agent tools (cookie-free, zero tracking).
  try {
    if (!window.__abmWebMcpScriptInjected) {
      window.__abmWebMcpScriptInjected = true;
      var wmcp = document.createElement('script');
      wmcp.defer = true;
      wmcp.src = '/webmcp.js';
      document.head.appendChild(wmcp);
    }
  } catch (e) {}

  // On dedicated paid-ads landing pages (/lp*, /he/lp*, /landing-page-ads.html, /he/landing-page-ads.html),
  // load gtag immediately under Consent Mode v2 (cookieless pings until granted in EEA/UK, full measurement in US/IL).
  var isAdsLp = /^\/(he\/)?(lp(\/|$)|landing-page-ads\.html)/.test(window.location.pathname || '');
  if (savedConsent === 'true') {
    loadThirdPartyPixels();
  } else if (isAdsLp && savedConsent !== 'false') {
    loadGoogleTagScript();
    if (!isLikelyEeaUkTimezone()) {
      loadMetaPixel();
    }
  }
})();
