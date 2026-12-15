/*
 * Writes every file in design/brand/ from caliber-brand.ts, so the app, the
 * icons and the PNGs can never drift apart.
 *
 *   node design/brand/make-brand.mjs              # SVG and PNG files
 *   node design/brand/make-brand.mjs --wordmark   # also rebuild the wordmark paths in caliber-brand.ts
 *
 * Needs three dev tools, installed anywhere and pointed at with BRAND_TOOLS
 * (a folder with node_modules): @resvg/resvg-js, opentype.js and
 * @fontsource/plus-jakarta-sans. Node 22.18+ (reads the .ts file directly).
 *
 *   mkdir -p /tmp/bt && (cd /tmp/bt && npm i @resvg/resvg-js opentype.js @fontsource/plus-jakarta-sans)
 *   BRAND_TOOLS=/tmp/bt node design/brand/make-brand.mjs
 */
import { createRequire } from "node:module";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const tools = createRequire(join(process.env.BRAND_TOOLS ?? process.cwd(), "node_modules", "x.js"));
const { Resvg } = tools("@resvg/resvg-js");
const opentype = tools("opentype.js");
const fontFile = (w) => join(dirname(tools.resolve("@fontsource/plus-jakarta-sans/package.json")), "files", `plus-jakarta-sans-latin-${w}-normal.woff`);

/* The wordmark: "caliber" in Plus Jakarta Sans ExtraBold, letter spacing -2.5%,
 * ascender 0.74 of the mark's height, x-height band centred on the mark, 0.3 of
 * the mark's height after the C, and a round i-dot the width of the stem. */
function buildWordmark() {
  const font = opentype.loadSync(fontFile(800));
  const markH = 80, em = font.unitsPerEm;
  const size = (markH * 0.74 * em) / font.charToGlyph("l").getBoundingBox().y2;
  const xh = (font.charToGlyph("x").getBoundingBox().y2 * size) / em;
  const baseline = 60 + xh / 2;
  const c = font.charToGlyph("c");
  const x0 = 94 + markH * 0.3 - ((c.leftSideBearing ?? c.getBoundingBox().x1) * size) / em;
  const path = font.getPath("caliber", x0, baseline, size, { letterSpacing: -0.025 });
  const contours = [];
  let cur = [];
  for (const cmd of path.commands) {
    if (cmd.type === "M" && cur.length) (contours.push(cur), (cur = []));
    cur.push(cmd);
  }
  if (cur.length) contours.push(cur);
  const ys = (cs) => cs.flatMap((k) => ("y" in k ? [k.y] : []));
  const xs = (cs) => cs.flatMap((k) => ("x" in k ? [k.x] : []));
  const isDot = (cs) => Math.max(...ys(cs)) < baseline - xh - 1;
  const toD = (cs) => Object.assign(new opentype.Path(), { commands: cs }).toPathData(2);
  const dot = contours.find(isDot);
  const cx = (Math.min(...xs(dot)) + Math.max(...xs(dot))) / 2, cy = (Math.min(...ys(dot)) + Math.max(...ys(dot))) / 2;
  const r = ((Math.max(...xs(dot)) - Math.min(...xs(dot))) / 2) * 1.08;
  const f = (n) => n.toFixed(2);
  return {
    word: contours.filter((k) => !isDot(k)).map(toD).join(""),
    dot: `M${f(cx - r)} ${f(cy)}a${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0Z`,
    width: path.getBoundingBox().x2 - 25 + 1,
  };
}

const brandFile = join(here, "caliber-brand.ts");
if (process.argv.includes("--wordmark")) {
  const w = buildWordmark();
  let s = readFileSync(brandFile, "utf8");
  s = s.replace(/export const WORDMARK =\s*"[^"]+";/, `export const WORDMARK =\n  "${w.word}";`);
  s = s.replace(/export const WORDMARK_DOT =\s*"[^"]+";/, `export const WORDMARK_DOT =\n  "${w.dot}";`);
  s = s.replace(/export const LOGO_VIEWBOX = "0 0 [0-9.]+ 80";/, `export const LOGO_VIEWBOX = "0 0 ${w.width.toFixed(2)} 80";`);
  writeFileSync(brandFile, s);
  console.log("wordmark rebuilt");
}

const B = await import(brandFile + "?" + Date.now());
const svg = (inner, viewBox, w, h) => B.svgDoc(inner, viewBox, w, h);
const png = (doc, width) => new Resvg(doc, { fitTo: { mode: "width", value: width } }).render().asPng();
const out = (name, data) => (writeFileSync(join(here, name), data), console.log("wrote", name));
const [, , lw, lh] = B.LOGO_VIEWBOX.split(" ").map(Number);

// vector files: logo.svg is the large cut (the word, Cal's eyes in the c, the ruler) for use at 44 px tall and up;
// logo-small.svg is the plain word for anything under 28 px (see LOGO_CUTS in caliber-brand.ts)
out("logo.svg", svg(B.logoInner("light", "l", lh), B.LOGO_VIEWBOX, lw, lh));
out("logo-dark.svg", svg(B.logoInner("dark", "l", lh), B.LOGO_VIEWBOX, lw, lh));
out("logo-small.svg", svg(B.logoInner("light", "l"), B.LOGO_VIEWBOX, lw, lh));
out("logo-small-dark.svg", svg(B.logoInner("dark", "l"), B.LOGO_VIEWBOX, lw, lh));
out("mark.svg", svg(B.markInner("light", "m"), B.MARK_VIEWBOX));
out("mark-dark.svg", svg(B.markInner("dark", "m"), B.MARK_VIEWBOX));
out("app-icon.svg", svg(B.appIconInner("i"), "0 0 120 120", 120, 120));

// icons: rounded app icon; full-bleed squares where the platform rounds them itself
const square = svg(B.appIconInner("s", { rounded: false }), "0 0 120 120", 120, 120);
const maskable = svg(`<rect width="120" height="120" fill="${B.BRAND.cyan}"/><g transform="translate(12 12) scale(.8)">${B.appIconInner("k", { rounded: false })}</g>`, "0 0 120 120", 120, 120); // mark inside the 80% safe zone
for (const n of [16, 32, 48]) out(`favicon-${n}.png`, png(svg(B.faviconInner(), "0 0 120 120", 120, 120), n));
out("icon-192.png", png(svg(B.appIconInner("a"), "0 0 120 120", 120, 120), 192));
out("icon-512.png", png(svg(B.appIconInner("a"), "0 0 120 120", 120, 120), 512));
out("icon-maskable-512.png", png(maskable, 512));
out("apple-touch-icon.png", png(square, 180));
out("mark-1024.png", png(svg(B.markInner("light", "m"), B.MARK_VIEWBOX), 1024));
// email logo: 265 x 62 px, large cut
out("logo-email.png", png(svg(`<rect x="116" y="20" width="${lw}" height="${lh}" fill="#fff"/>${B.logoInner("light", "e", (265 * lh) / lw)}`, B.LOGO_VIEWBOX), 265));

// social image: flat, the logo, one line, a short list and the trademark note (text as paths, so no fonts needed)
const t = (w, text, x, y, size, fill) => `<path d="${opentype.loadSync(fontFile(w)).getPath(text, x, y, size).toPathData(2)}" fill="${fill}"/>`;
const og = `<rect width="1200" height="630" fill="#F6F8FA"/>
<g transform="translate(84 84) scale(${88 / 80}) translate(-116 -20)">${B.logoInner("light", "o", 88)}</g>
${t(800, "Plan your US college", 86, 318, 76, B.BRAND.ink)}${t(800, "applications in one place.", 86, 410, 76, B.BRAND.ink)}
${t(500, "College list, deadlines, essays and SAT prep.", 88, 472, 30, "#46566A")}
<rect x="88" y="532" width="1024" height="1" fill="#DCE1E8"/>
${t(400, "SAT® is a trademark of the College Board, which does not endorse this site.", 88, 578, 21, "#46566A")}`;
out("og.png", png(svg(og, "0 0 1200 630", 1200, 630), 1200));
