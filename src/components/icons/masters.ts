// 24-unit silhouettes. Even-odd apertures show the actual surface underneath.
const disc = (x: number, y: number, r: number) =>
  `M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`;
const box = (x: number, y: number, w: number, h: number, r = 1) =>
  `M${x+r} ${y}h${w-2*r}q${r} 0 ${r} ${r}v${h-2*r}q0 ${r} -${r} ${r}h${2*r-w}q-${r} 0 -${r} -${r}v${2*r-h}q0 -${r} ${r} -${r}Z`;
const tick = "M6.6 13.7Q5.4 12.5 6.5 11.4T8.7 11.4L11 13.7L16 8.7Q17.2 7.5 18.3 8.6T18.3 10.9L12.1 17.1Q11 18.2 9.9 17.1Z";
const bubble = "M10 3H14A8.5 8.5 0 0 1 14 20H10L4 22Q2.5 22.4 3 21L4.2 17.6A8.5 8.5 0 0 1 10 3Z";
const page = box(3,2,18,20,3);
const pageLines = box(6,7,12,2)+box(6,11,9,2);
const lens = disc(10,10,8.8)+disc(10,10,5.9);
const shine = "M5.7 10Q6 6 10 5.7A1 1 0 0 1 10 7.8Q8 8 7.8 10A1 1 0 0 1 5.7 10Z";

export const glyphs = {
  home: ["M2 9.5L10 2.4Q12 .7 14 2.4L17 5V3Q17 2 18 2H20Q21 2 21 3V8.5L22 9.5Q24.5 12.5 21 13.5V19Q21 22 18 22H16V17A4 4 0 0 0 8 17V22H6Q3 22 3 19V13.5Q-.5 12.5 2 9.5Z"+box(10,6.5,4,4,1.3),"M9.5 22V17A2.5 2.5 0 0 1 14.5 17V22Z"],
  campus: ["M2 7L10.5 1.9Q12 1 13.5 1.9L22 7Q24 9.3 21 9.3H20V19H21Q23 19 23 22H1Q1 19 3 19H4V9.3H3Q0 9.3 2 7ZM7.5 9.3V19H10.3V9.3ZM13.7 9.3V19H16.5V9.3ZM6.5 7.4L12 4L17.5 7.4Z",disc(12,6.5,1.35)],
  folder: ["M1.5 6Q1.5 3 5 3H9Q10 3 11 4L12.5 6H19Q21 6 22 7.5H6Q3 7.5 3 11Q4 9 6 9H20Q22.5 9 22.5 12V18Q22.5 21.5 19 21.5H5Q1.5 21.5 1.5 18Z","M7.4 15.9Q6.4 14.9 7.4 13.9T9.4 13.9L11 15.5L15 11.5Q16 10.5 17 11.5T17 13.5L12 18.5Q11 19.5 10 18.5Z"],
  essay: ["M2 21L5 11L9 8L16 15L13 19L3 22L8.7 16.4A1.9 1.9 0 1 0 7.6 15.3ZM12 5L14 3A4.95 4.95 0 0 1 21 10L19 12Z","M9.6 7.2L11.2 5.6L18.4 12.8L16.8 14.4Z"],
  cost: ["M2 8Q2 5 5 4.4L17 1.8Q21 1 21 5V7H18V4.6L5 7.2Q4 7.4 4 8.5H19Q22 8.5 22 11.5V12H16.5A3.5 3.5 0 0 0 16.5 19H22Q22 22 19 22H5Q2 22 2 19Z","M16.5 13.3H22.5V17.7H16.5A2.2 2.2 0 0 1 16.5 13.3Z"+disc(16.5,15.5,.9)],
  book: ["M1 5Q5 1 11.25 4.6V18Q6 15 2.5 17V19Q7 16.8 12 20Q17 16.8 21.5 19V17Q18 15 12.75 18V4.6L15 3.5V11L18 9L21 11V3.7L23 5V19Q23 21 21 21Q16 20 12 22Q8 20 3 21Q1 21 1 19Z"+box(3.5,7,5.5,1.8,.9)+box(3.5,11,5.5,1.8,.9),"M16 3Q18 2.5 20 3V9L18 7.6L16 9Z"],
  chat: [bubble+box(7,8,3,6,1.5)+box(14,8,3,6,1.5),"M3 21L4.2 17.6L10 20L4 22Q2.5 22.4 3 21Z"],
  explore: [lens+"M17.5 14.6L22 19.1A2.05 2.05 0 0 1 19.1 22L14.6 17.5Z",shine],
  person: [box(1,5,22,16,3)+disc(8,11,2.6)+"M3.7 18.5Q4 14.5 8 14.5T12.3 18.5Z"+box(14,10,6,2)+box(14,14,5,2),box(9,2,6,5,1.5)],
  play: ["M4 4Q4 .5 7.2 2.3L21 10Q24 12 21 14L7.2 21.7Q4 23.5 4 20Z",box(4,7,3,10,1.5)],
  sat: [page+tick,box(7,2,10,3,1.5)],
  graph: ["M11 2H13V10H22V12H13V22H11V12H2V10H11Z","M1.7 4Q3 2 4.3 4Q12 30 19.7 4Q21 2 22.3 4Q12 36 1.7 4Z"],
  timer: [disc(12,13.6,9.3)+disc(12,13.6,6.6)+"M9 1H15V3H13.5V4.3H10.5V3H9Z","M10.8 12.4L16 9Q17.5 8.7 17 10L13.6 14.8A2 2 0 1 1 10.8 12.4Z"],
  target: [disc(12,12,10.5)+disc(12,12,8)+disc(12,12,6)+disc(12,12,3.6),"M10 12Q10 10 12 10L17 5V3L21 1V3H23L21 7H19L14 12A2 2 0 0 1 10 12Z"],
  flag: ["M3 22V4Q3 1 6 2V3C12-1 15 8 22 3V15C15 20 12 11 6 15V22Z","M6 3C12-1 15 8 22 3V6C15 11 12 2 6 6Z"],
  calendar: [box(2,4,20,18,3)+"M2 8H22V10H2Z"+box(5,12,3,3)+box(10.5,12,3,3)+box(5,17,3,3)+box(10.5,17,3,3)+box(16,17,3,3)+box(6,1,2.5,3)+box(15.5,1,2.5,3),box(16,12,3,3)],
  list: [page+pageLines+box(6,15,7,2),"M14 2H19V9L16.5 7L14 9Z"],
  checklist: [box(3,4,18,18,3)+box(6,9,4,4)+box(6,15,4,4)+box(12,10,6,2)+box(12,16,5,2),box(8,1,8,5,2)],
  review: ["M4 5A10 10 0 1 1 2 15L5 14A7 7 0 1 0 6.3 7.3L10 11H2V3Z","M10.8 8H13.2V12L16 14L14.5 16L10.8 13Z"],
  cards: ["M6 5Q6 1 10 1.6L20 3Q24 3.6 23 8L21 18L19 7Q18.6 4 15 4ZM1 10Q.6 7 4 6.7L14 5.5Q17 5 17.5 8L19 18Q19.5 21 16 21.3L6 22.4Q3 23 2.5 20Z","M9.5 8.5L11.6 12L15.5 12.5L12.7 15.2L13.4 19L9.8 17.3L6.4 19L7 15.4L4.2 13L8 12Z"],
  chart: ["M2 3H4.5V19H22V22H4Q2 22 2 20Z"+box(6,11,4,6,1.5)+box(11.5,7,4,10,1.5)+box(17,2,4,15,1.5),box(17,2,4,6,1.5)],
  compare: ["M2 5H14V1L22 7L14 13V9H2Z","M22 15H10V11L2 17L10 23V19H22Z"],
  gpa: ["M2 7L11 2.5Q12 2 13 2.5L22 7Q24 8 22 9L13 13.5Q12 14 11 13.5L2 9Q0 8 2 7ZM5 12L12 15.5L19 12V17Q12 23 5 17Z","M20 9L22 8V14L23 19H19L20 14Z"],
  english: ["M1 20L7 4H11L17 20H13L12 17H6L5 20ZM7 14H11L9 8Z","M14 4H19Q22 4 22 7V14H19.5V13C14 17 11 8 19.5 8V7H14ZM19.5 10Q15 10 18 12L19.5 11.5Z"],
  letter: ["M2 8L10 14Q12 15.5 14 14L22 8V17Q22 20 19 20H5Q2 20 2 17Z","M2 6Q2.5 4 5 4H19Q21.5 4 22 6L12 13Z"],
  rounds: ["M2 11A10 10 0 0 1 19 5L22 2V11H13L16.5 7.5A6.5 6.5 0 0 0 5.6 11Z","M22 13A10 10 0 0 1 5 19L2 22V13H11L7.5 16.5A6.5 6.5 0 0 0 18.4 13Z"],
  people: [disc(9,8,4.6)+"M1 19Q1 14 9 14T17 19Q17 21 15 21H3Q1 21 1 19Z","M14 5A4 4 0 1 1 14 11Q16 8 14 5ZM16 14Q23 14 23 19Q23 21 19 21Q20 17 16 14Z"],
  star: ["M11 2Q12 0 13 2L16 8L22 9Q24 9 22.5 11L18 15L19 21Q19 23 17 22L12 19L7 22Q5 23 5 21L6 15L1.5 11Q0 9 2 9L8 8Z","M11 2Q12 0 13 2L16 8L12 13L8 8Z"],
  ruler: ["M2 15L15 2Q16 1 17 2L22 7Q23 8 22 9L9 22Q8 23 7 22L2 17Q1 16 2 15Z", "M5 12L6.5 10.5L10 14L8.5 15.5ZM9 8L10.5 6.5L13 9L11.5 10.5ZM13 4L14.5 2.5L18 6L16.5 7.5Z"],
  data: ["M3 9Q12 14 21 9V13Q12 18 3 13ZM3 15Q12 20 21 15V19Q12 25 3 19Z","M3 6C3 1 21 1 21 6S3 11 3 6Z"],
  lock: [box(3,10,18,12,3)+"M5 10V8A7 7 0 0 1 19 8V10H16V8A4 4 0 0 0 8 8V10Z","M10.7 19V16A2.2 2.2 0 1 1 13.3 16V19Z"],
  private: ["M12 1L22 5Q22 18 12 23Q2 18 2 5Z",tick],
  grader: ["M2 19A10.75 10.75 0 1 1 22 19H16V16H19A7.3 7.3 0 1 0 5 16H8V19Z","M10 15L17 9L14.5 17A2.6 2.6 0 1 1 10 15Z"],
  done: [disc(12,12,10.5),tick],
  error: ["M10 3Q12 0 14 3L23 19Q24 22 20 22H4Q0 22 1 19Z",box(10.6,8,2.8,7,1.4)+disc(12,18,1.5)],
  trophy: ["M5 2H19V4H23Q23 13 17 13Q16 16 13.5 16V19H18V22H6V19H10.5V16Q8 16 7 13Q1 13 1 4H5ZM4 6Q4 10 6 10L5 6ZM20 6Q20 10 18 10L19 6Z",disc(12,8,3)],
  prompt: [bubble+box(6,8,12,2.5),box(6,13,8,2.5)],
  bolt: ["M13 2Q16 0 15 4L14 9H21L10 22Q8 24 9 20L10 15H3Z","M14 9H21L10 22Q8 24 9 20L10 15Z"],
  pin: ["M3 10A9 9 0 0 1 21 10Q21 15 12 23Q3 15 3 10Z",disc(12,10,4)],
  layers: ["M1 8L12 2L23 8L12 14ZM1 16L4 14.5L12 19L20 14.5L23 16L12 22Z","M1 12L3 11L12 16L21 11L23 12L12 18Z"],
} satisfies Record<string, [string, string]>;

export type IconArtName = keyof typeof glyphs;

// Cut inset marks through the silhouette so they also work on inverse buttons.
const insets = new Set<IconArtName>([
  "folder", "private", "lock", "cards", "calendar", "done", "pin", "error",
  "prompt", "trophy",
]);

export function symbolPaths(name: IconArtName) {
  const [body, accent] = glyphs[name];
  const inset = insets.has(name);
  return { body: inset ? body + accent : body, accent, inset };
}
