"use client";
/**
 * Gemeinsamer Buchungsentwurf (Zeitraum, Personen, Quartiere, Anfrageart, Quelle)
 * für alle Formulare und Buttons der Seite. Persistiert in sessionStorage, damit er
 * auch über Seitenwechsel (z. B. Impressum -> Startseite #anfrage) erhalten bleibt.
 * Dazu Tracking und "zum Anfrageformular springen".
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { defaultDraft, type BookingDraft } from "@/lib/booking";

const STORAGE_KEY = "qnBookingDraft";
const FORM_ID = "anfrage";

export type AnalyticsIds = { gaMeasurementId?: string; gtmId?: string; googleAdsId?: string; metaPixelId?: string };

type TrackPayload = Record<string, unknown>;

type BookingContextValue = {
  draft: BookingDraft;
  hydrated: boolean;
  updateDraft: (patch: Partial<BookingDraft>) => void;
  goToForm: (patch?: Partial<BookingDraft>) => void;
  track: (event: string, payload?: TrackPayload) => void;
};

const BookingContext = createContext<BookingContextValue | null>(null);

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    qnTrack?: (event: string, payload?: TrackPayload) => void;
  }
}

export function BookingProvider({ analytics, children }: { analytics: AnalyticsIds; children: ReactNode }) {
  const [draft, setDraft] = useState<BookingDraft>(defaultDraft);
  const [hydrated, setHydrated] = useState(false);
  const draftRef = useRef(draft);

  // Erst nach dem Mount aus sessionStorage lesen (sonst Hydration-Mismatch).
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const stored = { ...defaultDraft(), ...JSON.parse(raw) };
        draftRef.current = stored;
        // Bewusst erst nach dem Mount: sessionStorage gibt es beim Server-Rendering nicht.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setDraft(stored);
      }
    } catch {
      /* privater Modus o. ä. - kein Problem */
    }
     
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    } catch {
      /* ignorieren */
    }
  }, [draft, hydrated]);

  const updateDraft = useCallback((patch: Partial<BookingDraft>) => {
    // Synchron berechnen, damit goToForm() direkt danach den neuen Stand sieht.
    const next = { ...draftRef.current, ...patch };
    draftRef.current = next;
    setDraft(next);
  }, []);

  const track = useCallback(
    (event: string, payload: TrackPayload = {}) => {
      if (analytics.gtmId) {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ event, ...payload });
      }
      if ((analytics.gaMeasurementId || analytics.googleAdsId) && typeof window.gtag === "function") {
        window.gtag("event", event, payload);
      }
      if (analytics.metaPixelId && typeof window.fbq === "function") {
        window.fbq("trackCustom", event, payload);
      }
    },
    [analytics],
  );

  useEffect(() => {
    window.qnTrack = track;
  }, [track]);

  const goToForm = useCallback(
    (patch?: Partial<BookingDraft>) => {
      if (patch) updateDraft(patch);
      const target = document.getElementById(FORM_ID);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        window.setTimeout(() => {
          const firstEmpty = !draftRef.current.arrivalDate
            ? document.getElementById("form-anreise")
            : document.getElementById("form-nachname");
          firstEmpty?.focus({ preventScroll: true });
        }, 400);
      } else {
        // Kein Formular auf dieser Seite: Entwurf sofort sichern, dann zur Startseite.
        try {
          sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draftRef.current));
        } catch {
          /* ignorieren */
        }
        // Volle Navigation, damit die Startseite direkt zum Formular-Anker springt.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.href = "/#" + FORM_ID;
      }
    },
    [updateDraft],
  );

  const value = useMemo(() => ({ draft, hydrated, updateDraft, goToForm, track }), [draft, hydrated, updateDraft, goToForm, track]);

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBooking(): BookingContextValue {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error("useBooking muss innerhalb von <BookingProvider> verwendet werden.");
  return ctx;
}

/** Landingpage: Anfrageart und Quelle vorbelegen (ersetzt data-preset-* am <body>). */
export function PresetInquiryType({ inquiryType, source }: { inquiryType: BookingDraft["inquiryType"]; source: string }) {
  const { hydrated, updateDraft } = useBooking();
  useEffect(() => {
    if (hydrated) updateDraft({ inquiryType, source });
  }, [hydrated, inquiryType, source, updateDraft]);
  return null;
}
