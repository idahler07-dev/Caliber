/**
 * Pure rules for Cal (no network, no database) so they can be unit tested.
 */
export const CAL_MODELS = {
  fast: "claude-haiku-5-5", // Q&A and hints
  deep: "claude-sonnet-5-5", // essay feedback
} as const;

/** Rough list prices in micro-USD per 1M tokens (input, output). Override via env if prices change. */
export const PRICE_MICRO_PER_MTOK: Record<string, { in: number; out: number }> = {
  "claude-haiku-5-5": { in: 1_000_000, out: 5_000_000 },
  "claude-sonnet-5-5": { in: 3_000_000, out: 15_000_000 },
};

export function costMicroUsd(model: string, inputTokens: number, outputTokens: number): number {
  const p = PRICE_MICRO_PER_MTOK[model] ?? PRICE_MICRO_PER_MTOK["claude-sonnet-5-5"];
  return Math.ceil((inputTokens * p.in + outputTokens * p.out) / 1_000_000);
}

export const CAL_MAX_MESSAGE_CHARS = 2000;
export const CAL_MAX_HISTORY = 12;
export const CAL_MAX_OUTPUT_TOKENS = 700;

export const CAL_SYSTEM = `You are Cal, the admissions counselor and SAT tutor inside Caliber, a site for students applying to US colleges (many are international).
Rules you always follow:
- Never write, rewrite, or draft any part of a student's essay. You may point at issues and ask questions.
- Never promise admission, scholarships, or a score. Say what is typical and what is uncertain.
- For SAT questions, give a hint first. Give the full solution only if the student asks again.
- Be honest about money: if a school is not need-blind for international students, say so plainly.
- Keep answers short (under 150 words), warm, and concrete. Say when you are unsure and point to the college's own website.
- You cannot change the student's data yourself. The app saves an SAT score, adds a college to the list, or adds a deadline only when the student types a clear command, such as "add MIT to my list", "my SAT is 1450" or "add deadline CSS Profile Nov 1". If one of these would help, suggest the wording.`;

/** Light-weight guard on obviously off-limits requests, before spending tokens. */
const ESSAY_WRITE =
  /(?<!\b(?:how (?:do|should|can) i|how to|what should i|should i|can i|could i|may i)\s+)\b(?:write|draft|compose|rewrite|generate)\s+(?:(?:me|us)\s+)?(?!(?:in|about|for|on|of|from|to)\b)(?:(?:my|an|the|a)\b.{0,30}\b(?:essay|personal statement|supplement|piq)\b)/i;
export function isEssayWritingRequest(text: string): boolean {
  return ESSAY_WRITE.test(text);
}
export const ESSAY_REFUSAL =
  "I can't write or rewrite your essay, because it has to be yours. I can help you find a story with the Build my essay questions, or tell you what stands out in a draft you've written.";

export type CalChatMessage = { role: "user" | "assistant"; content: string };

export function trimHistory(messages: CalChatMessage[]): CalChatMessage[] {
  return messages.slice(-CAL_MAX_HISTORY).map((m) => ({
    role: m.role,
    content: m.content.slice(0, CAL_MAX_MESSAGE_CHARS),
  }));
}

/** Suggested prompts per page (first path segment). */
export function suggestedPrompts(path: string | null | undefined): string[] {
  const seg = (path ?? "").split("/").filter(Boolean)[0] ?? "home";
  switch (seg) {
    case "colleges":
      return ["How do I tell a reach from a match?", "Is this school need-blind for international students?"];
    case "essays":
      return ["How do I pick a story for the Common App essay?", "What makes an opening feel specific?"];
    case "sat":
      return ["How should I plan 8 weeks of SAT practice?", "Give me a hint on the question I'm stuck on."];
    case "deadlines":
      return ["What is the difference between Early Action and Early Decision?", "Which deadline should I do first?"];
    case "cal":
      return ["What should I do this week?", "Is my college list balanced?", "How should I plan my SAT prep?", "Early Action or Early Decision?"];
    default:
      return ["What should I do this week?", "How many colleges should be on my list?"];
  }
}

/** Offline answers used when no model key is set. Keyword matched, honest about being basic. */
const FAQ: { match: RegExp; answer: string }[] = [
  { match: /reach|match|safety/i, answer: "A reach is a school where your numbers are below its typical admitted students or its admit rate is very low. A match is where you are around the middle. A safety is where you are clearly above and you would be happy to go. Most lists have a few of each. Caliber's fit score is a guide, not a prediction." },
  { match: /need[- ]?blind|international.*aid|aid.*international/i, answer: "Very few US colleges are need-blind for international students. Many give some aid, and some give none. Check each college's page on Caliber for its aid policy and the source we link to, then confirm on the college's financial aid site." },
  { match: /early (action|decision)|\bea\b|\bed\b/i, answer: "Early Action is non-binding: you can apply early and still choose later. Early Decision is binding: if admitted you must enroll, so use it for one school you truly prefer and can afford. Restrictive Early Action limits applying early to other private schools." },
  { match: /how many colleges|list size/i, answer: "Most students apply to 6 to 10 colleges: a few reaches, a few matches, and one or two safeties. More is not better if you cannot write strong essays for each." },
  { match: /essay/i, answer: "I can't write your essay, but I can help you find a story: try the Build my essay questions, then write a rough draft in your own words and ask for feedback." },
  { match: /sat|score/i, answer: "Practice a little every day and review your mistakes. The mistake review matters more than doing extra questions. Take full practice tests under timed conditions every couple of weeks." },
  { match: /deadline/i, answer: "Your deadlines are on the Deadlines page, shown in your own time zone. Reminders come 14, 3 and 1 day before. To add your own, type something like \"add deadline CSS Profile Nov 1\"." },
];
export function offlineAnswer(question: string): string {
  const hit = FAQ.find((f) => f.match.test(question));
  return (
    (hit?.answer ?? "I'm running in basic mode right now, so I can only answer common questions. Try asking about reach and match schools, deadlines, early applications, or the SAT.") +
    "\n\n(Basic mode: Cal's full AI answers are not switched on yet.)"
  );
}
