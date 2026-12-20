// Builds every file in public/brand and public/favicon.svg from the Ivy mark,
// the vector Cal and Geist (outlined, so no font is needed where they are used).
// Run: node scripts/brand/build.mjs (needs sharp, which Next brings, and opentype.js:
// npm i --no-save opentype.js@1)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import opentype from "opentype.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = process.env.CALIBER_ROOT || path.resolve(here, "../..");
const out = (p) => path.join(root, "public", p);

const IVY = "#1E4D3A";
const IVY_DEEP = "#0F2E22";
const TINT = "#E9F0EB";
const PAPER = "#FAF8F3";
const ON_NIGHT = "#F3F1EA";
const NIGHT = "#0E1A14";
const INK = "#141414";
const MUTED = "#6B675F";

const semi = opentype.loadSync(path.join(here, "Geist-SemiBold.ttf"));
const regular = opentype.loadSync(path.join(here, "Geist-Regular.ttf"));

/** Outlined text: returns { d, width } for a baseline at (x, y). Tracking in em. */
function text(font, str, size, x, y, tracking = 0) {
  let cx = x;
  const parts = [];
  for (const ch of str) {
    const g = font.charToGlyph(ch);
    parts.push(g.getPath(cx, y, size).toPathData(2));
    cx += (g.advanceWidth / font.unitsPerEm) * size + tracking * size;
  }
  return { d: parts.join(""), width: cx - x - tracking * size };
}

// Mark on a 24 grid: centre (12,12), centre-line radius 8.25, stroke 5.5, 3 o'clock -> 12 o'clock.
const RING = "M20.25 12A8.25 8.25 0 1 1 12 3.75";
const ring = (colour) => `<path d="${RING}" stroke="${colour}" stroke-width="5.5" stroke-linecap="round" fill="none"/>`;

const svg = (w, h, body, vb = `0 0 ${w} ${h}`) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}" fill="none">${body}</svg>\n`;

/** The vector Cal (calm) in a 100 box, same geometry as src/components/ui/cal.tsx. */
function cal() {
  const C = 50, OUTER = 48, THICK = 23, MID = OUTER - THICK / 2, HOLLOW = OUTER - THICK;
  const R = `M${C + MID} ${C}A${MID} ${MID} 0 1 1 ${C} ${C - MID}`;
  const EW = 3.84, EH = 8.64, GAP = 5.76, EY = 2 + 0.42 * 96, DX = GAP / 2 + EW / 2;
  const eye = (x) => `<rect x="${x - EW / 2}" y="${EY - EH / 2}" width="${EW}" height="${EH}" rx="${EW / 2}" fill="${NIGHT}"/>`;
  return `<defs><mask id="calshade" maskUnits="userSpaceOnUse" x="-10" y="-10" width="120" height="130"><rect x="-10" y="-10" width="120" height="130" fill="#fff"/><circle cx="${C - 7}" cy="${C - 7}" r="${OUTER - 1}" fill="#000"/></mask></defs>
<ellipse cx="52" cy="103" rx="32" ry="3.2" fill="${INK}" opacity="0.1"/>
<circle cx="${C}" cy="${C}" r="${HOLLOW + 0.5}" fill="${TINT}"/>
<path d="${R}" stroke="${IVY}" stroke-width="${THICK}" stroke-linecap="round"/>
<path d="${R}" stroke="${IVY_DEEP}" stroke-opacity="0.45" stroke-width="${THICK}" stroke-linecap="round" mask="url(#calshade)"/>
${eye(C - DX)}${eye(C + DX)}`;
}

/** Lockup: mark + "Caliber". Mark height m; wordmark 19/28 of m, 10/28 gap, -2% tracking. */
function lockup(m, colour) {
  const size = (19 / 28) * m;
  const gap = (10 / 28) * m;
  // Optical centre: cap height of Geist ~0.7 em, centre it on the mark.
  const capH = 0.7 * size;
  const baseline = m / 2 + capH / 2;
  const t = text(semi, "Caliber", size, m + gap, baseline, -0.02);
  const w = Math.ceil(m + gap + t.width + 1);
  const body = `<g transform="scale(${m / 24})">${ring(colour)}</g><path d="${t.d}" fill="${colour}"/>`;
  return { w, h: m, body };
}

async function png(svgText, file, size) {
  await sharp(Buffer.from(svgText), { density: 384 }).resize(size.w, size.h).png({ compressionLevel: 9 }).toFile(out(file));
}

// Remove the retired Tangerine files.
for (const f of ["brand/cal-hero.svg"]) if (fs.existsSync(out(f))) fs.rmSync(out(f));

// Marks
fs.writeFileSync(out("brand/mark.svg"), svg(24, 24, ring(IVY)));
fs.writeFileSync(out("brand/mark-dark.svg"), svg(24, 24, ring(ON_NIGHT)));
await png(svg(1024, 1024, ring(IVY), "0 0 24 24"), "brand/mark-1024.png", { w: 1024, h: 1024 });

// Favicon: ivy tile, paper ring. The 16 px version uses a slightly larger ring so it holds up.
const favicon = (k) => svg(64, 64, `<rect width="24" height="24" rx="5.4" fill="${IVY}"/><g transform="translate(${(24 - 24 * k) / 2} ${(24 - 24 * k) / 2}) scale(${k})">${ring(ON_NIGHT)}</g>`, "0 0 24 24");
fs.writeFileSync(out("favicon.svg"), favicon(0.72));
await png(favicon(0.8), "brand/favicon-16.png", { w: 16, h: 16 });
await png(favicon(0.76), "brand/favicon-32.png", { w: 32, h: 32 });
await png(favicon(0.72), "brand/favicon-48.png", { w: 48, h: 48 });

// App icons. iOS rounds the corners itself, so the touch icon is full-bleed.
const square = (k, rx = 0) => svg(512, 512, `<rect width="24" height="24" rx="${rx}" fill="${IVY}"/><g transform="translate(${(24 - 24 * k) / 2} ${(24 - 24 * k) / 2}) scale(${k})">${ring(ON_NIGHT)}</g>`, "0 0 24 24");
fs.writeFileSync(out("brand/app-icon.svg"), square(0.62, 5.4));
await png(square(0.62), "brand/apple-touch-icon.png", { w: 180, h: 180 });
await png(square(0.62, 5.4), "brand/icon-192.png", { w: 192, h: 192 });
await png(square(0.62, 5.4), "brand/icon-512.png", { w: 512, h: 512 });
await png(square(0.5), "brand/icon-maskable-512.png", { w: 512, h: 512 }); // inside the 80% safe zone

// Logos with the outlined wordmark.
{
  const l = lockup(80, IVY);
  fs.writeFileSync(out("brand/logo.svg"), svg(l.w, l.h, l.body));
  const d = lockup(80, ON_NIGHT);
  fs.writeFileSync(out("brand/logo-dark.svg"), svg(d.w, d.h, d.body));
  // Email header: 2x of a 32 px mark on white.
  const e = lockup(64, IVY);
  await png(svg(e.w + 8, e.h + 8, `<rect width="${e.w + 8}" height="${e.h + 8}" fill="#FFFFFF"/><g transform="translate(4 4)">${e.body}</g>`), "brand/logo-email.png", { w: e.w + 8, h: e.h + 8 });
}

// Open Graph 1200 x 630: lockup and headline left, Cal right. Replaced by og-default art later.
{
  const W = 1200, H = 630, PAD = 88;
  const l = lockup(44, IVY);
  const h1a = text(semi, "Get into the right", 68, PAD, 318, -0.03);
  const h1b = text(semi, "US college.", 68, PAD, 398, -0.03);
  const sub = text(regular, "Colleges, deadlines, essays and SAT in one calm plan.", 26, PAD, 462, -0.005);
  const body = `<rect width="${W}" height="${H}" fill="${PAPER}"/>
<g transform="translate(${PAD} ${PAD})">${l.body}</g>
<path d="${h1a.d}${h1b.d}" fill="${INK}"/>
<path d="${sub.d}" fill="${MUTED}"/>
<g transform="translate(800 160) scale(3.1)">${cal()}</g>`;
  await png(svg(W, H, body), "brand/og.png", { w: W, h: H });
}

console.log("brand files written");
