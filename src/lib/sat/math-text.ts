/*
 * Turns question text with linear math (as the question import writes it:
 * x^2, x^{12}, a_n, (x + 1)/(x - 3), sqrt(x), √x, <=, >=, pi) into runs of
 * plain text and LaTeX, so the player can typeset real math with KaTeX.
 *
 * Detection is strict on purpose: prose like "and/or" or "1800s" stays text.
 */

export type MathRun = { type: "text"; value: string } | { type: "math"; tex: string };

const FUNCS = ["sqrt", "sin", "cos", "tan", "log", "ln", "pi"];
const STRONG = /[\^_=<>≤≥≠÷√²³π]|!=|\/|sqrt\(|\d[a-zA-Z]|[a-zA-Z]\d|\b[a-z]\(|\|[^|]+\|/;
const TRAIL = /[.,;:?!]+$/;

/** One whitespace-free word that could be part of a formula. */
function mathyWord(w: string): boolean {
  if (!w) return false;
  if (/^(?:!=|[+\-−*×·÷=<>≤≥≠]{1,2})$/.test(w)) return true; // a lone operator
  if (!/^[\w().,+\-−*×·÷=<>≤≥≠!^{}\/√|$%π²³']+$/.test(w)) return false;
  if (w.includes("!") && !w.includes("!=")) return false;
  let rest = w;
  for (const f of FUNCS) rest = rest.split(f).join(" ");
  const letterChunks = rest.match(/[A-Za-z]+/g) ?? [];
  const hasDigitOrSign = /[\d^_=<>≤≥≠÷√²³π|]/.test(w) || w.includes("!=");
  return letterChunks.every((c) => c.length === 1 || (c.length === 2 && hasDigitOrSign));
}

function isPlainNumber(s: string): boolean {
  return /^[$]?[-−]?\d[\d,]*(\.\d+)?%?$/.test(s);
}

/** Matches a balanced parenthesised group starting at i; returns end index (exclusive) or -1. */
function groupEnd(s: string, i: number): number {
  if (s[i] !== "(") return -1;
  let depth = 0;
  for (let j = i; j < s.length; j++) {
    if (s[j] === "(") depth++;
    else if (s[j] === ")") {
      depth--;
      if (depth === 0) return j + 1;
    }
  }
  return -1;
}

function stripOuter(s: string): string {
  const t = s.trim();
  return t.startsWith("(") && groupEnd(t, 0) === t.length ? t.slice(1, -1) : t;
}

/** Linear math to LaTeX. */
export function toTex(src: string): string {
  let s = src
    .replace(/−/g, "-")
    .replace(/×/g, "*")
    .replace(/·/g, "*")
    .replace(/²/g, "^2")
    .replace(/³/g, "^3");
  // sqrt(...) and √(...) -> \sqrt{...}; √x -> \sqrt{x}
  for (let guard = 0; guard < 20; guard++) {
    const m = /(sqrt|√)\(/.exec(s);
    if (!m) break;
    const open = m.index + m[1].length;
    const end = groupEnd(s, open);
    if (end < 0) break;
    s = s.slice(0, m.index) + `\\sqrt{${s.slice(open + 1, end - 1)}}` + s.slice(end);
  }
  s = s.replace(/√([A-Za-z0-9.]+)/g, "\\sqrt{$1}");
  // ^( ... ) -> ^{ ... }
  for (let guard = 0; guard < 20; guard++) {
    const k = s.indexOf("^(");
    if (k < 0) break;
    const end = groupEnd(s, k + 1);
    if (end < 0) break;
    s = s.slice(0, k) + `^{${s.slice(k + 2, end - 1)}}` + s.slice(end);
  }
  // ^200, ^-3, ^1.5 -> ^{...} so the whole number goes up, not only its first digit
  s = s.replace(/\^(-?\d+(?:\.\d+)?)(?![\d.])/g, (m, e: string) => (e.length > 1 ? `^{${e}}` : m));
  // a_10, x_max -> a_{10}, x_{max} so the whole subscript goes down
  s = s.replace(/_([A-Za-z0-9]{2,})/g, "_{$1}");
  // fractions: ATOM/ATOM (including sin(x)/cos(x) and parenthesized groups)
  const atom = String.raw`\\sqrt\{[^{}]*\}|[A-Za-z0-9.]+(?:\^\{[^{}]*\}|\^[A-Za-z0-9]|_\{[^{}]*\}|_[A-Za-z0-9])?`;
  for (let guard = 0; guard < 20; guard++) {
    const slash = findFractionSlash(s, atom);
    if (!slash) break;
    const { start, mid, end } = slash;
    s = s.slice(0, start) + `\\frac{${stripOuter(s.slice(start, mid))}}{${stripOuter(s.slice(mid + 1, end))}}` + s.slice(end);
  }
  s = s
    .replace(/<=/g, "\\le ")
    .replace(/>=/g, "\\ge ")
    .replace(/!=/g, "\\ne ")
    .replace(/≠/g, "\\ne ")
    .replace(/÷/g, "\\div ")
    .replace(/≤/g, "\\le ")
    .replace(/≥/g, "\\ge ")
    .replace(/\*/g, "\\cdot ")
    .replace(/\bpi\b|π/g, "\\pi ")
    .replace(/%/g, "\\%")
    .replace(/\$/g, "\\$");
  return s;
}

const FUNC_CALL_LEFT_RE = /(?:sin|cos|tan|log|ln|sqrt)$/;
const FUNC_CALL_RIGHT_RE = /^(?:sin|cos|tan|log|ln|sqrt)\(/;

/** Finds the first a/b where a and b are atoms, function calls, or parenthesised groups. */
function findFractionSlash(s: string, atom: string): { start: number; mid: number; end: number } | null {
  for (let mid = s.indexOf("/"); mid >= 0; mid = s.indexOf("/", mid + 1)) {
    // left operand
    let start = -1;
    if (s[mid - 1] === ")") {
      let depth = 0;
      for (let j = mid - 1; j >= 0; j--) {
        if (s[j] === ")") depth++;
        else if (s[j] === "(") {
          depth--;
          if (depth === 0) {
            start = j;
            const fn = FUNC_CALL_LEFT_RE.exec(s.slice(0, j));
            if (fn) start = j - fn[0].length;
            break;
          }
        }
      }
    } else {
      const left = new RegExp(`(?:${atom})$`).exec(s.slice(0, mid));
      if (left) start = mid - left[0].length;
    }
    // right operand
    let end = -1;
    if (s[mid + 1] === "(") {
      end = groupEnd(s, mid + 1);
    } else {
      const fn = FUNC_CALL_RIGHT_RE.exec(s.slice(mid + 1));
      if (fn) {
        end = groupEnd(s, mid + 1 + fn[0].length - 1);
      } else {
        const right = new RegExp(`^(?:${atom})`).exec(s.slice(mid + 1));
        if (right) end = mid + 1 + right[0].length;
      }
    }
    if (start >= 0 && end > mid + 1) return { start, mid, end };
  }
  return null;
}

/** Splits text into plain runs and math runs. */
export function mathRuns(text: string): MathRun[] {
  const parts = text.split(/(\s+)/);
  const runs: MathRun[] = [];
  let buf: string[] = [];
  const flushText = (t: string) => {
    if (!t) return;
    const last = runs[runs.length - 1];
    if (last?.type === "text") last.value += t;
    else runs.push({ type: "text", value: t });
  };
  const flushMath = () => {
    if (!buf.length) return;
    // trim leading/trailing whitespace and trailing punctuation back to text
    let tailSpace = "";
    while (buf.length && /^\s+$/.test(buf[buf.length - 1]!)) tailSpace = buf.pop()! + tailSpace;
    let joined = buf.join("");
    const trail = TRAIL.exec(joined)?.[0] ?? "";
    joined = joined.slice(0, joined.length - trail.length);
    const lone = /^(?:!=|[+\-−*×·÷=<>≤≥≠]{1,2})$/.test(joined.trim());
    const prose = /^\d+s$/.test(joined.trim());
    // a lone lowercase letter other than "a" and "i" is a variable: "the value of x"
    const variable = /^[b-hj-z]$/.test(joined);
    if (joined && (STRONG.test(joined) || variable) && !isPlainNumber(joined) && !lone && !prose && balanced(joined)) runs.push({ type: "math", tex: toTex(joined) });
    else flushText(joined);
    flushText(trail);
    flushText(tailSpace);
    buf = [];
  };
  for (const p of parts) {
    if (/^\s+$/.test(p)) {
      if (buf.length) buf.push(p);
      else flushText(p);
      continue;
    }
    const core = p.replace(TRAIL, "");
    if (mathyWord(core) && (STRONG.test(core) || buf.length > 0 || /^[A-Za-z]$/.test(core) || /^[\d(|]/.test(core))) {
      buf.push(p);
      if (p !== core) flushMath();
    } else {
      flushMath();
      flushText(p);
    }
  }
  flushMath();
  // single-letter or plain-number "math" with no signal was pushed back as text above
  return runs;
}

function balanced(s: string): boolean {
  let d = 0;
  let bars = 0;
  for (const c of s) {
    if (c === "(") d++;
    else if (c === ")") d--;
    else if (c === "|") bars++;
    if (d < 0) return false;
  }
  return d === 0 && bars % 2 === 0;
}
