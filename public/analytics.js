// Consent-gated analytics loader (GA4 + Microsoft Clarity).
// Nothing loads until the visitor accepts cookies (abm_cookie_consent === 'true').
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
  var loaded = false;

  function loadAnalytics() {
    if (loaded) return;
    loaded = true;

    // Google Analytics 4
    var ga = document.createElement('script');
    ga.async = true;
    ga.src = 'https://www.googletagmanager.com/gtag/js?id=G-D8GQDGVR08';
    document.head.appendChild(ga);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date());
    gtag('config', 'G-D8GQDGVR08', { anonymize_ip: true });

    // Opinly Analytics Pixel
    try {
      var opinly = document.createElement('script');
      opinly.async = true;
      opinly.src = 'https://static.opinly.ai/p.js';
      opinly.setAttribute('data-key', 'pk-Stb7vvt1BQWA0LL8K8a9y6g0qIqzcAx0q8p91Po');
      document.head.appendChild(opinly);
    } catch (e) {
      console.warn('Opinly pixel error', e);
    }

    // Microsoft Clarity
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments) };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', 'sxaf839npz');
  }

  // Exposed so the cookie banner can trigger loading on Accept.
  window.abmLoadAnalytics = loadAnalytics;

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

  try {
    if (localStorage.getItem(CONSENT_KEY) === 'true') loadAnalytics();
  } catch (e) { /* localStorage unavailable — stay unloaded */ }
})();
