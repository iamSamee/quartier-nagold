"use client";
/** Wiederverwendbare Call-to-Actions und Kontakt-Links inkl. Tracking. */
import type { ReactNode } from "react";
import { siteConfig, type InquiryType } from "@/config/site";
import { buildWhatsAppHref, hasWhatsapp } from "@/lib/booking";
import { useCmsLabel } from "@/cms/client";
import { useBooking } from "./BookingProvider";
import { Icon, IconWhatsapp } from "./Icons";

const cx = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(" ");

const hasPhone = () => siteConfig.phone.trim() !== "";
const hasEmail = () => siteConfig.email.trim() !== "";
const telHref = () => "tel:" + siteConfig.phone.replace(/[^\d+]/g, "");

/**
 * Der zentrale Call-to-Action der gesamten Website.
 * Ohne `label` gilt der Haupt-Button-Text aus dem CMS ("cta.avail").
 * `cmsKey` markiert einen eigenen Text als im Editor bearbeitbar.
 */
export function AvailButton({
  label,
  cmsKey,
  variant = "primary",
  inquiryType,
  source = "",
  event = "availability_clicked",
  className = "",
}: {
  label?: string;
  cmsKey?: string;
  variant?: "primary" | "secondary" | "on-dark" | "on-gold";
  inquiryType?: InquiryType;
  source?: string;
  event?: string;
  className?: string;
}) {
  const { track, goToForm } = useBooking();
  const defaultLabel = useCmsLabel("cta.avail") || "Verfügbarkeit prüfen";
  const key = label === undefined ? "cta.avail" : cmsKey;
  const text = label ?? defaultLabel;
  const variantClass = { primary: "btn-primary", "on-dark": "btn-on-dark", "on-gold": "btn-on-gold", secondary: "btn-secondary" }[variant];
  return (
    <button
      type="button"
      className={cx("btn", variantClass, className)}
      onClick={() => {
        track(event, { source: source || "unbekannt" });
        goToForm(inquiryType ? { source, inquiryType } : { source });
      }}
    >
      {key ? <span data-cms={key}>{text}</span> : text}
    </button>
  );
}

/** <a> mit Klick-Tracking. */
export function TrackedLink({
  event,
  source = "",
  href,
  className,
  children,
  external,
}: {
  event: string;
  source?: string;
  href: string;
  className?: string;
  children: ReactNode;
  external?: boolean;
}) {
  const { track } = useBooking();
  return (
    <a
      href={href}
      className={className}
      onClick={() => track(event, { source: source || "unbekannt" })}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
    </a>
  );
}

type BtnVariant = "primary" | "secondary" | "on-dark" | "outline-dark" | "whatsapp";
const btnVariantClass = (v: BtnVariant) =>
  ({ primary: "btn-primary", "on-dark": "btn-on-dark", "outline-dark": "btn-outline-dark", whatsapp: "btn-whatsapp", secondary: "btn-secondary" })[v];

export function PhoneButton({
  variant = "secondary",
  label = "Jetzt anrufen",
  cmsKey,
  source = "",
  className = "",
}: {
  variant?: BtnVariant;
  label?: string;
  cmsKey?: string;
  source?: string;
  className?: string;
}) {
  if (!hasPhone()) return null;
  return (
    <TrackedLink event="phone_clicked" source={source} href={telHref()} className={cx("btn", btnVariantClass(variant), className)}>
      <Icon name="phone" />
      <span data-cms={cmsKey}>{label}</span>
    </TrackedLink>
  );
}

export function WhatsAppButton({
  variant = "whatsapp",
  label = "Per WhatsApp anfragen",
  source = "",
  className = "",
}: {
  variant?: BtnVariant;
  label?: string;
  source?: string;
  className?: string;
}) {
  const { draft } = useBooking();
  if (!hasWhatsapp()) return null;
  return (
    <TrackedLink event="whatsapp_clicked" source={source} href={buildWhatsAppHref(draft)} external className={cx("btn", btnVariantClass(variant), className)}>
      <IconWhatsapp />
      <span>{label}</span>
    </TrackedLink>
  );
}

export function WhatsAppLink({ source, className, children }: { source: string; className?: string; children: ReactNode }) {
  const { draft } = useBooking();
  if (!hasWhatsapp()) return null;
  return (
    <TrackedLink event="whatsapp_clicked" source={source} href={buildWhatsAppHref(draft)} external className={className}>
      {children}
    </TrackedLink>
  );
}

export function EmailLink({ source, className, children }: { source: string; className?: string; children?: ReactNode }) {
  if (!hasEmail()) return null;
  return (
    <TrackedLink event="email_clicked" source={source} href={"mailto:" + siteConfig.email} className={className}>
      {children ?? siteConfig.email}
    </TrackedLink>
  );
}

/** Telefonnummer als reiner Textlink, z. B. im Header oder Footer. */
export function PhoneLink({ source = "", className = "" }: { source?: string; className?: string }) {
  if (!hasPhone()) return null;
  return (
    <TrackedLink event="phone_clicked" source={source} href={telHref()} className={cx("phone-link", className)}>
      <Icon name="phone" className="icon icon-sm" />
      <span>{siteConfig.phoneDisplay || siteConfig.phone}</span>
    </TrackedLink>
  );
}

/** Mobile Sticky-Leiste am unteren Bildschirmrand. */
export function MobileBar() {
  const { track, goToForm } = useBooking();
  return (
    <div className="mobile-bar">
      <div className="mobile-bar-inner">
        {hasPhone() && (
          <TrackedLink event="phone_clicked" source="sticky-bar" href={telHref()} className="mobile-bar-btn">
            <Icon name="phone" />
            Anrufen
          </TrackedLink>
        )}
        <WhatsAppLink source="sticky-bar" className="mobile-bar-btn">
          <IconWhatsapp className="icon wa" />
          WhatsApp
        </WhatsAppLink>
        <button
          type="button"
          className="btn btn-primary mobile-bar-cta"
          onClick={() => {
            track("availability_clicked", { source: "sticky-bar" });
            goToForm({ source: "sticky-bar" });
          }}
        >
          Anfragen
        </button>
      </div>
    </div>
  );
}
