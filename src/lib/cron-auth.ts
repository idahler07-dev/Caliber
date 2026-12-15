import { timingSafeEqual } from "node:crypto";

/** Constant-time Bearer token check for Vercel Cron endpoints. */
export function isValidCronAuth(
  authHeader: string | null,
  secret: string | undefined,
): boolean {
  const trimmed = secret?.trim();
  if (!trimmed || !authHeader) return false;
  const given = Buffer.from(authHeader, "utf8");
  const expected = Buffer.from(`Bearer ${trimmed}`, "utf8");
  return given.length === expected.length && timingSafeEqual(given, expected);
}
