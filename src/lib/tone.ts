/* Signal colours (design/REDESIGN.md). Plain module so server and client components can both use it. */
export type Tone = "ink" | "brand" | "blue" | "green" | "yellow" | "red" | "band";
/* Skill and score bands: under 50 red, under 75 yellow, else green (design/REDESIGN.md). */
export function bandTone(pct: number): "green" | "yellow" | "red" {
  return pct < 50 ? "red" : pct < 75 ? "yellow" : "green";
}
export const TONE_FILL: Record<Exclude<Tone, "band">, string> = {
  ink: "bg-cal-strong",
  /* Progress toward a goal (skills, word counts): the logo orange, as on the landing's bars. */
  brand: "bg-brand-deep",
  blue: "bg-sky",
  green: "bg-ok-dot",
  yellow: "bg-warn-dot",
  red: "bg-bad-dot",
};
export const TONE_TEXT: Record<"green" | "yellow" | "red" | "blue", string> = {
  green: "text-ok-dark",
  /* warn-ink, not the yellow dot colour: the dot is 1.7:1 on white and fails as text. */
  yellow: "text-warn-ink",
  red: "text-bad-dark",
  blue: "text-sky-text",
};


/*
 * Essays have their own colour, violet, and one scale: a band name for the
 * total out of 100, in the style of published essay graders (NextAdmit's
 * Exceptional to Needs work bands). Part bars stay violet; their length is
 * the score, so no traffic colours mix in.
 */
export function essayBand(total: number): string {
  return total >= 85 ? "Exceptional" : total >= 70 ? "Strong" : total >= 55 ? "Solid" : total >= 40 ? "Developing" : "Needs work";
}
