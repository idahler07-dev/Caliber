const AUTH_LOOP_PREFIXES = ["/sign-in", "/login", "/api/auth"];

export function safeNextPath(
  raw: string | null | undefined,
  fallback = "/home",
): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (!trimmed) return fallback;

  // Reject control characters, backslashes, or leading whitespace mismatches
  if (/[\u0000-\u001F\u007F\\]/.test(trimmed)) {
    return fallback;
  }

  // Must start with a single "/" and never "//" (protocol-relative)
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) {
    return fallback;
  }

  // Reject encoded slashes or protocol schemes smuggled into the path
  const decodedOnce = (() => {
    try {
      return decodeURIComponent(trimmed);
    } catch {
      return trimmed;
    }
  })();

  if (
    decodedOnce.startsWith("//") ||
    decodedOnce.includes("\\") ||
    /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed.slice(1))
  ) {
    return fallback;
  }

  // Validate against dummy origin to normalize and verify path-only semantics
  try {
    const parsed = new URL(trimmed, "https://caliber.local");
    if (parsed.origin !== "https://caliber.local") {
      return fallback;
    }
    const normalized = `${parsed.pathname}${parsed.search}${parsed.hash}`;
    if (
      AUTH_LOOP_PREFIXES.some(
        (prefix) =>
          parsed.pathname === prefix || parsed.pathname.startsWith(`${prefix}/`),
      )
    ) {
      return fallback;
    }
    return normalized;
  } catch {
    return fallback;
  }
}
