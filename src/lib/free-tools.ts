/* The five free tools, one list for the header menu, the landing and the footer.
 * Plain module so server and client components can both read it. Each line is
 * one short phrase of about the same length. */
export type ToolId = "sat-check" | "gpa" | "english" | "rounds" | "essay";

export const FREE_TOOLS: { href: string; label: string; line: string; id: ToolId }[] = [
  { href: "/free-sat-test", label: "SAT® check", line: "Your score range in 25 min", id: "sat-check" },
  { href: "/tools/gpa-converter", label: "GPA converter", line: "Your grades on a 4.0 scale", id: "gpa" },
  { href: "/tools/english-converter", label: "English converter", line: "IELTS, TOEFL and Duolingo", id: "english" },
  { href: "/tools/round-checker", label: "Round checker", line: "Which early plans can mix", id: "rounds" },
  { href: "/tools/essay-grader", label: "Essay grader", line: "Your draft scored 0 to 100", id: "essay" },
];
