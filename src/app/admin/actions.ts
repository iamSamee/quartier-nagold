"use server";
/** Server Actions des Editors. Jede Aktion prüft die Anmeldung selbst. */
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { updateTag } from "next/cache";
import { cmsConfigured, endSession, isAuthenticated, loginBlocked, passwordMatches, recordLoginFailure, startSession } from "@/cms/auth";
import { CMS_TAG, writeContentFile } from "@/cms/store";
import { sanitizeContent } from "@/cms/theme";
import type { CmsContent } from "@/cms/schema";

export type LoginState = { error?: string };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  if (!cmsConfigured()) return { error: "Der Editor ist noch nicht eingerichtet (CMS_PASSWORD fehlt)." };
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? h.get("x-real-ip") ?? "unknown").split(",")[0].trim();
  if (loginBlocked(ip)) return { error: "Zu viele Fehlversuche. Bitte in 15 Minuten erneut versuchen." };

  const password = String(formData.get("password") ?? "");
  if (!passwordMatches(password)) {
    recordLoginFailure(ip);
    return { error: "Das Passwort ist falsch." };
  }
  await startSession();
  redirect("/admin");
}

export async function logout(): Promise<void> {
  await endSession();
  redirect("/admin/login");
}

export type PublishResult = { ok: true; content: CmsContent } | { ok: false; error: string };

export async function publish(draft: unknown): Promise<PublishResult> {
  if (!(await isAuthenticated())) return { ok: false, error: "Ihre Sitzung ist abgelaufen. Bitte melden Sie sich neu an." };
  try {
    const content = await writeContentFile(sanitizeContent(draft));
    updateTag(CMS_TAG);
    return { ok: true, content };
  } catch (err) {
    console.error("[cms] Veröffentlichen fehlgeschlagen:", err);
    return { ok: false, error: "Speichern fehlgeschlagen. Bitte erneut versuchen." };
  }
}
