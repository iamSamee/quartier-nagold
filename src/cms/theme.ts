/**
 * Erzeugt das CSS für Farben und Schriften aus den CMS-Einstellungen.
 * Läuft auf dem Server (veröffentlichte Seite) und im Editor (Live-Vorschau).
 *
 * Aus einer Farbe wird die komplette Farbskala (50-950) abgeleitet, die das
 * Stylesheet verwendet. Ohne Änderung bleibt das Original-Design unverändert.
 */
import { fontOptions, imageKeys, textDefaults, type CmsContent, type ImageOverride, type Theme } from "./schema";

const HEX = /^#[0-9a-f]{6}$/i;
const fontStack = (id: string) => {
  const font = fontOptions.find((f) => f.id === id);
  return font ? `${font.css}, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif` : null;
};

/** Anteil der Grundfarbe gemischt mit Weiß (Wert < 100) bzw. Schwarz (Wert > 100). */
function scale(name: string, base: string, steps: Record<number, number>): string {
  return Object.entries(steps)
    .map(([step, v]) => {
      const value = v === 100 ? base : v < 100 ? `color-mix(in oklab, ${base} ${v}%, white)` : `color-mix(in oklab, ${base} ${200 - v}%, black)`;
      return `--${name}-${step}: ${value};`;
    })
    .join("");
}

export function themeCss(theme: Theme): string {
  const rules: string[] = [];
  if (theme.primary && HEX.test(theme.primary)) {
    rules.push(scale("navy", theme.primary, { 50: 5, 100: 11, 200: 24, 300: 44, 400: 64, 500: 78, 600: 88, 700: 94, 800: 100, 900: 120, 950: 140 }));
  }
  if (theme.accent && HEX.test(theme.accent)) {
    rules.push(scale("gold", theme.accent, { 50: 6, 100: 14, 200: 30, 300: 50, 400: 75, 500: 100, 600: 118, 700: 135, 800: 152, 900: 168 }));
  }
  const body = theme.bodyFont && fontStack(theme.bodyFont);
  if (body) rules.push(`--font-sans: ${body};`);
  const heading = theme.headingFont && fontStack(theme.headingFont);
  if (heading) rules.push(`--font-heading: ${heading};`);
  return rules.length ? `:root{${rules.join("")}}` : "";
}

// ---------------------------------------------------------------------------
// Validierung: Nur bekannte Felder und sichere Werte werden gespeichert.
// ---------------------------------------------------------------------------
const MEDIA = /^\/cms-media\/[a-f0-9]{32}\.(webp|jpg|png)$/;
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const int = (v: unknown) => (typeof v === "number" && Number.isInteger(v) && v > 0 && v <= 20000 ? v : undefined);

export function sanitizeContent(input: unknown): CmsContent {
  const raw = isObj(input) ? input : {};
  const texts: Record<string, string> = {};
  if (isObj(raw.texts)) {
    for (const [key, value] of Object.entries(raw.texts)) {
      if (key in textDefaults && typeof value === "string" && value.length <= 5000 && value !== textDefaults[key]) texts[key] = value;
    }
  }

  const images: Record<string, ImageOverride> = {};
  if (isObj(raw.images)) {
    for (const [key, value] of Object.entries(raw.images)) {
      if (!imageKeys.has(key) || !isObj(value) || typeof value.src !== "string") continue;
      if (value.src !== key && !MEDIA.test(value.src)) continue;
      const img: ImageOverride = { src: value.src };
      if (typeof value.alt === "string" && value.alt.length <= 500) img.alt = value.alt;
      if (int(value.width) && int(value.height)) {
        img.width = int(value.width);
        img.height = int(value.height);
      }
      images[key] = img;
    }
  }

  const theme: Theme = {};
  if (isObj(raw.theme)) {
    const t = raw.theme;
    if (typeof t.primary === "string" && HEX.test(t.primary)) theme.primary = t.primary;
    if (typeof t.accent === "string" && HEX.test(t.accent)) theme.accent = t.accent;
    if (typeof t.headingFont === "string" && fontOptions.some((f) => f.id === t.headingFont)) theme.headingFont = t.headingFont;
    if (typeof t.bodyFont === "string" && fontOptions.some((f) => f.id === t.bodyFont)) theme.bodyFont = t.bodyFont;
  }

  return { texts, images, theme, ...(typeof raw.updatedAt === "string" ? { updatedAt: raw.updatedAt } : {}) };
}
