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

export const MARQUEE_1 = ["Harvard", "MIT", "Stanford", "Yale", "Princeton", "Columbia", "Penn", "Duke", "Brown", "Cornell"];
export const MARQUEE_2 = ["Dartmouth", "Johns Hopkins", "Northwestern", "UChicago", "Amherst", "Williams", "Rice", "Michigan", "NYU", "Georgia Tech"];

export const TOOLS = [
  { href: "/tools/gpa-converter", title: "GPA converter", line: "Convert grades from any country to a US 4.0 scale.", menu: "Convert any grade to US GPA" },
  { href: "/tools/english-converter", title: "English test converter", line: "Compare IELTS, TOEFL and Duolingo scores.", menu: "IELTS, TOEFL and Duolingo side by side" },
  { href: "/tools/round-checker", title: "Round checker", line: "See which application rounds you can use.", menu: "Which application rounds you can use" },
  { href: "/tools/essay-grader", title: "Essay grader", line: "A score and three fixes for any draft.", menu: "A first read on any draft" },
];
