/**
 * Verarbeitet das Anfrageformular.
 * Ablauf: Honeypot -> Rate-Limit (pro IP) -> Validierung (identisch zum Client)
 * -> JSON-Backup-Log -> E-Mail-Versand per SMTP -> JSON-Antwort.
 */
import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";
import nodemailer from "nodemailer";
import { legalConfig, siteConfig } from "@/config/site";
import { formatDateDe, nightsBetween, validateInquiry, hasErrors, type Inquiry } from "@/lib/booking";
import { renderConfirmationEmail, renderInquiryEmail, type InquiryEmailData } from "@/lib/inquiryEmail";

const respond = (status: number, body: Record<string, unknown>) => Response.json(body, { status });

// --- Rate-Limiting: 5 Anfragen je IP in 10 Minuten (In-Memory) ----------------
const MAX_REQUESTS = 5;
const WINDOW_MS = 10 * 60 * 1000;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => t > now - WINDOW_MS);
  if (recent.length >= MAX_REQUESTS) {
    hits.set(ip, recent);
    return true;
  }
  recent.push(now);
  hits.set(ip, recent);
  return false;
}

// turbopackIgnore: nur zur Laufzeit genutzt (auf dem Server ein Symlink nach shared/data).
const DATA_DIR = path.join(/* turbopackIgnore: true */ process.cwd(), "data");

const INQUIRY_TYPE_LABEL: Record<string, string> = {
  private: "Privatanfrage",
  company: "Firmenanfrage",
  longstay: "Langzeitanfrage",
};

export async function POST(request: Request) {
  let input: Partial<Inquiry>;
  try {
    input = await request.json();
    if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error();
  } catch {
    return respond(400, { success: false, error: "invalid_json" });
  }

  // --- Honeypot: ausgefüllt -> so tun, als wäre alles gut gelaufen. ------------
  if (String(input.website ?? "").trim() !== "") {
    return respond(200, { success: true });
  }

  const ip = (request.headers.get("x-forwarded-for") ?? request.headers.get("x-real-ip") ?? "unknown").split(",")[0].trim();
  if (rateLimited(ip)) {
    return respond(429, { success: false, error: "too_many_requests" });
  }

  const errors = validateInquiry(input);
  if (hasErrors(errors)) {
    return respond(422, { success: false, errors });
  }

  const s = (v: unknown) => String(v ?? "").trim();
  const firstName = s(input.firstName);
  const lastName = s(input.lastName);
  const company = s(input.company);
  const phone = s(input.phone);
  const email = s(input.email);
  const message = s(input.message);
  const arrival = String(input.arrivalDate);
  const departure = String(input.departureDate);
  const guests = Math.trunc(Number(input.guests));
  const rooms = Math.trunc(Number(input.rooms));
  const inquiryType = s(input.inquiryType) || "private";
  const source = s(input.source);
  const nights = nightsBetween(arrival, departure);

  // --- Backup-Log (JSON Lines): falls der Mailversand fehlschlägt, geht nichts verloren.
  try {
    await mkdir(DATA_DIR, { recursive: true });
    const entry = {
      time: new Date().toISOString(),
      ip,
      inquiryType,
      source,
      firstName,
      lastName,
      company,
      phone,
      email,
      message,
      arrivalDate: arrival,
      departureDate: departure,
      nights,
      guests,
      rooms,
    };
    await appendFile(path.join(DATA_DIR, "inquiries.log"), JSON.stringify(entry) + "\n", "utf8");
  } catch (err) {
    console.error("Backup-Log konnte nicht geschrieben werden:", err);
  }

  // --- An die Buchungsverwaltung weitergeben (parallel zum Mailversand) ------------
  const forwarded = forwardToBookingSystem({
    arrivalDate: arrival,
    departureDate: departure,
    guests,
    rooms,
    firstName,
    lastName,
    company,
    phone,
    email,
    message,
    inquiryType,
    source,
  });

  // --- E-Mail-Versand ------------------------------------------------------------
  const mailData: InquiryEmailData = {
    siteName: siteConfig.name,
    typeLabel: INQUIRY_TYPE_LABEL[inquiryType] ?? "Anfrage",
    inquiryType,
    source,
    arrival: formatDateDe(arrival),
    departure: formatDateDe(departure),
    nights,
    guests,
    rooms,
    firstName,
    lastName,
    company,
    phone,
    email,
    message,
    receivedAt: new Date(),
  };
  const notification = renderInquiryEmail(mailData);

  let mailSent = false;
  let confirmationSent = false;
  const to = (process.env.SMTP_TO_EMAIL ?? "").trim();
  if (to && process.env.SMTP_HOST) {
    try {
      const port = Number(process.env.SMTP_PORT || 465);
      // 'ssl' -> implizites TLS (Port 465), 'tls' -> StartTLS (Port 587).
      const secure = (process.env.SMTP_ENCRYPTION || "ssl") !== "tls";
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port,
        secure,
        requireTLS: !secure,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
        // Ohne Timeout kann ein SMTP-Problem die Anfrage minutenlang hängen lassen.
        connectionTimeout: 12_000,
        greetingTimeout: 12_000,
        socketTimeout: 12_000,
      });
      const fromEmail = process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER;
      const fromName = process.env.SMTP_FROM_NAME || siteConfig.name;
      const from = { name: fromName, address: fromEmail as string };

      // 1) Benachrichtigung an den Vermieter. "Antworten" geht an den Gast.
      try {
        await transporter.sendMail({
          from,
          to,
          replyTo: email ? { name: `${firstName} ${lastName}`.trim(), address: email } : undefined,
          ...notification,
        });
        mailSent = true;
      } catch (err) {
        console.error("Anfrage-Mailversand fehlgeschlagen:", err);
      }

      // 2) Eingangsbestätigung an den Gast. "Antworten" geht an den Vermieter.
      //    Unabhängig von 1): Ein Fehler hier beeinflusst die Anfrage nicht.
      if (email) {
        try {
          const b = legalConfig.businessAddress;
          const confirmation = renderConfirmationEmail(mailData, {
            siteUrl: siteConfig.url,
            phone: siteConfig.phone,
            phoneDisplay: siteConfig.phoneDisplay,
            email: siteConfig.email,
            legalLine: [legalConfig.companyName || siteConfig.name, b.street, `${b.postalCode} ${b.city}`.trim()].filter(Boolean).join(" · "),
          });
          await transporter.sendMail({ from, to: email, replyTo: to, ...confirmation });
          confirmationSent = true;
        } catch (err) {
          console.error("Eingangsbestätigung an den Gast fehlgeschlagen:", err);
        }
      }
    } catch (err) {
      console.error("SMTP-Verbindung fehlgeschlagen:", err);
    }
  }

  await forwarded;

  // Selbst wenn der Mailversand fehlschlägt, ist die Anfrage im Backup-Log gesichert.
  return respond(200, { success: true, mailSent, confirmationSent });
}

/**
 * Legt die Anfrage zusätzlich in der Buchungsverwaltung an (eigene App, siehe
 * BOOKING_INTAKE_URL / BOOKING_INTAKE_KEY in .env.example). Ohne beide Werte passiert
 * nichts. Fehler werden nur geloggt: Für den Gast zählt die Anfrage trotzdem als
 * gesendet, und sie steht weiterhin im Backup-Log und in der E-Mail.
 */
async function forwardToBookingSystem(payload: Record<string, string | number>): Promise<void> {
  const url = (process.env.BOOKING_INTAKE_URL ?? "").trim();
  const key = (process.env.BOOKING_INTAKE_KEY ?? "").trim();
  if (!url || !key) return;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8_000),
      cache: "no-store",
    });
    if (!res.ok) console.error(`Buchungsverwaltung hat die Anfrage abgelehnt: HTTP ${res.status}`, await res.text().catch(() => ""));
  } catch (err) {
    console.error("Buchungsverwaltung nicht erreichbar:", err);
  }
}

export function GET() {
  return respond(405, { success: false, error: "method_not_allowed" });
}
