import { countWords } from "./text";

export type FeedbackGroup = "Story" | "Structure" | "Voice" | "Polish";
export type FeedbackComment = {
  group: FeedbackGroup;
  /** An observation or a question for the student, never replacement text. */
  note: string;
};
export type FeedbackResult = {
  summary: string;
  comments: FeedbackComment[];
};

const FILLER = ["very", "really", "just", "actually", "basically", "literally", "totally"];
const CLICHES = [
  "since i was young",
  "ever since i was a child",
  "passion for",
  "make a difference",
  "changed my life",
  "step out of my comfort zone",
  "think outside the box",
  "hard work pays off",
];

function sentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Rule-based checks used when Cal (the AI model) is unavailable or as a
 * baseline. It only points at things and asks questions: it never produces
 * replacement sentences, so it can never write the essay for the student.
 */
export function localFeedback(
  content: string,
  opts: { wordLimit?: number | null } = {},
): FeedbackResult {
  const words = countWords(content);
  const comments: FeedbackComment[] = [];
  if (words < 40) {
    return {
      summary: "There is not enough text yet for useful feedback. Write a first draft, even a rough one, then come back.",
      comments: [{ group: "Story", note: "Start by writing what happened, in your own words, in a few sentences." }],
    };
  }

  const sents = sentences(content);
  const lower = content.toLowerCase();
  const paragraphs = content.split(/\n\s*\n/).filter((p) => p.trim()).length;

  // Story
  const firstPerson = (lower.match(/\bi\b|\bmy\b|\bme\b/g) ?? []).length;
  if (firstPerson / words < 0.02) {
    comments.push({ group: "Story", note: "Few first-person words. Where are you in this story, and what did you think or feel at the key moment?" });
  }
  const digits = (content.match(/\d/g) ?? []).length;
  const properNouns = (content.match(/(?<=[a-z,;] )[A-Z][a-z]+/g) ?? []).length;
  if (digits + properNouns < 2) {
    comments.push({ group: "Story", note: "Very few concrete details (names, numbers, places). Which one specific scene could you slow down and show?" });
  }
  const found = CLICHES.filter((c) => lower.includes(c));
  if (found.length) {
    comments.push({ group: "Story", note: `Phrases many essays use: "${found[0]}". What would only you say here?` });
  }

  // Structure
  if (words > 200 && paragraphs < 3) {
    comments.push({ group: "Structure", note: "This reads as one or two big blocks. Where does the story naturally turn, and could a paragraph break mark it?" });
  }
  const firstSentence = sents[0] ?? "";
  if (/^(since|ever since|throughout|in today)/i.test(firstSentence)) {
    comments.push({ group: "Structure", note: "The opening is a general statement. Could the essay begin at a specific moment instead?" });
  }
  const last = sents[sents.length - 1] ?? "";
  if (/in conclusion|to sum up|in summary/i.test(last)) {
    comments.push({ group: "Structure", note: "The ending announces itself as a conclusion. What does the reader understand about you that they did not at the start?" });
  }

  // Voice
  const lens = sents.map((s) => countWords(s));
  const avg = lens.reduce((a, b) => a + b, 0) / Math.max(lens.length, 1);
  if (avg > 28) {
    comments.push({ group: "Voice", note: `Sentences average ${Math.round(avg)} words. Which long ones could be read aloud more easily?` });
  }
  if (lens.length >= 6 && lens.every((l) => Math.abs(l - avg) < 4)) {
    comments.push({ group: "Voice", note: "Sentences are very similar in length. Does the rhythm change where the feeling changes?" });
  }
  const fillerCount = FILLER.reduce(
    (n, w) => n + (lower.match(new RegExp(`\\b${w}\\b`, "g")) ?? []).length,
    0,
  );
  if (fillerCount >= 4) {
    comments.push({ group: "Voice", note: `Words like "very" or "really" appear ${fillerCount} times. Where would a stronger noun or verb do the job?` });
  }

  // Polish
  if (opts.wordLimit && words > opts.wordLimit) {
    comments.push({ group: "Polish", note: `${words - opts.wordLimit} words over the ${opts.wordLimit}-word limit. What can go without losing the main idea?` });
  } else if (opts.wordLimit && words < opts.wordLimit * 0.6) {
    comments.push({ group: "Polish", note: `You have used ${words} of ${opts.wordLimit} words. Is there a scene or reflection you skipped?` });
  }
  if (/ {2,}/.test(content)) {
    comments.push({ group: "Polish", note: "There are double spaces. Some portals flag them." });
  }
  const repeated = sents.find((s, i) => i > 0 && s.toLowerCase() === sents[i - 1].toLowerCase());
  if (repeated) {
    comments.push({ group: "Polish", note: "The same sentence appears twice in a row." });
  }

  if (comments.length === 0) {
    comments.push({ group: "Story", note: "No obvious issues from these checks. Read it aloud once and mark any line you would not say in real life." });
  }
  return {
    summary: `Automatic checks on ${words} words found ${comments.length} thing${comments.length === 1 ? "" : "s"} to look at. These point at places to think about. They never rewrite your essay.`,
    comments,
  };
}
