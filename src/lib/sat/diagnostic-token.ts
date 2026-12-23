import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Stateless signed tokens for the free SAT check (issue 62). No database row is
 * written for signed-out visitors: the token carries the question ids (and, after
 * grading, the answers) and expires, so it can't be replayed forever or edited.
 */
export const DIAGNOSTIC_HOURS = 2;
export const RESULT_DAYS = 7;

type Payload = { k: "q" | "r"; ids: string[]; a?: Record<string, string>; e: number };

function sig(payload: string, secret: string) {
  return createHmac("sha256", secret).update(`sat-diagnostic:${payload}`).digest("base64url");
}

function make(p: Payload, secret: string): string {
  const body = Buffer.from(JSON.stringify(p)).toString("base64url");
  return `${body}.${sig(body, secret)}`;
}

function read(token: string, secret: string, now: number): Payload | null {
  if (typeof token !== "string" || token.length > 6000) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [body, mac] = parts;
  if (!body || !mac) return null;
  const expected = Buffer.from(sig(body, secret));
  const given = Buffer.from(mac);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const p = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as Payload;
    if ((p.k !== "q" && p.k !== "r") || !Array.isArray(p.ids) || typeof p.e !== "number" || p.e < now) return null;
    if (p.ids.length === 0 || p.ids.length > 40 || !p.ids.every((x) => typeof x === "string" && x.length > 0 && x.length <= 40)) return null;
    if (new Set(p.ids).size !== p.ids.length) return null;
    return p;
  } catch {
    return null;
  }
}

export function makeQuestionToken(ids: string[], secret: string, now = Date.now()): string {
  return make({ k: "q", ids, e: now + DIAGNOSTIC_HOURS * 3_600_000 }, secret);
}

export function readQuestionToken(token: string, secret: string, now = Date.now()): string[] | null {
  const p = read(token, secret, now);
  return p && p.k === "q" ? p.ids : null;
}

/** Keeps only answers to the token's own questions, as single letters or short grid-in text. */
export function cleanAnswers(ids: string[], raw: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (!raw || typeof raw !== "object") return out;
  for (const id of ids) {
    const v = (raw as Record<string, unknown>)[id];
    if (typeof v === "string" && v.trim() && v.length <= 12) out[id] = v.trim();
  }
  return out;
}

export function makeResultToken(ids: string[], answers: Record<string, string>, secret: string, now = Date.now()): string {
  return make({ k: "r", ids, a: cleanAnswers(ids, answers), e: now + RESULT_DAYS * 86_400_000 }, secret);
}

export function readResultToken(token: string, secret: string, now = Date.now()): { ids: string[]; answers: Record<string, string> } | null {
  const p = read(token, secret, now);
  return p && p.k === "r" ? { ids: p.ids, answers: cleanAnswers(p.ids, p.a) } : null;
}

export function diagnosticSecret(env: Record<string, string | undefined> = process.env): string {
  if (env.AUTH_SECRET) return env.AUTH_SECRET;
  if (env.NODE_ENV === "production" && env.VERCEL_ENV === "production") {
    throw new Error("AUTH_SECRET must be set in production");
  }
  return "caliber-dev-diagnostic-secret-change-in-production";
}
