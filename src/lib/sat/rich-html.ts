/*
 * Helpers for safely rendering official College Board SAT HTML (inline SVG graphs,
 * data tables, MathML formulas, and disclosed base64 PNG math images) alongside
 * plain-text Caliber questions rendered through KaTeX.
 */

const RICH_HTML_TAG_RE = /<(?:p|div|figure|svg|table|thead|tbody|tr|th|td|math|mrow|mfrac|msqrt|msup|msub|img|span|ul|ol|li|blockquote|em|strong|u|sup|sub|br)\b/i;

const DROP_BLOCK_RE = /<(script|style|iframe|object|embed|form|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi;
const DROP_VOID_RE = /<\/?(?:script|style|iframe|object|embed|link|meta|form|input|button)\b[^>]*>/gi;
const ON_ATTR_RE = /\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;
const JS_URL_RE = /(\s(?:href|src|xlink:href)\s*=\s*)(["'])\s*(?:javascript|vbscript):[^"']*\2/gi;
const UNSAFE_IMG_RE = /<img\b[^>]*>/gi;

const HTML_ENTITIES: Record<string, string> = {
  "&nbsp;": " ",
  "&rsquo;": "’",
  "&lsquo;": "‘",
  "&rdquo;": "”",
  "&ldquo;": "“",
  "&mdash;": "—",
  "&ndash;": "–",
  "&hellip;": "…",
  "&minus;": "−",
  "&times;": "×",
  "&divide;": "÷",
  "&plusmn;": "±",
  "&le;": "≤",
  "&ge;": "≥",
  "&ne;": "≠",
  "&pi;": "π",
  "&deg;": "°",
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
};

function decodeEntities(s: string): string {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : "";
    })
    .replace(/&#(\d+);/g, (_, dec: string) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : "";
    })
    .replace(/&[a-z0-9#]+;/gi, (ent) => HTML_ENTITIES[ent.toLowerCase()] ?? ent);
}

/** True when SAT question content contains College Board HTML, SVG, table, or MathML markup. */
export function isRichSatHtml(text: string | null | undefined): boolean {
  if (!text) return false;
  return RICH_HTML_TAG_RE.test(text);
}

/**
 * Defense-in-depth sanitizer for SAT question HTML before rendering.
 * Keeps safe SVG figures, MathML, tables, inline formatting, and data:image/* PNGs.
 */
export function sanitizeSatHtml(html: string): string {
  if (!html) return "";
  let s = html;
  s = s.replace(/<!--[\s\S]*?-->/g, "");
  s = s.replace(DROP_BLOCK_RE, "");
  s = s.replace(DROP_VOID_RE, "");
  s = s.replace(ON_ATTR_RE, "");
  s = s.replace(JS_URL_RE, "");
  s = s.replace(UNSAFE_IMG_RE, (tag) => {
    const srcMatch = /\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(tag);
    const src = (srcMatch?.[1] ?? srcMatch?.[2] ?? "").trim();
    if (!/^data:image\/(?:png|jpe?g|gif|webp|svg\+xml);base64,/i.test(src)) return "";
    return tag;
  });
  return s;
}

function tableToPlainText(tableHtml: string): string {
  const rows = [...tableHtml.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)];
  if (!rows.length) return "";
  const grid = rows.map((row) =>
    [...row[1].matchAll(/<(?:th|td)\b[^>]*>([\s\S]*?)<\/(?:th|td)>/gi)].map((cell) =>
      satHtmlToPlainText(cell[1]),
    ),
  );
  const nonEmpty = grid.filter((r) => r.some(Boolean));
  if (!nonEmpty.length) return "";
  const firstIsHeader = /<th\b/i.test(rows[0][1]) && nonEmpty.length > 1;
  if (firstIsHeader) {
    const headers = nonEmpty[0];
    return nonEmpty
      .slice(1)
      .map((row) =>
        row
          .map((val, idx) => (headers[idx] ? `${headers[idx]}: ${val}` : val))
          .filter(Boolean)
          .join(", "),
      )
      .join(" | ");
  }
  return nonEmpty.map((row) => row.filter(Boolean).join(" · ")).join(" | ");
}

/**
 * Converts SAT HTML (with MathML alttext, SVG aria-label, tables, and entities) into
 * clean single-line plain text for URLs (Ask Cal), previews, and navigator rows.
 */
export function satHtmlToPlainText(
  text: string | null | undefined,
  maxLen?: number,
  opts?: { omitFigures?: boolean },
): string {
  if (!text) return "";
  let s = text;
  s = s.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ");
  s = s.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ");
  // Convert tables cleanly to "column: value" rows before stripping tags.
  s = s.replace(/<table\b[^>]*>[\s\S]*?<\/table>/gi, (tbl) =>
    opts?.omitFigures ? " " : ` [Table: ${tableToPlainText(tbl)}] `,
  );
  // Preserve MathML alttext descriptions.
  s = s.replace(/<math\b[^>]*\balttext\s*=\s*(?:"([^"]*)"|'([^']*)')[^>]*>[\s\S]*?<\/math>/gi, (_, a: string, b: string) => ` ${a || b} `);
  // Preserve SVG graph descriptions unless rendering a compact row preview.
  s = s.replace(/<svg\b[^>]*\baria-label\s*=\s*(?:"([^"]*)"|'([^']*)')[^>]*>[\s\S]*?<\/svg>/gi, (_, a: string, b: string) =>
    opts?.omitFigures ? " " : ` [Figure: ${a || b}] `,
  );
  s = s.replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, opts?.omitFigures ? " " : " [Figure] ");
  // Preserve base64 math image alt text.
  s = s.replace(/<img\b[^>]*\balt\s*=\s*(?:"([^"]*)"|'([^']*)')[^>]*>/gi, (_, a: string, b: string) => ` ${a || b} `);
  s = s.replace(/<img\b[^>]*>/gi, opts?.omitFigures ? " " : " [image] ");
  s = s.replace(/<br\s*\/?>/gi, " ");
  s = s.replace(/<\/(?:p|div|li|tr)>/gi, " ");
  s = s.replace(/<[^>]+>/g, "");
  s = decodeEntities(s).replace(/\s+/g, " ").trim();
  if (maxLen && s.length > maxLen) {
    const cut = s.slice(0, maxLen).replace(/\s+\S*$/, "").trim();
    return `${cut || s.slice(0, maxLen)}…`;
  }
  return s;
}

const BROKEN_PLACEHOLDER_TEXT = "[Figure/graph shown in College Board ID";

/** Returns false for broken PDF-extracted questions (missing-figure placeholders or empty MCQ choices). */
export function isPlayableQuestion(q: { stem: string; passage?: string | null; choices: string[] }): boolean {
  if (!q.stem || !q.stem.trim()) return false;
  if (q.stem.includes(BROKEN_PLACEHOLDER_TEXT) || (q.passage?.includes(BROKEN_PLACEHOLDER_TEXT) ?? false)) return false;
  if (q.choices.length === 0) return true;
  if (q.choices.length !== 4) return false;
  return q.choices.every((c) => typeof c === "string" && c.trim().length > 0);
}
