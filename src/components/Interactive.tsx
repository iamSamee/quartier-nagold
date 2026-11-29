"use client";
/** Kleine interaktive Bausteine: Galerie, Video, Ausstattungsliste, Karte. */
import { useEffect, useState } from "react";
import type { GalleryImage } from "@/config/site";
import { useBooking } from "./BookingProvider";
import { Icon } from "./Icons";

// ---------------------------------------------------------------------------
// Bildergalerie: Filter + Lightbox
// ---------------------------------------------------------------------------
export function Gallery({ title, images, categories }: { title: string; images: (GalleryImage & { cmsKey?: string })[]; categories: string[] }) {
  const [filter, setFilter] = useState("alle");
  const [open, setOpen] = useState<GalleryImage | null>(null);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <section id="bilder" className="section scroll-mt-20 js-gallery">
      <div className="container-page">
        <h2 className="section-title" data-cms="gallery.title">
          {title}
        </h2>

        {categories.length > 1 && (
          <div className="gallery-filters" role="group" aria-label="Bilder filtern">
            {["alle", ...categories].map((cat) => (
              <button
                key={cat}
                type="button"
                className={filter === cat ? "gallery-filter is-active" : "gallery-filter"}
                aria-pressed={filter === cat}
                onClick={() => setFilter(cat)}
              >
                {cat === "alle" ? "Alle" : cat}
              </button>
            ))}
          </div>
        )}

        <ul className="gallery-grid">
          {images.map((img) => (
            // hidden am <li>, damit gefilterte Bilder keine leere Rasterzelle hinterlassen
            <li key={img.src} hidden={!(filter === "alle" || img.category === filter)}>
              <button
                type="button"
                className="gallery-item"
                aria-label={`${img.alt} – größer anzeigen`}
                onClick={() => setOpen(img)}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.src} alt={img.alt} loading="lazy" data-cms-img={img.cmsKey} />
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div
        id="gallery-lightbox"
        className="lightbox"
        role="dialog"
        aria-modal="true"
        hidden={!open}
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpen(null);
        }}
      >
        <button type="button" className="lightbox-close" aria-label="Großansicht schließen" onClick={() => setOpen(null)}>
          <Icon name="close" className="icon icon-md" />
        </button>
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {open && <img src={open.src} alt={open.alt} />}
          <figcaption>{open?.alt}</figcaption>
        </figure>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Video: erst beim Klick laden
// ---------------------------------------------------------------------------
export function VideoFrame({
  isYouTube,
  secondary = false,
  embedUrl,
  src,
  poster,
  posterKey,
  captions,
  alt,
  aspect,
}: {
  isYouTube: boolean;
  secondary?: boolean;
  embedUrl: string;
  src: string;
  poster: string;
  posterKey?: string;
  captions: string;
  alt: string;
  aspect: "landscape" | "portrait" | "square";
}) {
  const [playing, setPlaying] = useState(false);
  const isPortrait = aspect === "portrait";
  const ratioClass = { landscape: "aspect-video", portrait: "aspect-9-16", square: "aspect-square" }[aspect] ?? "aspect-video";
  const fill = { position: "absolute", inset: 0, width: "100%", height: "100%" } as const;

  return (
    <div className={`video-frame-outer ${isPortrait ? "portrait" : ""} js-video-section`}>
      <div className={`video-box ${aspect} ${secondary ? "secondary" : ""}`}>
        <div className={`video-ratio ${ratioClass}`}>
          {!playing ? (
            <button
              type="button"
              className="video-play-btn"
              aria-label={isYouTube ? `Video von YouTube laden und abspielen: ${alt}` : `Video abspielen: ${alt}`}
              onClick={() => setPlaying(true)}
            >
              {poster ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={poster} alt="" className="video-poster-img" data-cms-img={posterKey} />
              ) : (
                <span aria-hidden="true" className="video-poster-fallback" />
              )}
              <span aria-hidden="true" className="video-scrim" />
              <span className="video-play-icon">
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M8 5.2v13.6a1 1 0 0 0 1.53.85l10.7-6.8a1 1 0 0 0 0-1.7L9.53 4.35A1 1 0 0 0 8 5.2Z" />
                </svg>
              </span>
              {isYouTube && <span className="video-badge">YouTube</span>}
            </button>
          ) : isYouTube ? (
            <iframe
              src={embedUrl}
              title={alt}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
              style={fill}
            />
          ) : (
            <video controls autoPlay playsInline aria-label={alt} poster={poster || undefined} style={{ ...fill, background: "#061223", objectFit: "contain" }}>
              <source src={src} type="video/mp4" />
              {captions && <track kind="captions" src={captions} srcLang="de" label="Deutsch" default />}
            </video>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Quartierkarte: "Alle Ausstattungsmerkmale anzeigen"
// ---------------------------------------------------------------------------
export function RoomFeatures({ features }: { features: { key?: string; text: string }[] }) {
  const [expanded, setExpanded] = useState(false);
  const hasMore = features.length > 6;
  return (
    <>
      <ul className="room-features" data-full-count={features.length}>
        {features.map((f, i) => (
          <li key={f.key ?? i} className={i >= 6 ? "room-feature-extra" : undefined} hidden={i >= 6 && !expanded}>
            <Icon name="check" className="icon icon-sm" />
            <span data-cms={f.key}>{f.text}</span>
          </li>
        ))}
      </ul>
      {hasMore && (
        <button type="button" className="room-toggle" aria-expanded={expanded} onClick={() => setExpanded((v) => !v)}>
          {expanded ? "Weniger anzeigen" : `Alle ${features.length} Ausstattungsmerkmale anzeigen`}
        </button>
      )}
    </>
  );
}

// ---------------------------------------------------------------------------
// Karte laden (nur bei mapMode "consent") + Route-Link-Tracking
// ---------------------------------------------------------------------------
export function MapConsent({ embedSrc, title, address }: { embedSrc: string; title: string; address: string }) {
  const [loaded, setLoaded] = useState(false);
  const { track } = useBooking();
  if (loaded) {
    return <iframe src={embedSrc} title={title} loading="eager" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />;
  }
  return (
    <div className="map-fallback">
      <Icon name="map-pin" className="icon icon-xl" />
      {address ? <p style={{ color: "var(--navy-800)" }}>{address}</p> : <p style={{ color: "var(--navy-600)" }}>Nagold, Baden-Württemberg</p>}
      <button
        type="button"
        className="btn btn-secondary"
        onClick={() => {
          setLoaded(true);
          track("map_opened", { source: "lage" });
        }}
      >
        Karte laden
      </button>
      <p style={{ maxWidth: "22rem", fontSize: ".75rem", lineHeight: 1.6, color: "var(--navy-500)" }}>
        Beim Laden der Karte werden Daten an Google übertragen. Details finden Sie in der Datenschutzerklärung.
      </p>
    </div>
  );
}

export function RouteLink({ href }: { href: string }) {
  const { track } = useBooking();
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-full" onClick={() => track("map_opened", { source: "route" })}>
      Route öffnen
    </a>
  );
}
