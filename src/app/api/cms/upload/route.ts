/**
 * Bild-Upload für den Editor. Der Browser verkleinert Bilder vorher
 * (max. 2400 px, WebP) und entfernt dabei Metadaten wie GPS-Daten.
 * Gespeichert wird unter einem Hash-Namen in content/uploads/.
 */
import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { isAuthenticated } from "@/cms/auth";
import { UPLOAD_DIR } from "@/cms/store";

const MAX_BYTES = 15 * 1024 * 1024;

function detectType(b: Buffer): "webp" | "jpg" | "png" | null {
  if (b.length > 12 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") return "webp";
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b.length > 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  return null;
}

export async function POST(request: Request) {
  if (!(await isAuthenticated())) return Response.json({ error: "Nicht angemeldet." }, { status: 401 });

  // Nur Anfragen von der eigenen Seite (zusätzlich zum SameSite-Cookie).
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host || new URL(origin).host !== host) return Response.json({ error: "Ungültige Herkunft." }, { status: 403 });

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return Response.json({ error: "Keine Datei erhalten." }, { status: 400 });
  if (file.size > MAX_BYTES) return Response.json({ error: "Die Datei ist zu groß (max. 15 MB)." }, { status: 413 });

  const bytes = Buffer.from(await file.arrayBuffer());
  const ext = detectType(bytes);
  if (!ext) return Response.json({ error: "Nur JPG, PNG oder WebP erlaubt." }, { status: 415 });

  const name = `${createHash("sha256").update(bytes).digest("hex").slice(0, 32)}.${ext}`;
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, name), bytes);
  return Response.json({ src: `/cms-media/${name}` });
}
