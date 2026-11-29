/**
 * Passwortschutz für den Editor (nur Server).
 *
 * Das Passwort steht in der Umgebungsvariable CMS_PASSWORD (.env.local).
 * Nach dem Login gibt es ein signiertes Session-Cookie (12 Stunden gültig).
 * Wird das Passwort geändert, sind alle bestehenden Sessions ungültig.
 */
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "qn_cms";
const MAX_AGE_S = 12 * 60 * 60;

const sha256 = (s: string) => createHash("sha256").update(s).digest();

export const cmsConfigured = () => (process.env.CMS_PASSWORD ?? "").length >= 8;

function secret(): Buffer | null {
  if (!cmsConfigured()) return null;
  return sha256(`qn-cms-session:${process.env.CMS_SESSION_SECRET || process.env.CMS_PASSWORD}`);
}

export function passwordMatches(input: string): boolean {
  if (!cmsConfigured()) return false;
  return timingSafeEqual(sha256(input), sha256(process.env.CMS_PASSWORD!));
}

function sign(payload: string): string | null {
  const key = secret();
  return key ? createHmac("sha256", key).update(payload).digest("base64url") : null;
}

function verify(value: string | undefined): boolean {
  if (!value) return false;
  const [exp, sig] = value.split(".");
  const expected = sign(exp ?? "");
  if (!exp || !sig || !expected || sig.length !== expected.length) return false;
  return timingSafeEqual(Buffer.from(sig), Buffer.from(expected)) && Number(exp) > Date.now();
}

export async function isAuthenticated(): Promise<boolean> {
  return verify((await cookies()).get(COOKIE)?.value);
}

export async function startSession(): Promise<void> {
  const exp = String(Date.now() + MAX_AGE_S * 1000);
  (await cookies()).set(COOKIE, `${exp}.${sign(exp)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: MAX_AGE_S,
  });
}

export async function endSession(): Promise<void> {
  (await cookies()).delete(COOKIE);
}

// Login-Bremse: höchstens 5 Fehlversuche je IP in 15 Minuten.
const failures = new Map<string, number[]>();
const WINDOW_MS = 15 * 60 * 1000;

export function loginBlocked(ip: string): boolean {
  const now = Date.now();
  const recent = (failures.get(ip) ?? []).filter((t) => t > now - WINDOW_MS);
  failures.set(ip, recent);
  return recent.length >= 5;
}

export function recordLoginFailure(ip: string): void {
  failures.set(ip, [...(failures.get(ip) ?? []), Date.now()]);
}
