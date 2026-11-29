/** Liefert im Editor hochgeladene Bilder aus (content/uploads/). */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { UPLOAD_DIR } from "@/cms/store";

const TYPES = { webp: "image/webp", jpg: "image/jpeg", png: "image/png" } as const;
const NAME = /^[a-f0-9]{32}\.(webp|jpg|png)$/;

export async function GET(_request: Request, { params }: RouteContext<"/cms-media/[file]">) {
  const { file } = await params;
  const match = NAME.exec(file);
  if (!match) return new Response("Not found", { status: 404 });
  try {
    const bytes = await readFile(path.join(UPLOAD_DIR, file));
    return new Response(bytes, {
      headers: {
        "Content-Type": TYPES[match[1] as keyof typeof TYPES],
        // Dateiname = Hash des Inhalts, ändert sich also nie.
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
