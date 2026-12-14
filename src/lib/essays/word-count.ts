const HTML_ENTITIES: Record<string, string> = {
  nbsp: " ",
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  "#39": "'",
  apos: "'",
  mdash: "—",
  ndash: "–",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
};

export function stripHtmlToText(input: string): string {
  if (!input) return "";

  const withBreaks = input
    .replace(/<(br)\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h[1-6]|blockquote)>/gi, "\n")
    .replace(/<[^>]*>/g, " ");

  const decoded = withBreaks.replace(
    /&(nbsp|amp|lt|gt|quot|#39|apos|mdash|ndash|lsquo|rsquo|ldquo|rdquo);/gi,
    (match, name: string) => HTML_ENTITIES[name.toLowerCase()] ?? match,
  );

  return decoded
    .split(/\r?\n/)
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

const WORD_CHAR_RE = /[\p{L}\p{N}]/u;

export function countWords(input: string): number {
  const plain = stripHtmlToText(input);
  if (!plain) return 0;
  return plain
    .split(/\s+/)
    .filter((token) => token.length > 0 && WORD_CHAR_RE.test(token)).length;
}

export type WordLimitStatus =
  | "empty"
  | "under"
  | "on_target"
  | "near_limit"
  | "over";

export type WordLimitEvaluation = {
  status: WordLimitStatus;
  remaining: number | null;
  percent: number | null;
  label: string;
};

export function evaluateWordLimit(
  wordCount: number,
  wordLimit: number | null | undefined,
): WordLimitEvaluation {
  const count = Math.max(0, Math.floor(wordCount));
  const limit =
    typeof wordLimit === "number" && Number.isFinite(wordLimit) && wordLimit > 0
      ? Math.floor(wordLimit)
      : null;

  if (count === 0) {
    return {
      status: "empty",
      remaining: limit,
      percent: limit ? 0 : null,
      label: limit ? `0 / ${limit} words` : "0 words",
    };
  }

  if (!limit) {
    return {
      status: "under",
      remaining: null,
      percent: null,
      label: `${count} ${count === 1 ? "word" : "words"}`,
    };
  }

  const remaining = limit - count;
  const percent = Math.min(100, Math.round((count / limit) * 100));

  if (count > limit) {
    return {
      status: "over",
      remaining,
      percent: 100,
      label: `${count} / ${limit} words (${count - limit} over)`,
    };
  }

  if (count >= Math.ceil(limit * 0.9)) {
    return {
      status: "near_limit",
      remaining,
      percent,
      label: `${count} / ${limit} words`,
    };
  }

  if (count >= Math.ceil(limit * 0.7)) {
    return {
      status: "on_target",
      remaining,
      percent,
      label: `${count} / ${limit} words`,
    };
  }

  return {
    status: "under",
    remaining,
    percent,
    label: `${count} / ${limit} words`,
  };
}

export function splitIntoSentences(plainText: string): string[] {
  if (!plainText) return [];
  const clean = plainText.trim();
  if (!clean) return [];

  const paragraphs = clean
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const sentences: string[] = [];
  for (const para of paragraphs) {
    const parts = para.split(/(?<=[.!?]["'”’)]?)\s+/);
    for (const part of parts) {
      const trimmed = part.trim();
      if (trimmed.length >= 3 && WORD_CHAR_RE.test(trimmed)) {
        sentences.push(trimmed);
      }
    }
  }
  return sentences;
}
