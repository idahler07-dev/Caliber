/*
 * Caliber's icon illustrations, as SVG markup on a 48 x 48 grid.
 * Solid shapes, no outlines and no tile. Light falls from the left, so each object has a lit side and
 * a darker side. Colours come from the campus scene on Home, with one orange part in each drawing.
 */
const C = { ink: "#2f3130", ink2: "#4b4d4a", sand: "#efdfbe", sand2: "#dcc697", sage: "#5f7560", sage2: "#485c4a", orange: "#ea580c", orange2: "#c2410c", white: "#fffdf8" } as const;

const d = (path: string, fill: string) => `<path d="${path}" fill="${fill}"/>`;
const o = (x: number, y: number, r: number, fill: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const r = (x: number, y: number, w: number, h: number, rx: number, fill: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>`;
const l = (path: string, stroke: string, w: number) => `<path d="${path}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const page = d("M12 5h17l9 9v26a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3z", C.sand) + d("M29 5l9 9h-7a2 2 0 0 1-2-2z", C.sand2);

export const ART = {
  list: r(5, 7, 38, 10, 3, C.sage) + r(5, 19, 38, 10, 3, C.sand2) + r(5, 31, 38, 10, 3, C.sand) + o(12, 12, 2.6, C.white) + o(12, 24, 2.6, C.white) + d("M31 29h8v15l-4-3.5-4 3.5z", C.orange),
  essay: page + l("M15 21h14M15 28h9", C.sand2, 2.6) + d("M39.5 20.500l5 5L28 42l-7 2 2-7z", C.orange) + d("M42 23l2.5 2.500L28 42l-2.5-2.500z", C.orange2) + d("M23 37l5 5-7 2z", C.ink),
  sat: r(8, 5, 28, 38, 3, C.sand) + d("M22 5h11a3 3 0 0 1 3 3v32a3 3 0 0 1-3 3H22z", "#e8d5ae") + [14, 23, 32].map((y, i) => [15, 22, 29].map((x, j) => o(x, y, 2.6, j === [1, 0, 2][i] ? C.ink : C.white)).join("")).join("") + o(36, 36, 8.5, C.orange) + l("M32.2 36.300l2.6 2.6 5-5.4", C.white, 2.6),
  chart: r(6, 28, 9, 14, 2, C.sand2) + r(19.5, 19, 9, 23, 2, C.sage) + r(33, 7, 9, 35, 2, C.orange) + d("M37.5 7H40a2 2 0 0 1 2 2v31a2 2 0 0 1-2 2h-2.500z", C.orange2),
  compare: r(4, 9, 19, 30, 3, C.sage) + r(25, 9, 19, 30, 3, C.sand) + r(9, 25, 9, 9, 1.5, C.sage2) + r(9, 14, 9, 3, 1.5, C.white) + r(30, 19, 9, 15, 1.5, C.orange) + r(30, 14, 9, 3, 1.5, C.sand2),
  cost: d("M9 5h24v38l-4-3-4 3-4-3-4 3-4-3-4 3z", C.sand) + d("M24 5h9v38l-4-3-4 3-1-.800z", "#e8d5ae") + l("M14 13h14M14 20h8", C.sand2, 2.6) + o(34, 32, 9, C.orange) + d("M34 23a9 9 0 0 1 0 18z", C.orange2) + o(34, 32, 4, C.sand),
  gpa: d("M4 34a20 20 0 0 1 6-14.200l6.5 6.500A11 11 0 0 0 13 34z", C.sand2) + d("M11.5 18.400A20 20 0 0 1 24 14v9.200a11 11 0 0 0-6 1.700z", C.sage) + d("M26 14.100A20 20 0 0 1 44 34h-9a11 11 0 0 0-9-10.700z", C.orange) + d("M34.5 20.500l-8 14.500a3.2 3.2 0 1 1-5-3.500z", C.ink),
  english: d("M7 6h23a4 4 0 0 1 4 4v13a4 4 0 0 1-4 4H17l-7 6v-6H7a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4z", C.sage) + l("M10 13.500h17M10 19.500h10", C.white, 2.6) + d("M22 21h19a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4h-2v5l-6-5H22a4 4 0 0 1-4-4V25a4 4 0 0 1 4-4z", C.orange) + l("M25 30h13", C.white, 2.6),
  calendar: r(6, 9, 36, 33, 4, C.sand) + d("M10 9h28a4 4 0 0 1 4 4v6H6v-6a4 4 0 0 1 4-4z", C.sage) + r(13, 5, 4, 8, 2, C.ink) + r(31, 5, 4, 8, 2, C.ink) + [14, 24].map((x) => r(x - 3, 24, 6, 5, 1.5, C.sand2)).join("") + r(11, 32, 6, 5, 1.5, C.sand2) + r(21, 32, 6, 5, 1.5, C.sand2) + r(31, 24, 7, 13, 2, C.orange),
  rounds: r(22.5, 5, 3.5, 39, 1.7, C.ink) + d("M10 9h25l6 5.5-6 5.500H10a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2z", C.orange) + d("M38 23H15l-6 5.5 6 5.500h23a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2z", C.sage) + r(16, 42, 16.5, 3, 1.5, C.sand2),
  timer: r(20, 3, 8, 5, 1.5, C.ink) + r(22, 6, 4, 6, 0, C.ink) + o(24, 27, 17, C.sage) + d("M24 10a17 17 0 0 1 0 34z", C.sage2) + o(24, 27, 12.5, C.sand) + d("M24 27V14.500A12.5 12.5 0 0 1 34.8 33.200z", C.orange) + o(24, 27, 2.2, C.ink),
  review: r(13, 5, 28, 31, 3, C.sand2) + r(7, 11, 28, 32, 3, C.sand) + l("M13 20h12M13 27h7", C.sand2, 2.6) + o(32, 34, 9.5, C.orange) + l("M36.5 34a4.5 4.5 0 1 1-1.5-3.300M35.5 27.800v3.200h-3.2", C.white, 2.2),
  target: o(22, 26, 18, C.sage) + o(22, 26, 12, C.sand) + o(22, 26, 6, C.orange) + l("M22 26L38 10", C.ink, 2.8) + d("M36 5v7h7l-4.5 4.500H31.500V9.500z", C.orange2),
  book: d("M24 13C19 9 12 8 4 8v29c8 0 15 1 20 5z", C.sand) + d("M24 13c5-4 12-5 20-5v29c-8 0-15 1-20 5z", C.sand2) + d("M4 37c8 0 15 1 20 5 5-4 12-5 20-5v3c-8 0-15 1.5-20 5-5-3.5-12-5-20-5z", C.sage) + d("M31 9.300c2-.5 4-.8 6-1v15.200l-3-2.5-3 3z", C.orange),
  checklist: r(8, 8, 32, 36, 4, C.sage) + r(12, 13, 24, 27, 2, C.sand) + d("M18 7h2.500a3.5 3.5 0 0 1 7 0H30a2 2 0 0 1 2 2v5H16V9a2 2 0 0 1 2-2z", C.ink) + l("M17 27.500l5 5 9.5-11", C.orange, 4),
  campus: r(23, 2, 1.8, 9, 0, C.ink) + d("M24.8 2.500H33l-2 2.7 2 2.800h-8.200z", C.orange) + d("M24 9L44 20H4z", C.sage) + d("M24 9l20 11H24z", C.sage2) + r(6, 20, 36, 4, 0, C.sand2) + r(8, 24, 32, 14, 0, C.sand) + r(11, 24, 4, 14, 0, C.white) + r(33, 24, 4, 14, 0, C.white) + d("M20 38v-7a4 4 0 0 1 8 0v7z", C.ink) + r(4, 38, 40, 5, 1, C.sand2),
  explore: d("M5 11l12-5v31L5 42z", C.sage) + d("M17 6l14 5v31l-14-5z", C.sand) + d("M31 11l12-5v31l-12 5z", C.sage) + l("M9 32c6-9 10 1 15-6", C.white, 2.4) + d("M32 8a9 9 0 0 1 9 9c0 6-9 14-9 14s-9-8-9-14a9 9 0 0 1 9-9z", C.orange) + o(32, 17, 3.5, C.white),
  chat: d("M10 7h28a6 6 0 0 1 6 6v16a6 6 0 0 1-6 6H22l-10 8v-8h-2a6 6 0 0 1-6-6V13a6 6 0 0 1 6-6z", C.orange) + l("M14 17h20M14 25h12", C.white, 3),
  people: o(33, 16, 6, C.sand2) + d("M24 41c0-11 3-16 9-16s11 5 11 16z", C.sand2) + o(18, 14, 8, C.sand) + d("M10 13a8 8 0 0 1 16 0c-5 0-8-1-10-4-1 2-3 4-6 4z", C.ink) + d("M4 42c0-12 5-17 14-17s14 5 14 17z", C.orange),
  letter: r(4, 11, 40, 28, 3, C.sand) + d("M4 36l14-13h12l14 13a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z", C.sand2) + d("M7 11h34a3 3 0 0 1 2.5 1.400L26 27.200a3 3 0 0 1-4 0L4.5 12.400A3 3 0 0 1 7 11z", C.sage) + o(24, 27, 5, C.orange),
  star: d("M15 27l-4 17 8-4 5 5 3-16z", C.sage) + d("M33 27l4 17-8-4-5 5-3-16z", C.sage2) + o(24, 19, 15.5, C.sand2) + o(24, 19, 11.5, C.sand) + d("M24 10.500l2.7 5.5 6 .9-4.3 4.2 1 6-5.4-2.8-5.4 2.8 1-6-4.3-4.2 6-.900z", C.orange),
  graph: r(5, 6, 38, 36, 4, C.sage) + d("M24 11v26M10 24h28", "none") + l("M24 11v26M10 24h28", C.sage2, 1.8) + l("M12 13c5 27 19 27 24 0", C.orange, 3.6),
  ruler: d("M6 6v36h36z", C.sand) + d("M14 26v8h8z", C.white) + d("M6 42h36l-5-5H6z", C.sand2) + d("M31 4l7 3-11 25-6 5 .5-8z", C.orange) + d("M21.5 29l5.5 3-6 5z", C.ink),
  cards: `<g transform="rotate(10 30 24)">${r(17, 7, 24, 32, 4, C.sage)}</g>` + `<g transform="rotate(-8 20 26)">${r(8, 10, 24, 32, 4, C.sand)}${l("M14 19h12M14 25h7", C.sand2, 2.6)}${o(26, 35, 3, C.orange)}</g>`,
  lock: d("M14 22v-6a10 10 0 0 1 20 0v6h-5v-6a5 5 0 0 0-10 0v6z", C.ink2) + r(8, 21, 32, 22, 4, C.orange) + d("M24 21h12a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4H24z", C.orange2) + o(24, 30, 3, C.sand) + r(22.6, 31, 2.8, 6, 1.4, C.sand),
  data: d("M8 11h32v26c0 3-7 6-16 6S8 40 8 37z", C.sage) + d("M24 11h16v26c0 3-7 6-16 6z", C.sage2) + `<ellipse cx="24" cy="11" rx="16" ry="6" fill="${C.sand}"/>` + d("M8 22c0 3 7 6 16 6s16-3 16-6v5c0 3-7 6-16 6S8 30 8 27z", C.orange),
  grader: page + l("M15 17h9M15 24h7", C.sand2, 2.6) + d("M32 22l3 4 4.8-.6-.6 4.8 4 3-4 3 .6 4.8-4.8-.6-3 4-3-4-4.8.6.6-4.8-4-3 4-3-.6-4.8 4.8.600z", C.orange) + l("M28.3 33.200l2.6 2.6 5-5.3", C.white, 2.4),
} as const satisfies Record<string, string>;
