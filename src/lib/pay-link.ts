import { createHmac, timingSafeEqual } from "node:crypto";

export const PAY_LINK_DAYS = 14;

function sig(payload: string, secret: string) {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

/** Stateless signed link a student can send a parent so the parent can pay. Expires; reveals only a first name. */
export function makePayToken(userId: string, secret: string, now = Date.now(), days = PAY_LINK_DAYS): string {
  const payload = Buffer.from(JSON.stringify({ u: userId, e: now + days * 86_400_000 })).toString("base64url");
  return `${payload}.${sig(payload, secret)}`;
}

export function readPayToken(token: string, secret: string, now = Date.now()): { userId: string } | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, mac] = parts;
  if (!payload || !mac || token.length > 400) return null;
  const expected = Buffer.from(sig(payload, secret));
  const given = Buffer.from(mac);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    const { u, e } = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { u?: string; e?: number };
    if (typeof u !== "string" || typeof e !== "number" || e < now) return null;
    return { userId: u };
  } catch {
    return null;
  }
}
