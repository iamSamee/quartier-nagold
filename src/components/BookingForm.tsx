"use client";
/** Großes Anfrageformular. Sendet an /api/anfrage. */
import { useRef, useState } from "react";
import { siteConfig } from "@/config/site";
import { hasErrors, minGuests, nightsBetween, recommendedUnits, todayIso, validateInquiry, type FieldErrors, type Inquiry } from "@/lib/booking";
import { useBooking } from "./BookingProvider";
import { PhoneButton, WhatsAppButton } from "./Buttons";
import { FieldError } from "./FieldError";
import { Icon } from "./Icons";

type ContactField = "firstName" | "lastName" | "company" | "phone" | "email" | "message";

const fieldIds: Record<string, string> = {
  arrivalDate: "form-anreise",
  departureDate: "form-abreise",
  guests: "form-personen",
  rooms: "form-apartments",
  firstName: "form-vorname",
  lastName: "form-nachname",
  company: "form-firma",
  phone: "form-telefon",
  email: "form-email",
  message: "form-nachricht",
};

const SUBMIT_LABEL = "Verfügbarkeit & Preis anfragen";

export function BookingForm() {
  const { draft, hydrated, updateDraft, track } = useBooking();
  const b = siteConfig.booking;
  const [contact, setContact] = useState<Record<ContactField, string>>({ firstName: "", lastName: "", company: "", phone: "", email: "", message: "" });
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [confirmationSent, setConfirmationSent] = useState(false);
  const [started, setStarted] = useState(false);
  const successRef = useRef<HTMLDivElement>(null);

  const today = hydrated ? todayIso() : undefined;

  const markStarted = () => {
    if (started) return;
    setStarted(true);
    track("booking_form_started", { source: draft.source || "formular" });
  };

  const clear = (field: string) =>
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });

  const cls = (field: string) => (errors[field] ? "field field-error" : "field");

  const guestOptions: number[] = [];
  for (let n = minGuests(); n <= b.maxGuests; n++) guestOptions.push(n);
  const unitOptions: number[] = [];
  for (let n = 1; n <= b.maxUnits; n++) unitOptions.push(n);

  const nights = nightsBetween(draft.arrivalDate, draft.departureDate);
  const needsMore = draft.guests > b.maxGuestsPerUnit;

  const contactInput = (field: ContactField) => ({
    id: fieldIds[field],
    value: contact[field],
    className: cls(field),
    required: true,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      markStarted();
      setContact((c) => ({ ...c, [field]: e.target.value }));
      clear(field);
    },
  });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (submitting) return;

    const inquiry: Inquiry = {
      arrivalDate: draft.arrivalDate,
      departureDate: draft.departureDate,
      guests: Number(draft.guests),
      rooms: Number(draft.rooms),
      inquiryType: draft.inquiryType,
      source: draft.source || "formular",
      ...contact,
    };

    const validation = validateInquiry(inquiry);
    setErrors(validation);
    if (hasErrors(validation)) {
      const first = Object.keys(validation)[0];
      document.getElementById(fieldIds[first])?.focus();
      return;
    }

    setFormError("");
    setSubmitting(true);
    const fail = (msg: string) => {
      setFormError(msg);
      setSubmitting(false);
    };

    try {
      const response = await fetch("/api/anfrage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...inquiry, website }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || !payload.success) {
        if (payload.errors) setErrors(payload.errors);
        fail(payload.message || "Die Anfrage konnte nicht gesendet werden. Bitte versuchen Sie es erneut oder rufen Sie uns an.");
        return;
      }
      track("booking_form_submitted", {
        source: inquiry.source,
        inquiry_type: inquiry.inquiryType,
        guests: inquiry.guests,
        nights: nightsBetween(inquiry.arrivalDate, inquiry.departureDate),
      });
      setConfirmationSent(payload.confirmationSent === true);
      setSuccess(true);
      window.setTimeout(() => successRef.current?.focus(), 0);
    } catch {
      fail("Die Anfrage konnte nicht gesendet werden. Bitte prüfen Sie Ihre Internetverbindung oder rufen Sie uns an.");
    }
  }

  return (
    <section id="anfrage" className="section scroll-mt-24 booking-section">
      <div className="container-page">
        <div className="booking-form-wrap">
          <h2 className="section-title">Unterkunft verfügbar? Jetzt anfragen.</h2>
          <p className="lead max-prose" style={{ marginTop: ".75rem" }}>
            Zeitraum und Personenzahl angeben – wir melden uns schnellstmöglich mit Verfügbarkeit und Preis.
          </p>

          <form id="booking-form" noValidate className="card booking-form" hidden={success} onSubmit={onSubmit}>
            <div className="form-grid-2">
              <div>
                <label htmlFor="form-anreise" className="field-label">
                  Anreise
                </label>
                <input
                  id="form-anreise"
                  type="date"
                  required
                  className={cls("arrivalDate")}
                  min={today}
                  value={draft.arrivalDate}
                  onChange={(e) => {
                    markStarted();
                    updateDraft({ arrivalDate: e.target.value });
                    clear("arrivalDate");
                  }}
                />
                <FieldError message={errors.arrivalDate} />
              </div>
              <div>
                <label htmlFor="form-abreise" className="field-label">
                  Abreise
                </label>
                <input
                  id="form-abreise"
                  type="date"
                  required
                  className={cls("departureDate")}
                  min={hydrated ? draft.arrivalDate || today : undefined}
                  value={draft.departureDate}
                  onChange={(e) => {
                    markStarted();
                    updateDraft({ departureDate: e.target.value });
                    clear("departureDate");
                  }}
                />
                <FieldError message={errors.departureDate} />
              </div>
              <div>
                <label htmlFor="form-personen" className="field-label">
                  Anzahl Personen
                </label>
                <select
                  id="form-personen"
                  className={cls("guests")}
                  value={draft.guests}
                  onChange={(e) => {
                    markStarted();
                    const guests = Number(e.target.value);
                    updateDraft({ guests, rooms: Math.max(draft.rooms, recommendedUnits(guests)) });
                    clear("guests");
                  }}
                >
                  {guestOptions.map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? "Person" : "Personen"}
                    </option>
                  ))}
                </select>
                <FieldError message={errors.guests} />
              </div>
              <div>
                <label htmlFor="form-apartments" className="field-label">
                  Anzahl gewünschter Quartiere
                </label>
                <select
                  id="form-apartments"
                  className={cls("rooms")}
                  value={draft.rooms}
                  onChange={(e) => {
                    markStarted();
                    updateDraft({ rooms: Number(e.target.value) });
                    clear("rooms");
                  }}
                >
                  {unitOptions.map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? "Quartier" : "Quartiere"}
                    </option>
                  ))}
                </select>
                <FieldError message={errors.rooms} />
              </div>
            </div>

            <p className="avail-note" hidden={!needsMore}>
              <Icon name="users" className="icon icon-sm" />
              <span>
                Jedes Quartier wird für {b.maxGuestsPerUnit} Personen ausgelegt. Für {draft.guests} Personen sind daher{" "}
                <strong>{recommendedUnits(draft.guests)} Quartiere</strong> nötig – wir haben das oben schon eingetragen.
              </span>
            </p>

            <p className="avail-minstay" hidden={nights <= 0}>
              {nights > 0 &&
                `Ihr Zeitraum umfasst ${nights} ${nights === 1 ? "Nacht" : "Nächte"}${
                  b.minStayNights > 0 && nights < b.minStayNights ? ` – der Mindestaufenthalt beträgt ${b.minStayNights} Nächte.` : "."
                }`}
            </p>

            <div className="form-contact-grid">
              <div>
                <label htmlFor="form-vorname" className="field-label">
                  Vorname
                </label>
                <input type="text" autoComplete="given-name" {...contactInput("firstName")} />
                <FieldError message={errors.firstName} />
              </div>
              <div>
                <label htmlFor="form-nachname" className="field-label">
                  Nachname
                </label>
                <input type="text" autoComplete="family-name" {...contactInput("lastName")} />
                <FieldError message={errors.lastName} />
              </div>
              <div>
                <label htmlFor="form-firma" className="field-label">
                  Firma
                </label>
                <input type="text" autoComplete="organization" placeholder="Bei privaten Anfragen: privat" {...contactInput("company")} />
                <FieldError message={errors.company} />
              </div>
              <div>
                <label htmlFor="form-telefon" className="field-label">
                  Telefonnummer
                </label>
                <input type="tel" inputMode="tel" autoComplete="tel" {...contactInput("phone")} />
                <FieldError message={errors.phone} />
              </div>
              <div className="col-span-2">
                <label htmlFor="form-email" className="field-label">
                  E-Mail
                </label>
                <input type="email" inputMode="email" autoComplete="email" {...contactInput("email")} />
                <FieldError message={errors.email} />
              </div>
              <div className="col-span-2">
                <label htmlFor="form-nachricht" className="field-label">
                  Nachricht
                </label>
                <textarea rows={4} placeholder="Zum Beispiel: Projektdauer, Anzahl Mitarbeiter, gewünschte Ausstattung" {...contactInput("message")} />
                <FieldError message={errors.message} />
              </div>
            </div>

            <div className="honeypot-field" aria-hidden="true">
              <label htmlFor="form-website">Bitte nicht ausfüllen</label>
              <input id="form-website" name="website" type="text" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
            </div>

            <p id="booking-form-error" role="alert" className="form-error-box" hidden={!formError}>
              {formError}
            </p>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary btn-full btn-auto-sm" disabled={submitting} aria-busy={submitting || undefined}>
                {submitting ? "Anfrage wird gesendet …" : SUBMIT_LABEL}
              </button>
              <p>Alle Felder sind Pflichtfelder. Unverbindlich, kein Konto nötig.</p>
            </div>
          </form>

          <div id="booking-form-success" ref={successRef} className="card form-success" role="status" tabIndex={-1} hidden={!success}>
            <span className="form-success-icon">
              <Icon name="check" className="icon icon-lg" />
            </span>
            <h2 className="section-title">Vielen Dank für Ihre Anfrage.</h2>
            <p className="lead max-prose" style={{ marginInline: "auto", marginTop: ".75rem" }}>
              Wir prüfen die Verfügbarkeit und melden uns schnellstmöglich bei Ihnen.
              {confirmationSent && " Eine Bestätigung haben wir Ihnen per E-Mail geschickt."}
            </p>
            <div className="form-success-actions">
              <PhoneButton source="formular-danke" />
              <WhatsAppButton source="formular-danke" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
