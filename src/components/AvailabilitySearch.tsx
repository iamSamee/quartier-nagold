"use client";
/** Buchungsleiste: Anreise, Abreise, Personen -> springt zum Anfrageformular. */
import { useId, useState } from "react";
import { siteConfig } from "@/config/site";
import { hasErrors, minGuests, recommendedUnits, todayIso, validateAvailability, type FieldErrors } from "@/lib/booking";
import { useBooking } from "./BookingProvider";
import { FieldError } from "./FieldError";
import { Icon } from "./Icons";

export function AvailabilitySearch({ variant = "card", source = "buchungsleiste" }: { variant?: "card" | "bare"; source?: string }) {
  const { draft, hydrated, updateDraft, goToForm, track } = useBooking();
  const [errors, setErrors] = useState<FieldErrors>({});
  const uid = useId().replace(/:/g, "");
  const b = siteConfig.booking;
  const today = hydrated ? todayIso() : undefined;

  const clear = (field: string) =>
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });

  const guestOptions = [];
  for (let n = minGuests(); n <= b.maxGuests; n++) guestOptions.push(n);

  const needsMore = draft.guests > b.maxGuestsPerUnit;

  return (
    <form
      className={`avail-form variant-${variant}`}
      noValidate
      aria-label="Verfügbarkeit prüfen"
      onSubmit={(e) => {
        e.preventDefault();
        const result = validateAvailability(draft);
        setErrors(result);
        track("availability_clicked", { source });
        if (!hasErrors(result)) goToForm({ source });
      }}
    >
      <div className="avail-grid">
        <div>
          <label htmlFor={`${uid}-anreise`} className="field-label">
            Anreise
          </label>
          <div className="field-icon-wrap">
            <Icon name="calendar" />
            <input
              id={`${uid}-anreise`}
              type="date"
              name="anreise"
              autoComplete="off"
              className={errors.arrivalDate ? "field field-error" : "field"}
              min={today}
              value={draft.arrivalDate}
              onChange={(e) => {
                updateDraft({ arrivalDate: e.target.value });
                clear("arrivalDate");
              }}
            />
          </div>
          <FieldError message={errors.arrivalDate} />
        </div>
        <div>
          <label htmlFor={`${uid}-abreise`} className="field-label">
            Abreise
          </label>
          <div className="field-icon-wrap">
            <Icon name="calendar" />
            <input
              id={`${uid}-abreise`}
              type="date"
              name="abreise"
              autoComplete="off"
              className={errors.departureDate ? "field field-error" : "field"}
              min={hydrated ? draft.arrivalDate || today : undefined}
              value={draft.departureDate}
              onChange={(e) => {
                updateDraft({ departureDate: e.target.value });
                clear("departureDate");
              }}
            />
          </div>
          <FieldError message={errors.departureDate} />
        </div>
        <div className="avail-guests">
          <label htmlFor={`${uid}-personen`} className="field-label">
            Personen
          </label>
          <div className="field-icon-wrap">
            <Icon name="users" />
            <select
              id={`${uid}-personen`}
              name="personen"
              className={errors.guests ? "field field-error" : "field"}
              value={draft.guests}
              onChange={(e) => {
                const guests = Number(e.target.value);
                updateDraft({ guests, rooms: recommendedUnits(guests) });
                clear("guests");
              }}
            >
              {guestOptions.map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "Person" : "Personen"}
                </option>
              ))}
            </select>
          </div>
          <FieldError message={errors.guests} />
        </div>
        <button type="submit" className="btn btn-primary btn-full">
          Verfügbarkeit prüfen
        </button>
      </div>

      <p className="avail-note" hidden={!needsMore}>
        <Icon name="users" className="icon icon-sm" />
        <span>
          Für {draft.guests} Personen sind <strong>{recommendedUnits(draft.guests)} Quartiere</strong> vorgesehen – jedes wird für {b.maxGuestsPerUnit} Personen
          vergeben. Wir haben das im Anfrageformular schon eingetragen.
        </span>
      </p>

      {b.minStayNights > 0 && b.minStayVisibility !== "aus" && (
        <p className="avail-minstay">
          Mindestaufenthalt {b.minStayNights} Nächte. Jedes Quartier wird für {b.minGuestsPerUnit} Personen vergeben.
        </p>
      )}
    </form>
  );
}
