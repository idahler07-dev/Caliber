// Draws Caliber's spot illustrations into public/illustrations.  node design/illustrations/build.mjs
// One scene per state: two paper cards on a cool blue ground, bold ink lines, one orange object.
// Same line weight and accents as the icons in src/components/icons/icon-art.tsx.
import fs from "node:fs";
import path from "node:path";

const css = fs.readFileSync(path.resolve(import.meta.dirname, "../../src/app/tokens.css"), "utf8");
function token(name) {
  const color = css.match(new RegExp("--" + name + ": (#[a-f0-9]{6});"))?.[1];
  if (!color) throw new Error("Missing illustration color " + name);
  return color;
}
const INK = token("art-ink"), ORANGE = token("brand"), GROUND = token("tint-mist"), PAPER = token("surface"), BACK = token("art-peach"), RULE = token("line-strong"), RED = token("bad"), AMBER = token("warn"), GREEN = token("ok");

const p = (d, stroke = INK, w = 3, extra = "") => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const f = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
const box = (x, y, w, h, r, fill = PAPER, stroke = INK, sw = 3) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const dot = (x, y, r, fill, stroke = "none", sw = 0) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
const tilt = (deg, x, y, s) => `<g transform="rotate(${deg} ${x} ${y})">${s}</g>`;
const rule = (x, y, w) => p(`M${x} ${y}h${w}`, RULE, 4);
const badge = (x, y, glyph) => dot(x, y, 15, ORANGE, PAPER, 4) + glyph;
const check = (x, y) => p(`M${x - 6} ${y + 0.5}l4.2 4.2 7.8-8.6`, PAPER, 3.4);
const back = tilt(-9, 72, 62, box(44, 24, 56, 70, 8, BACK));
const front = box(56, 20, 58, 76, 8);

const SCENES = {
  // a magnifier over a list of results
  search: back + front + rule(66, 36, 38) + rule(66, 50, 28) + rule(66, 64, 34) +
    p("M116 88l13 13", INK, 7) + dot(104, 76, 17, GROUND, INK, 3.4) + p("M95 74a10 10 0 0 1 8-7", ORANGE, 3.6),
  // college cards with fit dots and a bookmark
  saved: tilt(-9, 72, 62, box(38, 30, 72, 56, 8, BACK)) + box(46, 28, 78, 60, 8) +
    dot(60, 45, 5, RED) + dot(60, 58, 5, AMBER) + dot(60, 71, 5, GREEN) + rule(73, 45, 24) + rule(73, 58, 34) + rule(73, 71, 28) + f("M102 22h15v27l-7.500-6-7.500 6z", ORANGE),
  schedule: tilt(-9, 72, 62, box(40, 28, 70, 60, 8, BACK)) + box(48, 28, 72, 64, 8) + p("M48 45h72M66 20v14M102 20v14") +
    dot(64, 58, 3.4, RULE) + dot(78, 58, 3.4, RULE) + dot(92, 58, 3.4, RULE) + dot(64, 74, 3.4, RULE) + dot(78, 74, 3.4, RULE) + badge(106, 78, p("M106 70v8l5 3.500", PAPER, 3.2)),
  chart: tilt(-9, 72, 62, box(38, 28, 74, 60, 8, BACK)) + box(46, 26, 78, 66, 8) + p("M58 80h54", RULE, 3) + p("M66 78V66M80 78V56", INK, 8) + p("M94 78V48", INK, 8) + p("M108 78V38", ORANGE, 8),
  // an answer sheet with a pencil
  tests: back + front + [36, 50, 64, 78].map((y, i) => [68, 80, 92].map((x, j) => dot(x, y, 3.8, j === [1, 0, 2, 1][i] ? INK : PAPER, INK, 2)).join("")).join("") +
    tilt(38, 116, 66, f("M110 34h12v44h-12z", ORANGE) + f("M110 78h12l-6 12z", INK) + f("M110 28h12v8h-12z", INK)),
  costs: tilt(-9, 72, 62, box(44, 22, 54, 70, 8, BACK)) +
    `<path d="M56 18h54v78l-6.750-5-6.750 5-6.750-5-6.750 5-6.750-5-6.750 5-6.750-5-6.750 5z" fill="${PAPER}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` +
    rule(67, 34, 22) + rule(67, 47, 32) + p("M67 66h16", INK, 4) + badge(110, 68, p("M114.500 63.500q-1-3-4.500-3t-4.500 3.500 4.500 4 4.500 4-4.500 3.500-4.500-3M110 57.500v21", PAPER, 2.6)),
  compare: tilt(-8, 60, 62, box(34, 28, 46, 62, 8, BACK)) + tilt(6, 100, 62, box(78, 26, 48, 64, 8)) +
    tilt(-8, 60, 62, p("M45 76V64M57 76V54M69 76V60", INK, 6)) + tilt(6, 100, 62, p("M90 76V58M102 76V42", INK, 6) + p("M114 76V52", ORANGE, 6)),
  done: back + front + [38, 54, 70].map((y) => p(`M66 ${y}l3.500 3.500 6-6.500`, INK, 3) + rule(84, y, 20)).join("") + badge(112, 84, check(112, 84)),
  // an open word book with a bookmark
  book: p("M80 40q-14-9-38-9v50q24 0 38 9 14-9 38-9V31q-24 0-38 9z", INK, 3, "").replace('fill="none"', `fill="${PAPER}"`) + p("M80 40v50") +
    rule(52, 45, 16) + rule(52, 57, 18) + rule(52, 69, 14) + rule(92, 57, 0.1).replace(RULE, PAPER) + rule(92, 69, 16) + f("M96 33.500l13-2v26l-6.500-5-6.500 6z", ORANGE),
  locked: back + front + rule(66, 36, 38) + rule(66, 50, 26) + p("M99 68v-7a10 10 0 0 1 20 0v7", INK, 3.6) + box(92, 67, 34, 27, 7, ORANGE, INK, 3) + dot(109, 79, 3.200, PAPER) + p("M109 80v5", PAPER, 3),
  private: back + front + dot(85, 44, 9, PAPER, INK, 3) + p("M68 76q0-16 17-16t17 16", INK, 3) + p("M99 74v-5a9 9 0 0 1 18 0v5", INK, 3.4) + box(93, 73, 30, 23, 6, ORANGE, INK, 3) + dot(108, 84, 3, PAPER),
  essay: back + front + rule(66, 36, 38) + rule(66, 50, 32) + rule(66, 64, 36) + p("M66 78q5-6 9 0t9 0", INK, 3) +
    tilt(38, 112, 62, f("M106 28h13v46h-13z", ORANGE) + f("M106 74h13l-6.5 13z", INK) + f("M106 21h13v9h-13z", INK)),
  // a torn page and a plug that came loose
  error: tilt(-7, 70, 60, `<path d="M42 24h50v26l-9 6 7 8-10 8 4 8H42z" fill="${BACK}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` + rule(52, 38, 26) + rule(52, 52, 18) + rule(52, 66, 14)) +
    badge(110, 62, p("M110 54.500v8.500", PAPER, 3.600) + dot(110, 69, 2.200, PAPER)),
};

const out = path.resolve(import.meta.dirname, "../../public/illustrations");
for (const [name, scene] of Object.entries(SCENES)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="120" viewBox="0 0 160 120" fill="none" aria-hidden="true"><ellipse cx="80" cy="66" rx="76" ry="48" fill="${GROUND}"/>${scene}</svg>\n`;
  fs.writeFileSync(path.join(out, `${name}.svg`), svg);
}
console.log(`${Object.keys(SCENES).length} illustrations written`);
