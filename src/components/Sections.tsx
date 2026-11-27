/** Alle Seitenabschnitte (Server Components). */
import Link from "next/link";
import { siteConfig, siteVideo, heroImage, activeRooms, galleryImages, usedCategories, reviews, faqItems, type LandingPage, type Room } from "@/config/site";
import {
  averageRating,
  formatAddress,
  hasAddress,
  hasGallery,
  hasHeroImage,
  hasOwnVideo,
  hasReviews,
  hasVideo,
  hasYoutube,
  headlinePrice,
  mapEmbedSrc,
  mapIsEmbedded,
  mapLoadsAutomatically,
  monthlyTiersPerPerson,
  roomPriceText,
  youtubeEmbedUrl,
  youtubeWatchUrl,
} from "@/lib/helpers";
import { AvailabilitySearch } from "./AvailabilitySearch";
import { AvailButton, PhoneButton, WhatsAppButton } from "./Buttons";
import { Icon, IconPlaySmall, type IconName } from "./Icons";
import { Gallery as GalleryClient, MapConsent, RoomFeatures, RouteLink, VideoFrame } from "./Interactive";

const loc = siteConfig.location;
const distances: { icon: IconName; value: string; label: string }[] = [
  { icon: "train", value: loc.trainStationDistance, label: loc.trainStationLabel },
  { icon: "walk", value: loc.cityCenterWalkingTime, label: loc.cityCenterLabel },
  { icon: "factory", value: loc.ldtWalkingTime, label: loc.ldtLabel },
];

function CheckList({ items, className, iconClass = "icon" }: { items: string[]; className: string; iconClass?: string }) {
  return (
    <ul className={className}>
      {items.map((item) => (
        <li key={item}>
          <Icon name="check" className={iconClass} />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

// ---------------------------------------------------------------------------
// Hero (Startseite)
// ---------------------------------------------------------------------------
export function Hero() {
  const highlights = [
    `Bahnhof nur ${loc.trainStationDistance} entfernt`,
    `Innenstadt in ca. ${loc.cityCenterWalkingTime} erreichbar`,
    "Kostenloses WLAN inklusive",
    "Eigene Küche und eigenes Bad",
    "Für Einzelpersonen und Teams",
    "Direkte Anfrage ohne Buchungsportal",
  ];
  const price = headlinePrice();
  return (
    <section className="hero">
      {hasHeroImage() && (
        <div aria-hidden="true" className="hero-image-wrap">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={heroImage.src} alt="" style={{ objectPosition: heroImage.focus }} />
          <div className="hero-image-scrim-1" />
          <div className="hero-image-scrim-2" />
          <div className="hero-image-scrim-3" />
        </div>
      )}
      <div aria-hidden="true" className="hero-radial" />
      <div aria-hidden="true" className="hero-watermark">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={siteConfig.logo} alt="" width={siteConfig.logoWidth} height={siteConfig.logoHeight} />
      </div>

      <div className="container-page hero-inner">
        <div className="hero-grid">
          <div>
            <p className="hero-badge">
              <span className="dot" aria-hidden="true" /> Zentral in Nagold
            </p>
            <h1>Monteurszimmer &amp; Mitarbeiter&shy;unterkünfte in Nagold</h1>
            <p className="hero-sub">Zentral gelegen. Flexibel buchbar. Ideal für Monteure, Mitarbeiter und Geschäftsreisende.</p>

            <CheckList items={highlights} className="checklist two-col checklist-on-dark" />

            <div className="hero-actions">
              <PhoneButton variant="on-dark" source="hero" />
              <WhatsAppButton source="hero" label="WhatsApp-Anfrage" />
            </div>

            <dl className="hero-stats">
              {distances.map((d) => (
                <div key={d.icon}>
                  <Icon name={d.icon} className="icon icon-md" />
                  <dt className="stat-number">{d.value}</dt>
                  <dd>{d.label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="hero-panel-outer">
            <div className="hero-panel">
              <div className="hero-panel-inner">
                <div className="hero-panel-head">
                  <h2>Verfügbarkeit prüfen</h2>
                  <p>Zeitraum und Personenzahl angeben – den Rest klären wir direkt mit Ihnen.</p>
                </div>
                <AvailabilitySearch source="hero" variant="bare" />
              </div>
            </div>

            {price.show && (
              <p className="hero-price">
                <span className="stat-number amount">{price.amount}</span> <span style={{ whiteSpace: "nowrap" }}>{price.unit}</span>
                <br />
                {price.basis}
                {price.qualifier ? `, ${price.qualifier}` : ""}
                {price.shortStay && (
                  <>
                    <br />
                    {price.shortStay}
                  </>
                )}
                <br />
                Direkt beim Vermieter anfragen – ohne Buchungsportal.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Video
// ---------------------------------------------------------------------------
export function VideoSection({ source = "video" }: { source?: string }) {
  if (!hasVideo()) return null;
  const showOwn = hasOwnVideo();
  const showSecondary = showOwn;
  const primaryIsYouTube = !showOwn && hasYoutube();
  const isPortrait = siteVideo.aspect === "portrait";
  const frameProps = {
    embedUrl: hasYoutube() ? youtubeEmbedUrl() : "",
    src: siteVideo.src,
    poster: siteVideo.poster,
    captions: siteVideo.captions,
    alt: siteVideo.alt,
    aspect: siteVideo.aspect,
  };

  return (
    <section id="video" className="section scroll-mt-20">
      <div className="container-page">
        <div className={`video-dual ${showSecondary ? "has-secondary" : ""}`}>
          <div className="video-primary">
            <div className="max-prose">
              <h2 className="section-title">{siteVideo.heading}</h2>
              {siteVideo.description && (
                <p className="lead" style={{ marginTop: ".75rem" }}>
                  {siteVideo.description}
                </p>
              )}
            </div>

            <div className={`video-flex ${isPortrait ? "portrait" : ""}`}>
              <VideoFrame isYouTube={primaryIsYouTube} {...frameProps} />

              <div className="video-side">
                {siteVideo.chapters.length > 0 && (
                  <ul className="video-chapters">
                    {siteVideo.chapters.map((chapter) => (
                      <li key={chapter}>
                        <IconPlaySmall className="icon icon-xs" />
                        <span>{chapter}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {primaryIsYouTube && (
                  <p className="video-yt-note">
                    Das YouTube-Video wird erst nach einem Klick geladen. Dabei werden Daten an Google übertragen – Näheres in der{" "}
                    <Link href="/datenschutz" className="link-underline">
                      Datenschutzerklärung
                    </Link>
                    . Alternativ{" "}
                    <a href={youtubeWatchUrl()} target="_blank" rel="noopener noreferrer" className="link-underline">
                      direkt auf YouTube ansehen
                    </a>
                    .
                  </p>
                )}

                <div className="video-actions">
                  <AvailButton source={source} className="btn-auto-sm" />
                  <p>Gefällt Ihnen, was Sie sehen? Zeitraum und Personenzahl genügen für eine Anfrage.</p>
                </div>
              </div>
            </div>
          </div>

          {showSecondary && (
            <div className="video-secondary">
              <VideoFrame isYouTube={false} secondary {...frameProps} />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Benefits
// ---------------------------------------------------------------------------
export function Benefits() {
  const items: { icon: IconName; title: string; text: string }[] = [
    { icon: "map-pin", title: "Zentrale Lage", text: "Kurze Wege zu Bahnhof, Innenstadt und wichtigen Arbeitgebern." },
    { icon: "calendar", title: "Flexible Aufenthalte", text: "Von mehrwöchigen Einsätzen bis zu Projekten über mehrere Monate." },
    { icon: "briefcase", title: "Für Unternehmen", text: "Auch mehrere Mitarbeiter können in einem Zug angefragt werden." },
    { icon: "phone", title: "Direkter Kontakt", text: "Keine Vermittlung, keine Portalgebühren, keine Umwege." },
    { icon: "clock", title: "Schnelle Anfrage", text: "Zeitraum und Personenzahl genügen für eine erste Rückmeldung." },
    { icon: "chat", title: "Persönliche Abstimmung", text: "Ein fester Ansprechpartner für Firmen und Gäste." },
  ];
  return (
    <section className="section">
      <div className="container-page">
        <h2 className="section-title">Einfach untergebracht.</h2>
        <div className="benefits-grid">
          {items.map((item) => (
            <div key={item.title}>
              <span className="benefit-icon">
                <Icon name={item.icon} className="icon icon-md" />
              </span>
              <h3 className="benefit-title">{item.title}</h3>
              <p className="benefit-text">{item.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Quartiere
// ---------------------------------------------------------------------------
function RoomCard({ room }: { room: Room }) {
  const image = room.images[0];
  const price = roomPriceText(room);
  return (
    <article className="card room-card">
      <div className="room-media">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image.src} alt={image.alt} loading="lazy" />
        ) : (
          <div className="room-placeholder">
            <Icon name="image-placeholder" className="icon icon-2xl" />
            <span>{room.name} – Bild noch nicht hinterlegt</span>
          </div>
        )}
      </div>
      <div className="room-body">
        <h3>{room.name}</h3>
        <ul className="room-meta">
          {room.persons ? (
            <li>
              <Icon name="users" className="icon icon-sm" /> für {room.persons} Personen
            </li>
          ) : null}
          {room.beds ? (
            <li>
              {room.beds} {room.beds === 1 ? "Bett" : "Betten"}
              {room.bedType ? ` (${room.bedType})` : ""}
            </li>
          ) : room.bedType ? (
            <li>{room.bedType}</li>
          ) : null}
          {room.sizeSqm ? <li>{room.sizeSqm} m²</li> : null}
        </ul>
        <p className="room-desc">{room.description}</p>
        <RoomFeatures features={room.features} />
        <div className="room-footer">
          <p className="room-price">
            <span className="stat-number">{price.main}</span>
            {price.sub && <span className="sub">{price.sub}</span>}
          </p>
          <AvailButton source={`apartment-${room.slug}`} event="room_cta_clicked" className="btn-full" />
        </div>
      </div>
    </article>
  );
}

export function RoomSection() {
  if (activeRooms.length === 0) return null;
  return (
    <section id="unterkunft" className="section scroll-mt-20">
      <div className="container-page">
        <div className="max-prose">
          <h2 className="section-title">Ihr Quartier</h2>
          <p className="lead" style={{ marginTop: ".75rem" }}>
            {siteConfig.booking.totalUnits} voll ausgestattete Quartiere für jeweils {siteConfig.booking.maxGuestsPerUnit} Personen – mit eigener Küche und
            eigenem Bad.
          </p>
        </div>
        <div className="room-grid">
          {activeRooms.map((room) => (
            <RoomCard key={room.id} room={room} />
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Firmen
// ---------------------------------------------------------------------------
export function CompanyBooking() {
  const advantages = [
    "Mehrere Mitarbeiter gleichzeitig möglich",
    "Aufenthalte über mehrere Wochen oder Monate",
    "Eine zentrale Anfrage statt vieler Einzelbuchungen",
    "Schnelle Abstimmung, individuelle Angebote",
    "Fester persönlicher Ansprechpartner",
    "Auch für wiederkehrende Einsätze",
  ];
  return (
    <section id="firmen" className="section scroll-mt-20 company-section">
      <div className="container-page">
        <div className="company-grid">
          <div>
            <h2 className="section-title" style={{ color: "#fff" }}>
              Unterkunft für Ihre Mitarbeiter gesucht?
            </h2>
            <p className="max-prose" style={{ marginTop: "1rem", fontSize: "1.125rem", lineHeight: 1.6, color: "var(--navy-100)" }}>
              Sie benötigen kurzfristig oder regelmäßig Unterkünfte für Monteure, Techniker oder Projektmitarbeiter in Nagold? Teilen Sie uns Personenzahl und
              Aufenthaltszeitraum mit – wir erstellen Ihnen ein passendes Angebot.
            </p>
            <CheckList items={advantages} className="company-list" />
          </div>
          <div className="company-panel">
            <p>Nennen Sie uns Zeitraum und Personenzahl – den Rest übernehmen wir.</p>
            <div className="company-panel-actions">
              <AvailButton label="Firmenunterkunft anfragen" inquiryType="company" source="firmenbereich" event="company_request_clicked" className="btn-full" />
              <PhoneButton variant="on-dark" source="firmenbereich" className="btn-full" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Langzeit
// ---------------------------------------------------------------------------
export function LongStaySection() {
  const advantages = [
    "Planbarer Aufenthalt über die gesamte Projektlaufzeit",
    "Mehrere Mitarbeiter gleichzeitig möglich",
    "Flexible Laufzeiten",
    "Individuelle Konditionen möglich",
    "Direkter Ansprechpartner",
    "Weniger organisatorischer Aufwand für Ihr Unternehmen",
  ];
  const price = headlinePrice();
  const tiers = monthlyTiersPerPerson();
  return (
    <section id="langzeit" className="section scroll-mt-20 longstay-section">
      <div className="container-page">
        <div className="longstay-grid">
          <div>
            <h2 className="section-title">Mitarbeiter länger in Nagold?</h2>
            <p className="lead max-prose" style={{ marginTop: "1rem" }}>
              Bei längeren Projekten oder Arbeitseinsätzen können Unterkünfte über mehrere Wochen oder Monate angefragt werden. Ab drei, sechs und neun Monaten
              gelten gestaffelte Monatspreise.
            </p>
            <CheckList items={advantages} className="longstay-list" />
          </div>

          <div className="card longstay-panel">
            {price.show ? (
              <>
                <p className="longstay-label">Langzeitpreis</p>
                <p className="longstay-price stat-number">
                  {price.amount}
                  <span className="unit">{price.unit}</span>
                </p>
                <p className="longstay-basis">
                  {price.basis}
                  {price.qualifier ? `, ${price.qualifier}` : ""}
                </p>
                {siteConfig.pricing.showFullTable && tiers.length > 0 && (
                  <dl className="longstay-tiers">
                    {tiers.map((tier) => (
                      <div key={tier.label}>
                        <dt>{tier.label}</dt>
                        <dd className="stat-number">
                          {tier.perPerson}
                          <span className="unit">/ Person / Monat</span>
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
                <p className="longstay-note">{siteConfig.pricing.note}</p>
              </>
            ) : (
              <>
                <p style={{ fontSize: "1.25rem", fontWeight: 600, color: "var(--navy-900)" }}>Preis auf Anfrage</p>
                <p className="longstay-note">Nennen Sie uns Laufzeit und Personenzahl – Sie erhalten ein individuelles Angebot.</p>
              </>
            )}
            <div style={{ marginTop: "1.5rem" }}>
              <AvailButton label="Langzeitunterkunft anfragen" inquiryType="longstay" source="langzeitbereich" event="longstay_request_clicked" className="btn-full" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Lage
// ---------------------------------------------------------------------------
export function LocationSection() {
  const mapEmbedded = mapIsEmbedded();
  const mapLinked = siteConfig.googleMapsUrl.trim() !== "";
  const mapTitle = `Karte: Lage von ${siteConfig.name} in Nagold`;
  return (
    <section id="lage" className="section scroll-mt-20">
      <div className="container-page">
        <div className="max-prose">
          <h2 className="section-title">Zentral in Nagold</h2>
          <p className="lead" style={{ marginTop: ".75rem" }}>
            Kurze Wege zu Bahnhof, Innenstadt und Arbeitsstelle – zu Fuß, ohne Auto.
          </p>
        </div>

        <dl className="location-stats">
          {distances.map((d) => (
            <div key={d.icon} className="card">
              <Icon name={d.icon} className="icon icon-lg" />
              <dt className="stat-number">{d.value}</dt>
              <dd>{d.label}</dd>
            </div>
          ))}
        </dl>

        <div className="location-grid">
          <div className="map-wrap">
            {mapLoadsAutomatically() ? (
              <iframe src={mapEmbedSrc()} title={mapTitle} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
            ) : mapEmbedded ? (
              <MapConsent embedSrc={mapEmbedSrc()} title={mapTitle} address={hasAddress() ? formatAddress() : ""} />
            ) : (
              <div className="map-fallback">
                <Icon name="map-pin" className="icon icon-2xl" />
                <p style={{ color: "var(--navy-500)" }}>Die genaue Adresse teilen wir Ihnen mit der Buchungsbestätigung mit.</p>
              </div>
            )}
          </div>

          <div className="card arrival-card">
            <h3>Anreise</h3>
            <p>
              Mit der Bahn bis Nagold und in wenigen Minuten zu Fuß zur Unterkunft. Parkplätze stehen direkt am Haus nach Verfügbarkeit zur Verfügung.
            </p>
            <div className="arrival-actions">
              {mapEmbedded && mapLinked && <RouteLink href={siteConfig.googleMapsUrl} />}
              <AvailButton label="Unterkunft in Nagold anfragen" source="lage" className="btn-full" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Galerie
// ---------------------------------------------------------------------------
export function GallerySection() {
  if (!hasGallery()) return null;
  return <GalleryClient images={galleryImages} categories={usedCategories} />;
}

// ---------------------------------------------------------------------------
// Bewertungen - nur sichtbar, wenn echte Bewertungen hinterlegt sind
// ---------------------------------------------------------------------------
export function ReviewsSection() {
  if (!hasReviews()) return null;
  const avg = averageRating();
  return (
    <section id="bewertungen" className="section scroll-mt-20 reviews-section">
      <div className="container-page">
        <div className="reviews-head">
          <h2 className="section-title">Das sagen unsere Gäste</h2>
          {avg !== null && (
            <p style={{ color: "var(--navy-700)" }}>
              <span style={{ fontSize: "1.125rem", fontWeight: 600, color: "var(--navy-900)" }}>{avg.toFixed(1).replace(".", ",")}</span> von 5 · {reviews.length}{" "}
              {reviews.length === 1 ? "Bewertung" : "Bewertungen"}
            </p>
          )}
        </div>
        <ul className="reviews-grid">
          {reviews.map((review, i) => {
            const rounded = Math.round(review.rating);
            return (
              <li key={i} className="card review-card">
                <p className="review-stars" aria-label={`${review.rating} von 5 Sternen`}>
                  <span aria-hidden="true">
                    {"★".repeat(rounded)}
                    <span style={{ color: "var(--navy-200)" }}>{"★".repeat(Math.max(0, 5 - rounded))}</span>
                  </span>
                </p>
                <blockquote className="review-text">{review.text}</blockquote>
                <footer className="review-footer">
                  <span style={{ fontWeight: 500, color: "var(--navy-800)" }}>{review.author}</span>
                  {review.date && (
                    <>
                      {" · "}
                      <time dateTime={review.date}>{review.date.split("-").reverse().join(".")}</time>
                    </>
                  )}
                  {review.source && <> · {review.source}</>}
                </footer>
              </li>
            );
          })}
        </ul>
        {siteConfig.googleBusinessUrl && (
          <p style={{ marginTop: "1.5rem" }}>
            <a
              href={siteConfig.googleBusinessUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ fontWeight: 600, color: "var(--navy-800)", textDecoration: "underline", textUnderlineOffset: 4 }}
            >
              Alle Bewertungen bei Google ansehen
            </a>
          </p>
        )}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// FAQ - natives details/summary
// ---------------------------------------------------------------------------
export function FaqSection() {
  return (
    <section id="faq" className="section scroll-mt-20">
      <div className="container-page">
        <div style={{ marginInline: "auto", maxWidth: "48rem" }}>
          <h2 className="section-title">Häufige Fragen</h2>
          <div className="faq-list">
            {faqItems.map((item) => (
              <details key={item.question} className="faq-item">
                <summary>
                  {item.question}
                  <Icon name="chevron-down" className="icon chevron" />
                </summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Abschluss-CTA
// ---------------------------------------------------------------------------
export function FinalCta() {
  return (
    <section id="kontakt" className="final-cta">
      <div className="container-page final-cta-inner">
        <h2 className="section-title">Unterkunft in Nagold gesucht?</h2>
        <p>Jetzt Zeitraum und Personenzahl angeben und Verfügbarkeit prüfen.</p>
        <div className="final-cta-actions">
          <AvailButton label="Jetzt Verfügbarkeit prüfen" variant="on-gold" source="abschluss-cta" className="btn-full btn-auto-sm" />
          <PhoneButton label="Direkt anrufen" variant="outline-dark" source="abschluss-cta" className="btn-full btn-auto-sm" />
          <WhatsAppButton source="abschluss-cta" className="btn-full btn-auto-sm" />
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Landingpage-Kopf
// ---------------------------------------------------------------------------
export function LandingHero({ page }: { page: LandingPage }) {
  const source = `landing-${page.slug}`;
  return (
    <section className="landing-hero">
      <div className="container-page landing-hero-inner">
        <nav aria-label="Brotkrümelnavigation" className="breadcrumb">
          <ol>
            <li>
              <Link href="/">Startseite</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page">{page.label}</li>
          </ol>
        </nav>

        <div className="landing-grid">
          <div>
            <h1>{page.heading}</h1>
            <p className="hero-sub">{page.intro}</p>
            <CheckList items={page.bullets} className="checklist checklist-on-dark" />
            <div className="hero-actions">
              <PhoneButton variant="on-dark" source={source} />
              <WhatsAppButton source={source} label="WhatsApp-Anfrage" />
            </div>
          </div>

          <div>
            <div className="landing-panel">
              <div className="hero-panel-head">
                <h2>Verfügbarkeit prüfen</h2>
                <p>Zeitraum und Personenzahl angeben – wir melden uns schnellstmöglich.</p>
              </div>
              <AvailabilitySearch variant="bare" source={source} />
            </div>
            <p className="landing-meta">
              {loc.trainStationLabel} rund {loc.trainStationDistance} entfernt · Innenstadt etwa {loc.cityCenterWalkingTime} zu Fuß
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
