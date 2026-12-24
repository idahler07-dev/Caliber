/* The five free tools, one list for the header menu, the landing and the footer.
 * Plain module so server and client components can both read it. Each line is
 * one short phrase of about the same length. */
export type ToolId = "sat-check" | "gpa" | "english" | "rounds" | "essay";

export const FREE_TOOLS: { href: string; label: string; line: string; id: ToolId }[] = [
  { href: "/free-sat-test", label: "SAT® check", line: "Estimated score range in 25 minutes", id: "sat-check" },
  { href: "/tools/essay-grader", label: "Essay grader", line: "0–100 rubric score and feedback", id: "essay" },
  { href: "/tools/round-checker", label: "Round checker", line: "Verify ED, EA, and REA eligibility", id: "rounds" },
  { href: "/tools/gpa-converter", label: "GPA converter", line: "Convert international grades to a 4.0 scale", id: "gpa" },
  { href: "/tools/english-converter", label: "English test converter", line: "Compare IELTS, TOEFL, and Duolingo scores", id: "english" },
];
