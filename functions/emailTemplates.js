// ============================================================================
// ABM — Automation by Meir · Architectural HTML Email Design System
// Bulletproof table-based layout compatible with Gmail, Apple Mail & Outlook
// Matches ABM website brand DNA (#0D0E11, #13151B, #191C24, #34B1FF, #72FFA3)
// ============================================================================

const FONT_STACK = "'IBM Plex Sans', 'IBM Plex Sans Hebrew', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const SITE_URL = "https://www.automationbymeir.com";
const LOGO_URL = `${SITE_URL}/abm_logo_email.png`;
const WA_URL = "https://wa.me/972544639636";
const WA_DISPLAY = "+972-54-463-9636";
const EMAIL_DISPLAY = "service@automationbymeir.com";

const eyebrowPill = (label) => `
  <table role="presentation" cellpadding="0" cellspacing="0" style="margin: 0 0 14px 0;">
    <tr>
      <td style="vertical-align: middle; padding-right: 8px;">
        <div style="width: 18px; height: 2px; background-color: #34B1FF; border-radius: 2px; font-size: 0; line-height: 0;">&nbsp;</div>
      </td>
      <td style="font-family: ${FONT_STACK}; font-size: 11px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: #72FFA3; vertical-align: middle;">
        ${label}
      </td>
    </tr>
  </table>`;

const eyebrowPillRtl = (label) => `
  <table role="presentation" cellpadding="0" cellspacing="0" dir="rtl" align="right" style="margin: 0 0 14px 0;">
    <tr>
      <td style="vertical-align: middle; padding-left: 8px;">
        <div style="width: 18px; height: 2px; background-color: #34B1FF; border-radius: 2px; font-size: 0; line-height: 0;">&nbsp;</div>
      </td>
      <td style="font-family: ${FONT_STACK}; font-size: 11px; font-weight: 700; letter-spacing: 0.12em; color: #72FFA3; text-align: right; vertical-align: middle;">
        ${label}
      </td>
    </tr>
  </table>
  <div style="clear: both;"></div>`;

const getEmailTemplate = (content, options = {}) => {
  const isHe = options.lang === "he";
  const dir = isHe ? "rtl" : "ltr";
  const homeUrl = isHe ? `${SITE_URL}/he/` : `${SITE_URL}/`;
  const showcasesUrl = isHe ? `${SITE_URL}/he/showcases.html` : `${SITE_URL}/showcases.html`;
  const plansUrl = isHe ? `${SITE_URL}/he/plans.html` : `${SITE_URL}/plans.html`;
  const headerTag = isHe ? "ארכיטקטורת AI ואוטומציה" : "AI &amp; WORKFLOW ARCHITECTURE";
  const showcasesLabel = isHe ? "תיקי עבודות" : "Showcases";
  const plansLabel = isHe ? "תוכניות ומחירים" : "Plans";
  const waLabel = isHe ? "וואטסאפ ישיר" : "WhatsApp";
  const rightsText = isHe
    ? `© ${new Date().getFullYear()} ABM — Automation by Meir. כל הזכויות שמורות.`
    : `© ${new Date().getFullYear()} ABM — Automation by Meir. All rights reserved.`;

  return `<!DOCTYPE html>
<html lang="${isHe ? "he" : "en"}" dir="${dir}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="dark">
  <meta name="supported-color-schemes" content="dark">
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@300;400;500;600;700&family=IBM+Plex+Sans+Hebrew:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <style>
    :root { color-scheme: dark; supported-color-schemes: dark; }
    body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    img { -ms-interpolation-mode: bicubic; border: 0; outline: none; text-decoration: none; }
    body { margin: 0; padding: 0; width: 100% !important; min-width: 100%; background-color: #0D0E11; font-family: ${FONT_STACK}; color: #FFFFFF; }
    a { color: #72FFA3; text-decoration: none; }
    @media only screen and (max-width: 620px) {
      .container { width: 100% !important; border-radius: 14px !important; }
      .outer-pad { padding: 20px 12px !important; }
      .header-pad { padding: 24px 22px 20px !important; }
      .content-padding { padding: 8px 22px 30px !important; }
      .footer-pad { padding: 24px 22px !important; }
      .cta-btn { display: block !important; width: auto !important; text-align: center !important; }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #0D0E11; color: #FFFFFF;">
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color: #0D0E11;">
    <tr>
      <td class="outer-pad" align="center" style="padding: 40px 18px;">
        <table class="container" role="presentation" cellpadding="0" cellspacing="0" width="600" style="max-width: 600px; width: 100%; background-color: #13151B; border-radius: 16px; overflow: hidden; border: 1px solid #242834;">
          <!-- Signature Cyan-to-Mint Top Hairline -->
          <tr>
            <td style="padding: 0;">
              <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
                <tr>
                  <td width="50%" style="background-color: #34B1FF; height: 3px; font-size: 0; line-height: 0;">&nbsp;</td>
                  <td width="50%" style="background-color: #72FFA3; height: 3px; font-size: 0; line-height: 0;">&nbsp;</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Architectural Brand Header -->
          <tr>
            <td class="header-pad" style="padding: 28px 38px 22px; background-color: #13151B; border-bottom: 1px solid #1F232F;">
              <table role="presentation" cellpadding="0" cellspacing="0" width="100%" dir="${dir}">
                <tr>
                  <td align="${isHe ? "right" : "left"}" style="vertical-align: middle;">
                    <a href="${homeUrl}" target="_blank" style="text-decoration: none; display: inline-block;">
                      <img src="${LOGO_URL}" alt="ABM — Automation by Meir" width="126" height="52" style="display: block; width: 126px; height: auto; border: 0; font-family: ${FONT_STACK}; color: #FFFFFF; font-size: 18px; font-weight: 600;">
                    </a>
                  </td>
                  <td align="${isHe ? "left" : "right"}" style="vertical-align: middle; font-family: ${FONT_STACK}; font-size: 11px; font-weight: 600; letter-spacing: 0.12em; color: #6E7383;">
                    ${headerTag}
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Email Body -->
          <tr>
            <td class="content-padding" style="padding: 32px 38px 38px; background-color: #13151B;">
              ${content}
            </td>
          </tr>

          <!-- Clean Architectural Footer -->
          <tr>
            <td class="footer-pad" style="background-color: #090A0D; padding: 26px 38px; border-top: 1px solid #1F232F;">
              <table role="presentation" cellpadding="0" cellspacing="0" width="100%" dir="${dir}">
                <tr>
                  <td align="center" style="padding-bottom: 14px; font-family: ${FONT_STACK}; font-size: 13px; color: #A4A8B6;">
                    <a href="${homeUrl}" target="_blank" style="color: #A4A8B6; text-decoration: none;">automationbymeir.com</a>
                    &nbsp;&nbsp;·&nbsp;&nbsp;
                    <a href="${showcasesUrl}" target="_blank" style="color: #A4A8B6; text-decoration: none;">${showcasesLabel}</a>
                    &nbsp;&nbsp;·&nbsp;&nbsp;
                    <a href="${plansUrl}" target="_blank" style="color: #A4A8B6; text-decoration: none;">${plansLabel}</a>
                    &nbsp;&nbsp;·&nbsp;&nbsp;
                    <a href="${WA_URL}" target="_blank" style="color: #72FFA3; text-decoration: none; font-weight: 600;">${waLabel}</a>
                  </td>
                </tr>
                <tr>
                  <td align="center" style="font-family: ${FONT_STACK}; font-size: 12px; color: #6E7383; line-height: 1.6;">
                    <div style="margin-bottom: 4px;">
                      <a href="mailto:${EMAIL_DISPLAY}" style="color: #A4A8B6; text-decoration: none;">${EMAIL_DISPLAY}</a>
                      &nbsp;·&nbsp;
                      <span dir="ltr">${WA_DISPLAY}</span>
                    </div>
                    <div>${rightsText}</div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
};

const createNotificationEmailContent = (data, timezone, meetingDurationMinutes) => {
  const formattedDate = new Date(data.dateTime).toLocaleString("en-US", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: timezone,
  });

  const meetCta = data.meetLink
    ? `<td style="padding-right: 10px;">
        <a href="${data.meetLink}" class="cta-btn" style="display: inline-block; padding: 13px 26px; background-color: #FFFFFF; color: #0B0C0F; font-family: ${FONT_STACK}; font-size: 14px; font-weight: 600; text-decoration: none; border-radius: 10px;">
          Join Google Meet &rarr;
        </a>
      </td>`
    : "";

  return `
    ${eyebrowPill("NEW CONSULTATION BOOKED")}
    <h1 style="font-family: ${FONT_STACK}; font-size: 26px; font-weight: 300; letter-spacing: -0.02em; color: #FFFFFF; margin: 0 0 22px 0; line-height: 1.25;">
      Consultation scheduled with <strong style="font-weight: 600;">${data.name}</strong>
    </h1>

    <div style="background-color: #191C24; border: 1px solid #262B38; border-radius: 12px; padding: 22px 24px; margin-bottom: 24px;">
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
        <tr>
          <td style="padding-bottom: 12px; font-family: ${FONT_STACK}; font-size: 12px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #6E7383; width: 92px; vertical-align: top;">Client</td>
          <td style="padding-bottom: 12px; font-family: ${FONT_STACK}; font-size: 15px; color: #FFFFFF; font-weight: 600;">${data.name}</td>
        </tr>
        <tr>
          <td style="padding-bottom: 12px; font-family: ${FONT_STACK}; font-size: 12px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #6E7383; vertical-align: top;">Email</td>
          <td style="padding-bottom: 12px; font-family: ${FONT_STACK}; font-size: 15px;">
            <a href="mailto:${data.email}" style="color: #72FFA3; text-decoration: none; font-weight: 500;">${data.email}</a>
          </td>
        </tr>
        <tr>
          <td style="font-family: ${FONT_STACK}; font-size: 12px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #6E7383; vertical-align: top;">Schedule</td>
          <td style="font-family: ${FONT_STACK}; font-size: 15px; color: #FFFFFF;">${formattedDate} &middot; <span style="color: #34B1FF; font-weight: 500;">${meetingDurationMinutes} min</span></td>
        </tr>
      </table>
    </div>

    <div style="background-color: #0D0E11; border: 1px solid #242834; border-radius: 12px; padding: 20px 24px; margin-bottom: 26px;">
      <div style="font-family: ${FONT_STACK}; font-size: 11px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: #34B1FF; margin-bottom: 10px;">
        Workflow &amp; Project Brief
      </div>
      <p style="font-family: ${FONT_STACK}; font-size: 14px; color: #D2D5E0; margin: 0; white-space: pre-wrap; line-height: 1.65;">${data.details}</p>
    </div>

    <table role="presentation" cellpadding="0" cellspacing="0">
      <tr>
        ${meetCta}
        <td>
          <a href="https://calendar.google.com" class="cta-btn" style="display: inline-block; padding: 13px 22px; background-color: #191C24; color: #FFFFFF; font-family: ${FONT_STACK}; font-size: 14px; font-weight: 500; text-decoration: none; border: 1px solid #2E3444; border-radius: 10px;">
            Open Calendar
          </a>
        </td>
      </tr>
    </table>`;
};

const createEnglishEmailContent = (data, timezone, meetingDurationMinutes) => {
  const formattedDate = new Date(data.dateTime).toLocaleString("en-US", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: timezone,
  });

  const meetRow = data.meetLink
    ? `<tr>
        <td style="padding-top: 14px; border-top: 1px solid #252936; font-family: ${FONT_STACK}; font-size: 12px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #6E7383; width: 110px; vertical-align: top;">Video Link</td>
        <td style="padding-top: 14px; border-top: 1px solid #252936; font-family: ${FONT_STACK}; font-size: 14px;">
          <a href="${data.meetLink}" style="color: #72FFA3; text-decoration: none; font-weight: 600;">Google Meet Room &rarr;</a>
        </td>
      </tr>`
    : "";

  return `
    ${eyebrowPill("CONSULTATION CONFIRMED")}
    <h1 style="font-family: ${FONT_STACK}; font-size: 28px; font-weight: 300; letter-spacing: -0.025em; color: #FFFFFF; margin: 0 0 14px 0; line-height: 1.2;">
      Hi ${data.name}, we&rsquo;re scheduled.
    </h1>

    <p style="font-family: ${FONT_STACK}; font-size: 15px; font-weight: 300; color: #A4A8B6; line-height: 1.65; margin: 0 0 26px 0;">
      Thanks for booking a discovery call. A calendar invitation is on its way to your inbox — during our 30 minutes together we&rsquo;ll map your workflow, identify the highest-ROI bottlenecks, and outline clear next steps.
    </p>

    <div style="background-color: #191C24; border: 1px solid #262B38; border-radius: 12px; padding: 22px 24px; margin-bottom: 24px;">
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
        <tr>
          <td style="padding-bottom: 14px; font-family: ${FONT_STACK}; font-size: 12px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #6E7383; width: 110px; vertical-align: top;">Date &amp; Time</td>
          <td style="padding-bottom: 14px; font-family: ${FONT_STACK}; font-size: 15px; color: #FFFFFF; font-weight: 500;">${formattedDate}<br><span style="font-size: 12px; color: #6E7383; font-weight: 400;">Timezone: ${timezone}</span></td>
        </tr>
        <tr>
          <td style="padding-bottom: ${data.meetLink ? "14px" : "0"}; font-family: ${FONT_STACK}; font-size: 12px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #6E7383; vertical-align: top;">Duration</td>
          <td style="padding-bottom: ${data.meetLink ? "14px" : "0"}; font-family: ${FONT_STACK}; font-size: 15px; color: #FFFFFF;">${meetingDurationMinutes} minutes &middot; <span style="color: #34B1FF;">1-on-1 Architecture Call</span></td>
        </tr>
        ${meetRow}
      </table>
    </div>

    ${data.meetLink
      ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin-bottom: 26px;">
          <tr>
            <td>
              <a href="${data.meetLink}" class="cta-btn" style="display: inline-block; padding: 14px 30px; background-color: #FFFFFF; color: #0B0C0F; font-family: ${FONT_STACK}; font-size: 15px; font-weight: 600; text-decoration: none; border-radius: 10px;">
                Join Google Meet &rarr;
              </a>
            </td>
          </tr>
        </table>`
      : ""}

    <div style="background-color: #0D0E11; border: 1px solid #242834; border-radius: 12px; padding: 20px 24px; margin-bottom: 28px;">
      <div style="font-family: ${FONT_STACK}; font-size: 11px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: #34B1FF; margin-bottom: 8px;">
        Your Submitted Notes
      </div>
      <p style="font-family: ${FONT_STACK}; font-size: 14px; color: #D2D5E0; margin: 0; white-space: pre-wrap; line-height: 1.65;">${data.details}</p>
    </div>

    <div style="padding-top: 22px; border-top: 1px solid #1F232F;">
      <p style="font-family: ${FONT_STACK}; font-size: 14px; color: #A4A8B6; margin: 0 0 10px 0;">
        Need to share anything beforehand? Reply directly to this email or message me on <a href="${WA_URL}" style="color: #72FFA3; font-weight: 500;">WhatsApp (${WA_DISPLAY})</a>.
      </p>
      <p style="font-family: ${FONT_STACK}; font-size: 16px; color: #FFFFFF; margin: 14px 0 2px 0; font-weight: 600;">
        Meir Horwitz
      </p>
      <p style="font-family: ${FONT_STACK}; font-size: 13px; color: #72FFA3; margin: 0;">
        Founder &amp; Principal Automation Architect &middot; ABM
      </p>
    </div>`;
};

const createHebrewEmailContent = (data, timezone, meetingDurationMinutes) => {
  const formattedDate = new Date(data.dateTime).toLocaleString("he-IL", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: timezone,
  });

  const meetRow = data.meetLink
    ? `<tr>
        <td style="padding-top: 14px; border-top: 1px solid #252936; font-family: ${FONT_STACK}; font-size: 12px; font-weight: 600; color: #6E7383; width: 105px; vertical-align: top; text-align: right;">קישור לשיחה</td>
        <td style="padding-top: 14px; border-top: 1px solid #252936; font-family: ${FONT_STACK}; font-size: 14px; text-align: right;">
          <a href="${data.meetLink}" style="color: #72FFA3; text-decoration: none; font-weight: 600;">פתיחת חדר Google Meet &larr;</a>
        </td>
      </tr>`
    : "";

  return `
    <div dir="rtl" style="text-align: right;">
      ${eyebrowPillRtl("פגישת הייעוץ תואמה")}
      <h1 style="font-family: ${FONT_STACK}; font-size: 28px; font-weight: 300; letter-spacing: -0.015em; color: #FFFFFF; margin: 0 0 14px 0; line-height: 1.25;">
        שלום ${data.name}, הפגישה שלנו ביומן.
      </h1>

      <p style="font-family: ${FONT_STACK}; font-size: 15px; font-weight: 300; color: #A4A8B6; line-height: 1.75; margin: 0 0 26px 0;">
        תודה על תיאום שיחת ההיכרות! הזמנה ליומן נשלחה לכתובת המייל שלך. במהלך 30 הדקות שלנו נמפה יחד את התהליך הנוכחי, נזהה איפה נמצא החיסכון המהותי ביותר בזמן ונגדיר תוכנית פעולה ברורה.
      </p>

      <div style="background-color: #191C24; border: 1px solid #262B38; border-radius: 12px; padding: 22px 24px; margin-bottom: 24px;">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" dir="rtl">
          <tr>
            <td style="padding-bottom: 14px; font-family: ${FONT_STACK}; font-size: 12px; font-weight: 600; color: #6E7383; width: 105px; vertical-align: top; text-align: right;">מועד הפגישה</td>
            <td style="padding-bottom: 14px; font-family: ${FONT_STACK}; font-size: 15px; color: #FFFFFF; font-weight: 500; text-align: right;">${formattedDate}<br><span style="font-size: 12px; color: #6E7383; font-weight: 400;">אזור זמן: ${timezone}</span></td>
          </tr>
          <tr>
            <td style="padding-bottom: ${data.meetLink ? "14px" : "0"}; font-family: ${FONT_STACK}; font-size: 12px; font-weight: 600; color: #6E7383; vertical-align: top; text-align: right;">משך השיחה</td>
            <td style="padding-bottom: ${data.meetLink ? "14px" : "0"}; font-family: ${FONT_STACK}; font-size: 15px; color: #FFFFFF; text-align: right;">${meetingDurationMinutes} דקות &middot; <span style="color: #34B1FF;">שיחת אפיון וארכיטקטורה אישית</span></td>
          </tr>
          ${meetRow}
        </table>
      </div>

      ${data.meetLink
        ? `<table role="presentation" cellpadding="0" cellspacing="0" dir="rtl" style="margin-bottom: 26px;">
            <tr>
              <td>
                <a href="${data.meetLink}" class="cta-btn" style="display: inline-block; padding: 14px 30px; background-color: #FFFFFF; color: #0B0C0F; font-family: ${FONT_STACK}; font-size: 15px; font-weight: 600; text-decoration: none; border-radius: 10px;">
                  הצטרפות לשיחת Google Meet &larr;
                </a>
              </td>
            </tr>
          </table>`
        : ""}

      <div style="background-color: #0D0E11; border: 1px solid #242834; border-radius: 12px; padding: 20px 24px; margin-bottom: 28px;">
        <div style="font-family: ${FONT_STACK}; font-size: 11px; font-weight: 700; letter-spacing: 0.1em; color: #34B1FF; margin-bottom: 8px;">
          תקציר הפנייה שלך
        </div>
        <p style="font-family: ${FONT_STACK}; font-size: 14px; color: #D2D5E0; margin: 0; white-space: pre-wrap; line-height: 1.75;">${data.details}</p>
      </div>

      <div style="padding-top: 22px; border-top: 1px solid #1F232F;">
        <p style="font-family: ${FONT_STACK}; font-size: 14px; color: #A4A8B6; margin: 0 0 10px 0; line-height: 1.7;">
          תרצו לשתף פרטים נוספים או לשנות מועד? אפשר להשיב ישירות למייל זה או לכתוב לי ב-<a href="${WA_URL}" style="color: #72FFA3; font-weight: 600;">וואטסאפ (<span dir="ltr">${WA_DISPLAY}</span>)</a>.
        </p>
        <p style="font-family: ${FONT_STACK}; font-size: 16px; color: #FFFFFF; margin: 14px 0 2px 0; font-weight: 600;">
          מאיר הורביץ
        </p>
        <p style="font-family: ${FONT_STACK}; font-size: 13px; color: #72FFA3; margin: 0;">
          מייסד וארכיטקט אוטומציה ו-AI ראשי &middot; ABM
        </p>
      </div>
    </div>`;
};

const createBriefConfirmationEmailContent = (data) => {
  return `
    ${eyebrowPill("PROJECT BRIEF RECEIVED")}
    <h1 style="font-family: ${FONT_STACK}; font-size: 28px; font-weight: 300; letter-spacing: -0.025em; color: #FFFFFF; margin: 0 0 14px 0; line-height: 1.2;">
      Hi ${data.name}, I&rsquo;ve received your brief.
    </h1>

    <p style="font-family: ${FONT_STACK}; font-size: 15px; font-weight: 300; color: #A4A8B6; line-height: 1.65; margin: 0 0 26px 0;">
      Thank you for reaching out to ABM. I personally review every inquiry and will get back to you within <strong style="color: #72FFA3; font-weight: 600;">1 business day</strong> with architectural feedback and clear next steps.
    </p>

    <div style="background-color: #191C24; border: 1px solid #262B38; border-radius: 12px; padding: 22px 24px; margin-bottom: 24px;">
      <div style="font-family: ${FONT_STACK}; font-size: 11px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: #72FFA3; margin-bottom: 14px;">
        How We Move Forward
      </div>
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
        <tr>
          <td style="padding-bottom: 12px; width: 32px; font-family: ${FONT_STACK}; font-size: 12px; font-weight: 700; color: #34B1FF; vertical-align: top;">01</td>
          <td style="padding-bottom: 12px; font-family: ${FONT_STACK}; font-size: 14px; color: #D2D5E0; line-height: 1.55;"><strong style="color: #FFFFFF;">Workflow Review</strong> — Assessing your systems, APIs, and highest-ROI automation path.</td>
        </tr>
        <tr>
          <td style="padding-bottom: 12px; width: 32px; font-family: ${FONT_STACK}; font-size: 12px; font-weight: 700; color: #34B1FF; vertical-align: top;">02</td>
          <td style="padding-bottom: 12px; font-family: ${FONT_STACK}; font-size: 14px; color: #D2D5E0; line-height: 1.55;"><strong style="color: #FFFFFF;">Fixed-Price Blueprint</strong> — Clear written scope, timeline, and locked upfront pricing.</td>
        </tr>
        <tr>
          <td style="width: 32px; font-family: ${FONT_STACK}; font-size: 12px; font-weight: 700; color: #34B1FF; vertical-align: top;">03</td>
          <td style="font-family: ${FONT_STACK}; font-size: 14px; color: #D2D5E0; line-height: 1.55;"><strong style="color: #FFFFFF;">Direct Build &amp; Handover</strong> — Transparent Loom milestones and 100% source-code ownership.</td>
        </tr>
      </table>
    </div>

    <div style="background-color: #0D0E11; border: 1px solid #242834; border-radius: 12px; padding: 20px 24px; margin-bottom: 26px;">
      <div style="font-family: ${FONT_STACK}; font-size: 11px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: #34B1FF; margin-bottom: 8px;">
        Your Submitted Brief
      </div>
      <p style="font-family: ${FONT_STACK}; font-size: 14px; color: #D2D5E0; margin: 0; white-space: pre-wrap; line-height: 1.65;">${data.brief}</p>
    </div>

    <table role="presentation" cellpadding="0" cellspacing="0" style="margin-bottom: 28px;">
      <tr>
        <td style="padding-right: 10px;">
          <a href="${SITE_URL}/#contact" class="cta-btn" style="display: inline-block; padding: 13px 26px; background-color: #FFFFFF; color: #0B0C0F; font-family: ${FONT_STACK}; font-size: 14px; font-weight: 600; text-decoration: none; border-radius: 10px;">
            Book 30-Min Call &rarr;
          </a>
        </td>
        <td>
          <a href="${WA_URL}" class="cta-btn" style="display: inline-block; padding: 13px 22px; background-color: #191C24; color: #72FFA3; font-family: ${FONT_STACK}; font-size: 14px; font-weight: 600; text-decoration: none; border: 1px solid #2E3444; border-radius: 10px;">
            Chat on WhatsApp
          </a>
        </td>
      </tr>
    </table>

    <div style="padding-top: 22px; border-top: 1px solid #1F232F;">
      <p style="font-family: ${FONT_STACK}; font-size: 16px; color: #FFFFFF; margin: 0 0 2px 0; font-weight: 600;">
        Meir Horwitz
      </p>
      <p style="font-family: ${FONT_STACK}; font-size: 13px; color: #72FFA3; margin: 0;">
        Founder &amp; Principal Automation Architect &middot; ABM
      </p>
    </div>`;
};

const createHebrewBriefConfirmationEmailContent = (data) => {
  return `
    <div dir="rtl" style="text-align: right;">
      ${eyebrowPillRtl("הפנייה התקבלה בהצלחה")}
      <h1 style="font-family: ${FONT_STACK}; font-size: 28px; font-weight: 300; letter-spacing: -0.015em; color: #FFFFFF; margin: 0 0 14px 0; line-height: 1.25;">
        שלום ${data.name}, קיבלתי את פרטי הפרויקט.
      </h1>

      <p style="font-family: ${FONT_STACK}; font-size: 15px; font-weight: 300; color: #A4A8B6; line-height: 1.75; margin: 0 0 26px 0;">
        תודה שפנית ל-ABM! אני עובר אישית על כל פנייה ואחזור אליך תוך <strong style="color: #72FFA3; font-weight: 600;">יום עסקים אחד</strong> עם התייחסות הנדסית ממוקדת והצעדים הבאים.
      </p>

      <div style="background-color: #191C24; border: 1px solid #262B38; border-radius: 12px; padding: 22px 24px; margin-bottom: 24px;">
        <div style="font-family: ${FONT_STACK}; font-size: 11px; font-weight: 700; letter-spacing: 0.1em; color: #72FFA3; margin-bottom: 14px;">
          איך מתקדמים מכאן
        </div>
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" dir="rtl">
          <tr>
            <td style="padding-bottom: 12px; width: 32px; font-family: ${FONT_STACK}; font-size: 12px; font-weight: 700; color: #34B1FF; vertical-align: top; text-align: right;">01</td>
            <td style="padding-bottom: 12px; font-family: ${FONT_STACK}; font-size: 14px; color: #D2D5E0; line-height: 1.65; text-align: right;"><strong style="color: #FFFFFF;">ניתוח התהליך</strong> — בחינת המערכות הקיימות ואיתור מסלול האוטומציה המשתלם ביותר.</td>
          </tr>
          <tr>
            <td style="padding-bottom: 12px; width: 32px; font-family: ${FONT_STACK}; font-size: 12px; font-weight: 700; color: #34B1FF; vertical-align: top; text-align: right;">02</td>
            <td style="padding-bottom: 12px; font-family: ${FONT_STACK}; font-size: 14px; color: #D2D5E0; line-height: 1.65; text-align: right;"><strong style="color: #FFFFFF;">אפיון ומחיר פיקס</strong> — הצעה כתובה וברורה עם לוח זמנים ומחיר קבוע מראש.</td>
          </tr>
          <tr>
            <td style="width: 32px; font-family: ${FONT_STACK}; font-size: 12px; font-weight: 700; color: #34B1FF; vertical-align: top; text-align: right;">03</td>
            <td style="font-family: ${FONT_STACK}; font-size: 14px; color: #D2D5E0; line-height: 1.65; text-align: right;"><strong style="color: #FFFFFF;">פיתוח שקוף ומסירה</strong> — עדכוני Loom שוטפים ו-100% בעלות שלכם על הקוד.</td>
          </tr>
        </table>
      </div>

      <div style="background-color: #0D0E11; border: 1px solid #242834; border-radius: 12px; padding: 20px 24px; margin-bottom: 26px;">
        <div style="font-family: ${FONT_STACK}; font-size: 11px; font-weight: 700; letter-spacing: 0.1em; color: #34B1FF; margin-bottom: 8px;">
          תוכן הפנייה שנשלחה
        </div>
        <p style="font-family: ${FONT_STACK}; font-size: 14px; color: #D2D5E0; margin: 0; white-space: pre-wrap; line-height: 1.75;">${data.brief}</p>
      </div>

      <table role="presentation" cellpadding="0" cellspacing="0" dir="rtl" style="margin-bottom: 28px;">
        <tr>
          <td style="padding-left: 10px;">
            <a href="${SITE_URL}/he/#contact" class="cta-btn" style="display: inline-block; padding: 13px 26px; background-color: #FFFFFF; color: #0B0C0F; font-family: ${FONT_STACK}; font-size: 14px; font-weight: 600; text-decoration: none; border-radius: 10px;">
              לתיאום שיחת 30 דק׳ ביומן &larr;
            </a>
          </td>
          <td>
            <a href="${WA_URL}" class="cta-btn" style="display: inline-block; padding: 13px 22px; background-color: #191C24; color: #72FFA3; font-family: ${FONT_STACK}; font-size: 14px; font-weight: 600; text-decoration: none; border: 1px solid #2E3444; border-radius: 10px;">
              מעבר לוואטסאפ
            </a>
          </td>
        </tr>
      </table>

      <div style="padding-top: 22px; border-top: 1px solid #1F232F;">
        <p style="font-family: ${FONT_STACK}; font-size: 16px; color: #FFFFFF; margin: 0 0 2px 0; font-weight: 600;">
          מאיר הורביץ
        </p>
        <p style="font-family: ${FONT_STACK}; font-size: 13px; color: #72FFA3; margin: 0;">
          מייסד וארכיטקט אוטומציה ו-AI ראשי &middot; ABM
        </p>
      </div>
    </div>`;
};

const createBriefNotificationEmailContent = (data, hasAttachments) => {
  const attachmentsRow = hasAttachments
    ? `<tr>
        <td style="padding-top: 12px; font-family: ${FONT_STACK}; font-size: 12px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #6E7383; width: 92px; vertical-align: top;">Files</td>
        <td style="padding-top: 12px; font-family: ${FONT_STACK}; font-size: 14px; color: #34B1FF; font-weight: 600;">
          ${data.attachmentCount} attachment(s) included
        </td>
      </tr>`
    : "";

  return `
    ${eyebrowPill("NEW PROJECT BRIEF")}
    <h1 style="font-family: ${FONT_STACK}; font-size: 26px; font-weight: 300; letter-spacing: -0.02em; color: #FFFFFF; margin: 0 0 22px 0; line-height: 1.25;">
      New brief submitted by <strong style="font-weight: 600;">${data.name}</strong>
    </h1>

    <div style="background-color: #191C24; border: 1px solid #262B38; border-radius: 12px; padding: 22px 24px; margin-bottom: 24px;">
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
        <tr>
          <td style="padding-bottom: 12px; font-family: ${FONT_STACK}; font-size: 12px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #6E7383; width: 92px; vertical-align: top;">Client</td>
          <td style="padding-bottom: 12px; font-family: ${FONT_STACK}; font-size: 15px; color: #FFFFFF; font-weight: 600;">${data.name}</td>
        </tr>
        <tr>
          <td style="font-family: ${FONT_STACK}; font-size: 12px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: #6E7383; vertical-align: top;">Email</td>
          <td style="font-family: ${FONT_STACK}; font-size: 15px;">
            <a href="mailto:${data.email}" style="color: #72FFA3; text-decoration: none; font-weight: 500;">${data.email}</a>
          </td>
        </tr>
        ${attachmentsRow}
      </table>
    </div>

    <div style="background-color: #0D0E11; border: 1px solid #242834; border-radius: 12px; padding: 20px 24px; margin-bottom: 26px;">
      <div style="font-family: ${FONT_STACK}; font-size: 11px; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; color: #34B1FF; margin-bottom: 10px;">
        Project Brief
      </div>
      <p style="font-family: ${FONT_STACK}; font-size: 14px; color: #D2D5E0; margin: 0; white-space: pre-wrap; line-height: 1.65;">${data.brief}</p>
    </div>

    <table role="presentation" cellpadding="0" cellspacing="0">
      <tr>
        <td>
          <a href="mailto:${data.email}?subject=Re:%20Your%20ABM%20Automation%20Brief" class="cta-btn" style="display: inline-block; padding: 13px 26px; background-color: #FFFFFF; color: #0B0C0F; font-family: ${FONT_STACK}; font-size: 14px; font-weight: 600; text-decoration: none; border-radius: 10px;">
            Reply to ${data.name} &rarr;
          </a>
        </td>
      </tr>
    </table>`;
};

const createChecklistEmailContent = () => {
  const items = [
    { title: "Identify Repetitive Data Entry", desc: "Any task where your team copies data between spreadsheets, emails, or CRMs is an immediate automation win." },
    { title: "Map Routine Email Workflows", desc: "Daily follow-ups, quote reminders, and status updates can run autonomously with full inbox sync." },
    { title: "Audit Weekly &amp; Monthly Reporting", desc: "Reports stitched together from multiple sources belong in a live auto-updating BI dashboard." },
    { title: "Standardize Document Creation", desc: "Proposals, order confirmations, compliance files, and briefs can be generated in seconds." },
    { title: "Streamline Client or Student Onboarding", desc: "Connect forms, folder creation, approvals, and welcome messages into one single-trigger flow." },
    { title: "Automate Scheduling &amp; Hand-offs", desc: "Eliminate manual availability checks and manual CRM status updates." },
    { title: "Automate Cloud File Housekeeping", desc: "Let rules organize, rename, and archive Drive or SharePoint documents automatically." },
    { title: "Remove Approval Bottlenecks", desc: "Route multi-step sign-offs via Slack, WhatsApp, or email with automatic escalations." },
    { title: "Embed High-Leverage AI Agents", desc: "Use LLMs to extract structured data from PDFs, classify inquiries, and draft accurate responses." },
    { title: "Quantify Weekly Hours Saved", desc: "Multiply weekly manual hours by team cost — most operations uncover 20+ hours/week in immediate ROI." },
  ];

  const itemsHtml = items
    .map((item, i) => {
      const isLast = i === items.length - 1;
      const numBg = isLast ? "#72FFA3" : "#191C24";
      const numColor = isLast ? "#0B0C0F" : "#72FFA3";
      const numBorder = isLast ? "#72FFA3" : "#2A3040";
      const numLabel = String(i + 1).padStart(2, "0");
      return `<tr>
        <td style="padding-bottom: ${isLast ? "0" : "18"}px;">
          <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
            <tr>
              <td style="width: 36px; height: 36px; background-color: ${numBg}; border: 1px solid ${numBorder}; color: ${numColor}; border-radius: 8px; text-align: center; vertical-align: middle; font-family: ${FONT_STACK}; font-size: 13px; font-weight: 700;">
                ${numLabel}
              </td>
              <td style="padding-left: 14px; vertical-align: top;">
                <div style="font-family: ${FONT_STACK}; font-size: 15px; color: #FFFFFF; font-weight: 500; margin-bottom: 3px;">${item.title}</div>
                <div style="font-family: ${FONT_STACK}; font-size: 13px; color: #A4A8B6; line-height: 1.55;">${item.desc}</div>
              </td>
            </tr>
          </table>
        </td>
      </tr>`;
    })
    .join("\n");

  return `
    ${eyebrowPill("AUTOMATION ROI GUIDE")}
    <h1 style="font-family: ${FONT_STACK}; font-size: 28px; font-weight: 300; letter-spacing: -0.025em; color: #FFFFFF; margin: 0 0 10px 0; line-height: 1.2;">
      Your 10-Point Automation Checklist
    </h1>
    <p style="font-family: ${FONT_STACK}; font-size: 15px; font-weight: 300; color: #A4A8B6; margin: 0 0 26px 0; line-height: 1.6;">
      Use this framework to pinpoint which manual workflows will return the most hours to your team first.
    </p>

    <div style="background-color: #0D0E11; border: 1px solid #242834; border-radius: 12px; padding: 24px; margin-bottom: 24px;">
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
        ${itemsHtml}
      </table>
    </div>

    <div style="background-color: #191C24; border: 1px solid #283344; border-radius: 12px; padding: 22px 24px; margin-bottom: 26px; text-align: center;">
      <p style="font-family: ${FONT_STACK}; font-size: 17px; color: #FFFFFF; font-weight: 400; margin: 0 0 6px 0;">
        Most teams reclaim <strong style="color: #72FFA3; font-weight: 600;">20+ hours every week</strong>
      </p>
      <p style="font-family: ${FONT_STACK}; font-size: 13px; color: #A4A8B6; margin: 0;">
        with one custom-architected workflow — fixed price, zero agency overhead.
      </p>
    </div>

    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin-bottom: 26px;">
      <tr>
        <td align="center">
          <a href="${SITE_URL}/#contact" class="cta-btn" style="display: inline-block; padding: 14px 32px; background-color: #FFFFFF; color: #0B0C0F; font-family: ${FONT_STACK}; font-size: 15px; font-weight: 600; text-decoration: none; border-radius: 10px;">
            Schedule Free 30-Min Discovery Call &rarr;
          </a>
        </td>
      </tr>
    </table>

    <div style="padding-top: 20px; border-top: 1px solid #1F232F; text-align: center;">
      <p style="font-family: ${FONT_STACK}; font-size: 16px; color: #FFFFFF; margin: 0 0 2px 0; font-weight: 600;">Meir Horwitz</p>
      <p style="font-family: ${FONT_STACK}; font-size: 13px; color: #72FFA3; margin: 0;">Founder &amp; Principal Automation Architect &middot; ABM</p>
    </div>`;
};

const createChecklistNotificationEmailContent = (email) => `
  ${eyebrowPill("NEW CHECKLIST LEAD")}
  <h1 style="font-family: ${FONT_STACK}; font-size: 24px; font-weight: 300; color: #FFFFFF; margin: 0 0 18px 0;">
    New 10-Point Checklist subscriber
  </h1>
  <div style="background-color: #191C24; border: 1px solid #262B38; border-radius: 12px; padding: 20px 24px;">
    <p style="font-family: ${FONT_STACK}; font-size: 15px; color: #FFFFFF; margin: 0 0 6px 0;">
      <strong style="color: #6E7383; font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em;">Lead Email:</strong>&nbsp;
      <a href="mailto:${email}" style="color: #72FFA3; text-decoration: none; font-weight: 600;">${email}</a>
    </p>
    <p style="font-family: ${FONT_STACK}; font-size: 13px; color: #6E7383; margin: 0;">
      Source: ABM Website Checklist Download
    </p>
  </div>`;

export {
  getEmailTemplate,
  createNotificationEmailContent,
  createEnglishEmailContent,
  createHebrewEmailContent,
  createBriefConfirmationEmailContent,
  createHebrewBriefConfirmationEmailContent,
  createBriefNotificationEmailContent,
  createChecklistEmailContent,
  createChecklistNotificationEmailContent,
};
