// ============================================================================
// ABM — Automation by Meir · Redesigned Client Architecture
// ============================================================================

import './webmcp.js';

const isHe = document.documentElement.lang === 'he';
document.documentElement.style.setProperty('--doc-dir', isHe ? 'rtl' : 'ltr');

// ── 0. Current Page Indicator (navbar guide) ──

const normPath = (p) => {
  let clean = (p || '/').replace(/\/index\.html$/, '/');
  if (clean === '/payment.html' || clean === '/pricing' || clean === '/pricing.html') clean = '/plans.html';
  if (clean === '/he/payment.html' || clean === '/he/pricing' || clean === '/he/pricing.html') clean = '/he/plans.html';
  return clean;
};
const currentPath = normPath(window.location.pathname);
document.querySelectorAll('.primary-nav a[href], .drawer-links a[href]').forEach((link) => {
  const rawHref = link.getAttribute('href') || '';
  if (!rawHref || rawHref.includes('#')) return;
  try {
    const linkPath = normPath(new URL(rawHref, window.location.origin).pathname);
    if (linkPath === currentPath) {
      link.setAttribute('aria-current', 'page');
    }
  } catch {}
});

// ── 1. Compact Header Scroll-State Fallback (content-first-noise-reduction) ──
if (!CSS.supports('container-type', 'scroll-state')) {
  const bar = document.querySelector('.top-bar');
  if (bar) {
    let lastY = window.scrollY;
    window.addEventListener('scroll', () => {
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      const y = Math.max(0, Math.min(window.scrollY, maxScroll));
      if (y === lastY) return;
      bar.classList.toggle('is-hidden', y > lastY && y > bar.offsetHeight);
      lastY = y;
    }, { passive: true });
  }
}

// ── 2. Navigation Drawer (<dialog> + Scroll-Snap, navigation-drawer guide) ──
const drawer = document.getElementById('site-drawer');
const drawerOpenBtn = document.getElementById('drawer-open');
const drawerCloseBtn = document.getElementById('drawer-close');

if (drawer && drawerOpenBtn && drawerCloseBtn) {
  const scroller = drawer.querySelector('.Drawer-scroller');
  const sheet = drawer.querySelector('.Drawer-sheet');
  let pendingAnchor = null;

  const closedScrollLeft = () => (isHe ? -scroller.offsetWidth : scroller.offsetWidth);

  async function openDrawer() {
    drawer.showModal();
    if (!CSS.supports('scroll-initial-target', 'nearest')) {
      scroller.scrollTo({ left: closedScrollLeft(), behavior: 'instant' });
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    }
    scroller.scrollTo({ left: 0, behavior: 'auto' });
  }

  function closeDrawer() {
    scroller.scrollTo({ left: closedScrollLeft(), behavior: 'auto' });
  }

  const visibleThreshold = 1 / Math.max(window.innerWidth, 320);
  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries.at(-1);
      if (!entry) return;
      if (entry.intersectionRatio < visibleThreshold && drawer.open) {
        drawer.close();
        drawerOpenBtn.setAttribute('aria-expanded', 'false');
        if (pendingAnchor) {
          const target = document.querySelector(pendingAnchor);
          pendingAnchor = null;
          target?.scrollIntoView({ behavior: 'smooth' });
        }
      } else if (entry.intersectionRatio >= 0.98) {
        drawerOpenBtn.setAttribute('aria-expanded', 'true');
      }
    },
    { root: drawer, threshold: [visibleThreshold, 0.98, 1] }
  );
  observer.observe(sheet);

  if (!CSS.supports('animation-timeline: scroll()')) {
    scroller.addEventListener('scroll', () => {
      const ratio = Math.max(0, Math.min(1, 1 - Math.abs(scroller.scrollLeft) / Math.max(sheet.offsetWidth, 1)));
      drawer.style.setProperty('--drawer-backdrop', String(ratio));
    }, { passive: true });
  }

  drawerOpenBtn.addEventListener('click', openDrawer);
  drawerCloseBtn.addEventListener('click', closeDrawer);

  drawer.addEventListener('click', (event) => {
    if (!sheet.contains(event.target)) closeDrawer();
  });

  drawer.addEventListener('cancel', (event) => {
    if (event.cancelable) {
      event.preventDefault();
      closeDrawer();
    }
  });

  sheet.querySelectorAll('a[href]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href') || '';
      const hashIdx = href.indexOf('#');
      if (hashIdx !== -1) {
        const pathPart = href.slice(0, hashIdx);
        const hash = href.slice(hashIdx);
        if (!pathPart || pathPart === window.location.pathname || pathPart === 'index.html') {
          e.preventDefault();
          pendingAnchor = hash;
          closeDrawer();
        }
      }
    });
  });
}

// ── 3. Smooth Intro Video Modal (<dialog closedby="any">, light-dismiss-a-dialog) ──
const videoDialog = document.getElementById('intro-video-dialog');
const videoEl = document.getElementById('intro-video-player');
const videoOpenBtns = document.querySelectorAll('[data-open-intro]');
const videoCloseBtn = document.getElementById('intro-video-close');

if (videoDialog && videoEl) {
  videoOpenBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      videoDialog.showModal();
      requestAnimationFrame(() => {
        setTimeout(() => { videoEl.play().catch(() => {}); }, 0);
      });
    });
  });

  videoCloseBtn?.addEventListener('click', () => videoDialog.close());

  videoDialog.addEventListener('close', () => {
    videoEl.pause();
    videoDialog.returnValue = '';
  });

  if (!('closedBy' in HTMLDialogElement.prototype)) {
    videoDialog.addEventListener('click', (event) => {
      if (event.target !== videoDialog) return;
      const rect = videoDialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) videoDialog.close();
    });
  }
}

// ── 4. Selected Work Carousel Controls ──
const worksTrack = document.getElementById('works-track');
const prevWorkBtn = document.getElementById('works-prev');
const nextWorkBtn = document.getElementById('works-next');

if (worksTrack && prevWorkBtn && nextWorkBtn) {
  const scrollStep = (dir) => {
    const firstCard = worksTrack.querySelector('.work-card');
    const step = (firstCard ? firstCard.getBoundingClientRect().width : 360) + 20;
    const sign = isHe ? -dir : dir;
    worksTrack.scrollBy({ left: sign * step, behavior: 'smooth' });
  };
  prevWorkBtn.addEventListener('click', () => scrollStep(-1));
  nextWorkBtn.addEventListener('click', () => scrollStep(1));
}

// ── 5. Interactive 4-Column Capabilities Grid (Dooble Progressive Disclosure) ──
const capCards = document.querySelectorAll('.cap-card');
capCards.forEach((card) => {
  const activate = () => {
    if (card.classList.contains('is-active')) return;
    capCards.forEach((c) => c.classList.remove('is-active'));
    card.classList.add('is-active');
  };
  card.addEventListener('mouseenter', activate);
  card.addEventListener('focusin', activate);
  card.addEventListener('click', (e) => {
    if (e.target.closest('a')) return;
    activate();
  });
});

// ── 6. Accessible Validation (:user-invalid + ARIA sync, validate-input-after-interaction) ──
const linkError = (el, shown) => {
  const errorId = el.dataset?.error;
  if (!errorId) return;
  const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter((id) => id && id !== errorId);
  if (shown) ids.push(errorId);
  if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
  else el.removeAttribute('aria-describedby');
};

const announcer = document.createElement('div');
announcer.setAttribute('aria-live', 'polite');
announcer.classList.add('visually-hidden');
document.body.append(announcer);
let announceTimer;
let announcedField;

const spokenText = (node) => {
  const copy = node.cloneNode(true);
  copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
  copy.querySelectorAll('[role="img"][aria-label]').forEach((n) => n.replaceWith(`${n.getAttribute('aria-label')}: `));
  return copy.textContent.replace(/\s+/g, ' ').trim();
};

const announceError = (el) => {
  const error = document.getElementById(el.dataset.error);
  if (!error) return;
  const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : '';
  clearTimeout(announceTimer);
  announcer.textContent = '';
  announcedField = el;
  announceTimer = setTimeout(() => { announcer.textContent = label + spokenText(error); }, 500);
};

const flagged = new WeakSet();
const announced = new WeakSet();
const supportsUserInvalid = CSS.supports('selector(:user-invalid)');

const syncAria = (el, announce = false) => {
  if (!el?.matches?.('input, select, textarea')) return;
  const invalid = supportsUserInvalid ? el.matches(':user-invalid') : el.classList.contains('user-invalid-fallback');
  if (invalid) {
    if (announce && !announced.has(el)) {
      announceError(el);
      announced.add(el);
    }
    el.setAttribute('aria-invalid', 'true');
    linkError(el, true);
    flagged.add(el);
  } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
    el.setAttribute('aria-invalid', 'false');
    linkError(el, false);
    flagged.delete(el);
    announced.delete(el);
    if (announcedField === el) {
      clearTimeout(announceTimer);
      announcer.textContent = '';
    }
  }
};

document.querySelectorAll('input, select, textarea').forEach((el) => syncAria(el));
document.addEventListener('blur', (e) => syncAria(e.target, true), true);
document.addEventListener('input', (e) => {
  if (e.target?.hasAttribute?.('aria-invalid')) syncAria(e.target);
});
document.addEventListener('invalid', (e) => {
  if (!supportsUserInvalid && e.target?.classList) {
    e.target.classList.add('user-invalid-fallback');
  }
  announced.add(e.target);
  syncAria(e.target);
}, true);

// ── 7. Consultation Scheduling & Brief Submission (/api/schedule) ──
const isLocalhost = ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname.toLowerCase());
const SCHEDULE_ENDPOINTS = isLocalhost
  ? ['/api/v1/schedule', '/api/schedule', 'https://us-central1-automationbymeir.cloudfunctions.net/schedule/api/v1/schedule']
  : ['/api/v1/schedule', '/api/schedule', 'https://us-central1-automationbymeir.cloudfunctions.net/schedule/api/v1/schedule'];

async function requestSchedule(path, options = {}) {
  let lastError;
  for (const baseUrl of SCHEDULE_ENDPOINTS) {
    try {
      const response = await fetch(`${baseUrl}${path}`, {
        ...options,
        headers: { Accept: 'application/json', ...(options.headers ?? {}) },
      });
      const contentType = (response.headers.get('content-type') ?? '').toLowerCase();
      if (!contentType.includes('json')) continue;
      const data = await response.json();
      if (!response.ok || !data?.success) {
        lastError = new Error(data?.message || data?.error || `HTTP ${response.status}`);
        continue;
      }
      return data;
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError ?? new Error('Unable to reach scheduling service.');
}

const form = document.getElementById('projectForm');
if (form) {
  const step1 = document.getElementById('step1');
  const step2 = document.getElementById('step2');
  const step2Heading = document.getElementById('step2-heading');
  const toStep2Btn = document.getElementById('toStep2');
  const toStep1Btn = document.getElementById('toStep1');
  const sendMessageBtn = document.getElementById('sendMessageBtn');
  const submitBtn = document.getElementById('submitBtn');
  const slotsLoader = document.getElementById('slotsLoader');
  const timeSlotsContainer = document.getElementById('timeSlots');
  const formMessage = document.getElementById('form-message');
  let selectedSlot = null;

  const t = isHe
    ? {
        sending: 'שולח...',
        scheduling: 'מתאם פגישה...',
        submitBtn: 'אישור ותיאום שיחה',
        sentTitle: 'ההודעה נשלחה בהצלחה',
        sentBody: 'תודה שפנית! אחזור אליך תוך יום עסקים אחד.',
        bookedTitle: 'הפגישה נקבעה!',
        bookedBody: 'אישור הזמנה עם קישור לשיחה נשלח לכתובת האימייל שלך.',
        errTitle: 'לא ניתן היה להשלים את הפעולה',
        errBody: 'אפשר לנסות שוב או לשלוח מייל ישירות לכתובת ',
        noSlots: 'אין מועדים פנויים ב-7 הימים הקרובים.',
        emptyDay: 'אין תורים',
        pickSlot: 'נא לבחור שעה מתאימה לשיחה.',
      }
    : {
        sending: 'Sending...',
        scheduling: 'Scheduling...',
        submitBtn: 'Confirm & Schedule',
        sentTitle: 'Message Sent',
        sentBody: "Thanks for reaching out — I'll reply within 1 business day.",
        bookedTitle: 'Consultation Scheduled',
        bookedBody: 'A calendar confirmation has been sent to your email.',
        errTitle: 'Connection Issue',
        errBody: 'Please try again or write directly to ',
        noSlots: 'No open slots in the next 7 days.',
        emptyDay: 'Full',
        pickSlot: 'Please select a time slot first.',
      };

  toStep2Btn?.addEventListener('click', () => {
    if (form.checkValidity()) {
      step1.hidden = true;
      step2.hidden = false;
      step2Heading?.focus();
      fetchAvailableSlots();
    } else {
      form.reportValidity();
      form.querySelector(':invalid')?.focus();
    }
  });

  toStep1Btn?.addEventListener('click', () => {
    step2.hidden = true;
    step1.hidden = false;
    document.getElementById('name')?.focus();
  });

  sendMessageBtn?.addEventListener('click', async () => {
    if (!form.checkValidity()) {
      form.reportValidity();
      form.querySelector(':invalid')?.focus();
      return;
    }
    const orig = sendMessageBtn.textContent;
    sendMessageBtn.disabled = true;
    sendMessageBtn.textContent = t.sending;
    if (toStep2Btn) toStep2Btn.disabled = true;

    const fd = new FormData(form);
    fd.append('brief', fd.get('details'));
    fd.append('lang', isHe ? 'he' : 'en');
    try {
      await requestSchedule('/brief', { method: 'POST', body: fd });
      form.hidden = true;
      formMessage.className = 'success';
      formMessage.innerHTML = `<strong>${t.sentTitle}</strong><p style="margin:6px 0 0;">${t.sentBody}</p>`;
    } catch {
      formMessage.className = 'error';
      formMessage.innerHTML = `<strong>${t.errTitle}</strong><p style="margin:6px 0 0;">${t.errBody}<a href="mailto:service@automationbymeir.com" style="color:inherit;text-decoration:underline;">service@automationbymeir.com</a></p>`;
      sendMessageBtn.disabled = false;
      sendMessageBtn.textContent = orig;
      if (toStep2Btn) toStep2Btn.disabled = false;
    }
  });

  async function fetchAvailableSlots() {
    slotsLoader.hidden = false;
    timeSlotsContainer.innerHTML = '';
    try {
      const data = await requestSchedule('/slots');
      renderSlots(data.slots ?? []);
    } catch {
      timeSlotsContainer.innerHTML = `<p style="color:var(--text-secondary);font-size:0.9rem;">${t.errBody}<a href="mailto:service@automationbymeir.com" style="color:var(--brand-mint);">service@automationbymeir.com</a></p>`;
    } finally {
      slotsLoader.hidden = true;
    }
  }

  function renderSlots(slots) {
    if (!slots.length) {
      timeSlotsContainer.innerHTML = `<p style="color:var(--text-secondary);">${t.noSlots}</p>`;
      return;
    }
    const byDay = {};
    slots.forEach((iso) => {
      const key = new Date(iso).toDateString();
      (byDay[key] ||= []).push(iso);
    });
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const locale = isHe ? 'he-IL' : undefined;
    let html = '<div class="weekly-calendar">';
    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      const daySlots = byDay[d.toDateString()] || [];
      const dayName = d.toLocaleDateString(locale, { weekday: 'short' });
      const monthName = d.toLocaleDateString(locale, { month: 'short' });
      html += `
        <div class="calendar-day">
          <div class="calendar-day-header">
            <span class="calendar-day-name">${dayName}</span>
            <span class="calendar-day-number">${d.getDate()} ${monthName}</span>
          </div>
          <div class="calendar-time-slots">
            ${
              daySlots.length
                ? daySlots
                    .map((iso) => {
                      const label = new Date(iso).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', hour12: false });
                      return `<button type="button" class="time-slot-btn" data-value="${iso}">${label}</button>`;
                    })
                    .join('')
                : `<div class="calendar-empty-day">${t.emptyDay}</div>`
            }
          </div>
        </div>`;
    }
    html += '</div>';
    timeSlotsContainer.innerHTML = html;
  }

  timeSlotsContainer?.addEventListener('click', (e) => {
    const btn = e.target.closest('.time-slot-btn');
    if (!btn) return;
    timeSlotsContainer.querySelectorAll('.time-slot-btn').forEach((b) => b.classList.remove('selected'));
    btn.classList.add('selected');
    selectedSlot = btn.dataset.value;
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!selectedSlot) {
      formMessage.className = 'error';
      formMessage.textContent = t.pickSlot;
      return;
    }
    submitBtn.disabled = true;
    submitBtn.textContent = t.scheduling;
    const fd = new FormData(form);
    try {
      await requestSchedule('/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: fd.get('name'),
          email: fd.get('email'),
          details: fd.get('details'),
          dateTime: selectedSlot,
          lang: isHe ? 'he' : 'en',
        }),
      });
      form.hidden = true;
      formMessage.className = 'success';
      formMessage.innerHTML = `<strong>${t.bookedTitle}</strong><p style="margin:6px 0 0;">${t.bookedBody}</p>`;
    } catch {
      formMessage.className = 'error';
      formMessage.innerHTML = `<strong>${t.errTitle}</strong><p style="margin:6px 0 0;">${t.errBody}<a href="mailto:service@automationbymeir.com" style="color:inherit;text-decoration:underline;">service@automationbymeir.com</a></p>`;
      submitBtn.disabled = false;
      submitBtn.textContent = t.submitBtn;
    }
  });
}

// ── 8. Compact Cookie Consent Banner (+ Firestore Consent Parity) ──
const CONSENT_KEY = 'abm_cookie_consent';
const cookieBar = document.getElementById('abm-cookie-bar');
if (cookieBar && !localStorage.getItem(CONSENT_KEY)) {
  setTimeout(() => {
    cookieBar.hidden = false;
    document.body.classList.add('has-cookie-bar');
  }, 900);
  document.getElementById('abm-cookie-accept')?.addEventListener('click', () => {
    cookieBar.hidden = true;
    document.body.classList.remove('has-cookie-bar');
    requestAnimationFrame(() => {
      setTimeout(() => {
        try { localStorage.setItem(CONSENT_KEY, 'true'); } catch {}
        if (window.abmLoadAnalytics) window.abmLoadAnalytics();
        requestSchedule('/cookie-consent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userAgent: navigator.userAgent,
            timestamp: new Date().toISOString(),
            consentType: 'all',
            url: window.location.href,
          }),
        }).catch(() => {});
      }, 0);
    });
  });
  document.getElementById('abm-cookie-decline')?.addEventListener('click', () => {
    cookieBar.hidden = true;
    document.body.classList.remove('has-cookie-bar');
    requestAnimationFrame(() => {
      setTimeout(() => {
        try { localStorage.setItem(CONSENT_KEY, 'false'); } catch {}
        if (window.abmDenyConsent) window.abmDenyConsent();
      }, 0);
    });
  });
}

// ── 8b. Universal Floating WhatsApp Launcher (+972544639636) ──
if (!document.querySelector('.abm-whatsapp-fab')) {
  const waHref = isHe
    ? 'https://wa.me/972544639636?text=%D7%94%D7%99%D7%99%20%D7%9E%D7%90%D7%99%D7%A8%2C%20%D7%90%D7%A9%D7%9E%D7%97%20%D7%9C%D7%A9%D7%95%D7%97%D7%97%20%D7%9C%D7%92%D7%91%D7%99%20%D7%A4%D7%A8%D7%95%D7%99%D7%A7%D7%98%20%D7%90%D7%95%D7%98%D7%95%D7%9E%D7%A6%D7%99%D7%94'
    : 'https://wa.me/972544639636?text=Hi%20Meir%2C%20I%27d%20like%20to%20discuss%20an%20automation%20project';
  const waAria = isHe
    ? 'שיחה ישירה בוואטסאפ עם מאיר הורביץ (+972-54-463-9636)'
    : 'Chat directly on WhatsApp with Meir Horwitz (+972-54-463-9636)';
  const waText = isHe ? 'וואטסאפ' : 'WhatsApp';

  const fab = document.createElement('a');
  fab.className = 'abm-whatsapp-fab';
  fab.href = waHref;
  fab.target = '_blank';
  fab.rel = 'noopener noreferrer';
  fab.setAttribute('aria-label', waAria);
  fab.innerHTML = `
    <span class="abm-wa-circle" aria-hidden="true">
      <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M17.47 14.38c-.3-.15-1.77-.87-2.04-.97-.28-.1-.48-.15-.68.15s-.78.97-.96 1.17-.35.22-.65.07a8.16 8.16 0 0 1-2.4-1.48 9 9 0 0 1-1.66-2.07c-.17-.3 0-.46.13-.6s.3-.36.44-.53.15-.3.22-.5.04-.37-.02-.52-.68-1.64-.93-2.24c-.24-.59-.49-.51-.68-.52H8c-.2 0-.5.07-.77.37S6 8.3 6 9.5c0 1.2.87 2.36 1 2.53s1.72 2.63 4.17 3.69c.58.25 1.04.4 1.4.51.59.19 1.12.16 1.54.1.47-.07 1.45-.59 1.66-1.16s.21-1.06.15-1.16-.23-.21-.53-.36z"/>
        <path d="M12 2a10 10 0 0 0-8.67 14.95L2 22l5.2-1.36A10 10 0 1 0 12 2zm0 18.46a8.46 8.46 0 0 1-4.3-1.18l-.3-.18-3.15.82.84-3.07-.2-.31A8.46 8.46 0 1 1 12 20.46z"/>
      </svg>
    </span>
    <span class="abm-wa-label">${waText}</span>
  `;
  document.body.appendChild(fab);
}

// ── 9. Subtle Signature Three.js Isometric Grid in Hero (Deferred past LCP & yields on user interaction for <200ms INP) ──
const heroCanvasContainer = document.getElementById('hero-canvas-container');
const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const scheduleAfterLoadIdle = (cb) => {
  const run = () => {
    if (window.requestIdleCallback) window.requestIdleCallback(cb, { timeout: 2400 });
    else setTimeout(cb, 500);
  };
  if (document.readyState === 'complete') setTimeout(run, 350);
  else window.addEventListener('load', () => setTimeout(run, 350), { once: true });
};

if (heroCanvasContainer && !prefersReducedMotion) {
  scheduleAfterLoadIdle(() => {
    import('three').then(async (THREE) => {
    const { RoundedBoxGeometry } = await import('three/addons/geometries/RoundedBoxGeometry.js');
    const w = heroCanvasContainer.clientWidth || window.innerWidth;
    const h = heroCanvasContainer.clientHeight || 560;
    const isCompactViewport = w < 768;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0D0E11');
    scene.fog = new THREE.FogExp2('#0D0E11', 0.12);

    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 80);
    camera.position.set(0, 1.4, 8.2);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: !isCompactViewport, powerPreference: 'high-performance' });
    renderer.setSize(w, h, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isCompactViewport ? 1.25 : 1.5));
    heroCanvasContainer.appendChild(renderer.domElement);

    const dirLight1 = new THREE.DirectionalLight('#72FFA3', 1.9);
    dirLight1.position.set(6, 10, 4);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight('#34B1FF', 1.8);
    dirLight2.position.set(-7, 8, -4);
    scene.add(dirLight2);

    const ambient = new THREE.AmbientLight('#1A2230', 1.2);
    scene.add(ambient);

    const cells = isCompactViewport ? 12 : 18;
    const unit = isCompactViewport ? 1.15 : 0.86;
    const geo = new RoundedBoxGeometry(1, 0.45, 1, 2, 0.08);
    const mat = new THREE.MeshStandardMaterial({
      color: '#131720',
      metalness: 0.72,
      roughness: 0.24,
      emissive: '#0B1A24',
      emissiveIntensity: 0.55,
    });

    const blocks = [];
    const offset = -(cells * unit) / 2;
    for (let i = 0; i < cells; i++) {
      for (let j = 0; j < cells; j++) {
        blocks.push({
          x: offset + i * unit + unit / 2,
          z: offset + j * unit + unit / 2,
        });
      }
    }

    const mesh = new THREE.InstancedMesh(geo, mat, blocks.length);
    const group = new THREE.Group();
    group.rotation.x = THREE.MathUtils.degToRad(32);
    group.rotation.y = THREE.MathUtils.degToRad(22);
    group.add(mesh);
    scene.add(group);

    const dummy = new THREE.Object3D();
    let mouseX = 0;
    let mouseY = 0;
    let interactionPauseUntil = 0;
    const yieldForInteraction = () => {
      interactionPauseUntil = performance.now() + 220;
    };
    window.addEventListener('pointerdown', yieldForInteraction, { passive: true, capture: true });
    window.addEventListener('keydown', yieldForInteraction, { passive: true, capture: true });
    window.addEventListener('pointermove', (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 0.08;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 0.08;
    }, { passive: true });

    let visible = true;
    const visObs = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    visObs.observe(heroCanvasContainer);

    function tick(now) {
      requestAnimationFrame(tick);
      if (!visible || document.hidden || now < interactionPauseUntil) return;
      const t = now * 0.00085;
      group.rotation.x += (THREE.MathUtils.degToRad(32) + mouseY - group.rotation.x) * 0.04;
      group.rotation.y += (THREE.MathUtils.degToRad(22) + mouseX - group.rotation.y) * 0.04;
      for (let k = 0; k < blocks.length; k++) {
        const b = blocks[k];
        const y = Math.sin(b.x * 0.35 + t) * Math.cos(b.z * 0.35 + t * 0.7) * 0.14;
        dummy.position.set(b.x, y, b.z);
        dummy.scale.set(unit - 0.05, 1, unit - 0.05);
        dummy.updateMatrix();
        mesh.setMatrixAt(k, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
      renderer.render(scene, camera);
    }
    requestAnimationFrame(tick);

    new ResizeObserver(() => {
      const nw = heroCanvasContainer.clientWidth;
      const nh = heroCanvasContainer.clientHeight;
      if (!nw || !nh) return;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh, false);
    }).observe(heroCanvasContainer);
    }).catch(() => {});
  });
}


// ── 10. Accessible Category Tabs with until-found & Edge-Fade Scroller (tabs guide) ──
const tabContainers = document.querySelectorAll('[data-abm-tabs]');
if (tabContainers.length) {
  if (!Object.hasOwn(HTMLElement.prototype, 'focusGroup')) {
    import(/* @vite-ignore */ 'https://esm.sh/@microsoft/focusgroup-polyfill@0.1.3')
      .then((m) => m.polyfill?.())
      .catch(() => {});
  }

  tabContainers.forEach((root) => {
    const tablist = root.querySelector('[role="tablist"]');
    const tabs = Array.from(root.querySelectorAll('[role="tab"]'));
    const panels = Array.from(root.querySelectorAll('[role="tabpanel"]'));
    if (!tablist || !tabs.length || !panels.length) return;

    const panelFor = (tab) => panels.find((p) => p.getAttribute('aria-labelledby') === tab.id);

    const selectTab = (selected, moveFocus = false) => {
      if (selected.getAttribute('aria-selected') === 'true' && !moveFocus) return;
      tabs.forEach((tab) => {
        const active = tab === selected;
        tab.setAttribute('aria-selected', String(active));
        tab.toggleAttribute('focusgroupstart', active);
        if (!Object.hasOwn(HTMLElement.prototype, 'focusGroup')) {
          tab.tabIndex = active ? 0 : -1;
        }
        const panel = panelFor(tab);
        if (panel) {
          if (active) {
            panel.hidden = false;
            if (!panel.querySelector('a, button, input, [tabindex="0"]')) {
              panel.tabIndex = 0;
            } else {
              panel.removeAttribute('tabindex');
            }
          } else {
            panel.hidden = 'until-found';
            panel.removeAttribute('tabindex');
          }
        }
      });

      if (moveFocus) selected.focus();
      requestAnimationFrame(() => {
        selected.scrollIntoView({ block: 'nearest', inline: 'nearest', container: 'nearest' });
      });
    };

    // Initialize roving tabindex fallback if native focusgroup is absent
    if (!Object.hasOwn(HTMLElement.prototype, 'focusGroup')) {
      tabs.forEach((tab) => {
        tab.tabIndex = tab.getAttribute('aria-selected') === 'true' ? 0 : -1;
      });
      tablist.addEventListener('keydown', (e) => {
        const idx = tabs.indexOf(document.activeElement);
        if (idx === -1) return;
        const dirSign = isHe ? -1 : 1;
        let nextIdx = -1;
        if (e.key === 'ArrowRight') nextIdx = idx + dirSign;
        else if (e.key === 'ArrowLeft') nextIdx = idx - dirSign;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = tabs.length - 1;
        if (nextIdx >= 0 && nextIdx < tabs.length) {
          e.preventDefault();
          selectTab(tabs[nextIdx], true);
        }
      });
    }

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => selectTab(tab));
    });

    panels.forEach((panel) => {
      panel.addEventListener('beforematch', () => {
        const owner = tabs.find((t) => t.id === panel.getAttribute('aria-labelledby'));
        if (owner) selectTab(owner);
      });
    });

    if (!CSS.supports('animation-timeline', 'scroll()')) {
      const [first, last] = [tablist.firstElementChild, tablist.lastElementChild];
      if (first && last) {
        const edgeObs = new IntersectionObserver(
          (entries) => {
            for (const { target, intersectionRatio } of entries) {
              tablist.classList.toggle(target === first ? 'more-start' : 'more-end', intersectionRatio < 1);
            }
          },
          { root: tablist, threshold: 1, rootMargin: '1px' }
        );
        edgeObs.observe(first);
        edgeObs.observe(last);
      }
    }
  });
}
