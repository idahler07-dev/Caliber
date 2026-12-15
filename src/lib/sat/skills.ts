export type Section = "RW" | "MATH";
export type Skill = { slug: string; section: Section; name: string; blurb: string };

export const SKILLS: Skill[] = [
  { slug: "craft-structure", section: "RW", name: "Craft and Structure", blurb: "Words in context, purpose, and how texts are built." },
  { slug: "info-ideas", section: "RW", name: "Information and Ideas", blurb: "Main ideas, evidence, and inferences." },
  { slug: "conventions", section: "RW", name: "Standard English Conventions", blurb: "Grammar, usage, and punctuation." },
  { slug: "expression", section: "RW", name: "Expression of Ideas", blurb: "Transitions, concision, and clear claims." },
  { slug: "algebra", section: "MATH", name: "Algebra", blurb: "Linear equations, systems, and inequalities." },
  { slug: "advanced-math", section: "MATH", name: "Advanced Math", blurb: "Quadratics, exponents, functions." },
  { slug: "data-analysis", section: "MATH", name: "Problem-Solving and Data Analysis", blurb: "Ratios, percents, statistics." },
  { slug: "geometry", section: "MATH", name: "Geometry and Trigonometry", blurb: "Area, volume, triangles, circles." },
];

export const SKILL_SLUGS = SKILLS.map((s) => s.slug);
export function skillBySlug(slug: string): Skill | undefined {
  return SKILLS.find((s) => s.slug === slug);
}
export function sectionOf(slug: string): Section | undefined {
  return skillBySlug(slug)?.section;
}
export const SECTION_LABEL: Record<Section, string> = { RW: "Reading and Writing", MATH: "Math" };
