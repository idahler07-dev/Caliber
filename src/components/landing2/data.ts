/* Illustrations of the product use one fictional student, Alex, a junior (spec 03). */
export type DemoCollege = { name: string; short: string; city: string; logo: string; fit: number; band: "Reach" | "Target" | "Likely" };

export const ALEX_LIST: DemoCollege[] = [
  { name: "Rice University", short: "Rice", city: "Houston, TX", logo: "/college-logos/rice-university.png", fit: 58, band: "Reach" },
  { name: "Boston University", short: "Boston University", city: "Boston, MA", logo: "/college-logos/boston-university.png", fit: 64, band: "Reach" },
  { name: "University of Michigan", short: "Michigan", city: "Ann Arbor, MI", logo: "/college-logos/university-of-michigan-ann-arbor.png", fit: 72, band: "Target" },
  { name: "NYU", short: "NYU", city: "New York, NY", logo: "/college-logos/new-york-university.png", fit: 74, band: "Target" },
  { name: "Northeastern University", short: "Northeastern", city: "Boston, MA", logo: "/college-logos/northeastern-university.png", fit: 77, band: "Target" },
  { name: "Purdue University", short: "Purdue", city: "West Lafayette, IN", logo: "/college-logos/purdue-university-main-campus.png", fit: 88, band: "Likely" },
];

/* Marquee logos: white single-colour marks in public/college-logos/mono (made from the colour logos, 56 px tall for 2x at 28). */
export type MarqueeCollege = { name: string; logo: string };
const m = (name: string, slug: string): MarqueeCollege => ({ name, logo: `/college-logos/mono/${slug}.png` });
export const MARQUEE_1: MarqueeCollege[] = [
  m("Harvard", "harvard-university"), m("MIT", "massachusetts-institute-of-technology"), m("Stanford", "stanford-university"),
  m("Yale", "yale-university"), m("Princeton", "princeton-university"), m("Columbia", "columbia-university-in-the-city-of-new-york"),
  m("Penn", "university-of-pennsylvania"), m("Duke", "duke-university"), m("Brown", "brown-university"), m("Cornell", "cornell-university"),
];
export const MARQUEE_2: MarqueeCollege[] = [
  m("Dartmouth", "dartmouth-college"), m("Johns Hopkins", "johns-hopkins-university"), m("Northwestern", "northwestern-university"),
  m("UChicago", "university-of-chicago"), m("Amherst", "amherst-college"), m("Williams", "williams-college"), m("Rice", "rice-university"),
  m("Michigan", "university-of-michigan-ann-arbor"), m("NYU", "new-york-university"), m("Georgia Tech", "georgia-institute-of-technology-main-campus"),
];

export const TOOLS = [
  { href: "/tools/gpa-converter", title: "GPA converter", line: "Convert grades from any country to a US 4.0 scale.", menu: "Convert any grade to US GPA" },
  { href: "/tools/english-converter", title: "English test converter", line: "Compare IELTS, TOEFL and Duolingo scores.", menu: "IELTS, TOEFL and Duolingo side by side" },
  { href: "/tools/round-checker", title: "Round checker", line: "See which application rounds you can use.", menu: "Which application rounds you can use" },
  { href: "/tools/essay-grader", title: "Essay grader", line: "A score and three fixes for any draft.", menu: "A first read on any draft" },
];
