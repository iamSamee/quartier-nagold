"use client";
/**
 * Visueller Editor: links die bearbeitbaren Elemente, rechts die echte Website
 * als Live-Vorschau. Änderungen sind sofort in der Vorschau sichtbar und gehen
 * erst mit "Veröffentlichen" live.
 */
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { landingPages } from "@/config/site";
import {
  colorDefaults,
  fontOptions,
  imageFields,
  textDefaults,
  textFields,
  textGroups,
  type CmsContent,
  type ImageField,
  type ImageOverride,
  type TextField,
  type Theme,
} from "@/cms/schema";
import { sanitizeContent, themeCss } from "@/cms/theme";
import type { EditorMessage, PreviewMessage, PreviewState } from "@/cms/client";
import { logout, publish } from "./actions";

type Tab = "texts" | "images" | "design";
type Device = "desktop" | "tablet" | "mobile";
type Status = { kind: "idle" | "saving" | "saved" | "error" | "info"; text?: string };

const DRAFT_KEY = "qn-cms-draft";
const DEVICE_WIDTH: Record<Device, string> = { desktop: "100%", tablet: "820px", mobile: "390px" };
const pages = [{ path: "/", label: "Startseite" }, ...landingPages.map((p) => ({ path: `/${p.slug}`, label: p.label }))];

/** Vergleichbare Form ohne Zeitstempel. */
const comparable = (c: CmsContent) => {
  const { texts, images, theme } = sanitizeContent(c);
  return JSON.stringify({ texts, images, theme });
};
const withKey = <T,>(obj: Record<string, T>, key: string, value: T | undefined) => {
  const next = { ...obj };
  if (value === undefined) delete next[key];
  else next[key] = value;
  return next;
};

export function Editor({ initial }: { initial: CmsContent }) {
  const [published, setPublished] = useState<CmsContent>(initial);
  const [draft, setDraft] = useState<CmsContent>(initial);
  const [tab, setTab] = useState<Tab>("texts");
  const [query, setQuery] = useState("");
  const [openGroups, setOpenGroups] = useState<Set<string>>(() => new Set([textGroups[1] ?? textGroups[0]]));
  const [selected, setSelected] = useState<string | null>(null);
  const [device, setDevice] = useState<Device>("desktop");
  const [page, setPage] = useState("/");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [isPublishing, startPublish] = useTransition();
  const frameRef = useRef<HTMLIFrameElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const dirty = useMemo(() => comparable(draft) !== comparable(published), [draft, published]);

  // --- Live-Vorschau ---------------------------------------------------------
  const previewState = useMemo<PreviewState>(
    () => ({ texts: { ...textDefaults, ...draft.texts }, images: draft.images, css: themeCss(draft.theme) }),
    [draft],
  );
  const send = useCallback((msg: EditorMessage) => {
    frameRef.current?.contentWindow?.postMessage(msg, window.location.origin);
  }, []);
  useEffect(() => send({ type: "cms:state", state: previewState }), [previewState, send]);
  useEffect(() => send({ type: "cms:highlight", key: selected }), [selected, send]);

  const reveal = useCallback((key: string, kind: "text" | "image") => {
    setTab(kind === "text" ? "texts" : "images");
    setQuery("");
    const group = kind === "text" ? textFields.find((f) => f.key === key)?.group : imageFields.find((f) => f.key === key)?.group;
    if (group) setOpenGroups((s) => new Set(s).add(group));
    setSelected(key);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        const el = document.getElementById(`field-${key}`);
        el?.scrollIntoView({ block: "center", behavior: "smooth" });
        el?.querySelector<HTMLElement>("textarea, input")?.focus({ preventScroll: true });
      }),
    );
  }, []);

  useEffect(() => {
    const onMessage = (e: MessageEvent<PreviewMessage>) => {
      if (e.origin !== window.location.origin || e.source !== frameRef.current?.contentWindow) return;
      if (e.data?.type === "cms:ready") {
        send({ type: "cms:state", state: previewState });
        send({ type: "cms:highlight", key: selected });
      } else if (e.data?.type === "cms:select") {
        reveal(e.data.key, e.data.kind);
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [previewState, selected, send, reveal]);

  // --- Entwurf lokal sichern (falls der Browser geschlossen wird) -------------
  useEffect(() => {
    // Nach dem ersten Rendern, damit Server- und Browser-HTML übereinstimmen.
    const id = setTimeout(() => {
      try {
        const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null");
        if (saved && saved.base === (initial.updatedAt ?? null) && comparable(saved.draft) !== comparable(initial)) {
          setDraft(sanitizeContent(saved.draft));
          setStatus({ kind: "info", text: "Nicht veröffentlichte Änderungen wiederhergestellt." });
        }
      } catch {}
    }, 0);
    return () => clearTimeout(id);
  }, [initial]);
  useEffect(() => {
    if (dirty) localStorage.setItem(DRAFT_KEY, JSON.stringify({ base: published.updatedAt ?? null, draft }));
    else localStorage.removeItem(DRAFT_KEY);
  }, [draft, dirty, published.updatedAt]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  // --- Aktionen ----------------------------------------------------------------
  const doPublish = useCallback(() => {
    if (!dirty || isPublishing) return;
    setStatus({ kind: "saving", text: "Wird veröffentlicht …" });
    startPublish(async () => {
      const result = await publish(draft);
      if (result.ok) {
        setPublished(result.content);
        setDraft(result.content);
        setStatus({ kind: "saved", text: "Veröffentlicht. Die Änderungen sind jetzt live." });
      } else {
        setStatus({ kind: "error", text: result.error });
      }
    });
  }, [dirty, isPublishing, draft]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        doPublish();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [doPublish]);

  const discard = () => {
    if (!confirmDiscard) {
      setConfirmDiscard(true);
      setTimeout(() => setConfirmDiscard(false), 4000);
      return;
    }
    setConfirmDiscard(false);
    setDraft(published);
    setStatus({ kind: "info", text: "Änderungen verworfen." });
  };

  const setText = (key: string, value: string) =>
    setDraft((d) => ({ ...d, texts: withKey(d.texts, key, value === textDefaults[key] ? undefined : value) }));
  const setImage = (key: string, value: ImageOverride | undefined) => setDraft((d) => ({ ...d, images: withKey(d.images, key, value) }));
  const setTheme = (patch: Partial<Theme>) =>
    setDraft((d) => {
      const theme = { ...d.theme, ...patch };
      (Object.keys(theme) as (keyof Theme)[]).forEach((k) => theme[k] === undefined && delete theme[k]);
      return { ...d, theme };
    });

  const toggleGroup = (group: string) =>
    setOpenGroups((s) => {
      const next = new Set(s);
      if (next.has(group)) next.delete(group);
      else next.add(group);
      return next;
    });

  // --- Darstellung -------------------------------------------------------------
  const changedCount = useMemo(() => {
    const keys = new Set([...Object.keys(draft.texts), ...Object.keys(published.texts)]);
    let n = [...keys].filter((k) => draft.texts[k] !== published.texts[k]).length;
    const imgKeys = new Set([...Object.keys(draft.images), ...Object.keys(published.images)]);
    n += [...imgKeys].filter((k) => JSON.stringify(draft.images[k]) !== JSON.stringify(published.images[k])).length;
    n += (["primary", "accent", "headingFont", "bodyFont"] as const).filter((k) => draft.theme[k] !== published.theme[k]).length;
    return n;
  }, [draft, published]);

  return (
    <div className="cms-app">
      <header className="cms-topbar">
        <div className="cms-topbar-left">
          <span className="cms-brand">Quartier Nagold</span>
          <span className="cms-brand-sub">Editor</span>
        </div>

        <div className="cms-topbar-center">
          <select className="cms-select" value={page} onChange={(e) => setPage(e.target.value)} aria-label="Seite in der Vorschau">
            {pages.map((p) => (
              <option key={p.path} value={p.path}>
                {p.label}
              </option>
            ))}
          </select>
          <div className="cms-devices" role="group" aria-label="Bildschirmgröße">
            {(["desktop", "tablet", "mobile"] as Device[]).map((d) => (
              <button key={d} type="button" className={device === d ? "is-active" : ""} aria-pressed={device === d} onClick={() => setDevice(d)} title={d}>
                <DeviceIcon device={d} />
              </button>
            ))}
          </div>
        </div>

        <div className="cms-topbar-right">
          <span className={`cms-status cms-status-${status.kind}`} role="status">
            {status.text ?? (dirty ? `${changedCount} ${changedCount === 1 ? "Änderung" : "Änderungen"} nicht veröffentlicht` : "Alles veröffentlicht")}
          </span>
          {dirty && (
            <button type="button" className="cms-btn cms-btn-ghost" onClick={discard}>
              {confirmDiscard ? "Wirklich verwerfen?" : "Verwerfen"}
            </button>
          )}
          <button type="button" className="cms-btn cms-btn-primary" onClick={doPublish} disabled={!dirty || isPublishing} title="Strg/⌘ + S">
            {isPublishing ? "Veröffentlicht …" : "Veröffentlichen"}
          </button>
          <a className="cms-btn cms-btn-ghost" href={page} target="_blank" rel="noopener">
            Ansehen
          </a>
          <form action={logout}>
            <button type="submit" className="cms-btn cms-btn-ghost">
              Abmelden
            </button>
          </form>
        </div>
      </header>

      <aside className="cms-panel">
        <nav className="cms-tabs" role="tablist">
          {(
            [
              ["texts", "Texte"],
              ["images", "Bilder"],
              ["design", "Design"],
            ] as [Tab, string][]
          ).map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? "is-active" : ""} onClick={() => setTab(id)}>
              {label}
            </button>
          ))}
        </nav>

        <div className="cms-panel-body" ref={panelRef}>
          {tab === "texts" && (
            <TextsTab
              draft={draft}
              published={published}
              query={query}
              setQuery={setQuery}
              openGroups={openGroups}
              toggleGroup={toggleGroup}
              selected={selected}
              onSelect={setSelected}
              setText={setText}
            />
          )}
          {tab === "images" && <ImagesTab draft={draft} published={published} selected={selected} onSelect={setSelected} setImage={setImage} setStatus={setStatus} />}
          {tab === "design" && <DesignTab theme={draft.theme} setTheme={setTheme} />}
        </div>
        <p className="cms-panel-hint">Tipp: Klicken Sie in der Vorschau auf einen Text oder ein Bild, um es zu bearbeiten.</p>
      </aside>

      <main className="cms-stage">
        <div className="cms-frame-wrap" style={{ width: DEVICE_WIDTH[device] }}>
          <iframe ref={frameRef} key={page} src={page} title="Vorschau der Website" className="cms-frame" />
        </div>
      </main>
    </div>
  );
}

// =============================================================================
// Texte
// =============================================================================
function TextsTab(props: {
  draft: CmsContent;
  published: CmsContent;
  query: string;
  setQuery: (q: string) => void;
  openGroups: Set<string>;
  toggleGroup: (g: string) => void;
  selected: string | null;
  onSelect: (key: string) => void;
  setText: (key: string, value: string) => void;
}) {
  const { draft, published, query, setQuery, openGroups, toggleGroup, selected, onSelect, setText } = props;
  const q = query.trim().toLowerCase();
  const value = (f: TextField) => draft.texts[f.key] ?? f.default;
  const matches = (f: TextField) => !q || f.label.toLowerCase().includes(q) || value(f).toLowerCase().includes(q) || f.group.toLowerCase().includes(q);

  return (
    <>
      <div className="cms-search">
        <input type="search" placeholder="Text suchen …" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Text suchen" />
      </div>
      {textGroups.map((group) => {
        const fields = textFields.filter((f) => f.group === group && matches(f));
        if (fields.length === 0) return null;
        const open = q !== "" || openGroups.has(group);
        const edited = fields.filter((f) => f.key in draft.texts).length;
        return (
          <section key={group} className="cms-group">
            <button type="button" className="cms-group-head" aria-expanded={open} onClick={() => toggleGroup(group)}>
              <span>{group}</span>
              {edited > 0 && <span className="cms-badge">{edited} geändert</span>}
              <Chevron open={open} />
            </button>
            {open && (
              <div className="cms-group-body">
                {fields.map((f) => {
                  const v = value(f);
                  const unpublished = draft.texts[f.key] !== published.texts[f.key];
                  return (
                    <div key={f.key} id={`field-${f.key}`} className={`cms-field ${selected === f.key ? "is-selected" : ""}`}>
                      <div className="cms-field-head">
                        <label htmlFor={`input-${f.key}`}>
                          {unpublished && <span className="cms-dot" title="Nicht veröffentlicht" />}
                          {f.label}
                        </label>
                        {f.key in draft.texts && (
                          <button type="button" className="cms-link" onClick={() => setText(f.key, f.default)}>
                            Original
                          </button>
                        )}
                      </div>
                      <textarea
                        id={`input-${f.key}`}
                        value={v}
                        rows={f.multiline ? Math.min(10, Math.max(3, Math.ceil(v.length / 44))) : 1}
                        onFocus={() => onSelect(f.key)}
                        onChange={(e) => setText(f.key, f.multiline ? e.target.value : e.target.value.replace(/\n/g, " "))}
                        onKeyDown={(e) => !f.multiline && e.key === "Enter" && e.preventDefault()}
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        );
      })}
    </>
  );
}

// =============================================================================
// Bilder
// =============================================================================
async function prepareImage(file: File): Promise<{ blob: Blob; width: number; height: number }> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const max = 2400;
    const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const width = Math.round(img.naturalWidth * scale);
    const height = Math.round(img.naturalHeight * scale);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    canvas.getContext("2d")!.drawImage(img, 0, 0, width, height);
    const toBlob = (type: string, quality?: number) => new Promise<Blob | null>((r) => canvas.toBlob(r, type, quality));
    let blob = await toBlob("image/webp", 0.85);
    if (!blob || blob.type !== "image/webp") blob = await toBlob("image/png");
    if (!blob) throw new Error("encode");
    return { blob, width, height };
  } finally {
    URL.revokeObjectURL(url);
  }
}

function ImagesTab(props: {
  draft: CmsContent;
  published: CmsContent;
  selected: string | null;
  onSelect: (key: string) => void;
  setImage: (key: string, value: ImageOverride | undefined) => void;
  setStatus: (s: Status) => void;
}) {
  const { draft, published, selected, onSelect, setImage, setStatus } = props;
  const [busy, setBusy] = useState<string | null>(null);
  const groups = [...new Set(imageFields.map((f) => f.group))];

  async function upload(field: ImageField, file: File) {
    setBusy(field.key);
    try {
      const { blob, width, height } = await prepareImage(file);
      const body = new FormData();
      body.append("file", blob, blob.type === "image/webp" ? "bild.webp" : "bild.png");
      const res = await fetch("/api/cms/upload", { method: "POST", body });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.src) throw new Error(data.error || "Upload fehlgeschlagen.");
      setImage(field.key, { src: data.src, alt: draft.images[field.key]?.alt ?? field.alt, width, height });
      setStatus({ kind: "idle" });
    } catch (err) {
      const message = err instanceof Error && err.message !== "encode" ? err.message : "Dieses Bild kann nicht gelesen werden. Bitte JPG, PNG oder WebP verwenden.";
      setStatus({ kind: "error", text: message });
    } finally {
      setBusy(null);
    }
  }

  return (
    <>
      {groups.map((group) => (
        <section key={group} className="cms-group">
          <h3 className="cms-group-title">{group}</h3>
          <div className="cms-group-body">
            {imageFields
              .filter((f) => f.group === group)
              .map((f) => {
                const o = draft.images[f.key];
                const src = o?.src ?? f.key;
                const unpublished = JSON.stringify(o) !== JSON.stringify(published.images[f.key]);
                const decorative = f.alt === "";
                return (
                  <div key={f.key} id={`field-${f.key}`} className={`cms-field cms-image ${selected === f.key ? "is-selected" : ""}`} onClick={() => onSelect(f.key)}>
                    <div className="cms-image-thumb">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt="" />
                      {busy === f.key && <span className="cms-image-busy">Lädt hoch …</span>}
                    </div>
                    <div className="cms-image-info">
                      <div className="cms-field-head">
                        <span className="cms-image-label">
                          {unpublished && <span className="cms-dot" title="Nicht veröffentlicht" />}
                          {f.label}
                        </span>
                        {o && (
                          <button type="button" className="cms-link" onClick={() => setImage(f.key, undefined)}>
                            Original
                          </button>
                        )}
                      </div>
                      <label className="cms-btn cms-btn-small">
                        Bild ersetzen
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          hidden
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            e.target.value = "";
                            if (file) upload(f, file);
                          }}
                        />
                      </label>
                      {!decorative && (
                        <input
                          className="cms-alt"
                          type="text"
                          placeholder="Bildbeschreibung (für Google & Barrierefreiheit)"
                          value={o?.alt ?? f.alt}
                          onFocus={() => onSelect(f.key)}
                          onChange={(e) => setImage(f.key, { ...(o ?? { src: f.key }), alt: e.target.value })}
                          aria-label={`Bildbeschreibung: ${f.label}`}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
          </div>
        </section>
      ))}
    </>
  );
}

// =============================================================================
// Design
// =============================================================================
function DesignTab({ theme, setTheme }: { theme: Theme; setTheme: (patch: Partial<Theme>) => void }) {
  return (
    <>
      <section className="cms-group">
        <h3 className="cms-group-title">Farben</h3>
        <div className="cms-group-body">
          <ColorField
            label="Hauptfarbe"
            hint="Kopfbereich, Überschriften, dunkle Flächen"
            value={theme.primary}
            fallback={colorDefaults.primary}
            onChange={(v) => setTheme({ primary: v })}
          />
          <ColorField
            label="Akzentfarbe"
            hint="Buttons und Hervorhebungen"
            value={theme.accent}
            fallback={colorDefaults.accent}
            onChange={(v) => setTheme({ accent: v })}
          />
          <p className="cms-muted cms-small">Hellere und dunklere Abstufungen werden automatisch aus der gewählten Farbe berechnet.</p>
        </div>
      </section>
      <section className="cms-group">
        <h3 className="cms-group-title">Schriften</h3>
        <div className="cms-group-body">
          <FontField label="Überschriften" value={theme.headingFont} onChange={(v) => setTheme({ headingFont: v })} inheritLabel="Wie Fließtext" />
          <FontField label="Fließtext" value={theme.bodyFont} onChange={(v) => setTheme({ bodyFont: v })} inheritLabel="Archivo (Standard)" />
        </div>
      </section>
    </>
  );
}

function ColorField({
  label,
  hint,
  value,
  fallback,
  onChange,
}: {
  label: string;
  hint: string;
  value?: string;
  fallback: string;
  onChange: (v: string | undefined) => void;
}) {
  const current = value ?? fallback;
  return (
    <div className="cms-field">
      <div className="cms-field-head">
        <label>{label}</label>
        {value && (
          <button type="button" className="cms-link" onClick={() => onChange(undefined)}>
            Original
          </button>
        )}
      </div>
      <p className="cms-muted cms-small">{hint}</p>
      <div className="cms-color">
        <input type="color" value={current} onChange={(e) => onChange(e.target.value.toUpperCase() === fallback.toUpperCase() ? undefined : e.target.value)} aria-label={label} />
        <input
          key={current}
          type="text"
          defaultValue={current}
          maxLength={7}
          onChange={(e) => {
            if (/^#[0-9a-f]{6}$/i.test(e.target.value)) onChange(e.target.value.toUpperCase() === fallback.toUpperCase() ? undefined : e.target.value);
          }}
          aria-label={`${label} als Hex-Wert`}
        />
      </div>
    </div>
  );
}

function FontField({ label, value, onChange, inheritLabel }: { label: string; value?: string; onChange: (v: string | undefined) => void; inheritLabel: string }) {
  const current = fontOptions.find((f) => f.id === value);
  return (
    <div className="cms-field">
      <div className="cms-field-head">
        <label htmlFor={`font-${label}`}>{label}</label>
        {value && (
          <button type="button" className="cms-link" onClick={() => onChange(undefined)}>
            Original
          </button>
        )}
      </div>
      <select id={`font-${label}`} className="cms-select cms-select-full" value={value ?? ""} onChange={(e) => onChange(e.target.value || undefined)}>
        <option value="">{inheritLabel}</option>
        {fontOptions.map((f) => (
          <option key={f.id} value={f.id}>
            {f.label}
          </option>
        ))}
      </select>
      <p className="cms-font-sample" style={{ fontFamily: current ? `${current.css}, sans-serif` : undefined }}>
        Unterkunft in Nagold – Äpfel, Größe, 0123456789
      </p>
    </div>
  );
}

// =============================================================================
// Icons
// =============================================================================
function Chevron({ open }: { open: boolean }) {
  return (
    <svg className={`cms-chevron ${open ? "is-open" : ""}`} viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
      <path d="M5 7.5 10 12.5 15 7.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function DeviceIcon({ device }: { device: Device }) {
  const paths = {
    desktop: <path d="M3 5h18v11H3zM8 20h8M12 16v4" />,
    tablet: <path d="M6 3h12v18H6zM11 18h2" />,
    mobile: <path d="M8 3h8v18H8zM11.5 18h1" />,
  };
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[device]}
    </svg>
  );
}
