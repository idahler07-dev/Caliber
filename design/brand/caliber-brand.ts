/**
 * Caliber brand geometry (from the Caliber brand kit): the Cal mark (a bold C
 * with two ink eyes), the lowercase "caliber" wordmark and the favicon cut.
 * Static artwork, no user input. Shared by the React components
 * (components/brand) and the asset generator (scripts/make-brand.ts).
 */

/** The C, drawn in a 0..120 box (letter spans x 25..94, y 20..100). */
export const CAL_C =
  "M82.50 40.38L82.65 40.48L83.13 40.87L83.57 41.17L83.83 41.32L84.09 41.47L84.58 41.69L84.92 41.82L85.20 41.91L85.49 42.00L85.78 42.06L86.07 42.12L86.36 42.16L86.66 42.19L86.96 42.21L87.26 42.21L87.62 42.20L87.91 42.18L88.21 42.14L88.50 42.09L88.80 42.03L89.08 41.95L89.37 41.86L89.65 41.76L89.93 41.65L90.20 41.52L90.46 41.39L90.72 41.24L90.98 41.08L91.22 40.91L91.46 40.73L91.69 40.54L91.91 40.34L92.12 40.13L92.32 39.91L92.52 39.68L92.70 39.45L92.91 39.15L93.07 38.90L93.21 38.64L93.35 38.38L93.48 38.11L93.59 37.83L93.69 37.55L93.80 37.21L93.87 36.92L93.93 36.63L93.98 36.33L94.01 36.03L94.04 35.74L94.05 35.44L94.04 35.14L94.02 34.84L94.00 34.55L93.95 34.25L93.90 33.96L93.81 33.61L93.73 33.32L93.63 33.04L93.53 32.76L93.41 32.49L93.28 32.22L93.13 31.96L92.91 31.60L92.64 31.21L92.33 30.84L92.00 30.50L91.51 30.04L90.71 29.36L90.04 28.81L89.35 28.27L88.66 27.74L87.95 27.24L87.23 26.74L86.49 26.27L85.75 25.81L85.00 25.36L84.24 24.93L83.47 24.52L82.69 24.13L81.91 23.75L81.27 23.46L80.47 23.11L79.83 22.85L79.01 22.53L78.19 22.24L77.36 21.96L76.53 21.70L75.86 21.50L75.02 21.27L74.17 21.07L73.32 20.87L72.46 20.70L71.78 20.58L70.92 20.44L69.70 20.28L68.49 20.15L67.27 20.06L66.05 20.01L64.83 20.00L63.61 20.02L62.39 20.09L61.17 20.18L59.96 20.32L58.75 20.49L58.06 20.61L57.37 20.73L56.18 20.99L54.99 21.27L53.81 21.60L52.64 21.96L51.49 22.35L50.34 22.78L49.21 23.25L48.10 23.75L47.00 24.28L45.92 24.85L45.31 25.18L44.70 25.53L43.66 26.17L42.64 26.84L41.63 27.54L40.65 28.26L39.69 29.02L38.76 29.81L37.85 30.62L36.97 31.47L36.11 32.34L35.63 32.85L35.16 33.36L34.59 34.02L33.92 34.82L33.37 35.51L32.74 36.34L32.14 37.20L31.65 37.92L31.08 38.80L30.54 39.70L30.02 40.60L29.52 41.53L29.05 42.46L28.68 43.25L28.32 44.05L27.91 45.01L27.53 45.99L27.24 46.81L26.91 47.80L26.60 48.80L26.32 49.81L26.11 50.66L25.87 51.68L25.70 52.54L25.55 53.39L25.39 54.43L25.28 55.30L25.17 56.34L25.10 57.21L25.04 58.25L25.01 59.12L25.00 60.17L25.02 61.22L25.06 62.26L25.14 63.31L25.24 64.35L25.34 65.22L25.49 66.25L25.67 67.29L25.84 68.14L26.06 69.16L26.27 70.01L26.55 71.02L26.85 72.03L27.12 72.85L27.47 73.84L27.85 74.82L28.18 75.63L28.60 76.58L28.97 77.37L29.44 78.31L29.93 79.24L30.44 80.15L30.89 80.90L31.45 81.78L31.93 82.51L32.43 83.23L33.05 84.07L33.69 84.90L34.24 85.57L34.81 86.24L35.51 87.02L36.10 87.66L36.84 88.41L37.59 89.13L38.36 89.84L39.15 90.53L39.82 91.08L40.51 91.63L41.34 92.26L42.05 92.76L42.77 93.26L43.51 93.73L44.40 94.28L45.15 94.73L45.91 95.15L46.84 95.64L47.62 96.03L48.41 96.40L49.21 96.75L50.01 97.09L50.99 97.47L51.97 97.82L52.80 98.09L53.64 98.35L54.48 98.59L55.32 98.81L56.34 99.05L57.19 99.23L58.05 99.39L58.91 99.53L59.95 99.68L60.82 99.78L61.68 99.86L62.55 99.93L63.60 99.98L64.47 100.00L65.52 100.00L66.39 99.98L67.44 99.93L68.31 99.86L69.18 99.78L70.22 99.66L71.08 99.53L71.94 99.39L72.97 99.20L73.82 99.01L74.84 98.77L75.69 98.55L76.52 98.30L77.36 98.04L78.18 97.76L79.01 97.47L79.98 97.09L80.79 96.75L81.58 96.40L82.53 95.95L83.31 95.56L84.24 95.07L85.00 94.64L85.90 94.11L86.64 93.64L87.36 93.16L88.23 92.57L89.07 91.95L89.76 91.41L90.57 90.76L91.37 90.08L91.95 89.55L92.32 89.16L92.55 88.89L92.77 88.60L93.00 88.26L93.18 87.95L93.35 87.63L93.52 87.25L93.65 86.92L93.78 86.52L93.87 86.17L93.95 85.76L94.00 85.41L94.03 85.05L94.05 84.63L94.04 84.27L94.00 83.86L93.95 83.50L93.87 83.09L93.78 82.75L93.67 82.40L93.55 82.07L93.38 81.69L93.22 81.37L93.01 81.01L92.81 80.71L92.60 80.42L92.33 80.10L92.05 79.79L91.79 79.55L91.47 79.28L91.18 79.06L90.88 78.86L90.53 78.65L90.26 78.51L89.99 78.38L89.72 78.26L89.38 78.14L89.04 78.04L88.75 77.96L88.46 77.90L88.10 77.84L87.81 77.81L87.45 77.79L87.15 77.79L86.85 77.79L86.55 77.82L86.20 77.86L85.90 77.91L85.61 77.97L85.21 78.08L84.81 78.22L84.43 78.37L84.10 78.53L83.69 78.76L83.33 78.99L83.04 79.20L82.65 79.52L82.50 79.62L81.65 80.11L80.94 80.49L80.31 80.80L79.58 81.13L78.93 81.40L78.18 81.68L77.51 81.91L76.84 82.11L76.07 82.32L75.38 82.48L74.69 82.62L73.90 82.75L73.20 82.84L72.60 82.90L71.91 82.96L71.31 82.99L70.70 83.00L70.00 82.99L69.40 82.97L68.79 82.94L68.19 82.88L67.50 82.80L66.91 82.72L66.31 82.62L65.71 82.50L65.04 82.34L64.45 82.19L63.87 82.02L63.29 81.84L62.54 81.58L61.79 81.29L61.14 81.01L60.42 80.67L59.79 80.35L59.09 79.97L58.48 79.61L57.81 79.18L57.22 78.78L56.58 78.31L56.02 77.87L55.41 77.36L54.89 76.89L54.31 76.34L53.81 75.83L53.28 75.24L52.81 74.70L52.32 74.08L51.89 73.52L51.43 72.86L51.05 72.27L50.63 71.59L50.29 70.97L49.92 70.27L49.61 69.63L49.29 68.90L49.03 68.24L48.75 67.48L48.51 66.73L48.31 66.05L48.11 65.28L47.96 64.58L47.81 63.79L47.68 62.91L47.60 62.10L47.54 61.30L47.50 60.40L47.50 59.60L47.54 58.70L47.60 57.90L47.68 57.10L47.80 56.30L47.96 55.42L48.13 54.63L48.34 53.85L48.57 53.08L48.85 52.23L49.14 51.48L49.45 50.74L49.79 50.00L50.19 49.21L50.58 48.50L51.00 47.81L51.49 47.06L51.95 46.40L52.44 45.76L53.01 45.07L53.54 44.46L54.10 43.88L54.74 43.25L55.33 42.71L55.95 42.19L56.58 41.69L57.30 41.16L57.97 40.71L58.66 40.28L59.43 39.84L60.15 39.46L60.87 39.11L61.70 38.75L62.45 38.46L63.21 38.19L64.06 37.92L64.84 37.71L65.62 37.52L66.41 37.37L67.30 37.22L68.09 37.13L68.90 37.06L69.79 37.01L70.60 37.00L71.41 37.02L72.30 37.07L73.10 37.15L73.90 37.25L74.79 37.40L75.58 37.57L76.36 37.76L77.22 38.00L77.98 38.25L78.75 38.53L79.49 38.83L80.22 39.16L81.03 39.55L81.74 39.93Z";

/** Eyes on the C: [cx, cy, rx, ry] and their white shine [cx, cy, r]. */
export const CAL_EYES = [
  { cx: 62.7, cy: 57.4, rx: 5.75, ry: 8.75, sx: 60.4, sy: 53.375, sr: 2.185 },
  { cx: 81.5, cy: 57.16, rx: 5.405, ry: 8.487, sx: 79.338, sy: 53.256, sr: 2.054 },
] as const;

/** "caliber" in Plus Jakarta Sans ExtraBold (the UI font), letter spacing -2.5%, as paths in the mark's own 120-box coordinates: baseline y 97.6, ascender = mark height / 1.1, starting 0.3 × the mark's height after the C. Made by design/brand/make-brand.mjs. */
export const WORDMARK =
  "M140.68 82.29L140.68 82.29Q134.27 82.29 129.14 79.36Q124.02 76.42 121.01 71.34Q118 66.26 118 59.92L118 59.92Q118 53.59 120.97 48.54Q123.94 43.50 129.10 40.61Q134.27 37.71 140.68 37.71L140.68 37.71Q145.45 37.71 149.52 39.35Q153.58 41.00 156.48 43.93Q159.37 46.86 160.62 50.85L160.62 50.85L150.45 55.23Q149.36 52.02 146.74 50.15Q144.12 48.27 140.68 48.27L140.68 48.27Q137.63 48.27 135.24 49.76Q132.86 51.24 131.49 53.90Q130.12 56.56 130.12 60.00L130.12 60.00Q130.12 63.44 131.49 66.10Q132.86 68.76 135.24 70.24Q137.63 71.73 140.68 71.73L140.68 71.73Q144.20 71.73 146.78 69.85Q149.36 67.98 150.45 64.77L150.45 64.77L160.62 69.23Q159.45 72.98 156.55 75.95Q153.66 78.93 149.59 80.61Q145.53 82.29 140.68 82.29ZM178.76 82.29L178.76 82.29Q174.15 82.29 170.79 80.80Q167.42 79.32 165.63 76.54Q163.83 73.76 163.83 69.93L163.83 69.93Q163.83 66.33 165.47 63.56Q167.11 60.78 170.51 58.91Q173.92 57.03 179.00 56.25L179.00 56.25L190.81 54.37L190.81 53.20Q190.81 50.77 188.89 49.13Q186.98 47.49 183.69 47.49L183.69 47.49Q180.56 47.49 178.18 49.21Q175.79 50.93 174.70 53.74L174.70 53.74L165.31 49.29Q166.56 45.69 169.30 43.11Q172.04 40.53 175.87 39.12Q179.70 37.71 184.24 37.71L184.24 37.71Q189.63 37.71 193.78 39.67Q197.92 41.62 200.23 45.10Q202.54 48.58 202.54 53.20L202.54 53.20L202.54 81.35L191.59 81.35L191.59 77.28Q190.89 78.06 190.10 78.61L190.10 78.61Q187.84 80.49 185.02 81.39Q182.21 82.29 178.76 82.29ZM190.81 64.30L190.81 62.97L181.11 64.69Q178.61 65.16 177.28 66.30Q175.95 67.43 175.95 69.54L175.95 69.54Q175.95 71.50 177.43 72.59Q178.92 73.69 181.11 73.69L181.11 73.69Q184.00 73.69 186.19 72.43Q188.38 71.18 189.60 69.03Q190.81 66.88 190.81 64.30L190.81 64.30ZM220.92 81.35L209.19 81.35L209.19 22.15L220.92 22.15L220.92 81.35ZM239.29 81.35L227.56 81.35L227.56 38.65L239.29 38.65L239.29 81.35ZM269.87 82.29L269.87 82.29Q265.49 82.29 261.82 80.65L261.82 80.65Q258.92 79.47 256.89 77.28L256.89 77.28L256.89 81.35L245.94 81.35L245.94 22.15L257.67 22.15L257.67 42.25Q259.31 40.61 261.66 39.43L261.66 39.43Q265.26 37.71 269.95 37.71L269.95 37.71Q276.05 37.71 280.98 40.68Q285.90 43.66 288.80 48.70Q291.69 53.74 291.69 60.00L291.69 60.00Q291.69 66.18 288.84 71.26Q285.98 76.34 281.05 79.32Q276.13 82.29 269.87 82.29ZM268.46 71.73L268.46 71.73Q271.75 71.73 274.25 70.24Q276.75 68.76 278.16 66.10Q279.57 63.44 279.57 60.00Q279.57 56.56 278.16 53.94Q276.75 51.32 274.25 49.79Q271.75 48.27 268.46 48.27L268.46 48.27Q265.34 48.27 262.87 49.76Q260.41 51.24 259.04 53.90Q257.67 56.56 257.67 60.00Q257.67 63.44 259.04 66.10Q260.41 68.76 262.87 70.24Q265.34 71.73 268.46 71.73ZM317.18 82.29L317.18 82.29Q310.38 82.29 305.38 79.28Q300.37 76.27 297.63 71.18Q294.90 66.10 294.90 59.92L294.90 59.92Q294.90 53.51 297.75 48.50Q300.61 43.50 305.45 40.61Q310.30 37.71 316.40 37.71L316.40 37.71Q321.49 37.71 325.40 39.32Q329.31 40.92 332.00 43.81Q334.70 46.71 336.11 50.50Q337.52 54.29 337.52 58.75L337.52 58.75Q337.52 60.00 337.40 61.21Q337.28 62.42 336.97 63.28L336.97 63.28L307.10 63.28Q307.25 64.93 307.88 66.33L307.88 66.33Q309.05 69.07 311.48 70.60Q313.90 72.12 317.34 72.12L317.34 72.12Q320.47 72.12 322.70 70.87Q324.93 69.62 326.18 67.43L326.18 67.43L335.56 71.89Q334.31 75.02 331.61 77.36Q328.91 79.71 325.24 81.00Q321.56 82.29 317.18 82.29ZM307.33 54.68L307.33 54.68L325.08 54.68Q325.00 53.67 324.69 52.73L324.69 52.73Q323.83 50.15 321.68 48.62Q319.53 47.10 316.40 47.10L316.40 47.10Q313.35 47.10 311.16 48.58Q308.97 50.07 307.88 52.96L307.88 52.96Q307.57 53.74 307.33 54.68ZM354.17 81.35L342.44 81.35L342.44 38.65L353.39 38.65L353.39 44.98Q354.80 41.54 357.30 40.06L357.30 40.06Q360.51 38.18 364.97 38.18L364.97 38.18L367.47 38.18L367.47 48.35L363.79 48.35Q359.49 48.35 356.83 50.97Q354.17 53.59 354.17 58.36L354.17 58.36L354.17 81.35Z";

/** The dot on the i (coral in the full-colour logo). */
export const WORDMARK_DOT =
  "M227.09 28.95a6.33 6.33 0 1 0 12.67 0a6.33 6.33 0 1 0 -12.67 0Z";

/** The wordmark without its c: the blue Cal C takes the c's place (see LOGO_C). */
export const WORD_REST = WORDMARK.slice(WORDMARK.indexOf("Z") + 1);

/**
 * Where Cal's C sits in the word, in place of the c: 8% taller than the c it
 * replaces (it stands on the baseline and rises a little above the x-height,
 * so Cal leads the word), with a stroke close to the letters' weight. Its
 * right end sits 1.5 units left of the c's, so the gap to the a is a touch
 * wider and the C, in a second colour, has room to breathe.
 */
const K = (44.58 * 1.08) / 80;
export const LOGO_C = { k: K, tx: 158.7 - 94.05 * K, ty: 82.29 - 100 * K } as const;
const place = (x: number, y: number) => ({ x: LOGO_C.tx + x * LOGO_C.k, y: LOGO_C.ty + y * LOGO_C.k });

/** Cal's eyes as they sit in the word's C (WORDMARK coordinates). */
export const C_EYES = CAL_EYES.map((e) => ({ cx: place(e.cx, e.cy).x, cy: place(e.cx, e.cy).y, rx: e.rx * K, ry: e.ry * K }));
export const C_COUNTER = { cx: place(71, 60).x, cy: place(71, 60).y } as const; // middle of the C's counter

export const BRAND = {
  ink: "#0A2742",
  cyan: "#0596BC",
  cyanTop: "#16B3DB",
  cyanBottom: "#0590B8",
  tileTop: "#0FA8D2",
  tileBottom: "#0389AE",
  coral: "#FF6A45",
  white: "#FFFFFF",
} as const;

export type LogoTone = "light" | "dark" | "mono";

/** Inner SVG for the Cal mark in the 120 box. `id` keeps gradient ids unique on a page. */
export function markInner(tone: LogoTone, id: string, opts: { shine?: boolean } = {}): string {
  const shine = opts.shine ?? false; // flat by default: one solid colour, no glints
  const eyes = (fill: string, withShine: boolean) =>
    CAL_EYES.map(
      (e) =>
        `<ellipse cx="${e.cx}" cy="${e.cy}" rx="${e.rx}" ry="${e.ry}" fill="${fill}"/>` +
        (withShine ? `<circle cx="${e.sx}" cy="${e.sy}" r="${e.sr}" fill="#FFFFFF"/>` : ""),
    ).join("");
  if (tone === "mono") return `<path d="${CAL_C}" fill="currentColor" fill-rule="evenodd"/>${eyes("currentColor", false)}`;
  void id;
  const eyeFill = tone === "dark" ? BRAND.white : BRAND.ink;
  const c = tone === "dark" ? BRAND.cyanTop : BRAND.cyan; // flat brand cyan (a touch lighter on dark backgrounds)
  return `<path d="${CAL_C}" fill="${c}" fill-rule="evenodd"/>${eyes(eyeFill, shine && tone === "light")}`;
}

/** Cal's C as the first letter of the word: cyan, with his eyes unless `eyes` is false (the React logo draws them so they can move). */
export function logoCInner(tone: LogoTone, opts: { eyes?: boolean; grow?: number } = {}): string {
  const c = tone === "dark" ? BRAND.cyanTop : tone === "mono" ? "currentColor" : BRAND.cyan;
  const C = `<path d="${CAL_C}" fill="${c}" fill-rule="evenodd" transform="translate(${LOGO_C.tx.toFixed(3)} ${LOGO_C.ty.toFixed(3)}) scale(${LOGO_C.k.toFixed(5)})"/>`;
  return C + (opts.eyes === false ? "" : eyesInner(tone, opts.grow));
}

/** Eyes a little bigger on the medium cut, so they read at 28 to 43 px. */
export function eyeGrow(cut: LogoCut): number {
  return cut === "medium" ? 1.15 : 1;
}

/** Cal's eyes in the word's C: ink on light, white on dark. */
export function eyesInner(tone: LogoTone, grow = 1): string {
  const fill = tone === "dark" ? BRAND.white : tone === "mono" ? "currentColor" : BRAND.ink;
  return C_EYES.map((e) => {
    const g = eyeGeom(e, grow);
    return `<ellipse cx="${g.cx.toFixed(2)}" cy="${g.cy.toFixed(2)}" rx="${g.rx.toFixed(2)}" ry="${g.ry.toFixed(2)}" fill="${fill}"/>`;
  }).join("");
}

/** One eye, grown about the counter's centre (so bigger eyes also sit a little further apart). */
export function eyeGeom(e: (typeof C_EYES)[number], grow = 1) {
  return { cx: C_COUNTER.cx + (e.cx - C_COUNTER.cx) * grow, cy: e.cy, rx: e.rx * grow, ry: e.ry * grow };
}

/*
 * The logo comes in three cuts by its rendered height, like a font's optical
 * sizes: small (under 28 px) is the C and the plain word; medium (28 to 43 px)
 * adds the ruler with 11 wide-spaced ticks; large (44 px and up) has the finer
 * ruler with 21 ticks. The i-dot is the plain coral dot at every size.
 * See design/MASTER-PLAN.md, "Wordmark polish".
 */
export type LogoCut = "small" | "medium" | "large";
export const LOGO_CUTS = { medium: 28, large: 44 } as const;
export function logoCut(px: number): LogoCut {
  return px >= LOGO_CUTS.large ? "large" : px >= LOGO_CUTS.medium ? "medium" : "small";
}

/** Where the word sits, in the 120-box coordinates of WORDMARK. */
export const WM = {
  left: 118, // the c's left edge
  right: 367.47, // the r's right edge
  baseline: 81.35,
  xHeight: 42.7,
  iCx: 233.425, // the i's stem centre
  iTop: 38.65, // the top of the i's stem
  dot: { cx: 233.425, cy: 28.95, r: 6.335 },
  boxTop: 20, // the logo box runs 20..100 here (80 high)
  boxBottom: 100,
} as const;

/** The i-dot: the plain coral dot at every size (Cal's eyes live only in the C). */
export function logoDot(_cut?: LogoCut) {
  return { ...WM.dot };
}

/**
 * Ruler ticks under the word for a cut and height in px (empty for "small").
 * The ticks are spaced from the i outward, so a long tick sits right under the
 * i and its dot (the "reading" of the scale); on the large cut the spacing is
 * about the width of the i's stem, so the ruler keeps the letters' own rhythm.
 * Every 5th tick is long and reaches the bottom of the C.
 */
export function rulerInner(cut: LogoCut, px: number, color: string, strength: number): string {
  if (cut === "small") return "";
  const half = cut === "large" ? 10 : 5; // ticks each side of the i: large 21 in all, medium 11
  const unit = 80 / px; // one screen pixel in logo units
  const w = Math.max(unit * (cut === "large" ? 1 : 1.15), px >= 96 ? 1.3 : 1.1); // about 1 px on screen; a touch heavier on hero sizes
  const top = WM.baseline + WM.xHeight * 0.15;
  const room = WM.boxBottom - top;
  const long = room, short = room * (cut === "large" ? 0.4 : 0.5); // long ticks end level with the bottom of the C
  const step = (WM.iCx - WM.left - w / 2) / half; // starts under the c, ends under the r's stem
  const f = (n: number) => n.toFixed(2);
  let d = "";
  for (let k = -half; k <= half; k++) {
    const x = WM.iCx + k * step;
    d += `M${f(x)} ${f(top)}V${f(top + (k % 5 === 0 ? long : short))}`;
  }
  return `<path d="${d}" stroke="${color}" stroke-width="${f(w)}" stroke-linecap="butt" shape-rendering="${px < 64 ? "crispEdges" : "auto"}" fill="none" opacity="${strength}"/>`;
}

/** The i-dot as SVG (coral). */
export function dotInner(tone: LogoTone): string {
  const d = logoDot();
  return `<circle cx="${d.cx.toFixed(2)}" cy="${d.cy.toFixed(2)}" r="${d.r.toFixed(2)}" fill="${tone === "mono" ? "currentColor" : BRAND.coral}"/>`;
}

/**
 * Inner SVG for the full logo in its LOGO_VIEWBOX (80 high), drawn for a
 * rendered height in px (0 = the small, plain cut). `eyes: false` leaves Cal's
 * eyes out of the C, for the React logo, which draws them itself so they can open and blink.
 */
export function logoInner(tone: LogoTone, id: string, px = 0, opts: { dot?: boolean; eyes?: boolean } = {}): string {
  const cut = logoCut(px);
  const text = tone === "dark" ? BRAND.white : tone === "mono" ? "currentColor" : BRAND.ink;
  const ruler = tone === "dark" ? BRAND.cyanTop : tone === "mono" ? "currentColor" : BRAND.cyan;
  const strength = tone === "dark" ? 0.75 : tone === "mono" ? 0.45 : 0.6;
  const eyes = opts.eyes !== false && cut !== "small"; // eyes only where they read (28 px up)
  void id;
  return `${logoCInner(tone, { eyes, grow: eyeGrow(cut) })}<path d="${WORD_REST}" fill="${text}"/>${rulerInner(cut, px, ruler, strength)}${opts.dot === false ? "" : dotInner(tone)}`;
}


export const LOGO_VIEWBOX = "116 20 253.47 80"; // every cut: the x-height sits in the middle, ascenders above and the ruler below balance
export const MARK_VIEWBOX = "23 18 73.05 84"; // Cal's C on its own

/** App icon (120 box): flat white C with ink eyes on a solid cyan tile. No gradients, glints or shadows. */
export function appIconInner(id: string, opts: { rounded?: boolean; dark?: boolean } = {}): string {
  const rounded = opts.rounded ?? true;
  const bg = opts.dark ? BRAND.ink : BRAND.cyan;
  const eye = opts.dark ? BRAND.cyanTop : BRAND.ink;
  const clip = rounded ? `<defs><clipPath id="${id}r"><rect width="120" height="120" rx="27"/></clipPath></defs>` : "";
  return `${clip}<g${rounded ? ` clip-path="url(#${id}r)"` : ""}><rect width="120" height="120" fill="${bg}"/><path d="${CAL_C}" fill="#FFFFFF" fill-rule="evenodd"/>${CAL_EYES.map((e) => `<ellipse cx="${e.cx}" cy="${e.cy}" rx="${e.rx}" ry="${e.ry}" fill="${eye}"/>`).join("")}</g>`;
}

/** Favicon (120 box): flat white C with bigger ink eyes on a cyan tile, readable at 16px. */
export function faviconInner(): string {
  return `<rect width="120" height="120" rx="24" fill="${BRAND.cyan}"/><g transform="translate(-4.5 0) scale(1.075) translate(-2 -4)"><path d="${CAL_C}" fill="#FFFFFF" fill-rule="evenodd"/></g><ellipse cx="62.2" cy="57.6" rx="7.4" ry="10.6" fill="${BRAND.ink}"/><ellipse cx="83.6" cy="57.3" rx="7" ry="10.2" fill="${BRAND.ink}"/>`;
}

export function svgDoc(inner: string, viewBox: string, w?: number, h?: number): string {
  const size = w && h ? ` width="${w}" height="${h}"` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}"${size}>${inner}</svg>`;
}
