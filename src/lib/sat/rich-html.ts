/*
 * Helpers for safely rendering official College Board SAT HTML (inline SVG graphs,
 * data tables, MathML formulas, and disclosed base64 PNG math images) alongside
 * plain-text Caliber questions rendered through KaTeX.
 */

const RICH_HTML_TAG_RE = /<(?:p|div|figure|svg|table|thead|tbody|tr|th|td|math|mrow|mfrac|msqrt|msup|msub|img|span|ul|ol|li|blockquote|em|strong|u|sup|sub|br)(?=[\s/>])[^>]*>/i;

const BLOCK_STRIP_TAGS = new Set([
  "script",
  "style",
  "iframe",
  "object",
  "embed",
  "foreignobject",
  "noscript",
  "template",
  "noembed",
  "noframes",
]);

const RAWTEXT_STRIP_TAGS = new Set([
  "script",
  "style",
  "iframe",
  "noscript",
  "noembed",
  "noframes",
]);

const VOID_BLOCK_TAGS = new Set(["embed"]);

const ALLOWED_TAGS: Record<string, string> = {
  // HTML text/layout
  p: "p",
  div: "div",
  span: "span",
  br: "br",
  hr: "hr",
  blockquote: "blockquote",
  ul: "ul",
  ol: "ol",
  li: "li",
  em: "em",
  strong: "strong",
  b: "b",
  i: "i",
  u: "u",
  s: "s",
  sup: "sup",
  sub: "sub",
  small: "small",
  figure: "figure",
  figcaption: "figcaption",
  // Tables
  table: "table",
  caption: "caption",
  thead: "thead",
  tbody: "tbody",
  tfoot: "tfoot",
  tr: "tr",
  th: "th",
  td: "td",
  colgroup: "colgroup",
  col: "col",
  // Media (strictly validated data:image/*;base64, only)
  img: "img",
  // SVG figures
  svg: "svg",
  g: "g",
  path: "path",
  circle: "circle",
  ellipse: "ellipse",
  rect: "rect",
  line: "line",
  polyline: "polyline",
  polygon: "polygon",
  text: "text",
  tspan: "tspan",
  defs: "defs",
  clippath: "clipPath",
  marker: "marker",
  lineargradient: "linearGradient",
  radialgradient: "radialGradient",
  stop: "stop",
  title: "title",
  desc: "desc",
  // MathML
  math: "math",
  mrow: "mrow",
  mi: "mi",
  mn: "mn",
  mo: "mo",
  ms: "ms",
  mtext: "mtext",
  mfrac: "mfrac",
  msqrt: "msqrt",
  mroot: "mroot",
  msup: "msup",
  msub: "msub",
  msubsup: "msubsup",
  mover: "mover",
  munder: "munder",
  munderover: "munderover",
  mtable: "mtable",
  mtr: "mtr",
  mtd: "mtd",
  mspace: "mspace",
  mpadded: "mpadded",
  mstyle: "mstyle",
  merror: "merror",
  menclose: "menclose",
  semantics: "semantics",
  annotation: "annotation",
};

const VOID_TAGS = new Set(["br", "hr", "col", "img"]);

const GLOBAL_ATTRS = new Set([
  "class",
  "id",
  "role",
  "title",
  "dir",
  "lang",
  "aria-label",
  "aria-labelledby",
  "aria-describedby",
  "aria-hidden",
]);

const TABLE_ATTRS = new Set([
  "colspan",
  "rowspan",
  "scope",
  "headers",
  "span",
  "align",
  "valign",
  "border",
  "cellpadding",
  "cellspacing",
  "width",
  "height",
]);

const IMG_ATTRS = new Set(["src", "alt", "width", "height"]);

const SVG_ATTR_CANON: Record<string, string> = {
  xmlns: "xmlns",
  viewbox: "viewBox",
  preserveaspectratio: "preserveAspectRatio",
  width: "width",
  height: "height",
  x: "x",
  y: "y",
  x1: "x1",
  y1: "y1",
  x2: "x2",
  y2: "y2",
  cx: "cx",
  cy: "cy",
  r: "r",
  rx: "rx",
  ry: "ry",
  d: "d",
  points: "points",
  transform: "transform",
  fill: "fill",
  "fill-opacity": "fill-opacity",
  "fill-rule": "fill-rule",
  stroke: "stroke",
  "stroke-width": "stroke-width",
  "stroke-linecap": "stroke-linecap",
  "stroke-linejoin": "stroke-linejoin",
  "stroke-dasharray": "stroke-dasharray",
  "stroke-dashoffset": "stroke-dashoffset",
  "stroke-opacity": "stroke-opacity",
  "stroke-miterlimit": "stroke-miterlimit",
  opacity: "opacity",
  "clip-path": "clip-path",
  "clip-rule": "clip-rule",
  clippathunits: "clipPathUnits",
  "marker-start": "marker-start",
  "marker-mid": "marker-mid",
  "marker-end": "marker-end",
  markerwidth: "markerWidth",
  markerheight: "markerHeight",
  refx: "refX",
  refy: "refY",
  orient: "orient",
  markerunits: "markerUnits",
  offset: "offset",
  "stop-color": "stop-color",
  "stop-opacity": "stop-opacity",
  gradientunits: "gradientUnits",
  gradienttransform: "gradientTransform",
  spreadmethod: "spreadMethod",
  fx: "fx",
  fy: "fy",
  "font-family": "font-family",
  "font-size": "font-size",
  "font-style": "font-style",
  "font-weight": "font-weight",
  "text-anchor": "text-anchor",
  "dominant-baseline": "dominant-baseline",
  "alignment-baseline": "alignment-baseline",
  "letter-spacing": "letter-spacing",
  dx: "dx",
  dy: "dy",
  rotate: "rotate",
  textlength: "textLength",
  lengthadjust: "lengthAdjust",
  "vector-effect": "vector-effect",
  "shape-rendering": "shape-rendering",
  focusable: "focusable",
};

const SVG_TAGS = new Set([
  "svg", "g", "path", "circle", "ellipse", "rect", "line", "polyline", "polygon",
  "text", "tspan", "defs", "clippath", "marker", "lineargradient", "radialgradient",
  "stop", "title", "desc",
]);

const SVG_URL_REF_ATTRS = new Set(["fill", "stroke", "clip-path", "marker-start", "marker-mid", "marker-end"]);

const MATHML_TAGS = new Set([
  "math", "mrow", "mi", "mn", "mo", "ms", "mtext", "mfrac", "msqrt", "mroot",
  "msup", "msub", "msubsup", "mover", "munder", "munderover", "mtable", "mtr",
  "mtd", "mspace", "mpadded", "mstyle", "merror", "menclose", "semantics", "annotation",
]);

const MATHML_ATTRS = new Set([
  "xmlns", "display", "alttext", "mathvariant", "mathsize", "mathcolor", "mathbackground",
  "stretchy", "symmetric", "fence", "separator", "lspace", "rspace", "minsize", "maxsize",
  "accent", "accentunder", "columnalign", "rowalign", "columnspacing", "rowspacing",
  "columnlines", "rowlines", "frame", "framespacing", "equalrows", "equalcolumns",
  "linethickness", "numalign", "denomalign", "bevelled", "width", "height", "depth",
  "voffset", "notation", "encoding", "scriptlevel", "displaystyle", "rowspan", "columnspan",
  "open", "close", "separators", "movablelimits",
]);

const TABLE_TAGS = new Set(["table", "caption", "thead", "tbody", "tfoot", "tr", "th", "td", "colgroup", "col"]);

const SAFE_DATA_IMG_RE = /^data:image\/(?:png|jpeg|jpg|gif|webp);base64,[a-z0-9+/=\s]+$/i;
const SAFE_LOCAL_URL_RE = /^url\(\s*#[a-z0-9_.:-]+\s*\)$/i;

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
    .replace(/&#x([0-9a-f]+);/gi, (m, hex: string) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) && code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : "";
    })
    .replace(/&#(\d+);/g, (m, dec: string) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) && code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : "";
    })
    .replace(/&[a-z0-9#]+;/gi, (ent) => HTML_ENTITIES[ent.toLowerCase()] ?? ent);
}

function escapeAttr(val: string): string {
  return val
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function stripControls(s: string): string {
  return s.replace(/[\u0000-\u001f\u007f]+/g, "");
}

function parseAttributes(raw: string): Array<[string, string]> {
  const attrs: Array<[string, string]> = [];
  let i = 0;
  const n = raw.length;
  while (i < n) {
    while (i < n && /[\s/]/.test(raw[i]!)) i++;
    if (i >= n) break;
    const nameStart = i;
    while (i < n && !/[\s=/>]/.test(raw[i]!)) i++;
    const name = raw.slice(nameStart, i).toLowerCase();
    if (!name) {
      i++;
      continue;
    }
    while (i < n && /\s/.test(raw[i]!)) i++;
    let value = "";
    if (raw[i] === "=") {
      i++;
      while (i < n && /\s/.test(raw[i]!)) i++;
      if (raw[i] === '"' || raw[i] === "'") {
        const quote = raw[i++]!;
        const valStart = i;
        while (i < n && raw[i] !== quote) i++;
        value = raw.slice(valStart, i);
        if (raw[i] === quote) i++;
      } else {
        const valStart = i;
        while (i < n && !/[\s>]/.test(raw[i]!)) i++;
        let v = raw.slice(valStart, i);
        // Strip a trailing self-closing slash only when at the end of the tag header.
        if (i === n && v.endsWith("/")) v = v.slice(0, -1);
        value = v;
      }
    }
    attrs.push([name, decodeEntities(value)]);
  }
  return attrs;
}

function filterAttributes(tagLower: string, rawAttrs: string): { attrString: string; valid: boolean } {
  const parsed = parseAttributes(rawAttrs);
  const out: string[] = [];
  const seen = new Set<string>();
  let hasSafeImgSrc = false;

  for (const [name, rawVal] of parsed) {
    if (seen.has(name)) continue;
    // Block all event handlers, inline style, and URL-bearing escape hatches.
    if (name.startsWith("on") || name === "style" || name === "srcdoc" || name === "href" || name === "xlink:href" || name === "formaction" || name === "action" || name === "data") {
      continue;
    }

    let canonName: string | null = null;
    if (GLOBAL_ATTRS.has(name)) {
      canonName = name;
    } else if (tagLower === "img" && IMG_ATTRS.has(name)) {
      canonName = name;
    } else if (TABLE_TAGS.has(tagLower) && TABLE_ATTRS.has(name)) {
      canonName = name;
    } else if (SVG_TAGS.has(tagLower) && Object.prototype.hasOwnProperty.call(SVG_ATTR_CANON, name)) {
      canonName = SVG_ATTR_CANON[name]!;
    } else if (MATHML_TAGS.has(tagLower) && MATHML_ATTRS.has(name)) {
      canonName = name;
    }
    if (!canonName) continue;

    const cleaned = stripControls(rawVal);

    if (tagLower === "img" && name === "src") {
      const compact = cleaned.replace(/\s+/g, "");
      if (!SAFE_DATA_IMG_RE.test(compact)) {
        return { attrString: "", valid: false };
      }
      hasSafeImgSrc = true;
      seen.add(name);
      out.push(`src="${escapeAttr(compact)}"`);
      continue;
    }

    if (SVG_TAGS.has(tagLower) && SVG_URL_REF_ATTRS.has(name)) {
      if (/url\s*\(/i.test(cleaned) && !SAFE_LOCAL_URL_RE.test(cleaned.trim())) {
        continue;
      }
      if (/^\s*(?:javascript|vbscript|data):/i.test(cleaned)) {
        continue;
      }
    }

    if (name === "xmlns") {
      const trimmed = cleaned.trim();
      if (tagLower === "svg" && trimmed !== "http://www.w3.org/2000/svg") continue;
      if (tagLower === "math" && trimmed !== "http://www.w3.org/1998/Math/MathML") continue;
      if (tagLower !== "svg" && tagLower !== "math") continue;
    }

    seen.add(name);
    out.push(`${canonName}="${escapeAttr(cleaned)}"`);
  }

  if (tagLower === "img" && !hasSafeImgSrc) {
    return { attrString: "", valid: false };
  }

  return { attrString: out.length ? ` ${out.join(" ")}` : "", valid: true };
}

/** True when SAT question content contains College Board HTML, SVG, table, or MathML markup. */
export function isRichSatHtml(text: string | null | undefined): boolean {
  if (!text) return false;
  return RICH_HTML_TAG_RE.test(text);
}

/**
 * Strict allowlist tokenizer/sanitizer for SAT question HTML before rendering.
 * Keeps safe SVG figures, MathML, tables, inline formatting, and data:image/* raster images.
 */
export function sanitizeSatHtml(html: string): string {
  if (!html) return "";
  const out: string[] = [];
  const n = html.length;
  let i = 0;
  let skipTag: string | null = null;
  let skipDepth = 0;

  while (i < n) {
    // HTML5 rawtext elements (<script>, <style>, <iframe>, etc.) do not nest and ignore quotes/< until matching close tag.
    if (skipTag && RAWTEXT_STRIP_TAGS.has(skipTag)) {
      const closeRe = new RegExp(`</${skipTag}(?=[\\s/>])[^>]*>`, "gi");
      closeRe.lastIndex = i;
      const cm = closeRe.exec(html);
      if (!cm) break;
      i = closeRe.lastIndex;
      skipTag = null;
      skipDepth = 0;
      continue;
    }

    const lt = html.indexOf("<", i);
    if (lt === -1) {
      if (!skipTag) out.push(html.slice(i));
      break;
    }
    if (!skipTag && lt > i) {
      out.push(html.slice(i, lt));
    }

    // HTML comments (HTML5 abrupt-closing forms <!--> and <!--->)
    if (html.startsWith("<!--", lt)) {
      if (html.startsWith("<!-->", lt)) {
        i = lt + 5;
        continue;
      }
      if (html.startsWith("<!--->", lt)) {
        i = lt + 6;
        continue;
      }
      const end = html.indexOf("-->", lt + 4);
      i = end === -1 ? n : end + 3;
      continue;
    }

    // Closing tag or opening tag?
    const isClose = html[lt + 1] === "/";
    const nameStart = isClose ? lt + 2 : lt + 1;
    const first = html[nameStart];
    if (!first || !/[a-zA-Z]/.test(first)) {
      // Not a tag (e.g. math comparison "x < 5"); escape to avoid mutation XSS.
      if (!skipTag) out.push("&lt;");
      i = lt + 1;
      continue;
    }

    // Find end of tag name (delimited by whitespace, /, or >).
    let nameEnd = nameStart;
    while (nameEnd < n && /[a-zA-Z0-9:_-]/.test(html[nameEnd]!)) nameEnd++;
    const tagLower = html.slice(nameStart, nameEnd).toLowerCase();

    // Find closing '>' respecting quotes; abort if another '<' appears outside quotes (e.g. "<b</p>").
    let gt = nameEnd;
    let quote: string | null = null;
    let aborted = false;
    while (gt < n) {
      const ch = html[gt]!;
      if (quote) {
        if (ch === quote) quote = null;
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (ch === "<") {
        aborted = true;
        break;
      } else if (ch === ">") {
        break;
      }
      gt++;
    }
    if (aborted || gt >= n) {
      // Unclosed tag: drop/escape cleanly without consuming the next tag.
      if (!skipTag) out.push("&lt;");
      i = lt + 1;
      continue;
    }

    const rawAttrs = html.slice(nameEnd, gt);
    const selfClosing = !isClose && /\/\s*$/.test(rawAttrs);
    const trimmedAttrs = selfClosing ? rawAttrs.replace(/\/\s*$/, "") : rawAttrs;
    i = gt + 1;

    // Inside a forbidden non-rawtext block tag (<foreignObject>, <template>, <object>)
    if (skipTag) {
      if (tagLower === skipTag) {
        if (isClose) {
          skipDepth--;
          if (skipDepth <= 0) {
            skipTag = null;
            skipDepth = 0;
          }
        } else if (!selfClosing && !VOID_BLOCK_TAGS.has(tagLower)) {
          skipDepth++;
        }
      }
      continue;
    }

    if (!isClose && BLOCK_STRIP_TAGS.has(tagLower)) {
      if (!VOID_BLOCK_TAGS.has(tagLower)) {
        // In HTML5, <script/>, <style/>, <iframe/>, etc. are not self-closing outside XML.
        skipTag = tagLower;
        skipDepth = 1;
      }
      continue;
    }

    const canonTag = ALLOWED_TAGS[tagLower];
    if (!canonTag) continue;

    if (isClose) {
      if (!VOID_TAGS.has(tagLower)) out.push(`</${canonTag}>`);
      continue;
    }

    const { attrString, valid } = filterAttributes(tagLower, trimmedAttrs);
    if (!valid) continue;

    if (VOID_TAGS.has(tagLower)) {
      out.push(`<${canonTag}${attrString}>`);
    } else if (selfClosing) {
      out.push(`<${canonTag}${attrString} />`);
    } else {
      out.push(`<${canonTag}${attrString}>`);
    }
  }

  return out.join("");
}

function splitTopLevelMathChildren(inner: string): string[] {
  const parts: string[] = [];
  let pos = 0;
  const n = inner.length;
  const tagRe = /<(\/?)([a-zA-Z0-9:_-]+)(?:[^>]*?)(\/?)>/y;
  while (pos < n) {
    while (pos < n && /\s/.test(inner[pos]!)) pos++;
    if (pos >= n) break;
    if (inner[pos] !== "<") {
      const nxt = inner.indexOf("<", pos);
      if (nxt === -1) {
        parts.push(inner.slice(pos).trim());
        break;
      }
      parts.push(inner.slice(pos, nxt).trim());
      pos = nxt;
      continue;
    }
    tagRe.lastIndex = pos;
    const m = tagRe.exec(inner);
    if (!m) {
      parts.push(inner.slice(pos).trim());
      break;
    }
    if (m[1] === "/" || m[3] === "/") {
      parts.push(inner.slice(pos, tagRe.lastIndex));
      pos = tagRe.lastIndex;
      continue;
    }
    const tagName = m[2]!.toLowerCase();
    let depth = 1;
    let cur = tagRe.lastIndex;
    const scanRe = /<(\/?)([a-zA-Z0-9:_-]+)(?:[^>]*?)(\/?)>/g;
    scanRe.lastIndex = cur;
    while (depth > 0) {
      const nm = scanRe.exec(inner);
      if (!nm) {
        cur = n;
        break;
      }
      if (nm[2]!.toLowerCase() === tagName && nm[3] !== "/") {
        depth += nm[1] === "/" ? -1 : 1;
      }
      cur = scanRe.lastIndex;
    }
    parts.push(inner.slice(pos, cur));
    pos = cur;
  }
  return parts.filter(Boolean);
}

function replaceMfrac(html: string): string {
  const mfracRe = /<mfrac\b[^>]*>((?:(?!<mfrac\b)[\s\S])*?)<\/mfrac>/gi;
  let s = html;
  for (let guard = 0; guard < 20; guard++) {
    let changed = false;
    s = s.replace(mfracRe, (_, inner: string) => {
      changed = true;
      const children = splitTopLevelMathChildren(inner);
      if (children.length === 2) {
        return `(${children[0]})/(${children[1]})`;
      }
      return inner;
    });
    if (!changed) break;
  }
  return s;
}

function tableToPlainText(tableHtml: string): string {
  const rows = [...tableHtml.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)];
  if (!rows.length) return "";
  const grid = rows.map((row) =>
    [...row[1].matchAll(/<(th|td)\b[^>]*>([\s\S]*?)<\/\1>/gi)].map((cell) => ({
      isTh: cell[1].toLowerCase() === "th",
      text: satHtmlToPlainText(cell[2]),
    })),
  );
  const nonEmpty = grid.filter((r) => r.some((c) => c.text));
  if (!nonEmpty.length) return "";
  const firstIsColumnHeader =
    nonEmpty.length > 1 && nonEmpty[0].some((c) => c.isTh) && nonEmpty[0].every((c) => c.isTh);
  if (firstIsColumnHeader) {
    const headers = nonEmpty[0].map((c) => c.text);
    return nonEmpty
      .slice(1)
      .map((row) =>
        row
          .map((cell, idx) => (headers[idx] ? `${headers[idx]}: ${cell.text}` : cell.text))
          .filter(Boolean)
          .join(", "),
      )
      .join(" | ");
  }
  return nonEmpty
    .map((row) => {
      const hasRowHeader = row.length > 1 && row[0].isTh && row.slice(1).some((c) => !c.isTh);
      if (hasRowHeader) {
        const vals = row.slice(1).map((c) => c.text).filter(Boolean).join(" · ");
        return row[0].text ? `${row[0].text}: ${vals}` : vals;
      }
      return row.map((c) => c.text).filter(Boolean).join(" · ");
    })
    .join(" | ");
}

/**
 * Converts SAT HTML (with MathML alttext, mfrac fallback, SVG aria-label, tables, and entities) into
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
  // Convert tables cleanly to "column: value" or "row: value" rows before stripping tags.
  s = s.replace(/<table\b[^>]*>[\s\S]*?<\/table>/gi, (tbl) =>
    opts?.omitFigures ? " " : ` [Table: ${tableToPlainText(tbl)}] `,
  );
  // Preserve MathML alttext descriptions.
  s = s.replace(/<math\b[^>]*\balttext\s*=\s*(?:"([^"]*)"|'([^']*)')[^>]*>([\s\S]*?)<\/math>/gi, (_, a: string | undefined, b: string | undefined, inner: string) => {
    const label = (a ?? b ?? "").trim();
    return label ? ` ${label} ` : inner;
  });
  // Render remaining <mfrac> elements as num/den when alttext is missing.
  s = replaceMfrac(s);
  // Preserve SVG graph descriptions unless rendering a compact row preview.
  s = s.replace(/<svg\b[^>]*\baria-label\s*=\s*(?:"([^"]*)"|'([^']*)')[^>]*>[\s\S]*?<\/svg>/gi, (_, a: string | undefined, b: string | undefined) => {
    if (opts?.omitFigures) return " ";
    const label = (a ?? b ?? "").trim();
    return label ? ` [Figure: ${label}] ` : " [Figure] ";
  });
  s = s.replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, opts?.omitFigures ? " " : " [Figure] ");
  // Preserve base64 math image alt text.
  s = s.replace(/<img\b[^>]*\balt\s*=\s*(?:"([^"]*)"|'([^']*)')[^>]*>/gi, (_, a: string | undefined, b: string | undefined) => {
    const label = (a ?? b ?? "").trim();
    if (label) return ` ${label} `;
    return opts?.omitFigures ? " " : " [image] ";
  });
  s = s.replace(/<img\b[^>]*>/gi, opts?.omitFigures ? " " : " [image] ");
  s = s.replace(/<br\s*\/?>/gi, " ");
  s = s.replace(/<\/(?:p|div|li|tr)>/gi, " ");
  // Strip real HTML/XML tags only, preserving math comparisons like "x < 5 and y > 2" and "y<x and z>w".
  s = s.replace(
    /<\/?(?:[a-zA-Z][a-zA-Z0-9:_-]*)(?:\s+[a-zA-Z_:][a-zA-Z0-9_.:-]*\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+)|\s+(?:hidden|disabled|checked|readonly|required|multiple|selected|autofocus|novalidate|open|controls|loop|muted|playsinline|defer|async|nomodule|ismap|reversed|nowrap))*\s*\/?>/g,
    (tag) => {
      const nameMatch = /^<\/?([a-zA-Z][a-zA-Z0-9:_-]*)/.exec(tag);
      const name = nameMatch?.[1]?.toLowerCase() ?? "";
      if (Object.prototype.hasOwnProperty.call(ALLOWED_TAGS, name) || BLOCK_STRIP_TAGS.has(name) || STRIP_EXTRA_TAGS.has(name)) {
        return "";
      }
      return tag;
    },
  );
  s = decodeEntities(s).replace(/\s+/g, " ").trim();
  if (maxLen && s.length > maxLen) {
    const cut = s.slice(0, maxLen).replace(/\s+\S*$/, "").trim();
    return `${cut || s.slice(0, maxLen)}…`;
  }
  return s;
}

const STRIP_EXTRA_TAGS = new Set([
  "html", "head", "body", "a", "article", "section", "header", "footer", "nav", "aside", "main",
  "h1", "h2", "h3", "h4", "h5", "h6", "pre", "code", "label", "form", "input", "button",
  "select", "option", "textarea", "meta", "link", "base", "image", "feimage", "use", "set",
  "animate", "animatetransform", "font", "center", "mark", "del", "ins", "abbr", "cite", "q",
  "dl", "dt", "dd", "video", "audio", "source", "canvas",
]);

const BROKEN_PLACEHOLDER_TEXT = "[Figure/graph shown in College Board ID";

function hasVisibleSatContent(fragment: string): boolean {
  if (!fragment) return false;
  const clean = isRichSatHtml(fragment) ? sanitizeSatHtml(fragment) : fragment;
  if (/<img\b[^>]*\bsrc\s*=\s*"data:image\//i.test(clean)) return true;
  if (/<svg\b[^>]*>[\s\S]*?<(?:path|circle|ellipse|rect|line|polyline|polygon|text)\b/i.test(clean)) return true;
  if (/<svg\b[^>]*\baria-label\s*=\s*"[^"]*\S[^"]*"/i.test(clean)) return true;
  if (/<math\b[^>]*\balttext\s*=\s*"[^"]*\S[^"]*"/i.test(clean)) return true;
  if (/<table\b[^>]*>[\s\S]*?<\/table>/i.test(clean)) {
    const tables = clean.match(/<table\b[^>]*>[\s\S]*?<\/table>/gi) ?? [];
    if (tables.some((tbl) => tableToPlainText(tbl).length > 0)) return true;
  }
  return satHtmlToPlainText(clean, undefined, { omitFigures: true }).length > 0;
}

/** Returns false for broken PDF-extracted questions (missing-figure placeholders, whitespace-only HTML, or external-only img choices). */
export function isPlayableQuestion(q: { stem: string; passage?: string | null; choices: string[] }): boolean {
  if (!hasVisibleSatContent(q.stem)) return false;
  if (q.stem.includes(BROKEN_PLACEHOLDER_TEXT) || (q.passage?.includes(BROKEN_PLACEHOLDER_TEXT) ?? false)) return false;
  if (q.choices.length === 0) return true;
  if (q.choices.length !== 4) return false;
  return q.choices.every((c) => typeof c === "string" && hasVisibleSatContent(c));
}
