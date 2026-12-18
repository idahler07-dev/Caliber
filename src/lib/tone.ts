/* Signal colours (design/REDESIGN.md). Plain module so server and client components can both use it. */
export type Tone = "ink" | "blue" | "green" | "yellow" | "red" | "band";
/* Skill and score bands: under 50 red, under 75 yellow, else green (design/REDESIGN.md). */
export function bandTone(pct: number): "green" | "yellow" | "red" {
  return pct < 50 ? "red" : pct < 75 ? "yellow" : "green";
}
export const TONE_FILL: Record<Exclude<Tone, "band">, string> = {
  ink: "bg-cal-strong",
  blue: "bg-sky",
  green: "bg-ok-dot",
  yellow: "bg-warn-dot",
  red: "bg-bad-dot",
};
export const TONE_TEXT: Record<"green" | "yellow" | "red" | "blue", string> = {
  green: "text-ok-dark",
  yellow: "text-warn",
  red: "text-bad-dark",
  blue: "text-sky-text",
};

