/*
 * Pure helpers for scripts/fetch-college-logos.ts: read Wikidata answers and
 * choose which Commons file to use as a college's small square logo.
 */

export type LogoKind = "logo" | "icon" | "coat_of_arms" | "seal";

export type LogoCandidate = {
  kind: LogoKind;
  file: string; // Commons file name without "File:", spaces not underscores
  width: number;
  height: number;
};

/* Small nudges so a real logo wins over a seal when both are about as square. */
const KIND_PENALTY: Record<LogoKind, number> = { icon: 0, logo: 0.05, coat_of_arms: 0.1, seal: 0.15 };

/* Wider (or taller) than this and the mark is unreadable in a 28-44px tile. */
export const MAX_ASPECT = 4;

export function aspect(c: Pick<LogoCandidate, "width" | "height">): number {
  if (!(c.width > 0 && c.height > 0)) return Infinity;
  return Math.max(c.width / c.height, c.height / c.width);
}

/** The candidate that fits a small square best, or null when none is usable. */
export function pickLogo(candidates: LogoCandidate[]): LogoCandidate | null {
  let best: LogoCandidate | null = null;
  let bestScore = Infinity;
  for (const c of candidates) {
    const a = aspect(c);
    if (a > MAX_ASPECT) continue;
    const score = Math.log(a) + KIND_PENALTY[c.kind];
    if (score < bestScore) {
      best = c;
      bestScore = score;
    }
  }
  return best;
}

/** "http://commons.wikimedia.org/wiki/Special:FilePath/MIT%20logo.svg" -> "MIT logo.svg" */
export function commonsFileFromWikidataValue(value: string): string | null {
  const m = /Special:FilePath\/(.+)$/.exec(value);
  if (!m) return null;
  try {
    return decodeURIComponent(m[1]).replace(/_/g, " ").trim() || null;
  } catch {
    return null;
  }
}

export function commonsFilePage(file: string): string {
  return `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replace(/ /g, "_"))}`;
}

/** Names shared by more than one college can't be told apart by name: skip them. */
export function uniqueBySlug<T extends { slug: string }>(rows: T[]): { unique: T[]; ambiguous: string[] } {
  const counts = new Map<string, number>();
  for (const r of rows) counts.set(r.slug, (counts.get(r.slug) ?? 0) + 1);
  const ambiguous = [...counts].filter(([, n]) => n > 1).map(([s]) => s).sort();
  return { unique: rows.filter((r) => counts.get(r.slug) === 1), ambiguous };
}

/** Strip HTML from Commons extmetadata (Artist often holds links). */
export function plainText(html: string | undefined): string | undefined {
  if (!html) return undefined;
  const text = html.replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
  return text ? text.slice(0, 200) : undefined;
}
