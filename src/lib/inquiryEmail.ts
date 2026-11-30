/**
 * E-Mail-Vorlagen für das Anfrageformular:
 *   renderInquiryEmail       Benachrichtigung an den Vermieter (alle Angaben)
 *   renderConfirmationEmail  Eingangsbestätigung an den Gast
 *
 * Jeweils Betreff, HTML- und Text-Version. Das HTML ist bewusst tabellenbasiert
 * mit Inline-Styles - nur so sieht es in Outlook, Gmail und Apple Mail gleich
 * aus. Alle Formulareingaben werden escaped.
 *
 * Die Gast-Bestätigung geht an die im Formular eingetragene Adresse. Damit das
 * Formular nicht missbraucht werden kann, um fremden Text an Dritte zu schicken,
 * enthält sie bewusst NICHT die freie Nachricht und nur einen kurzen Vornamen.
 *
 * Bewusst ohne Projekt-Importe, damit die Vorlagen einzeln testbar sind.
 */

export type InquiryEmailData = {
  siteName: string;
  typeLabel: string;
  inquiryType: string;
  source: string;
  arrival: string; // bereits formatiert, z. B. 05.12.2026
  departure: string;
  nights: number;
  guests: number;
  rooms: number;
  firstName: string;
  lastName: string;
  company: string;
  phone: string;
  email: string;
  message: string;
  receivedAt: Date;
};

export type SenderInfo = {
  siteUrl: string;
  phone: string;
  phoneDisplay: string;
  email: string;
  /** z. B. "Nobre Immobilienverwaltung GmbH · Markomannenstraße 11 · 70771 Leinfelden-Echterdingen" */
  legalLine: string;
};

type Email = { subject: string; html: string; text: string };

const C = {
  navy: "#0D2340",
  navyText: "#0A1B32",
  muted: "#5C7BA5",
  line: "#E3EAF3",
  bg: "#F3F6FA",
  gold: "#B0884F",
  goldSoft: "#F5EDDD",
};
const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

const TYPE_COLORS: Record<string, { bg: string; fg: string }> = {
  private: { bg: "#E3EAF3", fg: "#152F52" },
  company: { bg: "#F5EDDD", fg: "#5C4425" },
  longstay: { bg: "#E2F1E8", fg: "#1F5135" },
};

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
const telHref = (phone: string) => "tel:" + phone.replace(/[^\d+]/g, "");
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const stayLine = (d: InquiryEmailData) =>
  `${plural(d.nights, "Nacht", "Nächte")} · ${plural(d.guests, "Person", "Personen")} · ${plural(d.rooms, "Quartier", "Quartiere")}`;

function formatReceived(date: Date): string {
  return new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", dateStyle: "full", timeStyle: "short" }).format(date) + " Uhr";
}

// ---------------------------------------------------------------------------
// Bausteine
// ---------------------------------------------------------------------------
const h2 = (text: string) =>
  `<h2 style="margin:0 0 6px;font:700 13px/1.4 ${FONT};letter-spacing:.06em;text-transform:uppercase;color:${C.muted};">${text}</h2>`;

const row = (label: string, value: string) => `
    <tr>
      <td style="padding:10px 0;border-bottom:1px solid ${C.line};font:13px/1.4 ${FONT};color:${C.muted};width:110px;vertical-align:top;">${label}</td>
      <td style="padding:10px 0;border-bottom:1px solid ${C.line};font:600 15px/1.4 ${FONT};color:${C.navyText};vertical-align:top;">${value}</td>
    </tr>`;

const link = (href: string, label: string) => `<a href="${esc(href)}" style="color:${C.navy};text-decoration:underline;">${esc(label)}</a>`;

const button = (href: string, label: string, primary: boolean) => `
    <td style="padding:0 8px 8px 0;">
      <a href="${esc(href)}" style="display:inline-block;border-radius:8px;font:600 14px/1 ${FONT};text-decoration:none;${
        primary ? `padding:12px 22px;background:${C.gold};color:${C.navyText};` : `padding:10px 20px;background:#ffffff;color:${C.navy};border:2px solid ${C.navy};`
      }">${label}</a>
    </td>`;

const stats = (d: InquiryEmailData) => {
  const stat = (value: number, one: string, many: string) => `
      <td align="center" style="padding:14px 6px;">
        <div style="font:700 22px/1.1 ${FONT};color:${C.navyText};">${value}</div>
        <div style="font:12px/1.4 ${FONT};color:${C.muted};padding-top:4px;">${value === 1 ? one : many}</div>
      </td>`;
  return `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.goldSoft};border-radius:10px;">
      <tr>${stat(d.nights, "Nacht", "Nächte")}${stat(d.guests, "Person", "Personen")}${stat(d.rooms, "Quartier", "Quartiere")}</tr>
    </table>`;
};

const section = (html: string, top = 22) => `<tr><td style="padding:${top}px 28px 4px;">${html}</td></tr>`;

/** Gemeinsamer Rahmen: Kopf mit Goldlinie, Inhalt, Fußzeile. */
function layout(o: { title: string; preheader: string; siteName: string; headerRight: string; body: string; footer: string; below: string }): string {
  return `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${esc(o.title)}</title>
</head>
<body style="margin:0;padding:0;background:${C.bg};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(o.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.bg};">
  <tr><td align="center" style="padding:28px 12px;">
    <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid ${C.line};">
      <tr><td style="background:${C.navy};padding:22px 28px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
          <td style="font:700 18px/1.2 ${FONT};color:#ffffff;">${esc(o.siteName)}</td>
          <td align="right" style="font:12px/1.2 ${FONT};color:#C4D2E4;">${esc(o.headerRight)}</td>
        </tr></table>
      </td></tr>
      <tr><td style="height:4px;background:${C.gold};font-size:0;line-height:0;">&nbsp;</td></tr>
      ${o.body}
      <tr><td style="padding:22px 28px 26px;">
        <p style="margin:0;padding-top:16px;border-top:1px solid ${C.line};font:12px/1.6 ${FONT};color:${C.muted};">${o.footer}</p>
      </td></tr>
    </table>
    <p style="margin:16px 0 0;font:11px/1.5 ${FONT};color:${C.muted};">${o.below}</p>
  </td></tr>
</table>
</body>
</html>`;
}

// ---------------------------------------------------------------------------
// 1) Benachrichtigung an den Vermieter
// ---------------------------------------------------------------------------
export function renderInquiryEmail(d: InquiryEmailData): Email {
  const name = `${d.firstName} ${d.lastName}`.trim();
  const subject = `Neue ${d.typeLabel}: ${name} · ${d.arrival} – ${d.departure}`;
  const stay = stayLine(d);
  const received = formatReceived(d.receivedAt);
  const badge = TYPE_COLORS[d.inquiryType] ?? TYPE_COLORS.private;
  const replySubject = encodeURIComponent(`Ihre Anfrage bei ${d.siteName} (${d.arrival} – ${d.departure})`);

  const text = [
    `Neue ${d.typeLabel} über ${d.siteName}`,
    "",
    `Zeitraum: ${d.arrival} – ${d.departure}`,
    stay,
    "",
    `Name: ${name}`,
    d.company ? `Firma: ${d.company}` : null,
    d.phone ? `Telefon: ${d.phone}` : null,
    `E-Mail: ${d.email}`,
    "",
    d.message ? `Nachricht:\n${d.message}` : "Keine Nachricht.",
    "",
    "---",
    `Eingang: ${received}`,
    d.source ? `Quelle: ${d.source}` : null,
    "Antworten Sie direkt auf diese E-Mail – die Antwort geht an den Gast.",
  ]
    .filter((l) => l !== null)
    .join("\n");

  const body = [
    section(
      `<span style="display:inline-block;padding:5px 12px;border-radius:999px;background:${badge.bg};color:${badge.fg};font:600 12px/1 ${FONT};">${esc(d.typeLabel)}</span>
       <h1 style="margin:14px 0 4px;font:700 24px/1.25 ${FONT};color:${C.navyText};">${esc(name)}${
         d.company ? `<span style="font-weight:400;color:${C.muted};"> · ${esc(d.company)}</span>` : ""
       }</h1>
       <p style="margin:0;font:15px/1.5 ${FONT};color:${C.muted};">möchte vom <strong style="color:${C.navyText};">${esc(d.arrival)}</strong> bis <strong style="color:${C.navyText};">${esc(d.departure)}</strong> übernachten.</p>`,
      28,
    ),
    section(stats(d), 16),
    section(
      `${h2("Kontakt")}
       <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
         ${row("Name", esc(name))}
         ${d.company ? row("Firma", esc(d.company)) : ""}
         ${d.phone ? row("Telefon", link(telHref(d.phone), d.phone)) : ""}
         ${row("E-Mail", link(`mailto:${d.email}`, d.email))}
       </table>`,
    ),
    section(
      `${h2("Nachricht")}
       <div style="padding:14px 16px;border-left:3px solid ${C.gold};background:${C.bg};border-radius:0 8px 8px 0;font:15px/1.6 ${FONT};color:${C.navyText};white-space:pre-wrap;">${
         d.message ? esc(d.message) : `<span style="color:${C.muted};font-style:italic;">Keine Nachricht hinterlassen.</span>`
       }</div>`,
    ),
    section(
      `<table role="presentation" cellpadding="0" cellspacing="0"><tr>
         ${button(`mailto:${d.email}?subject=${replySubject}`, "Per E-Mail antworten", true)}
         ${d.phone ? button(telHref(d.phone), "Anrufen", false) : ""}
       </tr></table>`,
      26,
    ),
  ].join("");

  const html = layout({
    title: subject,
    preheader: `${d.arrival} – ${d.departure} · ${stay} · ${name}`,
    siteName: d.siteName,
    headerRight: "Neue Anfrage",
    body,
    footer: `Eingang: ${esc(received)}${d.source ? ` · Quelle: ${esc(d.source)}` : ""}<br>Tipp: Antworten Sie einfach auf diese E-Mail – die Antwort geht direkt an ${esc(
      d.firstName || "den Gast",
    )}.`,
    below: `Automatisch gesendet vom Anfrageformular auf ${esc(d.siteName)}.`,
  });

  return { subject, html, text };
}

// ---------------------------------------------------------------------------
// 2) Eingangsbestätigung an den Gast
// ---------------------------------------------------------------------------
/** Anrede nur mit kurzem, unverdächtigem Vornamen - sonst neutral. */
function greeting(firstName: string): string {
  const name = firstName.trim();
  const safe = name.length > 0 && name.length <= 40 && !/https?:|www\.|@|\.[a-z]{2,}\b/i.test(name);
  return safe ? `Hallo ${name},` : "Guten Tag,";
}

export function renderConfirmationEmail(d: InquiryEmailData, s: SenderInfo): Email {
  const subject = `Ihre Anfrage bei ${d.siteName}: ${d.arrival} – ${d.departure}`;
  const hello = greeting(d.firstName);
  const stay = stayLine(d);
  const site = s.siteUrl.replace(/\/+$/, "");

  const text = [
    hello,
    "",
    `vielen Dank für Ihre Anfrage bei ${d.siteName}. Wir haben sie erhalten und prüfen jetzt die Verfügbarkeit.`,
    "Wir melden uns schnellstmöglich mit Verfügbarkeit und Preis bei Ihnen.",
    "",
    "Ihre Anfrage:",
    `Zeitraum: ${d.arrival} – ${d.departure}`,
    stay,
    `Art: ${d.typeLabel}`,
    "",
    "Bitte beachten Sie: Dies ist eine Eingangsbestätigung, noch keine Buchung.",
    "",
    "Fragen oder Änderungen? Antworten Sie einfach auf diese E-Mail" + (s.phoneDisplay ? ` oder rufen Sie uns an: ${s.phoneDisplay}` : "") + ".",
    "",
    "Viele Grüße",
    d.siteName,
    "",
    "---",
    s.legalLine,
    `Impressum: ${site}/impressum · Datenschutz: ${site}/datenschutz`,
  ].join("\n");

  const step = (n: number, title: string, textHtml: string) => `
    <tr>
      <td style="width:34px;vertical-align:top;padding:0 0 14px;">
        <div style="width:26px;height:26px;border-radius:50%;background:${C.navy};color:#ffffff;font:700 13px/26px ${FONT};text-align:center;">${n}</div>
      </td>
      <td style="vertical-align:top;padding:2px 0 14px;font:14px/1.55 ${FONT};color:${C.muted};">
        <strong style="display:block;color:${C.navyText};font-size:15px;">${title}</strong>${textHtml}
      </td>
    </tr>`;

  const body = [
    section(
      `<h1 style="margin:0 0 10px;font:700 24px/1.25 ${FONT};color:${C.navyText};">Vielen Dank für Ihre Anfrage!</h1>
       <p style="margin:0;font:15px/1.6 ${FONT};color:${C.navyText};">${esc(hello)}<br>
       wir haben Ihre Anfrage erhalten und prüfen jetzt die Verfügbarkeit. Sie hören schnellstmöglich von uns – mit Verfügbarkeit und Preis.</p>`,
      28,
    ),
    section(
      `${h2("Ihre Anfrage")}
       <p style="margin:0 0 12px;font:600 17px/1.4 ${FONT};color:${C.navyText};">${esc(d.arrival)} – ${esc(d.departure)}</p>
       ${stats(d)}`,
    ),
    section(
      `${h2("So geht es weiter")}
       <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:8px;">
         ${step(1, "Wir prüfen die Verfügbarkeit", "für Ihren Zeitraum und die gewünschte Anzahl Quartiere.")}
         ${step(2, "Sie erhalten ein Angebot", "mit Preis und allen Details – direkt vom Vermieter, ohne Buchungsportal.")}
         ${step(3, "Sie entscheiden", "Erst mit Ihrer Zusage wird verbindlich gebucht.")}
       </table>
       <p style="margin:4px 0 0;padding:12px 14px;background:${C.bg};border-radius:8px;font:13px/1.5 ${FONT};color:${C.muted};">
         Bitte beachten Sie: Dies ist eine Eingangsbestätigung, <strong style="color:${C.navyText};">noch keine Buchung</strong>.
       </p>`,
    ),
    section(
      `${h2("Fragen oder Änderungen?")}
       <p style="margin:0 0 14px;font:14px/1.55 ${FONT};color:${C.muted};">Antworten Sie einfach auf diese E-Mail${s.phoneDisplay ? " oder rufen Sie uns an" : ""}.</p>
       <table role="presentation" cellpadding="0" cellspacing="0"><tr>
         ${s.phone ? button(telHref(s.phone), `Anrufen: ${esc(s.phoneDisplay || s.phone)}`, true) : ""}
         ${button(site, "Zur Website", !s.phone)}
       </tr></table>`,
      22,
    ),
  ].join("");

  const html = layout({
    title: subject,
    preheader: `Wir haben Ihre Anfrage für ${d.arrival} – ${d.departure} erhalten und melden uns schnellstmöglich.`,
    siteName: d.siteName,
    headerRight: "Eingangsbestätigung",
    body,
    footer: `Viele Grüße<br><strong style="color:${C.navyText};">${esc(d.siteName)}</strong>`,
    below: `${esc(s.legalLine)}<br><a href="${esc(site)}/impressum" style="color:${C.muted};">Impressum</a> · <a href="${esc(site)}/datenschutz" style="color:${C.muted};">Datenschutz</a><br>Sie erhalten diese E-Mail, weil über ${esc(
      d.siteName,
    )} eine Anfrage mit Ihrer Adresse gestellt wurde.`,
  });

  return { subject, html, text };
}
