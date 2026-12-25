import "server-only";
import { collegeLogoSlug } from "@/lib/college-logos";
import raw from "@/server/college-colors.json";

export type CollegeTile = {
  /** Tile colour, and the ink that reads on it (4.5:1 or better). */
  bg: string;
  fg: string;
  /** Crops the empty margin some logo files carry: size, then shift in percent. */
  logo: [zoom: number, x: number, y: number];
};

const WHITE = "#ffffff";
const INK = "#191816";
/* No logo, so no colour of its own: the site's own dark. */
const PLAIN = "#33302c";

/*
 * Set by hand where the logo file shows a second colour, a gold trim, or none.
 * Everything else comes from scripts/build-college-colors.py.
 */
const BY_HAND: Record<string, string> = {
  "arizona-state-university": "#ffc627",
  "arizona-state-university-campus-immersion": "#ffc627",
  "georgetown-university": "#041e42",
  "purdue-university-main-campus": "#cfb991",
  "lehigh-university": "#653600",
  "massachusetts-institute-of-technology": "#191816",
  "michigan-state-university": "#18453b",
  "rice-university": "#00205b",
  "stanford-university": "#8c1515",
  "the-university-of-alabama": "#9e1b32",
  "the-university-of-texas-at-austin": "#bf5700",
  "tulane-university-of-louisiana": "#006747",
  "university-of-california-berkeley": "#003262",
  "university-of-california-davis": "#022851",
  "university-of-california-los-angeles": "#2774ae",
  "university-of-california-san-diego": "#182b49",
  "university-of-california-santa-barbara": "#003660",
  "university-of-colorado-boulder": "#cfb87c",
  "university-of-connecticut": "#000e2f",
  "university-of-maryland-college-park": "#e21833",
  "university-of-massachusetts-amherst": "#881c1c",
  "university-of-michigan-ann-arbor": "#00274c",
  "university-of-minnesota-twin-cities": "#7a0019",
  "university-of-notre-dame": "#0c2340",
  "university-of-rochester": "#021e47",
  "university-of-virginia-main-campus": "#232d4b",
  "university-of-wisconsin-madison": "#c5050c",
  "virginia-polytechnic-institute-and-state-university": "#630031",
  "williams-college": "#500082",
};

const fromLogos = raw as unknown as Record<string, [string, number, number, number]>;

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
function luminance(hex: string) {
  const [r, g, b] = channels(hex).map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Tiles are lit in one corner and shaded in the other, so the flat colour needs room to spare to keep 4.5 there. */
const LIT = 6;
const SHADED = 5.3;

/** White where it reads, else near-black; a shade too middling for either is darkened until white reads. */
function pair(hex: string): { bg: string; fg: string } {
  if (contrast(hex, WHITE) >= LIT) return { bg: hex, fg: WHITE };
  if (contrast(hex, INK) >= SHADED) return { bg: hex, fg: INK };
  let bg = hex;
  while (contrast(bg, WHITE) < LIT) {
    bg = `#${channels(bg).map((v) => Math.floor(v * 0.96).toString(16).padStart(2, "0")).join("")}`;
  }
  return { bg, fg: WHITE };
}

export function collegeTile(slug: string, name: string): CollegeTile {
  const byName = collegeLogoSlug(name);
  const found = fromLogos[slug] ?? fromLogos[byName];
  const colour = BY_HAND[slug] ?? BY_HAND[byName] ?? (found?.[0] || PLAIN);
  return { ...pair(colour), logo: found ? [found[1], found[2], found[3]] : [1, 0, 0] };
}
