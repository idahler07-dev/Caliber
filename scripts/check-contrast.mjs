#!/usr/bin/env node
// Contrast check for the Caliber colour tokens (PLAN.md 14.4).
// Reads the :root colours from design/tokens.css and checks each pair the kit
// uses against WCAG 2.2 AA: 4.5:1 for text, 3:1 for icons, rings and borders
// that carry meaning. Exits 1 if any required pair fails.
//
//   node scripts/check-contrast.mjs [path/to/tokens.css]

import { readFileSync } from "node:fs";

const file = process.argv[2] ?? "design/tokens.css";
const css = readFileSync(file, "utf8");

const root = css.match(/:root\s*{([\s\S]*?)}/);
if (!root) {
  console.error(`No :root block in ${file}`);
  process.exit(1);
}
const vars = {};
for (const m of root[1].matchAll(/--([\w-]+)\s*:\s*(#[0-9a-fA-F]{3,8})\b/g)) {
  vars[m[1]] = m[2];
}

function hexToRgb(hex) {
  let h = hex.slice(1);
  if (h.length === 3) h = [...h].map((c) => c + c).join("");
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}
function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a, b) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

const TEXT = 4.5;
const UI = 3;
// [foreground, background, minimum, where it is used]
const pairs = [
  ["foreground", "background", TEXT, "headings and text on white"],
  ["ink-2", "background", TEXT, "body copy"],
  ["ink-2", "subtle", TEXT, "body copy in the sidebar and hovered rows"],
  ["muted-foreground", "background", TEXT, "hints and captions"],
  ["muted-foreground", "subtle", TEXT, "captions in the sidebar"],
  ["muted-foreground", "tile", TEXT, "captions on tiles and table heads"],
  ["primary-foreground", "primary", TEXT, "main button label"],
  ["ink", "soft", TEXT, "soft button label"],
  ["ink", "soft-press", TEXT, "soft button pressed"],
  ["ok-dark", "ok-bg", TEXT, "text on green tints (badges, right answer)"],
  ["ok-text", "ok-bg", TEXT, "right answer sheet copy"],
  ["bad-dark", "bad-bg", TEXT, "text on red tints (badges, wrong answer)"],
  ["bad-text", "bad-bg", TEXT, "wrong answer sheet copy"],
  ["bad", "background", TEXT, "field errors"],
  ["warn", "warn-bg", TEXT, "due-soon pill, Match tag"],
  ["warn", "background", TEXT, "due-soon text"],
  ["cal-text", "cal-bg", TEXT, "Cal badge"],
  ["streak-text", "streak-bg", TEXT, "streak badge"],
  ["ok-dark", "background", TEXT, "outlined status tag on white"],
  ["bad-dark", "background", TEXT, "outlined status tag on white"],
  ["cal-text", "background", TEXT, "outlined status tag on white"],
  ["streak-text", "background", TEXT, "outlined status tag on white"],
  ["background", "ok-hover", TEXT, "white label on the green button, hovered"],
  ["background", "bad-hover", TEXT, "white label on the red button, hovered"],
  ["destructive", "background", TEXT, "delete link and error text"],
  ["background", "ok", TEXT, "white label on the green button"],
  ["background", "bad", TEXT, "white label on the red button"],
  ["ok-ink", "ok-fill", TEXT, "label on the MacBook-green button and answer badge"],
  ["ok-ink", "ok-fill-hover", TEXT, "same, hovered"],
  ["bad-ink", "bad-fill", TEXT, "label on the MacBook-red button and answer badge"],
  ["bad-ink", "bad-fill-hover", TEXT, "same, hovered"],
  ["warn-ink", "warn-fill", TEXT, "label on the MacBook-yellow button"],
  ["warn-ink", "warn-fill-hover", TEXT, "same, hovered"],
  ["cal", "background", UI, "Cal and progress rings"],
  ["cal-strong", "track", UI, "progress ring and bar against the track"],
  ["cal-strong", "background", UI, "progress ring on white"],
  ["streak", "background", UI, "streak flame icon"],
  ["ring", "background", UI, "focus ring"],
];

// Pairs that miss today and are tracked in an issue. They print as "known"
// and don't fail CI; remove a line once the token is fixed so it stays fixed.
const KNOWN = new Set([]);

let failed = 0;
let known = 0;
const rows = [];
for (const [fg, bg, min, use] of pairs) {
  if (!vars[fg] || !vars[bg]) {
    rows.push(["MISSING", fg, bg, "-", min, use]);
    failed++;
    continue;
  }
  const ratio = contrast(vars[fg], vars[bg]);
  const ok = ratio >= min;
  const isKnown = KNOWN.has(`${fg}/${bg}`);
  if (!ok && isKnown) known++;
  else if (!ok) failed++;
  else if (isKnown) console.log(`fixed: --${fg} on --${bg} now passes; take it off the KNOWN list.`);
  rows.push([ok ? "pass" : isKnown ? "known" : "FAIL", fg, bg, ratio.toFixed(2), min, use]);
}

for (const [status, fg, bg, ratio, min, use] of rows) {
  console.log(
    `${status.padEnd(7)} ${`--${fg}`.padEnd(22)} on ${`--${bg}`.padEnd(14)} ${String(ratio).padStart(5)} (needs ${min})  ${use}`,
  );
}

// Placeholder text is text under WCAG, so --dis is reported but not enforced:
// it is also used for disabled text, which WCAG exempts. Kept visible on purpose.
if (vars.dis) {
  const r = contrast(vars.dis, vars.background);
  console.log(
    `note    --dis on --background ${r.toFixed(2)}: fine for disabled text; placeholders should only show format hints, never needed information.`,
  );
}

if (failed) {
  console.error(`\n${failed} colour pair(s) below WCAG AA.`);
  process.exit(1);
}
console.log(known ? `\n${rows.length - known} of ${rows.length} colour pairs meet WCAG AA; ${known} known miss(es) tracked in an issue.` : `\nAll ${rows.length} colour pairs meet WCAG AA.`);
