/** Word count the way application portals count: runs of non-space characters. */
export function countWords(text: string): number {
  const t = text.trim();
  if (!t) return 0;
  return t.split(/\s+/).length;
}

export type LimitState = "none" | "under" | "near" | "over";

/** near = within 10% of the limit. */
export function limitState(words: number, limit: number | null | undefined): LimitState {
  if (limit == null || !Number.isFinite(limit) || limit <= 0) return "none";
  if (words > limit) return "over";
  if (words >= Math.floor(limit * 0.9)) return "near";
  return "under";
}

export const ESSAY_MAX_CHARS = 20000;
