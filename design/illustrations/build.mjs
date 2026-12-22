// Draws Caliber's empty-state scenes into public/illustrations.  node design/illustrations/build.mjs
// Each is a small landscape in the style of the campus scene on Home, with one object from the shared
// icon set (src/components/icons/art-data.ts) standing in it. Hills taper to nothing at both ends, so
// the scene has no frame and blends into the page.
import fs from "node:fs";
import path from "node:path";
import { ART } from "../../src/components/icons/art-data.ts";

const SAND = "#efdfbe", PALE = "#f7eeda", MIST = "#dfe5dc", SAGE = "#5f7560", SAGE2 = "#485c4a", LIGHT = "#8b9c88", INK = "#2f3130", ORANGE = "#ea580c";

const hill = (x1, x2, y, top, fill) => { const m = (x1 + x2) / 2, q = (x2 - x1) / 4; return `<path d="M${x1} ${y}C${m - q} ${y} ${m - q} ${top} ${m} ${top}S${m + q} ${y} ${x2} ${y}z" fill="${fill}"/>`; };
const tree = (x, y, s, fill = SAGE, shade = SAGE2) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-1.3 0h2.600v-14h-2.600z" fill="${INK}"/><path d="M0-46c9 0 13 9 13 18S8-9 0-9s-13-10-13-19 4-18 13-18z" fill="${fill}"/><path d="M0-46c9 0 13 9 13 18S8-9 0-9z" fill="${shade}"/></g>`;
const cypress = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-46c5 10 7 22 7 32S4 0 0 0s-7-4-7-14 2-22 7-32z" fill="${SAGE}"/><path d="M0-46c5 10 7 22 7 32S4 0 0 0z" fill="${SAGE2}"/></g>`;
const bush = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-14 0a7 7 0 0 1 4-11 9 9 0 0 1 16-2 7 7 0 0 1 8 13z" fill="${LIGHT}"/></g>`;
const hall = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${LIGHT}"><path d="M-20 0v-12h40V0z"/><path d="M-9-12v-6L0-24l9 6v6z"/><path d="M-1-24v-9h7l-2 2 2 2H1v5z" fill="${ORANGE}"/></g>`;
const object = (name, size = 92) => `<ellipse cx="160" cy="131" rx="${size * 0.52}" ry="5" fill="#dcc697"/><g transform="translate(${160 - size / 2} ${133 - size * 0.94}) scale(${size / 48})">${ART[name]}</g>`;

// Three settings, so pages do not all look the same.
const LAND = {
  campus: hill(20, 200, 118, 84, MIST) + hall(74, 94, 0.8) + hill(130, 312, 118, 90, PALE) + cypress(236, 116, 0.95) + cypress(250, 118, 0.75) + hill(0, 320, 146, 104, SAND) + tree(52, 128, 0.85) + bush(272, 130, 0.9),
  park: hill(110, 310, 118, 82, MIST) + hill(14, 200, 120, 92, PALE) + tree(258, 124, 1.05) + tree(238, 126, 0.7, LIGHT, SAGE) + hill(0, 320, 146, 106, SAND) + cypress(66, 128, 0.85) + bush(86, 128, 0.7),
  hills: hill(8, 180, 116, 78, MIST) + hill(150, 316, 118, 84, PALE) + hall(250, 100, 0.65) + hill(0, 320, 146, 106, SAND) + cypress(56, 128, 0.9) + cypress(70, 128, 0.65) + tree(272, 128, 0.62),
};

const SCENES = {
  search: ["hills", "explore"], saved: ["campus", "campus"], schedule: ["park", "calendar"], chart: ["hills", "chart"], tests: ["park", "sat"], costs: ["campus", "cost"],
  compare: ["hills", "compare"], done: ["park", "checklist"], book: ["campus", "book"], locked: ["hills", "lock"], private: ["park", "people"], error: ["hills", "rounds"], essay: ["park", "essay"],
};

const out = path.resolve(import.meta.dirname, "../../public/illustrations");
for (const [name, [land, art]] of Object.entries(SCENES)) {
  fs.writeFileSync(path.join(out, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="150" viewBox="0 0 320 150" fill="none" aria-hidden="true">${LAND[land]}${object(art)}</svg>\n`);
}
console.log(`${Object.keys(SCENES).length} illustrations written`);
