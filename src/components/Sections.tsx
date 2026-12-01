/** Alle Seitenabschnitte (Server Components). */
import Link from "next/link";
import { siteConfig, siteVideo, heroImage, activeRooms, galleryImages, usedCategories, reviews, faqItems, houseFeatures, type LandingPage, type Room } from "@/config/site";
import { getCms } from "@/cms/store";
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

type T = (key: string) => string;
type Item = { key?: string; text: string };

/** Lage-Kennzahlen (Wert + Bezeichnung), im CMS unter "Lage-Kennzahlen". */
const distanceKeys: { icon: IconName; key: string }[] = [
  { icon: "train", key: "loc.station" },
  { icon: "walk", key: "loc.center" },
  { icon: "factory", key: "loc.ldt" },
];

/** Nummerierte CMS-Texte als Liste, z. B. prefix "hero.highlight" -> hero.highlight.1..n */
const numbered = (t: T, prefix: string, count: number): Item[] =>
  Array.from({ length: count }, (_, i) => ({ key: `${prefix}.${i + 1}`, text: t(`${prefix}.${i + 1}`) }));

function CheckList({ items, className, iconClass = "icon" }: { items: Item[]; className: string; iconClass?: string }) {
  return (
    <ul className={className}>
      {items.map((item, i) => (
        <li key={item.key ?? i}>
          <Icon name="check" className={iconClass} />
          <span data-cms={item.key}>{item.text}</span>
        </li>
      ))}
    </ul>
  );
}

// ---------------------------------------------------------------------------
// Hero (Startseite)
// ---------------------------------------------------------------------------
export async function Hero() {
  const { t, img } = await getCms();
  const highlights = numbered(t, "hero.highlight", 6);
  const hero = img(heroImage.src);
  const logo = img(siteConfig.logo);
  const price = headlinePrice();
  return (
    <section className="hero">
      {hasHeroImage() && (
        <div aria-hidden="true" className="hero-image-wrap">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={hero.src} alt="" data-cms-img={heroImage.src} style={{ objectPosition: heroImage.focus }} />
          <div className="hero-image-scrim-1" />
          <div className="hero-image-scrim-2" />
          <div className="hero-image-scrim-3" />
        </div>
      )}
      <div aria-hidden="true" className="hero-radial" />
      <div aria-hidden="true" className="hero-watermark">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logo.src} alt="" width={logo.width} height={logo.height} data-cms-img={siteConfig.logo} />
      </div>

      <div className="container-page hero-inner">
        <div className="hero-grid">
          <div>
            <p className="hero-badge">
              <span className="dot" aria-hidden="true" /> <span data-cms="hero.badge">{t("hero.badge")}</span>
            </p>
            <h1 data-cms="hero.title">{t("hero.title")}</h1>
            <p className="hero-sub" data-cms="hero.subtitle">
              {t("hero.subtitle")}
            </p>

            <CheckList items={highlights} className="checklist two-col checklist-on-dark" />

            <div className="hero-actions">
              <PhoneButton variant="on-dark" source="hero" />
              <WhatsAppButton source="hero" label="WhatsApp-Anfrage" />
            </div>

            <dl className="hero-stats">
              {distanceKeys.map((d) => (
                <div key={d.icon}>
                  <Icon name={d.icon} className="icon icon-md" />
                  <dt className="stat-number" data-cms={`${d.key}.value`}>
                    {t(`${d.key}.value`)}
                  </dt>
                  <dd data-cms={`${d.key}.label`}>{t(`${d.key}.label`)}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="hero-panel-outer">
            <div className="hero-panel">
              <div className="hero-panel-inner">
                <div className="hero-panel-head">
                  <h2 data-cms="hero.panel.title">{t("hero.panel.title")}</h2>
                  <p data-cms="hero.panel.text">{t("hero.panel.text")}</p>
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
                <span data-cms="hero.price.note">{t("hero.price.note")}</span>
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
export async function VideoSection({ source = "video" }: { source?: string }) {
  if (!hasVideo()) return null;
  const { t, img } = await getCms();
  const showOwn = hasOwnVideo();
  const showSecondary = showOwn;
  const primaryIsYouTube = !showOwn && hasYoutube();
  const isPortrait = siteVideo.aspect === "portrait";
  const frameProps = {
    embedUrl: hasYoutube() ? youtubeEmbedUrl() : "",
    src: siteVideo.src,
    poster: img(siteVideo.poster).src,
    posterKey: siteVideo.poster,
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
              <h2 className="section-title" data-cms="video.title">
                {t("video.title")}
              </h2>
              {t("video.text") && (
                <p className="lead" style={{ marginTop: ".75rem" }} data-cms="video.text">
                  {t("video.text")}
                </p>
              )}
            </div>

            <div className={`video-flex ${isPortrait ? "portrait" : ""}`}>
              <VideoFrame isYouTube={primaryIsYouTube} {...frameProps} />

              <div className="video-side">
                {siteVideo.chapters.length > 0 && (
                  <ul className="video-chapters">
                    {numbered(t, "video.chapter", siteVideo.chapters.length).map((chapter) => (
                      <li key={chapter.key}>
                        <IconPlaySmall className="icon icon-xs" />
                        <span data-cms={chapter.key}>{chapter.text}</span>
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
                  <p data-cms="video.cta">{t("video.cta")}</p>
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
export async function Benefits() {
  const { t } = await getCms();
  const icons: IconName[] = ["map-pin", "calendar", "briefcase", "phone", "clock", "chat"];
  return (
    <section className="section">
      <div className="container-page">
        <h2 className="section-title" data-cms="benefits.title">
          {t("benefits.title")}
        </h2>
        <div className="benefits-grid">
          {icons.map((icon, i) => (
            <div key={icon}>
              <span className="benefit-icon">
                <Icon name={icon} className="icon icon-md" />
              </span>
              <h3 className="benefit-title" data-cms={`benefits.${i + 1}.title`}>
                {t(`benefits.${i + 1}.title`)}
              </h3>
              <p className="benefit-text" data-cms={`benefits.${i + 1}.text`}>
                {t(`benefits.${i + 1}.text`)}
              </p>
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
function RoomCard({ room, t, img }: { room: Room; t: T; img: Awaited<ReturnType<typeof getCms>>["img"] }) {
  const first = room.images[0];
  const image = first ? { ...img(first.src), key: first.src } : null;
  const name = t(`room.${room.id}.name`);
  const features = room.features.map((f) => {
    const i = houseFeatures.indexOf(f);
    return i >= 0 ? { key: `features.${i + 1}`, text: t(`features.${i + 1}`) } : { text: f };
  });
  const price = roomPriceText(room);
  return (
    <article className="card room-card">
      <div className="room-media">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image.src} alt={image.alt} loading="lazy" data-cms-img={image.key} />
        ) : (
          <div className="room-placeholder">
            <Icon name="image-placeholder" className="icon icon-2xl" />
            <span>{name} – Bild noch nicht hinterlegt</span>
          </div>
        )}
      </div>
      <div className="room-body">
        <h3 data-cms={`room.${room.id}.name`}>{name}</h3>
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
        <p className="room-desc" data-cms={`room.${room.id}.description`}>
          {t(`room.${room.id}.description`)}
        </p>
        <RoomFeatures features={features} />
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

export async function RoomSection() {
  if (activeRooms.length === 0) return null;
  const { t, img } = await getCms();
  return (
    <section id="unterkunft" className="section scroll-mt-20">
      <div className="container-page">
        <div className="max-prose">
          <h2 className="section-title" data-cms="rooms.title">
            {t("rooms.title")}
          </h2>
          <p className="lead" style={{ marginTop: ".75rem" }} data-cms="rooms.lead">
            {t("rooms.lead")}
          </p>
        </div>
        <div className="room-grid">
          {activeRooms.map((room) => (
            <RoomCard key={room.id} room={room} t={t} img={img} />
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Firmen
// ---------------------------------------------------------------------------
export async function CompanyBooking() {
  const { t } = await getCms();
  const advantages = numbered(t, "company.item", 6);
  return (
    <section id="firmen" className="section scroll-mt-20 company-section">
      <div className="container-page">
        <div className="company-grid">
          <div>
            <h2 className="section-title" style={{ color: "#fff" }} data-cms="company.title">
              {t("company.title")}
            </h2>
            <p
              className="max-prose"
              style={{ marginTop: "1rem", fontSize: "1.125rem", lineHeight: 1.6, color: "var(--navy-100)" }}
              data-cms="company.text"
            >
              {t("company.text")}
            </p>
            <CheckList items={advantages} className="company-list" />
          </div>
          <div className="company-panel">
            <p data-cms="company.panel">{t("company.panel")}</p>
            <div className="company-panel-actions">
              <AvailButton label={t("company.button")} cmsKey="company.button" inquiryType="company" source="firmenbereich" event="company_request_clicked" className="btn-full" />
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
export async function LongStaySection() {
  const { t } = await getCms();
  const advantages = numbered(t, "longstay.item", 6);
  const price = headlinePrice();
  const tiers = monthlyTiersPerPerson();
  return (
    <section id="langzeit" className="section scroll-mt-20 longstay-section">
      <div className="container-page">
        <div className="longstay-grid">
          <div>
            <h2 className="section-title" data-cms="longstay.title">
              {t("longstay.title")}
            </h2>
            <p className="lead max-prose" style={{ marginTop: "1rem" }} data-cms="longstay.text">
              {t("longstay.text")}
            </p>
            <CheckList items={advantages} className="longstay-list" />
          </div>

          <div className="card longstay-panel">
            {price.show ? (
              <>
                <p className="longstay-label" data-cms="longstay.label">
                  {t("longstay.label")}
                </p>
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
                <p className="longstay-note" data-cms="longstay.note">
                  {t("longstay.note")}
                </p>
              </>
            ) : (
              <>
                <p style={{ fontSize: "1.25rem", fontWeight: 600, color: "var(--navy-900)" }}>Preis auf Anfrage</p>
                <p className="longstay-note">Nennen Sie uns Laufzeit und Personenzahl – Sie erhalten ein individuelles Angebot.</p>
              </>
            )}
            <div style={{ marginTop: "1.5rem" }}>
              <AvailButton label={t("longstay.button")} cmsKey="longstay.button" inquiryType="longstay" source="langzeitbereich" event="longstay_request_clicked" className="btn-full" />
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
export async function LocationSection() {
  const { t } = await getCms();
  const mapEmbedded = mapIsEmbedded();
  const mapLinked = siteConfig.googleMapsUrl.trim() !== "";
  const mapTitle = `Karte: Lage von ${siteConfig.name} in Nagold`;
  return (
    <section id="lage" className="section scroll-mt-20">
      <div className="container-page">
        <div className="max-prose">
          <h2 className="section-title" data-cms="location.title">
            {t("location.title")}
          </h2>
          <p className="lead" style={{ marginTop: ".75rem" }} data-cms="location.lead">
            {t("location.lead")}
          </p>
        </div>

        <dl className="location-stats">
          {distanceKeys.map((d) => (
            <div key={d.icon} className="card">
              <Icon name={d.icon} className="icon icon-lg" />
              <dt className="stat-number" data-cms={`${d.key}.value`}>
                {t(`${d.key}.value`)}
              </dt>
              <dd data-cms={`${d.key}.label`}>{t(`${d.key}.label`)}</dd>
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

          <div className="location-side">
            <div className="card arrival-card">
              <h3 data-cms="location.arrival.title">{t("location.arrival.title")}</h3>
              <p data-cms="location.arrival.text">{t("location.arrival.text")}</p>
              <div className="arrival-actions">
                {mapEmbedded && mapLinked && <RouteLink href={siteConfig.googleMapsUrl} />}
                <AvailButton label={t("location.button")} cmsKey="location.button" source="lage" className="btn-full" />
              </div>
            </div>

            {siteConfig.googleReviewUrl && (
              <div className="review-cta">
                <p className="review-cta-stars" aria-hidden="true">★★★★★</p>
                <h3 data-cms="location.review.title">{t("location.review.title")}</h3>
                <p data-cms="location.review.text">{t("location.review.text")}</p>
                <a href={siteConfig.googleReviewUrl} target="_blank" rel="noopener noreferrer" className="review-cta-link">
                  <span data-cms="location.review.link">{t("location.review.link")}</span>
                  <span aria-hidden="true"> →</span>
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Galerie
// ---------------------------------------------------------------------------
export async function GallerySection() {
  if (!hasGallery()) return null;
  const { t, img } = await getCms();
  const images = galleryImages.map((image) => {
    const o = img(image.src);
    return { ...image, src: o.src, alt: o.alt, cmsKey: image.src };
  });
  return <GalleryClient title={t("gallery.title")} images={images} categories={usedCategories} />;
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
            {siteConfig.googleReviewUrl && (
              <>
                {" · "}
                <a
                  href={siteConfig.googleReviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ fontWeight: 600, color: "var(--navy-800)", textDecoration: "underline", textUnderlineOffset: 4 }}
                >
                  Eigene Bewertung schreiben
                </a>
              </>
            )}
          </p>
        )}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// FAQ - natives details/summary
// ---------------------------------------------------------------------------
export async function FaqSection() {
  const { t } = await getCms();
  return (
    <section id="faq" className="section scroll-mt-20">
      <div className="container-page">
        <div style={{ marginInline: "auto", maxWidth: "48rem" }}>
          <h2 className="section-title" data-cms="faq.title">
            {t("faq.title")}
          </h2>
          <div className="faq-list">
            {faqItems.map((_, i) => (
              <details key={i} className="faq-item">
                <summary>
                  <span data-cms={`faq.${i + 1}.q`}>{t(`faq.${i + 1}.q`)}</span>
                  <Icon name="chevron-down" className="icon chevron" />
                </summary>
                <p data-cms={`faq.${i + 1}.a`}>{t(`faq.${i + 1}.a`)}</p>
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
export async function FinalCta() {
  const { t } = await getCms();
  return (
    <section id="kontakt" className="final-cta">
      <div className="container-page final-cta-inner">
        <h2 className="section-title" data-cms="final.title">
          {t("final.title")}
        </h2>
        <p data-cms="final.text">{t("final.text")}</p>
        <div className="final-cta-actions">
          <AvailButton label={t("final.button")} cmsKey="final.button" variant="on-gold" source="abschluss-cta" className="btn-full btn-auto-sm" />
          <PhoneButton label={t("final.phone")} cmsKey="final.phone" variant="outline-dark" source="abschluss-cta" className="btn-full btn-auto-sm" />
          <WhatsAppButton source="abschluss-cta" className="btn-full btn-auto-sm" />
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Landingpage-Kopf
// ---------------------------------------------------------------------------
export async function LandingHero({ page }: { page: LandingPage }) {
  const { t } = await getCms();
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
            <CheckList items={page.bullets.map((text) => ({ text }))} className="checklist checklist-on-dark" />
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
              {t("loc.station.label")} rund {t("loc.station.value")} entfernt · Innenstadt etwa {t("loc.center.value")} zu Fuß
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
