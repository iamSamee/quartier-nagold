/**
 * CMS-Schema: Welche Texte, Bilder, Farben und Schriften die Kundin/der Kunde
 * im Editor (/admin) ändern kann - inklusive der Standardwerte.
 *
 * Die Standardwerte bleiben im Code. Der CMS-Speicher (content/content.json)
 * enthält nur Abweichungen davon. "Zurücksetzen" im Editor entfernt die
 * Abweichung wieder.
 *
 * Neues Feld hinzufügen:
 *   1. hier in `textFields` (oder `imageFields`) eintragen
 *   2. in der Komponente `t("schlüssel")` ausgeben und das Element mit
 *      data-cms="schlüssel" markieren (für die Live-Vorschau)
 *
 * Diese Datei wird auch im Browser (Editor) geladen - keine Server-Importe.
 */
import { siteConfig, siteVideo, heroImage, rooms, houseFeatures, faqItems, galleryImages } from "@/config/site";

export type TextField = {
  key: string;
  label: string;
  group: string;
  default: string;
  multiline?: boolean;
};

export type ImageField = {
  /** Original-Pfad; dient zugleich als Schlüssel. */
  key: string;
  label: string;
  group: string;
  alt: string;
  width: number;
  height: number;
};

export type ImageOverride = { src: string; alt?: string; width?: number; height?: number };

export type Theme = {
  primary?: string;
  accent?: string;
  headingFont?: string;
  bodyFont?: string;
};

export type CmsContent = {
  texts: Record<string, string>;
  images: Record<string, ImageOverride>;
  theme: Theme;
  updatedAt?: string;
};

export const emptyContent = (): CmsContent => ({ texts: {}, images: {}, theme: {} });

// ---------------------------------------------------------------------------
// Texte
// ---------------------------------------------------------------------------
const loc = siteConfig.location;
const fields: TextField[] = [];
const add = (group: string, key: string, label: string, value: string, multiline = false) =>
  fields.push({ group, key, label, default: value, multiline: multiline || value.length > 70 });

let g = "Allgemein";
add(g, "cta.avail", "Haupt-Button (überall)", "Verfügbarkeit prüfen");
add(g, "footer.tagline", "Footer: Unterzeile", siteConfig.tagline);
add(g, "seo.home.title", "Google: Seitentitel Startseite", "Monteurszimmer & Mitarbeiterunterkunft in Nagold");
add(
  g,
  "seo.home.description",
  "Google: Beschreibung Startseite",
  "Voll ausgestattete Monteurszimmer und Mitarbeiterunterkünfte in Nagold: eigene Küche, eigenes Bad, kostenloses WLAN, Bahnhof 350 m. Jetzt Verfügbarkeit und Preis anfragen.",
  true,
);

g = "Kopfbereich";
add(g, "hero.badge", "Kennzeichen über der Überschrift", "Zentral in Nagold");
add(g, "hero.title", "Hauptüberschrift", "Monteurszimmer & Mitarbeiter­unterkünfte in Nagold", true);
add(g, "hero.subtitle", "Unterzeile", "Zentral gelegen. Flexibel buchbar. Ideal für Monteure, Mitarbeiter und Geschäftsreisende.");
[
  `Bahnhof nur ${loc.trainStationDistance} entfernt`,
  `Innenstadt in ca. ${loc.cityCenterWalkingTime} erreichbar`,
  "Kostenloses WLAN inklusive",
  "Eigene Küche und eigenes Bad",
  "Für Einzelpersonen und Teams",
  "Direkte Anfrage ohne Buchungsportal",
].forEach((text, i) => add(g, `hero.highlight.${i + 1}`, `Vorteil ${i + 1}`, text));
add(g, "hero.panel.title", "Formular: Überschrift", "Verfügbarkeit prüfen");
add(g, "hero.panel.text", "Formular: Hinweis", "Zeitraum und Personenzahl angeben – den Rest klären wir direkt mit Ihnen.");
add(g, "hero.price.note", "Preis: letzte Zeile", "Direkt beim Vermieter anfragen – ohne Buchungsportal.");

g = "Lage-Kennzahlen";
add(g, "loc.station.value", "Bahnhof: Wert", loc.trainStationDistance);
add(g, "loc.station.label", "Bahnhof: Bezeichnung", loc.trainStationLabel);
add(g, "loc.center.value", "Innenstadt: Wert", loc.cityCenterWalkingTime);
add(g, "loc.center.label", "Innenstadt: Bezeichnung", loc.cityCenterLabel);
add(g, "loc.ldt.value", "LDT: Wert", loc.ldtWalkingTime);
add(g, "loc.ldt.label", "LDT: Bezeichnung", loc.ldtLabel);

g = "Video";
add(g, "video.title", "Überschrift", siteVideo.heading);
add(g, "video.text", "Beschreibung", siteVideo.description, true);
siteVideo.chapters.forEach((text, i) => add(g, `video.chapter.${i + 1}`, `Kapitel ${i + 1}`, text));
add(g, "video.cta", "Text neben dem Button", "Gefällt Ihnen, was Sie sehen? Zeitraum und Personenzahl genügen für eine Anfrage.");

g = "Vorteile";
add(g, "benefits.title", "Überschrift", "Einfach untergebracht.");
[
  ["Zentrale Lage", "Kurze Wege zu Bahnhof, Innenstadt und wichtigen Arbeitgebern."],
  ["Flexible Aufenthalte", "Von mehrwöchigen Einsätzen bis zu Projekten über mehrere Monate."],
  ["Für Unternehmen", "Auch mehrere Mitarbeiter können in einem Zug angefragt werden."],
  ["Direkter Kontakt", "Keine Vermittlung, keine Portalgebühren, keine Umwege."],
  ["Schnelle Anfrage", "Zeitraum und Personenzahl genügen für eine erste Rückmeldung."],
  ["Persönliche Abstimmung", "Ein fester Ansprechpartner für Firmen und Gäste."],
].forEach(([title, text], i) => {
  add(g, `benefits.${i + 1}.title`, `Vorteil ${i + 1}: Titel`, title);
  add(g, `benefits.${i + 1}.text`, `Vorteil ${i + 1}: Text`, text);
});

g = "Quartiere";
add(g, "rooms.title", "Überschrift", "Ihr Quartier");
add(
  g,
  "rooms.lead",
  "Einleitung",
  `${siteConfig.booking.totalUnits} voll ausgestattete Quartiere für jeweils ${siteConfig.booking.maxGuestsPerUnit} Personen – mit eigener Küche und eigenem Bad.`,
);
rooms.forEach((room) => {
  add(g, `room.${room.id}.name`, `${room.name}: Name`, room.name);
  add(g, `room.${room.id}.description`, `${room.name}: Beschreibung`, room.description, true);
});
houseFeatures.forEach((text, i) => add(g, `features.${i + 1}`, `Ausstattung ${i + 1}`, text));

g = "Für Firmen";
add(g, "company.title", "Überschrift", "Unterkunft für Ihre Mitarbeiter gesucht?");
add(
  g,
  "company.text",
  "Text",
  "Sie benötigen kurzfristig oder regelmäßig Unterkünfte für Monteure, Techniker oder Projektmitarbeiter in Nagold? Teilen Sie uns Personenzahl und Aufenthaltszeitraum mit – wir erstellen Ihnen ein passendes Angebot.",
);
[
  "Mehrere Mitarbeiter gleichzeitig möglich",
  "Aufenthalte über mehrere Wochen oder Monate",
  "Eine zentrale Anfrage statt vieler Einzelbuchungen",
  "Schnelle Abstimmung, individuelle Angebote",
  "Fester persönlicher Ansprechpartner",
  "Auch für wiederkehrende Einsätze",
].forEach((text, i) => add(g, `company.item.${i + 1}`, `Punkt ${i + 1}`, text));
add(g, "company.panel", "Kasten: Text", "Nennen Sie uns Zeitraum und Personenzahl – den Rest übernehmen wir.");
add(g, "company.button", "Kasten: Button", "Firmenunterkunft anfragen");

g = "Langzeit";
add(g, "longstay.title", "Überschrift", "Mitarbeiter länger in Nagold?");
add(
  g,
  "longstay.text",
  "Text",
  "Bei längeren Projekten oder Arbeitseinsätzen können Unterkünfte über mehrere Wochen oder Monate angefragt werden. Ab drei, sechs und neun Monaten gelten gestaffelte Monatspreise.",
);
[
  "Planbarer Aufenthalt über die gesamte Projektlaufzeit",
  "Mehrere Mitarbeiter gleichzeitig möglich",
  "Flexible Laufzeiten",
  "Individuelle Konditionen möglich",
  "Direkter Ansprechpartner",
  "Weniger organisatorischer Aufwand für Ihr Unternehmen",
].forEach((text, i) => add(g, `longstay.item.${i + 1}`, `Punkt ${i + 1}`, text));
add(g, "longstay.label", "Preiskasten: Bezeichnung", "Langzeitpreis");
add(g, "longstay.note", "Preiskasten: Hinweis", siteConfig.pricing.note);
add(g, "longstay.button", "Preiskasten: Button", "Langzeitunterkunft anfragen");

g = "Lage";
add(g, "location.title", "Überschrift", "Zentral in Nagold");
add(g, "location.lead", "Einleitung", "Kurze Wege zu Bahnhof, Innenstadt und Arbeitsstelle – zu Fuß, ohne Auto.");
add(g, "location.arrival.title", "Anreise: Überschrift", "Anreise");
add(
  g,
  "location.arrival.text",
  "Anreise: Text",
  "Mit der Bahn bis Nagold und in wenigen Minuten zu Fuß zur Unterkunft. Parkplätze stehen direkt am Haus nach Verfügbarkeit zur Verfügung.",
);
add(g, "location.button", "Anreise: Button", "Unterkunft in Nagold anfragen");
add(g, "location.review.title", "Bewertung: Überschrift", "Schon bei uns gewesen?");
add(g, "location.review.text", "Bewertung: Text", "Wir freuen uns über Ihre Bewertung auf Google – sie hilft anderen Gästen bei der Wahl.");
add(g, "location.review.link", "Bewertung: Link-Text", "Bewertung auf Google schreiben");

g = "Galerie";
add(g, "gallery.title", "Überschrift", "Bilder");

g = "Häufige Fragen";
add(g, "faq.title", "Überschrift", "Häufige Fragen");
faqItems.forEach((item, i) => {
  add(g, `faq.${i + 1}.q`, `Frage ${i + 1}`, item.question);
  add(g, `faq.${i + 1}.a`, `Antwort ${i + 1}`, item.answer, true);
});

g = "Abschluss";
add(g, "final.title", "Überschrift", "Unterkunft in Nagold gesucht?");
add(g, "final.text", "Text", "Jetzt Zeitraum und Personenzahl angeben und Verfügbarkeit prüfen.");
add(g, "final.button", "Button", "Jetzt Verfügbarkeit prüfen");
add(g, "final.phone", "Telefon-Button", "Direkt anrufen");

export const textFields: TextField[] = fields;
export const textDefaults: Record<string, string> = Object.fromEntries(fields.map((f) => [f.key, f.default]));
export const textGroups: string[] = [...new Set(fields.map((f) => f.group))];

// ---------------------------------------------------------------------------
// Bilder (Schlüssel = Original-Pfad; ein Austausch gilt überall, wo das Bild vorkommt)
// ---------------------------------------------------------------------------
const imageLabels: Record<string, string> = {
  "apartment-wohnbereich": "Wohnbereich",
  "apartment-arbeitsplaetze": "Arbeitsplätze",
  "apartment-dachgeschoss": "Dachgeschoss",
  "apartment-kueche": "Küche",
  "apartment-kueche-detail": "Küche (Detail)",
  "apartment-bad": "Bad",
  "apartment-bad-dachgeschoss": "Bad (Dachgeschoss)",
  "apartment-balkon": "Balkon",
  "gebaeude-luftaufnahme": "Gebäude von oben",
};
const baseName = (src: string) => src.split("/").pop()!.replace(/\.\w+$/, "");

export const imageFields: ImageField[] = [
  { key: siteConfig.logo, label: "Logo", group: "Allgemein", alt: siteConfig.logoAlt, width: siteConfig.logoWidth, height: siteConfig.logoHeight },
  { key: heroImage.src, label: "Hintergrund oben", group: "Kopfbereich", alt: "", width: heroImage.width, height: heroImage.height },
  { key: siteVideo.poster, label: "Vorschaubild Video", group: "Video", alt: "", width: 1080, height: 1920 },
  ...galleryImages.map((img) => ({
    key: img.src,
    label: imageLabels[baseName(img.src)] ?? baseName(img.src),
    group: "Quartiere & Galerie",
    alt: img.alt,
    width: img.width,
    height: img.height,
  })),
];
export const imageKeys = new Set(imageFields.map((f) => f.key));

// ---------------------------------------------------------------------------
// Schriften (selbst gehostet, siehe src/cms/fonts.ts) und Farben
// ---------------------------------------------------------------------------
export const fontOptions: { id: string; label: string; css: string }[] = [
  { id: "archivo", label: "Archivo (Standard)", css: "'Archivo'" },
  { id: "inter", label: "Inter", css: "var(--font-inter)" },
  { id: "manrope", label: "Manrope", css: "var(--font-manrope)" },
  { id: "dm-sans", label: "DM Sans", css: "var(--font-dm-sans)" },
  { id: "montserrat", label: "Montserrat", css: "var(--font-montserrat)" },
  { id: "open-sans", label: "Open Sans", css: "var(--font-open-sans)" },
  { id: "lora", label: "Lora (Serif)", css: "var(--font-lora)" },
  { id: "playfair", label: "Playfair Display (Serif)", css: "var(--font-playfair)" },
];

export const colorDefaults = { primary: "#0D2340", accent: "#B0884F" };
