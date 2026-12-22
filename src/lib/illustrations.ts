/** Spot illustrations in public/illustrations (built by design/illustrations/build.mjs). */
export const ILLUSTRATIONS = [
  "book",
  "chart",
  "compare",
  "costs",
  "done",
  "error",
  "essay",
  "locked",
  "private",
  "saved",
  "schedule",
  "search",
  "tests",
] as const;

export type IllustrationName = (typeof ILLUSTRATIONS)[number];
