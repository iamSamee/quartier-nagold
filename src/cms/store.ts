/**
 * CMS-Speicher (nur Server). Liegt außerhalb des Codes in content/ - auf dem
 * Server ist das ein Symlink nach /var/www/quartier-nagold/shared/content,
 * damit Deploys die Änderungen der Kundin/des Kunden nicht überschreiben.
 *
 *   content/content.json   veröffentlichter Stand (nur Abweichungen)
 *   content/history/       die letzten 30 Stände (zum Wiederherstellen)
 *   content/uploads/       hochgeladene Bilder
 */
import { mkdir, readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { cacheLife, cacheTag } from "next/cache";
import { faqItems } from "@/config/site";
import { emptyContent, imageFields, textDefaults, type CmsContent } from "./schema";
import { sanitizeContent } from "./theme";

export const CMS_TAG = "cms-content";
// turbopackIgnore: Der Ordner wird nur zur Laufzeit gelesen. Ohne den Hinweis
// versucht der Build, content/ mitzubündeln - auf dem Server ein Symlink nach
// shared/content außerhalb des Projekts, woran der Build scheitert.
export const CONTENT_DIR = process.env.CMS_CONTENT_DIR || path.join(/* turbopackIgnore: true */ process.cwd(), "content");
export const UPLOAD_DIR = path.join(CONTENT_DIR, "uploads");
const FILE = path.join(CONTENT_DIR, "content.json");
const HISTORY_DIR = path.join(CONTENT_DIR, "history");
const KEEP_HISTORY = 30;

export async function readContentFile(): Promise<CmsContent> {
  try {
    return sanitizeContent(JSON.parse(await readFile(FILE, "utf8")));
  } catch {
    return emptyContent();
  }
}

/** Veröffentlichter Stand; gecacht, bis im Editor veröffentlicht wird. */
export async function getContent(): Promise<CmsContent> {
  "use cache";
  cacheTag(CMS_TAG);
  cacheLife("max");
  return readContentFile();
}

export async function writeContentFile(content: CmsContent): Promise<CmsContent> {
  const clean = { ...sanitizeContent(content), updatedAt: new Date().toISOString() };
  await mkdir(HISTORY_DIR, { recursive: true });
  const json = JSON.stringify(clean, null, 2);
  await writeFile(path.join(HISTORY_DIR, `${clean.updatedAt.replace(/[:.]/g, "-")}.json`), json);
  const tmp = `${FILE}.${process.pid}.tmp`;
  await writeFile(tmp, json);
  await rename(tmp, FILE);

  const old = (await readdir(HISTORY_DIR)).filter((f) => f.endsWith(".json")).sort().slice(0, -KEEP_HISTORY);
  await Promise.all(old.map((f) => rm(path.join(HISTORY_DIR, f), { force: true })));
  return clean;
}

const imageDefaults = Object.fromEntries(imageFields.map((f) => [f.key, f]));

/** Hilfsfunktionen für Server Components. */
export async function getCms() {
  const content = await getContent();
  const t = (key: string): string => content.texts[key] ?? textDefaults[key] ?? "";
  const img = (key: string) => {
    const base = imageDefaults[key];
    const o = content.images[key];
    return {
      src: o?.src ?? key,
      alt: o?.alt ?? base?.alt ?? "",
      width: o?.width ?? base?.width,
      height: o?.height ?? base?.height,
    };
  };
  const faq = faqItems.map((_, i) => ({ question: t(`faq.${i + 1}.q`), answer: t(`faq.${i + 1}.a`) }));
  return { t, img, faq, content };
}
