/**
 * Buchungslogik: Datum, Belegung, Validierung, WhatsApp-Text.
 * Wird identisch im Browser (Formulare) und auf dem Server (/api/anfrage) genutzt.
 */
import { siteConfig, type InquiryType } from "@/config/site";

const BOOKING = siteConfig.booking;

export type BookingDraft = {
  arrivalDate: string;
  departureDate: string;
  guests: number;
  rooms: number;
  inquiryType: InquiryType;
  source: string;
};

export type Inquiry = BookingDraft & {
  firstName: string;
  lastName: string;
  company: string;
  phone: string;
  email: string;
  message: string;
  website?: string;
};

export type FieldErrors = Partial<Record<string, string>>;

// --- Datum -----------------------------------------------------------------

const pad = (n: number) => String(n).padStart(2, "0");

export function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function parseDateTs(value: string | undefined | null): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return NaN;
  const [y, m, d] = (value as string).split("-").map(Number);
  const ts = Date.UTC(y, m - 1, d);
  const check = new Date(ts);
  // Rundreise-Prüfung wie 2026-02-31 abfangen.
  if (check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) return NaN;
  return ts;
}

export function nightsBetween(arrival: string, departure: string): number {
  const from = parseDateTs(arrival);
  const to = parseDateTs(departure);
  if (isNaN(from) || isNaN(to)) return 0;
  return Math.round((to - from) / 86400000);
}

export function formatDateDe(value: string): string {
  const ts = parseDateTs(value);
  if (isNaN(ts)) return value;
  const d = new Date(ts);
  return `${pad(d.getUTCDate())}.${pad(d.getUTCMonth() + 1)}.${d.getUTCFullYear()}`;
}

// --- Belegung ----------------------------------------------------------------

export function minGuests(): number {
  return Math.max(1, BOOKING.minGuestsPerUnit || 1);
}

export function recommendedUnits(guests: number): number {
  const perUnit = Math.max(1, BOOKING.maxGuestsPerUnit || 1);
  if (!isFinite(guests) || guests < 1) return 1;
  return Math.min(BOOKING.maxUnits, Math.max(1, Math.ceil(guests / perUnit)));
}

export function unitsAreSufficient(guests: number, rooms: number): boolean {
  return rooms * BOOKING.maxGuestsPerUnit >= guests;
}

export function defaultDraft(): BookingDraft {
  return { arrivalDate: "", departureDate: "", guests: minGuests(), rooms: 1, inquiryType: "private", source: "" };
}

// --- Validierung ---------------------------------------------------------------

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

export function validateAvailability(input: Partial<BookingDraft>): FieldErrors {
  const errors: FieldErrors = {};
  const minStay = BOOKING.minStayNights || 0;
  const arrival = typeof input.arrivalDate === "string" ? input.arrivalDate : "";
  const departure = typeof input.departureDate === "string" ? input.departureDate : "";

  if (!arrival) {
    errors.arrivalDate = "Bitte Anreisedatum angeben.";
  } else if (isNaN(parseDateTs(arrival))) {
    errors.arrivalDate = "Bitte ein gültiges Datum angeben.";
  } else if (parseDateTs(arrival) < parseDateTs(todayIso())) {
    errors.arrivalDate = "Die Anreise darf nicht in der Vergangenheit liegen.";
  }

  if (!departure) {
    errors.departureDate = "Bitte Abreisedatum angeben.";
  } else if (isNaN(parseDateTs(departure))) {
    errors.departureDate = "Bitte ein gültiges Datum angeben.";
  }

  if (!errors.arrivalDate && !errors.departureDate) {
    const nights = nightsBetween(arrival, departure);
    if (nights <= 0) {
      errors.departureDate = "Die Abreise muss nach der Anreise liegen.";
    } else if (minStay > 0 && nights < minStay) {
      errors.departureDate = `Mindestaufenthalt sind ${minStay} Nächte. Ihr Zeitraum umfasst ${nights} ${nights === 1 ? "Nacht" : "Nächte"}.`;
    }
  }

  const guests = Math.trunc(Number(input.guests));
  const minG = minGuests();
  if (!isFinite(guests) || guests < 1) {
    errors.guests = "Bitte Personenzahl angeben.";
  } else if (guests < minG) {
    errors.guests = `Quartiere werden ab ${minG} Personen vergeben.`;
  } else if (guests > BOOKING.maxGuests) {
    errors.guests = `Für mehr als ${BOOKING.maxGuests} Personen melden Sie sich bitte direkt bei uns.`;
  }

  return errors;
}

const str = (v: unknown) => (typeof v === "string" ? v : "");

export function validateInquiry(input: Partial<Inquiry>): FieldErrors {
  const errors = validateAvailability(input);
  const rooms = Math.trunc(Number(input.rooms));
  const guests = Math.trunc(Number(input.guests));

  if (!isFinite(rooms) || rooms < 1) {
    errors.rooms = "Bitte Anzahl der Quartiere angeben.";
  } else if (rooms > BOOKING.maxUnits) {
    errors.rooms = `Bitte fragen Sie maximal ${BOOKING.maxUnits} Quartiere gleichzeitig an.`;
  } else if (!errors.guests && !unitsAreSufficient(guests, rooms)) {
    errors.rooms = `Ein Quartier wird für ${BOOKING.maxGuestsPerUnit} Personen vergeben. Für ${guests} Personen werden ${recommendedUnits(guests)} Quartiere benötigt.`;
  }

  if (!str(input.firstName).trim()) errors.firstName = "Bitte Vorname angeben.";
  else if (str(input.firstName).trim().length > 80) errors.firstName = "Bitte maximal 80 Zeichen.";
  if (!str(input.lastName).trim()) errors.lastName = "Bitte Nachname angeben.";
  else if (str(input.lastName).trim().length > 80) errors.lastName = "Bitte maximal 80 Zeichen.";
  if (!str(input.company).trim()) errors.company = "Bitte Firma angeben – bei privaten Anfragen genügt „privat“.";
  else if (str(input.company).trim().length > 120) errors.company = "Bitte maximal 120 Zeichen.";

  const phone = str(input.phone).trim();
  if (!phone) {
    errors.phone = "Bitte Telefonnummer angeben.";
  } else if (phone.replace(/\D/g, "").length < 6) {
    errors.phone = "Bitte eine vollständige Telefonnummer angeben.";
  }

  const email = str(input.email).trim();
  if (!email) {
    errors.email = "Bitte E-Mail-Adresse angeben, damit wir antworten können.";
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = "Diese E-Mail-Adresse sieht nicht vollständig aus.";
  }

  const message = str(input.message);
  if (!message.trim()) {
    errors.message = "Bitte kurz beschreiben, worum es geht – etwa Projektdauer oder Anzahl Mitarbeiter.";
  } else if ([...message].length > 2000) {
    errors.message = "Bitte fassen Sie sich etwas kürzer (maximal 2000 Zeichen).";
  }

  return errors;
}

export const hasErrors = (errors: FieldErrors) => Object.keys(errors).length > 0;

// --- WhatsApp ----------------------------------------------------------------

export function hasWhatsapp(): boolean {
  return siteConfig.whatsapp.trim() !== "";
}

export function buildWhatsAppMessage(d: Partial<BookingDraft> = {}): string {
  const parts = [`Hallo, ich interessiere mich für eine Unterkunft im ${siteConfig.name}.`];
  const arrival = d.arrivalDate ? formatDateDe(d.arrivalDate) : "";
  const departure = d.departureDate ? formatDateDe(d.departureDate) : "";
  if (arrival && departure) {
    parts.push(`Mein gewünschter Zeitraum ist von ${arrival} bis ${departure}.`);
  } else if (arrival) {
    parts.push(`Meine gewünschte Anreise ist der ${arrival}.`);
  }
  if (d.guests && d.guests > 0) {
    parts.push(`Wir sind ${d.guests} ${d.guests === 1 ? "Person" : "Personen"}.`);
  }
  parts.push("Können Sie mir Verfügbarkeit und Preis nennen?");
  return parts.join(" ");
}

export function buildWhatsAppHref(d: Partial<BookingDraft> = {}): string {
  if (!hasWhatsapp()) return "";
  const number = siteConfig.whatsapp.replace(/\D/g, "");
  return `https://wa.me/${number}?text=${encodeURIComponent(buildWhatsAppMessage(d))}`;
}
