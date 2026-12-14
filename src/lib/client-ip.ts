/**
 * Extracts a normalized client IP address from reverse-proxy headers for
 * rate-limiting keys. Strips whitespace and bounds length to keep RateLimit
 * primary keys compact and predictable.
 */
export function extractClientIp(headers: Headers): string | null {
  const xff = headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.replace(/\s+/g, "") ?? "";
    if (first) return first.slice(0, 64);
  }

  const realIp = headers.get("x-real-ip")?.replace(/\s+/g, "") ?? "";
  if (realIp) return realIp.slice(0, 64);

  return null;
}
