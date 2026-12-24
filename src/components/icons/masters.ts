// 24-unit silhouettes. Even-odd apertures show the actual surface underneath.
const disc = (x: number, y: number, r: number) =>
  `M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`;
const box = (x: number, y: number, w: number, h: number, r = 1) =>
  `M${x+r} ${y}h${w-2*r}q${r} 0 ${r} ${r}v${h-2*r}q0 ${r} -${r} ${r}h${2*r-w}q-${r} 0 -${r} -${r}v${2*r-h}q0 -${r} ${r} -${r}Z`;
const tick = "M6.6 13.7Q5.4 12.5 6.5 11.4T8.7 11.4L11 13.7L16 8.7Q17.2 7.5 18.3 8.6T18.3 10.9L12.1 17.1Q11 18.2 9.9 17.1Z";
const bubble = "M10 3H14A8.5 8.5 0 0 1 14 20H10L4 22Q2.5 22.4 3 21L4.2 17.6A8.5 8.5 0 0 1 10 3Z";
// Keep the cloth and pole flush in both states.
const cloth = "C11.1 1.5 14.8 5.74 19.5 3.6Q21.5 2.7 21.5 5V13Q21.5 14.2 20.3 14.8C15.2 17.4 11.3 12.4 6.5 14.4";
export const glyphs = {
  home: ["M2.5 11Q2.5 9 4.2 7.7L9.4 3.2Q12 1 14.6 3.2L19.8 7.7Q21.5 9 21.5 11V17Q21.5 22 16.5 22H7.5Q2.5 22 2.5 17Z",box(8.5,15,7,3,1.5)],
  campus: ["M2.3 10Q.1 8.5 2.3 7L10 3.2Q12 2.3 14 3.2L21.7 7Q24 8.5 21.7 10L14 13.7Q12 14.7 10 13.7ZM5 13.4L10 15.8Q12 16.7 14 15.8L19 13.4V17.3C19 22 5 22 5 17.3Z",box(20.5,8,2.5,8.5,1.25)],
  folder: ["M1.5 8Q1.5 3 6 3H8Q10 3 11.5 5L12.5 6H18Q22.5 6 22.5 10.5V16.5Q22.5 21 18 21H6Q1.5 21 1.5 16.5Z",tick],
  essay: ["M3 16Q3.2 15 4 14L15 3A4.25 4.25 0 0 1 21 9L10 20Q9 21 8 21L3 22Q2 22 2 21Z","M13 5L14.8 3.2L20.8 9.2L19 11Z"],
  cost: ["M2 9Q2 5 6 4L16 2Q19 1.5 19 5L6 7.5H18Q22 7.5 22 12V17Q22 21 18 21H6Q2 21 2 17Z",disc(16.8,14.2,2.2)],
  book: ["M1.5 6Q1.5 3.5 4 3.5Q9 3.5 12 6Q15 3.5 20 3.5Q22.5 3.5 22.5 6V17Q22.5 19 20 19Q16 19 13.5 20.5Q12 21.5 10.5 20.5Q8 19 4 19Q1.5 19 1.5 17Z",box(10.7,6.5,2.6,11,1.3)],
  chat: [bubble+box(7,8,3,6,1.5)+box(14,8,3,6,1.5),"M3 21L4.2 17.6L10 20L4 22Q2.5 22.4 3 21Z"],
  explore: [disc(10.5,10.5,9)+disc(10.5,10.5,5.3),"M17.8 14.8L22 19Q23.5 20.5 22 22T19 22L14.8 17.8Z"],
  person: [disc(12,7,5),"M3 19Q3 13.5 12 13.5T21 19Q21 22 18 22H6Q3 22 3 19Z"],
  play: ["M5 5Q5 .5 9 3L20 10Q23 12 20 14L9 21Q5 23.5 5 19Z",""],
  sat: [box(3.5,2,17,20,4),tick],
  graph: [box(10.7,1,2.6,22,1.3)+"M2 10H10.7V12.5H2Q.5 11.25 2 10ZM13.3 10H22Q23.5 11.25 22 12.5H13.3Z","M1.5 5Q1.5 2 4.4 4Q12 29 19.6 4Q22.5 2 22.5 5Q12 36 1.5 5Z"],
  timer: [disc(12,13.6,9.3)+box(8,1,8,3.3,1.65),"M10 12L15.7 8.5Q17.5 8 17 10L14 15A2.6 2.6 0 1 1 10 12Z"],
  target: [disc(12,12,10.5)+disc(12,12,6.9),disc(12,12,4.3)],
  flag: [
    "M3 20.5V5.4Q3 4 4.3 3.4Q5.45 2.8 6.5 2.61" + cloth + "V20.5A1.75 1.75 0 0 1 3 20.5Z",
    "M6.5 2.61" + cloth + "Z",
  ],
  calendar: [box(2,4.5,20,17,4)+box(6,1.5,3,3,1.5)+box(15,1.5,3,3,1.5),box(6,10,12,3,1.5)],
  list: [box(3,2,18,20,4)+box(6.5,7,11,2.8,1.4),box(6.5,13,7,2.8,1.4)],
  checklist: [box(3,4,18,18,4)+box(7,12,10,3,1.5),box(8,1,8,5,2.5)],
  review: ["M3 6A10 10 0 1 1 2.4 16Q2 13 5.7 15A6.4 6.4 0 1 0 6 8L9 11H2Q1 11 1 10V4Z",""],
  cards: ["M6 5Q7 1 11 1.6L19 3Q24 3.6 23 8L21 17L19 8Q18 4 14 4Z","M1 11Q.5 7.5 4 7L13 5.8Q17 5.3 17.5 9L19 17Q19.5 21 16 21.5L7 22.5Q3 23 2.5 19Z"],
  chart: [box(2,12,5,9,2.4)+box(9.5,7,5,14,2.4),box(17,2,5,19,2.4)],
  compare: ["M4 6H14V3Q14 1 16 2L22 7Q23 8 22 9L16 13Q14 14 14 12V10H4A2 2 0 1 1 4 6Z","M20 14H10V12Q10 10 8 11L2 15Q1 16 2 17L8 22Q10 23 10 21V18H20A2 2 0 1 0 20 14Z"],
  gpa: [box(3,2,18,20,4)+box(6,6,12,3,1.5),disc(12,15,3.4)],
  english: ["M2 19L8.5 4Q12-1 15.5 4L22 19Q22 23 17.5 21L12 7L6.5 21Q2 23 2 19Z",box(6,14,12,3.5,1.75)],
  letter: ["M1.5 8L10 14Q12 15.5 14 14L22.5 8V16Q22.5 21 18 21H6Q1.5 21 1.5 16Z","M2 6Q3 3.5 6 3.5H18Q21 3.5 22 6L12 12.5Z"],
  rounds: ["M2 10A10 10 0 0 1 18.7 4.6L21 2.5Q22 2 22 3V10Q22 11 21 11H14Q13 11 13.5 10L16 7.6A6 6 0 0 0 6 10Q4 12 2 10Z","M22 14A10 10 0 0 1 5.3 19.4L3 21.5Q2 22 2 21V14Q2 13 3 13H10Q11 13 10.5 14L8 16.4A6 6 0 0 0 18 14Q20 12 22 14Z"],
  people: [disc(8.5,8,4.5)+"M1 18Q1 14 8.5 14T16 18Q16 21 13 21H4Q1 21 1 18Z","M14 5A4 4 0 1 1 14 11Q16 8 14 5ZM16 14Q23 14 23 19Q23 21 18 21Q19 17 16 14Z"],
  star: ["M10 3Q12 0 14 3L16 7L21 8Q24 9 22 12L18.5 15L19 20Q19 23 16 22L12 20L8 22Q5 23 5 20L5.5 15L2 12Q0 9 3 8L8 7Z",""],
  ruler: ["M2 14L14 2Q16 0 18 2L22 6Q24 8 22 10L10 22Q8 24 6 22L2 18Q0 16 2 14Z","M7 9L9 7L12 10L10 12ZM12 4L14 2L17 5L15 7Z"],
  data: ["M3 9Q12 14 21 9V18Q12 25 3 18Z","M3 6C3 1 21 1 21 6S3 11 3 6Z"],
  lock: [box(3,9,18,13,4)+"M5 9V8A7 7 0 0 1 19 8V9H15.5V8A3.5 3.5 0 0 0 8.5 8V9Z",box(10.5,13,3,5.5,1.5)],
  private: ["M3 5L10 2Q12 1 14 2L21 5Q22 6 22 8Q21 18 12 23Q3 18 2 8Q2 6 3 5Z",tick],
  grader: ["M2 18A10.6 10.6 0 1 1 22 18Q21 20 19 20H5Q3 20 2 18Z","M10 12L16 8Q18 7 17 9L14 16A2.9 2.9 0 1 1 10 12Z"],
  done: [disc(12,12,10.5),tick],
  error: ["M9.4 4Q12 0 14.6 4L22 17Q24.5 22 19 22H5Q-.5 22 2 17Z",box(10.6,8,2.8,7,1.4)+disc(12,18,1.5)],
  trophy: ["M5 2H19Q22 2 22 5Q22 13 14 16V19H10V16Q2 13 2 5Q2 2 5 2Z",box(6,18.5,12,3.5,1.75)],
  prompt: [bubble,box(6,10,12,3,1.5)],
  bolt: ["M13 2Q16 0 15 4L14 9H19Q22 9 20 12L11 22Q8 24 9 20L10 15H5Q2 15 4 12Z",""],
  pin: ["M2.5 10.5A9.5 9.5 0 0 1 21.5 10.5Q21.5 15 14 22Q12 23.7 10 22Q2.5 15 2.5 10.5Z",disc(12,10.5,3.5)],
  layers: ["M2 7L10 3Q12 2 14 3L22 7Q24 8.5 22 10L14 14Q12 15 10 14L2 10Q0 8.5 2 7Z","M2 14L4 13L10 16Q12 17 14 16L20 13L22 14Q24 15.5 22 17L14 21Q12 22 10 21L2 17Q0 15.5 2 14Z"],
} satisfies Record<string, [string, string]>;

export type IconArtName = keyof typeof glyphs;

// Cut inset marks through the silhouette so they also work on inverse buttons.
const insets = new Set<IconArtName>([
  "home", "book", "cost", "essay", "folder", "private", "lock", "calendar",
  "done", "pin", "error", "prompt", "sat", "list", "timer", "grader", "gpa", "ruler",
]);

export function symbolPaths(name: IconArtName) {
  const [body, accent] = glyphs[name];
  const inset = insets.has(name);
  return { body: inset ? body + accent : body, accent, inset };
}
