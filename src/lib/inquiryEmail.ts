/**
 * E-Mail-Vorlage für neue Anfragen (Benachrichtigung an den Vermieter).
 *
 * Erzeugt Betreff, HTML-Version und Text-Version. Das HTML ist bewusst
 * tabellenbasiert mit Inline-Styles - nur so sieht es in Outlook, Gmail und
 * Apple Mail gleich aus. Alle Eingaben aus dem Formular werden escaped.
 *
 * Bewusst ohne Projekt-Importe, damit die Vorlage auch einzeln getestet werden kann.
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

function formatReceived(date: Date): string {
  return new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", dateStyle: "full", timeStyle: "short" }).format(date) + " Uhr";
}

export function renderInquiryEmail(d: InquiryEmailData): { subject: string; html: string; text: string } {
  const name = `${d.firstName} ${d.lastName}`.trim();
  const subject = `Neue ${d.typeLabel}: ${name} · ${d.arrival} – ${d.departure}`;
  const stay = `${plural(d.nights, "Nacht", "Nächte")} · ${plural(d.guests, "Person", "Personen")} · ${plural(d.rooms, "Quartier", "Quartiere")}`;
  const received = formatReceived(d.receivedAt);
  const badge = TYPE_COLORS[d.inquiryType] ?? TYPE_COLORS.private;
  const replySubject = encodeURIComponent(`Ihre Anfrage bei ${d.siteName} (${d.arrival} – ${d.departure})`);

  // --- Text-Version ----------------------------------------------------------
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

  // --- HTML-Version ----------------------------------------------------------
  const row = (label: string, value: string) => `
    <tr>
      <td style="padding:10px 0;border-bottom:1px solid ${C.line};font:13px/1.4 ${FONT};color:${C.muted};width:110px;vertical-align:top;">${label}</td>
      <td style="padding:10px 0;border-bottom:1px solid ${C.line};font:600 15px/1.4 ${FONT};color:${C.navyText};vertical-align:top;">${value}</td>
    </tr>`;
  const link = (href: string, label: string) => `<a href="${esc(href)}" style="color:${C.navy};text-decoration:underline;">${esc(label)}</a>`;
  const button = (href: string, label: string, primary: boolean) => `
    <td style="padding:0 8px 0 0;">
      <a href="${esc(href)}" style="display:inline-block;padding:12px 22px;border-radius:8px;font:600 14px/1 ${FONT};text-decoration:none;${
        primary ? `background:${C.gold};color:${C.navyText};` : `background:#ffffff;color:${C.navy};border:2px solid ${C.navy};padding:10px 20px;`
      }">${label}</a>
    </td>`;
  const stat = (value: string, label: string) => `
    <td align="center" style="padding:14px 6px;">
      <div style="font:700 22px/1.1 ${FONT};color:${C.navyText};">${value}</div>
      <div style="font:12px/1.4 ${FONT};color:${C.muted};padding-top:4px;">${label}</div>
    </td>`;

  const html = `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${esc(subject)}</title>
</head>
<body style="margin:0;padding:0;background:${C.bg};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(`${d.arrival} – ${d.departure} · ${stay} · ${name}`)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.bg};">
  <tr><td align="center" style="padding:28px 12px;">
    <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid ${C.line};">

      <!-- Kopf -->
      <tr><td style="background:${C.navy};padding:22px 28px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
          <td style="font:700 18px/1.2 ${FONT};color:#ffffff;">${esc(d.siteName)}</td>
          <td align="right" style="font:12px/1.2 ${FONT};color:#C4D2E4;">Neue Anfrage</td>
        </tr></table>
      </td></tr>
      <tr><td style="height:4px;background:${C.gold};font-size:0;line-height:0;">&nbsp;</td></tr>

      <!-- Titel -->
      <tr><td style="padding:28px 28px 8px;">
        <span style="display:inline-block;padding:5px 12px;border-radius:999px;background:${badge.bg};color:${badge.fg};font:600 12px/1 ${FONT};">${esc(d.typeLabel)}</span>
        <h1 style="margin:14px 0 4px;font:700 24px/1.25 ${FONT};color:${C.navyText};">${esc(name)}${d.company ? `<span style="font-weight:400;color:${C.muted};"> · ${esc(d.company)}</span>` : ""}</h1>
        <p style="margin:0;font:15px/1.5 ${FONT};color:${C.muted};">möchte vom <strong style="color:${C.navyText};">${esc(d.arrival)}</strong> bis <strong style="color:${C.navyText};">${esc(d.departure)}</strong> übernachten.</p>
      </td></tr>

      <!-- Aufenthalt -->
      <tr><td style="padding:16px 28px 4px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.goldSoft};border-radius:10px;">
          <tr>
            ${stat(String(d.nights), d.nights === 1 ? "Nacht" : "Nächte")}
            ${stat(String(d.guests), d.guests === 1 ? "Person" : "Personen")}
            ${stat(String(d.rooms), d.rooms === 1 ? "Quartier" : "Quartiere")}
          </tr>
        </table>
      </td></tr>

      <!-- Kontakt -->
      <tr><td style="padding:22px 28px 4px;">
        <h2 style="margin:0 0 4px;font:700 13px/1.4 ${FONT};letter-spacing:.06em;text-transform:uppercase;color:${C.muted};">Kontakt</h2>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
          ${row("Name", esc(name))}
          ${d.company ? row("Firma", esc(d.company)) : ""}
          ${d.phone ? row("Telefon", link(telHref(d.phone), d.phone)) : ""}
          ${row("E-Mail", link(`mailto:${d.email}`, d.email))}
        </table>
      </td></tr>

      <!-- Nachricht -->
      <tr><td style="padding:22px 28px 4px;">
        <h2 style="margin:0 0 8px;font:700 13px/1.4 ${FONT};letter-spacing:.06em;text-transform:uppercase;color:${C.muted};">Nachricht</h2>
        <div style="padding:14px 16px;border-left:3px solid ${C.gold};background:${C.bg};border-radius:0 8px 8px 0;font:15px/1.6 ${FONT};color:${C.navyText};white-space:pre-wrap;">${
          d.message ? esc(d.message) : `<span style="color:${C.muted};font-style:italic;">Keine Nachricht hinterlassen.</span>`
        }</div>
      </td></tr>

      <!-- Aktionen -->
      <tr><td style="padding:26px 28px 8px;">
        <table role="presentation" cellpadding="0" cellspacing="0"><tr>
          ${button(`mailto:${d.email}?subject=${replySubject}`, "Per E-Mail antworten", true)}
          ${d.phone ? button(telHref(d.phone), "Anrufen", false) : ""}
        </tr></table>
      </td></tr>

      <!-- Fuß -->
      <tr><td style="padding:22px 28px 26px;">
        <p style="margin:0;padding-top:16px;border-top:1px solid ${C.line};font:12px/1.6 ${FONT};color:${C.muted};">
          Eingang: ${esc(received)}${d.source ? ` · Quelle: ${esc(d.source)}` : ""}<br>
          Tipp: Antworten Sie einfach auf diese E-Mail – die Antwort geht direkt an ${esc(d.firstName || "den Gast")}.
        </p>
      </td></tr>

    </table>
    <p style="margin:16px 0 0;font:11px/1.5 ${FONT};color:${C.muted};">Automatisch gesendet vom Anfrageformular auf ${esc(d.siteName)}.</p>
  </td></tr>
</table>
</body>
</html>`;

  return { subject, html, text };
}
