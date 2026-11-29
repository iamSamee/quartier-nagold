/**
 * Abgeleitete Helfer: Kontakt, Karte, Video, Preise, Rechtliches, Schema.org.
 * (1:1 aus php/helpers.php)
 */
import { siteConfig, legalConfig, siteVideo, heroImage, galleryImages, reviews, faqItems, type Room } from "@/config/site";

// --- Kontakt -------------------------------------------------------------

export const hasPhone = () => siteConfig.phone.trim() !== "";
export const hasEmail = () => siteConfig.email.trim() !== "";
export const hasAddress = () => siteConfig.address.street.trim() !== "" && siteConfig.address.postalCode.trim() !== "";
export const hasMap = () => siteConfig.googleMapsEmbedUrl.trim() !== "" || siteConfig.googleMapsUrl.trim() !== "";

export function formatAddress(): string {
  const a = siteConfig.address;
  return [a.street, `${a.postalCode} ${a.city}`.trim(), a.country].map((p) => p.trim()).filter(Boolean).join(", ");
}

export const telHref = () => (hasPhone() ? "tel:" + siteConfig.phone.replace(/[^\d+]/g, "") : "");
export const phoneLabel = () => siteConfig.phoneDisplay || siteConfig.phone;
export const mailtoHref = () => (hasEmail() ? "mailto:" + siteConfig.email : "");

export function mapEmbedSrc(): string {
  const configured = siteConfig.googleMapsEmbedUrl.trim();
  if (configured) return configured;
  if (!hasAddress()) return "";
  return `https://www.google.com/maps?q=${encodeURIComponent(formatAddress())}&hl=de&z=16&output=embed`;
}
export const mapIsEmbedded = () => siteConfig.mapMode !== "link" && mapEmbedSrc() !== "";
export const mapLoadsAutomatically = () => siteConfig.mapMode === "direct" && mapEmbedSrc() !== "";

// --- Video ---------------------------------------------------------------

export const hasOwnVideo = () => siteVideo.src.trim() !== "";
export const hasYoutube = () => siteVideo.youtubeId.trim() !== "";
export const hasVideo = () => hasOwnVideo() || hasYoutube();
export const youtubeEmbedUrl = () =>
  `https://www.youtube-nocookie.com/embed/${siteVideo.youtubeId}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
export const youtubeWatchUrl = () => `https://www.youtube.com/watch?v=${siteVideo.youtubeId}`;
export const hasHeroImage = () => heroImage.src.trim() !== "";

// --- Galerie / Bewertungen -------------------------------------------------

export const hasGallery = () => galleryImages.length > 0;
export const hasReviews = () => reviews.length > 0;
export function averageRating(): number | null {
  if (!hasReviews()) return null;
  const sum = reviews.reduce((s, r) => s + r.rating, 0);
  return Math.round((sum / reviews.length) * 10) / 10;
}

// --- Preise --------------------------------------------------------------

export function formatEuro(value: number): string {
  const formatted = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 0 }).format(Math.round(value));
  return `${formatted} ${siteConfig.pricing.currencySymbol}`;
}

function monthlyTiers() {
  return siteConfig.pricing.tiers.filter((t) => t.unit === "Monat").sort((a, b) => a.standard - b.standard);
}

const perUnit = () => Math.max(1, siteConfig.booking.maxGuestsPerUnit);

export function monthlyPerPerson(): number | null {
  const tiers = monthlyTiers();
  if (tiers.length > 0) return Math.ceil(tiers[0].standard / perUnit());
  if (siteConfig.pricing.fromPerMonth !== null) return Math.ceil(siteConfig.pricing.fromPerMonth / perUnit());
  return null;
}

export type HeadlinePrice = { show: boolean; amount: string; unit: string; basis: string; qualifier: string; shortStay: string };

export function headlinePrice(): HeadlinePrice {
  const empty = { show: false, amount: "", unit: "", basis: "", qualifier: "", shortStay: "" };
  const perPerson = monthlyPerPerson();
  if (!siteConfig.pricing.showPrices || perPerson === null) return empty;
  const occupancyIsFixed = siteConfig.booking.minGuestsPerUnit === siteConfig.booking.maxGuestsPerUnit;
  const cheapest = monthlyTiers()[0];
  return {
    show: true,
    amount: "ab " + formatEuro(perPerson),
    unit: "pro Person / Monat",
    basis: occupancyIsFixed ? `im ${perUnit()}-Bett-Quartier` : `im ${perUnit()}-Bett-Quartier bei Doppelbelegung`,
    qualifier: cheapest ? `${cheapest.label} Aufenthalt` : "",
    shortStay:
      siteConfig.pricing.fromPerNight !== null
        ? `kürzere Aufenthalte ab ${formatEuro(siteConfig.pricing.fromPerNight)} pro Nacht und Quartier`
        : "",
  };
}

export function monthlyTiersPerPerson() {
  return [...monthlyTiers()]
    .sort((a, b) => b.standard - a.standard)
    .map((t) => ({ label: t.label, perPerson: formatEuro(Math.ceil(t.standard / perUnit())) }));
}

export function roomPriceText(room: Room): { main: string; sub: string } {
  if (!siteConfig.pricing.showPrices || room.longStayPriceFrom === null) return { main: "Preis auf Anfrage", sub: "" };
  const price = headlinePrice();
  const parts = [price.basis];
  if (price.qualifier) parts.push(price.qualifier);
  if (room.priceFrom !== null) parts.push(`kürzere Aufenthalte ab ${room.priceFrom} ${siteConfig.pricing.currencySymbol} pro Nacht`);
  return { main: `${price.amount} ${price.unit}`, sub: parts.filter(Boolean).join(" · ") };
}

// --- Rechtliches -------------------------------------------------------------

export function representativeLabel(): string {
  switch (legalConfig.legalForm) {
    case "gmbh":
    case "ug":
      return legalConfig.representatives.length > 1 ? "Geschäftsführer" : "Geschäftsführung";
    case "gbr":
      return "Gesellschafter";
    default:
      return "Inhaber";
  }
}
export const hasRepresentatives = () => legalConfig.representatives.length > 0;
export const hasRegisterEntry = () => legalConfig.registerCourt.trim() !== "" && legalConfig.registerNumber.trim() !== "";
export const hasVatId = () => legalConfig.vatId.trim() !== "";
export const hasHostingProvider = () => legalConfig.hostingProvider.trim() !== "";
export const hasMailboxProvider = () => legalConfig.mailboxProvider.trim() !== "";
export const hasDpo = () => legalConfig.dataProtectionOfficer.trim() !== "";

export function formatRepresentatives(): string {
  const names = legalConfig.representatives.filter((n) => n.trim() !== "");
  if (names.length === 0) return "";
  if (names.length === 1) return names[0];
  const last = names.pop();
  return `${names.join(", ")} und ${last}`;
}

// --- Tracking ------------------------------------------------------------

export function trackingIsEnabled(): boolean {
  const a = siteConfig.analytics;
  return Boolean(a.gaMeasurementId || a.gtmId || a.googleAdsId || a.metaPixelId);
}

// --- JSON-LD / Schema.org ---------------------------------------------------

type Json = Record<string, unknown>;

function clean(input: Json): Json {
  const out: Json = {};
  for (const [k, v] of Object.entries(input)) {
    if (v === null || v === undefined || v === "") continue;
    if (Array.isArray(v) && v.length === 0) continue;
    out[k] = v;
  }
  return out;
}

export function lodgingBusinessSchema(): Json {
  const s = siteConfig;
  const avg = averageRating();
  return clean({
    "@context": "https://schema.org",
    "@type": "LodgingBusiness",
    "@id": `${s.url}/#lodging`,
    name: s.name,
    description: `Monteurszimmer und Mitarbeiterunterkünfte in Nagold. Voll ausgestattete Quartiere für ${s.booking.maxGuestsPerUnit} Personen mit kostenlosem WLAN, eigener Küche und eigenem Bad.`,
    url: s.url,
    logo: s.url + s.logo,
    image: s.url + s.logo,
    telephone: hasPhone() ? s.phone : null,
    email: hasEmail() ? s.email : null,
    priceRange: s.pricing.showPrices && s.pricing.fromPerNight ? `ab ${s.pricing.fromPerNight} ${s.pricing.currencySymbol}` : null,
    currenciesAccepted: s.pricing.currency,
    address: hasAddress()
      ? clean({
          "@type": "PostalAddress",
          streetAddress: s.address.street,
          postalCode: s.address.postalCode,
          addressLocality: s.address.city,
          addressRegion: s.address.region,
          addressCountry: s.address.countryCode,
        })
      : null,
    geo:
      s.geo.latitude !== null && s.geo.longitude !== null
        ? { "@type": "GeoCoordinates", latitude: s.geo.latitude, longitude: s.geo.longitude }
        : null,
    sameAs: [s.googleBusinessUrl, s.social.facebook, s.social.instagram, s.social.linkedin].filter(Boolean),
    aggregateRating: hasReviews() && avg !== null ? { "@type": "AggregateRating", ratingValue: avg, reviewCount: reviews.length } : null,
    amenityFeature: [
      "Kostenloses WLAN", "Eigene Küche", "Eigenes Bad mit Dusche", "TV",
      "Waschmaschine und Trockner", "Parkplatz", "Fahrradabstellraum", "Garten", "Balkon",
    ].map((name) => ({ "@type": "LocationFeatureSpecification", name, value: true })),
  });
}

export function organizationSchema(): Json {
  const s = siteConfig;
  return clean({
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${s.url}/#organization`,
    name: s.legalName || s.name,
    url: s.url,
    logo: s.url + s.logo,
    contactPoint: hasPhone()
      ? { "@type": "ContactPoint", telephone: s.phone, contactType: "reservations", areaServed: "DE", availableLanguage: ["de"] }
      : null,
  });
}

/** FAQ-Schema; `items` sind die (ggf. im CMS geänderten) Fragen und Antworten. */
export function faqSchema(items: { question: string; answer: string }[] = faqItems): Json {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]): Json {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: siteConfig.url + item.path,
    })),
  };
}
