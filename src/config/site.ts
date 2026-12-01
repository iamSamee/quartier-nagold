/**
 * ---------------------------------------------------------------------------
 * ZENTRALE KONFIGURATION - Quartier Nagold
 * ---------------------------------------------------------------------------
 * Praktisch alles, was sich später ändern kann, steht in dieser Datei.
 * Wer Telefonnummer, Adresse, Preise oder Wegzeiten ändern will, ändert sie
 * hier ein einziges Mal - die gesamte Website zieht nach.
 *
 * WICHTIG: Felder, die noch nicht bekannt sind, bleiben leer ('' bzw. null).
 * Die Website blendet die zugehörigen Elemente dann automatisch aus, statt
 * falsche Angaben zu zeigen. Bitte nichts "vorläufig" erfinden.
 *
 * SMTP-Zugangsdaten stehen NICHT hier, sondern in Umgebungsvariablen
 * (.env.local, siehe .env.example).
 */

export type InquiryType = "private" | "company" | "longstay";

// Für Canonical-URLs, Sitemap, OpenGraph und JSON-LD.
export const SITE_URL = (process.env.SITE_URL || "https://www.quartier-nagold.de").replace(/\/+$/, "");

export const siteConfig = {
  name: "Quartier Nagold",
  // Vollständige Firmierung für Impressum/JSON-LD. Noch offen -> siehe legalConfig.
  legalName: "",
  tagline: "Monteurszimmer und Mitarbeiterunterkünfte in Nagold",
  url: SITE_URL,

  logo: "/images/logo/quartier-nagold-logo.png",
  logoAlt: "Quartier Nagold",
  logoWidth: 800,
  logoHeight: 624,
  ogImage: "/images/logo/og-image.jpg",

  // --- Kontakt ---------------------------------------------------------
  phone: "+4971125264624",
  phoneDisplay: "0711 25264624",
  // Solange leer, werden alle WhatsApp-Buttons ausgeblendet.
  whatsapp: "",
  email: "info@quartier-nagold.de",

  // --- Adresse ---------------------------------------------------------
  address: {
    street: "Kernenstraße 6",
    postalCode: "72202",
    city: "Nagold",
    region: "Baden-Württemberg",
    country: "Deutschland",
    countryCode: "DE",
  },

  geo: {
    latitude: null as number | null,
    longitude: null as number | null,
  },

  // --- Lage - die wichtigsten Verkaufsargumente ------------------------
  location: {
    trainStationDistance: "350 m",
    trainStationLabel: "Bahnhof Nagold",
    cityCenterWalkingTime: "7 Minuten",
    cityCenterLabel: "Innenstadt zu Fuß",
    ldtWalkingTime: "10 Minuten",
    ldtLabel: "LDT Nagold",
  },

  // --- Buchung ---------------------------------------------------------
  booking: {
    minStayNights: 29,
    minStayVisibility: "prominent" as "prominent" | "dezent" | "aus",
    maxGuestsPerUnit: 2,
    minGuestsPerUnit: 2,
    maxGuests: 8,
    maxUnits: 10,
    totalUnits: 10,
  },

  // --- Preise ----------------------------------------------------------
  pricing: {
    showPrices: true,
    currency: "EUR",
    currencySymbol: "€",
    fromPerNight: 62 as number | null,
    fromPerMonth: 1180 as number | null,
    note: "Endpreis abhängig von Quartier, Aufenthaltsdauer und Personenzahl.",
    showFullTable: false,
    tiers: [
      { label: "10 bis 29 Tage", standard: 62, comfort: 74, unit: "Nacht" },
      { label: "ab 3 Monaten", standard: 1400, comfort: 1680, unit: "Monat" },
      { label: "ab 6 Monaten", standard: 1290, comfort: 1550, unit: "Monat" },
      { label: "ab 9 Monaten", standard: 1180, comfort: 1410, unit: "Monat" },
    ],
    showExtras: false,
    extras: [
      { label: "Reinigung Quartier inkl. Küche und Bad", price: "35 €" },
      { label: "Frische Bettwäsche und Handtücher", price: "12 €" },
      { label: "Reinigung inkl. Bettwäsche und Handtücher", price: "40 €" },
      { label: "Waschmaschine", price: "1 € je Nutzung" },
      { label: "Trockner", price: "0,50 € je Nutzung" },
      { label: "Kaution", price: "150 €" },
    ],
  },

  // --- Externe Profile -------------------------------------------------
  googleMapsUrl: "https://maps.app.goo.gl/nT9xBTDsnv5RZbR17",
  // 'direct' | 'consent' | 'link'
  mapMode: "direct" as "direct" | "consent" | "link",
  googleMapsEmbedUrl: "",
  // Google-Unternehmensprofil (Maps-Eintrag) - für JSON-LD "sameAs" und "Alle Bewertungen ansehen".
  googleBusinessUrl: "https://maps.app.goo.gl/nT9xBTDsnv5RZbR17",
  // Direktlink "Bewertung schreiben" für dasselbe Profil (Place ID aus dem Maps-Eintrag).
  // Leer = Link im Footer ausgeblendet.
  googleReviewUrl: "https://search.google.com/local/writereview?placeid=ChIJnZljFhlbl0cRoSjPcbpm2oI",

  social: {
    facebook: "",
    instagram: "",
    linkedin: "",
  },

  // --- Tracking - IDs ausschließlich über Umgebungsvariablen -----------
  analytics: {
    gaMeasurementId: process.env.GA_MEASUREMENT_ID || "",
    gtmId: process.env.GTM_ID || "",
    googleAdsId: process.env.GOOGLE_ADS_ID || "",
    metaPixelId: process.env.META_PIXEL_ID || "",
  },
};

// -----------------------------------------------------------------------
// RECHTLICHE ANGABEN (Impressum & Datenschutz)
// -----------------------------------------------------------------------
export const legalConfig = {
  legalForm: "gmbh" as "einzelunternehmen" | "gbr" | "ek" | "gmbh" | "ug",
  companyName: "Nobre Immobilienverwaltung GmbH",
  representatives: ["Oscar Nobre"],
  businessAddress: {
    street: "Markomannenstraße 11",
    postalCode: "70771",
    city: "Leinfelden-Echterdingen",
    country: "Deutschland",
  },
  registerCourt: "Amtsgericht Stuttgart",
  registerNumber: "HRB 783805",
  vatId: "DE352090883",
  contentResponsible: "",

  // NOCH OFFEN - bitte eintragen, sobald der Webhosting-Vertrag steht.
  hostingProvider: "",
  hostingInEu: true,

  mailProvider: "",
  mailProviderInEu: true,

  mailboxProvider: "STRATO GmbH, Otto-Ostrowski-Straße 7, 10249 Berlin",
  mailboxProviderInEu: true,

  logRetention: "7 Tage",
  inquiryRetention: "6 Monate",

  supervisoryAuthority:
    "Der Landesbeauftragte für den Datenschutz und die Informationsfreiheit Baden-Württemberg, Lautenschlagerstraße 20, 70173 Stuttgart",

  dataProtectionOfficer: "",
};

// -----------------------------------------------------------------------
// VIDEO DER UNTERKUNFT
// -----------------------------------------------------------------------
export const siteVideo = {
  src: "/videos/quartier-nagold.mp4",
  youtubeId: "7XQpKQ3hUvQ",
  aspect: "portrait" as "landscape" | "portrait" | "square",
  poster: "/images/building/video-poster.jpg",
  heading: "Einmal durchs Haus – in 60 Sekunden",
  description:
    "Vom Luftbild über Eingang, Quartier, Küche und Bad bis zum Außenbereich. Danach wissen Sie, was Sie buchen.",
  alt: "Rundgang durch Quartier Nagold: Luftbild von Nagold, das Haus von außen, der Eingang, ein Quartier mit Küchenzeile, das Badezimmer und der Außenbereich",
  chapters: [
    "Nagold aus der Luft",
    "Das Haus und der Eingang",
    "Quartier mit Küchenzeile",
    "Badezimmer",
    "Außenbereich und Stellplätze",
  ],
  captions: "",
};

export const heroImage = {
  src: "/images/building/balkon-aussicht.jpg",
  alt: "",
  width: 960,
  height: 720,
  focus: "50% 45%",
};

// -----------------------------------------------------------------------
// APARTMENTS
// -----------------------------------------------------------------------
export type RoomImage = { src: string; alt: string };

export const houseFeatures = [
  "Kostenloses WLAN",
  "Eigene Küche mit Tellern, Besteck, Töpfen und Pfannen",
  "Wasserkocher und Kaffeemaschine",
  "Eigenes Bad mit Dusche",
  "TV",
  "Kleiderschrank, Tisch, Stühle und Nachttisch",
  "Bettwäsche und Handtücher bei Einzug",
  "Digitaler Zugang ohne Rezeption",
  "Check-in rund um die Uhr nach Bezahlung",
  "Parkplatz direkt am Haus nach Verfügbarkeit",
  "Fahrrad- und E-Bike-Abstellraum im Keller",
  "Waschmaschine und Trockner im Keller",
  "Garten mit Holzkohlegrill und Wäschespinne",
  "Balkon auf jedem Stockwerk",
];

const sharedRoomImages: RoomImage[] = [
  { src: "/images/rooms/apartment-wohnbereich.jpg", alt: "Quartier mit Bett, Schreibtisch und Bürostuhl am Fenster, dahinter die Küchenzeile" },
  { src: "/images/rooms/apartment-arbeitsplaetze.jpg", alt: "Quartier mit Bett, zwei Schreibtischen, Kleiderschrank und Wandfernseher" },
  { src: "/images/rooms/apartment-dachgeschoss.jpg", alt: "Quartier im Dachgeschoss mit Dachschräge, bodentiefem Fenster zum Balkon, Bett und zwei Arbeitsplätzen" },
  { src: "/images/rooms/apartment-kueche.jpg", alt: "Küchenzeile mit Spüle, zwei Kochplatten, Kühlschrank und Kaffeemaschine, daneben der Wohnbereich mit Schreibtisch" },
  { src: "/images/rooms/apartment-bad.jpg", alt: "Badezimmer mit Duschkabine, Waschbecken mit Unterschrank, Spiegelschrank und WC" },
  { src: "/images/rooms/apartment-balkon.jpg", alt: "Balkon mit Tisch und zwei Stühlen, Blick auf die bewaldeten Hänge rund um Nagold" },
];

// Gleiche Bilder, aber die Küche zuerst (Quartier mit Doppelbett).
const kitchenFirstRoomImages: RoomImage[] = [
  ...sharedRoomImages.filter((img) => img.src.includes("kueche")),
  ...sharedRoomImages.filter((img) => !img.src.includes("kueche")),
];

export type Room = {
  id: string;
  slug: string;
  name: string;
  description: string;
  persons: number | null;
  beds: number | null;
  bedType: string;
  sizeSqm: number | null;
  features: string[];
  images: RoomImage[];
  priceFrom: number | null;
  longStayPriceFrom: number | null;
  active: boolean;
};

export const rooms: Room[] = [
  {
    id: "apartment-standard",
    slug: "apartment",
    name: "Quartier",
    description:
      "Voll ausgestattetes Quartier für zwei Personen mit kostenlosem WLAN, eigener Küche und eigenem Bad. Zentral in Nagold, Zugang digital rund um die Uhr.",
    persons: 2,
    beds: null,
    bedType: "",
    sizeSqm: null,
    features: houseFeatures,
    images: sharedRoomImages,
    priceFrom: 62,
    longStayPriceFrom: 1180,
    active: true,
  },
  {
    id: "apartment-doppelbett",
    slug: "apartment-doppelbett",
    name: "Quartier mit Doppelbett",
    description:
      "Gleiche Ausstattung wie das Standard-Quartier, jedoch mit Doppelbett. Geeignet für Paare und Geschäftsreisende. Nur begrenzt verfügbar – bitte anfragen.",
    persons: 2,
    beds: 1,
    bedType: "Doppelbett",
    sizeSqm: null,
    features: houseFeatures,
    images: kitchenFirstRoomImages,
    priceFrom: 62,
    longStayPriceFrom: 1180,
    active: true,
  },
];

export const activeRooms = rooms.filter((r) => r.active);

// -----------------------------------------------------------------------
// BILDERGALERIE
// -----------------------------------------------------------------------
export const galleryCategories = ["Zimmer", "Betten", "Küche", "Badezimmer", "Aufenthaltsbereiche", "Gebäude", "Außenbereich", "Umgebung"];

export type GalleryImage = { src: string; alt: string; category: string; width: number; height: number };

export const galleryImages: GalleryImage[] = [
  { src: "/images/rooms/apartment-wohnbereich.jpg", alt: "Quartier mit Bett, Schreibtisch und Bürostuhl am Fenster, dahinter die Küchenzeile", category: "Zimmer", width: 960, height: 720 },
  { src: "/images/rooms/apartment-arbeitsplaetze.jpg", alt: "Quartier mit Bett, zwei Schreibtischen, Kleiderschrank und Wandfernseher", category: "Zimmer", width: 960, height: 720 },
  { src: "/images/rooms/apartment-dachgeschoss.jpg", alt: "Quartier im Dachgeschoss mit Dachschräge, bodentiefem Fenster zum Balkon, Bett und zwei Arbeitsplätzen", category: "Zimmer", width: 960, height: 720 },
  { src: "/images/rooms/apartment-kueche.jpg", alt: "Küchenzeile mit Spüle, zwei Kochplatten, Kühlschrank und Kaffeemaschine, daneben der Wohnbereich mit Schreibtisch", category: "Küche", width: 1600, height: 1200 },
  { src: "/images/rooms/apartment-kueche-detail.jpg", alt: "Küchenzeile mit Spüle, zwei Kochplatten, Wasserkocher und Toaster sowie Ober- und Unterschränken", category: "Küche", width: 1200, height: 1600 },
  { src: "/images/rooms/apartment-bad.jpg", alt: "Badezimmer mit Duschkabine, Waschbecken mit Unterschrank, Spiegelschrank und WC", category: "Badezimmer", width: 960, height: 720 },
  { src: "/images/rooms/apartment-bad-dachgeschoss.jpg", alt: "Badezimmer im Dachgeschoss mit Duschkabine, Waschbecken, Spiegelschrank und WC", category: "Badezimmer", width: 960, height: 720 },
  { src: "/images/rooms/apartment-balkon.jpg", alt: "Balkon mit Tisch und zwei Stühlen, Blick auf die bewaldeten Hänge rund um Nagold", category: "Außenbereich", width: 960, height: 720 },
  { src: "/images/building/gebaeude-luftaufnahme.jpg", alt: "Das Gebäude von oben: weiß verputztes Mehrfamilienhaus mit rotem Ziegeldach, drei übereinanderliegenden Balkonen und überdachten Stellplätzen unter dem Haus, umgeben von Bäumen", category: "Gebäude", width: 1600, height: 1054 },
];

export const usedCategories = galleryCategories.filter((cat) => galleryImages.some((img) => img.category === cat));

// -----------------------------------------------------------------------
// BEWERTUNGEN - bewusst leer, keine erfundenen Bewertungen.
// -----------------------------------------------------------------------
export type Review = { rating: number; text: string; author: string; date?: string; source?: string };
export const reviews: Review[] = [];

// -----------------------------------------------------------------------
// FAQ
// -----------------------------------------------------------------------
const minStay = siteConfig.booking.minStayNights;
const maxGuestsPerUnit = siteConfig.booking.maxGuestsPerUnit;
const minGuestsPerUnit = siteConfig.booking.minGuestsPerUnit;
const loc = siteConfig.location;

export const faqItems: { question: string; answer: string }[] = [
  { question: "Wie schnell bekomme ich eine Antwort auf meine Anfrage?", answer: "Zeitraum und Personenzahl genügen für eine erste Anfrage. Wir prüfen die Verfügbarkeit und melden uns schnellstmöglich mit Verfügbarkeit und Preis zurück." },
  {
    question: "Gibt es einen Mindestaufenthalt?",
    answer:
      minStay > 0
        ? `Ja. Die Quartiere werden ab ${minStay} Nächten vergeben. Für längere Projekteinsätze gelten gestaffelte, günstigere Monatspreise.`
        : "Die Aufenthaltsdauer ist flexibel. Geben Sie einfach Ihren Wunschzeitraum an.",
  },
  { question: "Können mehrere Mitarbeiter untergebracht werden?", answer: `Ja. Jedes Quartier wird für ${maxGuestsPerUnit} Personen vergeben. Für größere Teams fragen Sie einfach mehrere Quartiere gleichzeitig an – geben Sie dazu Personenzahl und gewünschte Anzahl Quartiere an.` },
  { question: "Sind längere Aufenthalte über mehrere Monate möglich?", answer: "Ja. Aufenthalte über mehrere Wochen oder Monate sind ausdrücklich vorgesehen. Ab drei, sechs und neun Monaten gelten gestaffelte Monatspreise – je länger der Aufenthalt, desto günstiger der Monatspreis." },
  { question: "Gilt der angegebene Preis pro Person?", answer: `Ja. Der genannte Monatspreis versteht sich je Person im ${maxGuestsPerUnit}-Bett-Quartier. Die Quartiere werden für ${minGuestsPerUnit} Personen vergeben – eine Einzelbelegung ist nicht vorgesehen. Nennen Sie uns Personenzahl und Zeitraum, dann erhalten Sie den verbindlichen Preis.` },
  { question: "Wie ist das Quartier ausgestattet?", answer: "Jedes Quartier hat kostenloses WLAN, eine eigene Küche mit Tellern, Besteck, Töpfen und Pfannen, Wasserkocher und Kaffeemaschine, ein eigenes Bad mit Dusche, TV, Kleiderschrank, Tisch, Stühle und Nachttisch. Bettwäsche und Handtücher liegen bei Einzug bereit." },
  { question: "Gibt es WLAN?", answer: "Ja. WLAN ist in allen Quartieren vorhanden und kostenlos – ohne Zeitlimit und ohne Zusatzkosten." },
  { question: "Wie funktioniert der Check-in?", answer: "Der Zugang erfolgt digital, ohne Rezeption. Der Check-in ist grundsätzlich rund um die Uhr möglich, sobald die Bezahlung erfolgt ist. Das passt auch zu späten Anreisen nach Schichtende." },
  { question: "Gibt es Parkplätze?", answer: "Parkplätze stehen direkt am Haus nach Verfügbarkeit zur Verfügung. Für Fahrräder und E-Bikes gibt es einen Abstellraum im Keller." },
  { question: "Kann ich vor Ort Wäsche waschen?", answer: "Ja. Im Keller stehen Waschmaschine und Trockner zur Verfügung, im Garten zusätzlich eine Wäschespinne. Auf Wunsch kann eine Zwischenreinigung mit frischer Bettwäsche gebucht werden." },
  { question: `Wie weit ist der ${loc.trainStationLabel} entfernt?`, answer: `Der Bahnhof Nagold liegt nur rund ${loc.trainStationDistance} entfernt. Die Innenstadt erreichen Sie in etwa ${loc.cityCenterWalkingTime} zu Fuß, LDT Nagold in etwa ${loc.ldtWalkingTime}.` },
  { question: "Wie erhalte ich einen Preis?", answer: "Geben Sie Aufenthaltszeitraum und Personenzahl an. Anschließend erstellen wir ein individuelles Angebot – für Einzelpersonen ebenso wie für Unternehmen." },
  { question: "Können Unternehmen direkt anfragen?", answer: "Ja. Quartier Nagold richtet sich ausdrücklich auch an Unternehmen, die Unterkünfte für Monteure, Techniker oder Projektmitarbeiter benötigen. Nutzen Sie dafür die Anfrage als Unternehmen." },
  { question: "Sind wiederkehrende Buchungen möglich?", answer: "Ja. Unternehmen können auch für wiederkehrende Mitarbeitereinsätze anfragen. Ein fester Ansprechpartner stimmt die Zeiträume direkt mit Ihnen ab." },
];

// -----------------------------------------------------------------------
// SEO-LANDINGPAGES
// -----------------------------------------------------------------------
export type LandingPage = {
  slug: string;
  label: string;
  title: string;
  description: string;
  heading: string;
  intro: string;
  bullets: string[];
  inquiryType: InquiryType;
};

export const landingPages: LandingPage[] = [
  {
    slug: "monteurszimmer-nagold",
    label: "Monteurszimmer Nagold",
    title: "Monteurszimmer Nagold | Quartier Nagold",
    description: "Monteurszimmer in Nagold: voll ausgestattete Quartiere mit eigener Küche und eigenem Bad, Bahnhof 350 m. Jetzt Verfügbarkeit und Preis anfragen.",
    heading: "Monteurszimmer in Nagold",
    intro: "Voll ausgestattete Quartiere für Monteure und Handwerker – zentral in Nagold, mit eigener Küche, eigenem Bad und digitalem Zugang rund um die Uhr.",
    bullets: [
      "Bahnhof Nagold nur rund 350 m entfernt",
      "Kostenloses WLAN in allen Quartieren",
      "Eigene Küche mit Geschirr, Töpfen und Kaffeemaschine",
      "Parkplatz direkt am Haus nach Verfügbarkeit",
      "Check-in rund um die Uhr, auch nach Schichtende",
      "Waschmaschine und Trockner im Haus",
    ],
    inquiryType: "private",
  },
  {
    slug: "mitarbeiterunterkunft-nagold",
    label: "Mitarbeiterunterkunft Nagold",
    title: "Mitarbeiterunterkunft Nagold | Quartier Nagold",
    description: "Mitarbeiterunterkünfte in Nagold für einzelne Mitarbeiter oder ganze Teams. Zentrale Lage, flexible Laufzeiten. Jetzt Angebot anfordern.",
    heading: "Mitarbeiterunterkunft in Nagold",
    intro: "Unterkünfte für Ihre Mitarbeiter in Nagold – einzeln oder mehrere Quartiere gleichzeitig, mit einem festen Ansprechpartner und einer zentralen Abstimmung.",
    bullets: [
      "Mehrere Quartiere gleichzeitig anfragbar",
      "Jedes Quartier für zwei Personen, mit kostenlosem WLAN",
      "Aufenthalte von wenigen Wochen bis zu mehreren Monaten",
      "Ein Ansprechpartner für alle Buchungen",
      "Zentrale Lage, kurze Wege zu Bahnhof und Innenstadt",
    ],
    inquiryType: "company",
  },
  {
    slug: "monteurwohnung-nagold",
    label: "Monteurwohnung Nagold",
    title: "Monteurwohnung Nagold | Quartier Nagold",
    description: "Monteurwohnung in Nagold mit eigener Küche, eigenem Bad und TV. Ideal für Montageeinsätze. Verfügbarkeit und Preis direkt anfragen.",
    heading: "Monteurwohnung in Nagold",
    intro: "Eigenständige Quartiere statt Hotelzimmer: eigene Küche, eigenes Bad, Platz zum Arbeiten und Kochen. Genau richtig für längere Montageeinsätze.",
    bullets: [
      "Kostenloses WLAN",
      "Küche mit Tellern, Besteck, Töpfen und Pfannen",
      "Eigenes Bad mit Dusche, TV und Kleiderschrank",
      "Bettwäsche und Handtücher liegen bereit",
      "Garten mit Grill und Balkon auf jedem Stockwerk",
      "Fahrrad- und E-Bike-Abstellraum im Keller",
    ],
    inquiryType: "private",
  },
  {
    slug: "firmenunterkunft-nagold",
    label: "Firmenunterkunft Nagold",
    title: "Firmenunterkunft Nagold | Quartier Nagold",
    description: "Firmenunterkunft in Nagold für Monteure, Techniker und Projektmitarbeiter. Mehrere Quartiere, individuelle Konditionen. Jetzt Angebot anfordern.",
    heading: "Firmenunterkunft in Nagold",
    intro: "Sie brauchen kurzfristig oder regelmäßig Unterkünfte für Ihr Team in Nagold? Nennen Sie uns Personenzahl und Zeitraum – Sie erhalten ein passendes Angebot.",
    bullets: [
      "Für Bau-, Handwerks-, Industrie- und Montageunternehmen",
      "Auch für wiederkehrende Mitarbeitereinsätze",
      "Individuelle Konditionen bei längeren Laufzeiten",
      "Weniger organisatorischer Aufwand für Disposition und HR",
      "Schnelle Rückmeldung mit Verfügbarkeit und Preis",
    ],
    inquiryType: "company",
  },
  {
    slug: "langzeitunterkunft-nagold",
    label: "Langzeitunterkunft Nagold",
    title: "Langzeitunterkunft Nagold | Quartier Nagold",
    description: "Langzeitunterkunft in Nagold für mehrere Monate. Gestaffelte Monatspreise ab drei, sechs und neun Monaten. Jetzt Konditionen anfragen.",
    heading: "Langzeitunterkunft in Nagold",
    intro: "Bei längeren Projekten und Arbeitseinsätzen werden Quartiere über mehrere Wochen oder Monate vergeben – mit gestaffelten Monatspreisen.",
    bullets: [
      "Günstigere Monatspreise ab drei, sechs und neun Monaten",
      "Planbare Kosten über die gesamte Projektlaufzeit",
      "Zwischenreinigung jederzeit zubuchbar",
      "Waschmaschine, Trockner und kostenloses WLAN im Haus",
      "Mehrere Quartiere parallel möglich",
    ],
    inquiryType: "longstay",
  },
  {
    slug: "unterkunft-geschaeftsreisende-nagold",
    label: "Unterkunft für Geschäftsreisende Nagold",
    title: "Unterkunft Geschäftsreisende Nagold | Quartier Nagold",
    description: "Quartier für Geschäftsreisende in Nagold: zentral, ruhig, mit eigener Küche und eigenem Bad. Bahnhof 350 m. Jetzt Verfügbarkeit anfragen.",
    heading: "Unterkunft für Geschäftsreisende in Nagold",
    intro: "Ruhig arbeiten, selbst kochen, kurze Wege: ein eigenes Quartier statt Hotelzimmer – zentral in Nagold, nur wenige Minuten vom Bahnhof.",
    bullets: [
      "Bahnhof Nagold rund 350 m entfernt",
      "Innenstadt in etwa sieben Gehminuten",
      "Kostenloses WLAN und Tisch zum Arbeiten im Quartier",
      "Digitaler Zugang ohne Rezeption, auch bei später Ankunft",
      "Quartiere mit Doppelbett auf Anfrage",
    ],
    inquiryType: "private",
  },
];

export function getLandingPage(slug: string): LandingPage | null {
  return landingPages.find((p) => p.slug === slug) ?? null;
}
