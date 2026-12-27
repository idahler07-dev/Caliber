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
  const wordLimit =
    opts.wordLimit != null && Number.isFinite(opts.wordLimit) && opts.wordLimit > 0 ? opts.wordLimit : null;
  if (wordLimit && words > wordLimit) {
    comments.push({ group: "Polish", note: `${words - wordLimit} words over the ${wordLimit}-word limit. What can go without losing the main idea?` });
  } else if (wordLimit && words < wordLimit * 0.6) {
    comments.push({ group: "Polish", note: `You have used ${words} of ${wordLimit} words. Is there a scene or reflection you skipped?` });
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

/* ------------------------------------------------------------------ *
 * Essay types and the 0 to 100 rubric score (issue #57).
 * Same promise as localFeedback: it scores and asks questions, and it
 * never writes or rewrites a sentence for the student.
 * ------------------------------------------------------------------ */

export const ESSAY_TYPES = [
  "Personal Statement",
  "Why Us",
  "Why Major",
  "Community",
  "Extracurricular",
  "Challenge",
] as const;
export type EssayType = (typeof ESSAY_TYPES)[number];

export type RubricDimension = { name: string; score: number; max: number; tip: string };
export type RubricResult = {
  total: number;
  dimensions: RubricDimension[];
  strengths: string[];
  priorities: string[];
};

/** Best guess at the essay type from its title and prompt; the student can change it. */
export function inferEssayType(title: string, prompt: string): EssayType {
  const t = `${title} ${prompt}`.toLowerCase();
  const isWhySchoolTitle = /^[Ww]hy\s+(?!not\b|me\b|fail\b|try\b|care\b|wait\b|stop\b|now\b|here\b|then\b|this\b|that\b|Not\b|Me\b|Fail\b|Try\b|Care\b|Wait\b|Stop\b|Now\b|Here\b|Then\b|This\b|That\b)[A-Z][a-zA-Z&.-]*(?:\s+[A-Z][a-zA-Z&.-]*)*\??$/.test(title.trim());
  if (isWhySchoolTitle || /\bwhy (us|this (college|university|school))\b|why do you want to (attend|go to|study at)|what (draws|attracts) you to|why are you interested in (attending|our)/.test(t)) return "Why Us";
  if (/\b(intended )?major\b|academic interests?|field of study|area of study|what (do|would) you (want|plan|like) to study/.test(t)) return "Why Major";
  if (/\bcommunit(y|ies)\b|\bbelong|diversity|identity|background/.test(t)) return "Community";
  if (/extracurricular|\bactivit(y|ies)\b|work experience|leadership/.test(t)) return "Extracurricular";
  if (/challenge|setback|failure|obstacle|adversity|problem you/.test(t)) return "Challenge";
  return "Personal Statement";
}

/** What "answering the prompt" looks like for each type: signals counted, and the question asked when they are thin. */
const TYPE_FIT: Record<EssayType, { signals: RegExp[]; ask: string; good: string }> = {
  "Personal Statement": {
    signals: [/\bi\b/, /\bmy\b/, /\b(myself|who i am|what i value|i care)\b/, /\b(realized|learned|understood)\b/, /\b(i used to|now i|i now)\b/, /\b(family|home|friend|sister|brother|mother|father|parent|grand(ma|pa|mother|father)|neighbo)/],
    ask: "Where does the reader learn something about you that is not on your activity list?",
    good: "It tells the reader who you are, not only what you did.",
  },
  "Why Us": {
    signals: [/\b(course|class|seminar)s?\b/, /\bprofessor|faculty\b/, /\b(lab|center|institute|program)s?\b/, /\b(club|team|tradition)s?\b/, /\bcampus\b/, /\byour\b/, /\bcurriculum|research\b/],
    ask: "Which classes, programs, people or places could only be named at this college, and how would you use them?",
    good: "It names specific things at this college and how you would use them.",
  },
  "Why Major": {
    signals: [/\bmajor\b/, /\b(study|studying)\b/, /\b(field|subject)\b/, /\bresearch\b/, /\b(project|experiment)s?\b/, /\b(curious|question|problem)s?\b/, /\b(career|future)\b/],
    ask: "What first made you curious about this field, and what question do you want to work on next?",
    good: "It shows where your interest in the field came from and where it is going.",
  },
  Community: {
    signals: [/\bcommunit(y|ies)\b/, /\b(we|our|us)\b/, /\b(group|team|neighbou?rhood|village|culture)\b/, /\bpeople\b/, /\b(belong|together)\b/, /\b(role|contribut|helped|organized)/],
    ask: "Who is in this community, what is your role in it, and what did you give or change?",
    good: "It shows a real community and your place in it.",
  },
  Extracurricular: {
    signals: [/\b(led|started|founded|organized|built|ran|coached|taught)\b/, /\b(practice|rehearsal|training)s?\b/, /\b(hours?|weeks?|every)\b/, /\b(team|club|members?)\b/, /\b(role|responsib)/, /\d/],
    ask: "What did you do yourself, how often, and what changed because of it?",
    good: "It shows what you did yourself and what changed because of it.",
  },
  Challenge: {
    signals: [/\b(challeng|difficult|hard|struggl)/, /\b(fail|failed|setback|mistake|obstacle|lost)\b/, /\b(tried|decided|kept)\b/, /\b(learned|changed|grew)\b/, /\b(now|since then|next time|today)\b/, /\bbecause\b/],
    ask: "What did you do after the setback, and what do you do differently now?",
    good: "It moves from the setback to what you did and what changed.",
  },
};

const SENSORY = /\b(saw|see|heard|hear|smell(ed)?|tast(e|ed)|touch(ed)?|felt|cold|warm|bright|dark|loud|quiet|rough|soft)\b/g;
const REFLECT = /\b(realized|realised|learned|learnt|understand|understood|taught me|i began to|i started to|changed|means to me|meant to me|matters to me|i wonder|i now|now i|i used to|that is when|that's when)\b/g;

const clamp = (n: number, max: number) => Math.max(0, Math.min(max, Math.round(n)));

/**
 * A 0 to 100 rubric score in six parts. Rule based, so it is a guide: it
 * rewards prompt fit, concrete detail and reflection, and every tip is a
 * question for the student, never a sentence to paste in.
 */
export function gradeEssayRubric(
  content: string,
  essayType: EssayType,
  wordLimit?: number | null,
): RubricResult {
  const words = countWords(content);
  const fit = TYPE_FIT[essayType] ?? TYPE_FIT["Personal Statement"];
  if (words < 40) {
    const tip = "Write a rough first draft, a few paragraphs in your own words, then score it again.";
    return {
      total: 0,
      dimensions: [
        { name: "Prompt fit", score: 0, max: 20, tip: fit.ask },
        { name: "Specific detail", score: 0, max: 20, tip },
        { name: "Reflection", score: 0, max: 20, tip },
        { name: "Structure", score: 0, max: 15, tip },
        { name: "Voice", score: 0, max: 15, tip },
        { name: "Length and polish", score: 0, max: 10, tip },
      ],
      strengths: [],
      priorities: [tip],
    };
  }

  const lower = content.toLowerCase();
  const sents = sentences(content);
  const paragraphs = content.split(/\n\s*\n/).filter((p) => p.trim()).length;

  // 1. Prompt fit (20): how many of the type's signals appear.
  const hits = fit.signals.filter((re) => re.test(lower)).length;
  const properNouns = (content.match(/(?<=[a-z,;] )[A-Z][a-z]+/g) ?? []).length;
  const fitBonus = essayType === "Why Us" ? Math.min(2, properNouns / 2) : 0;
  const promptFit = clamp((20 * (hits + fitBonus)) / 5, 20);

  // 2. Specific detail (20): names, numbers, senses and quoted speech per 100 words.
  const digits = (content.match(/\d+/g) ?? []).length;
  const sensory = (lower.match(SENSORY) ?? []).length;
  const quotes = (content.match(/["“”]/g) ?? []).length / 2;
  const concrete = ((digits + properNouns + sensory + quotes) / words) * 100;
  const detail = clamp((20 * concrete) / 4, 20);

  // 3. Reflection (20): thinking words, and whether they reach the last third.
  const reflectCount = (lower.match(REFLECT) ?? []).length;
  const tail = lower.slice(Math.floor(lower.length * 0.66));
  const reflectEnd = (tail.match(REFLECT) ?? []).length > 0;
  const reflection = clamp(Math.min(1, (reflectCount / words) * 100 / 1.5) * 14 + (reflectEnd ? 6 : 0), 20);

  // 4. Structure (15): paragraphs, a specific opening, an ending that does not announce itself.
  const paraScore = words <= 150 ? 6 : paragraphs >= 3 ? 6 : paragraphs === 2 ? 3 : 0;
  const genericOpen = /^(since|ever since|throughout|in today|i have always|from a young age|all my life)/i.test(sents[0] ?? "");
  const announcedEnd = /in conclusion|to sum up|in summary/i.test(sents[sents.length - 1] ?? "");
  const structure = clamp(paraScore + (genericOpen ? 0 : 5) + (announcedEnd ? 0 : 4), 15);

  // 5. Voice (15): first person, few stock phrases, few fillers, varied sentences.
  const firstPerson = (lower.match(/\bi\b|\bmy\b|\bme\b/g) ?? []).length / words;
  const cliches = CLICHES.filter((c) => lower.includes(c)).length;
  const fillers = FILLER.reduce((n, w) => n + (lower.match(new RegExp(`\\b${w}\\b`, "g")) ?? []).length, 0);
  const lens = sents.map((s) => countWords(s));
  const avg = lens.reduce((a, b) => a + b, 0) / Math.max(lens.length, 1);
  const spread = Math.sqrt(lens.reduce((a, l) => a + (l - avg) ** 2, 0) / Math.max(lens.length, 1));
  const voice = clamp(
    Math.min(1, firstPerson / 0.02) * 5 +
      (cliches === 0 ? 4 : cliches === 1 ? 2 : 0) +
      ((fillers / words) * 100 < 1 ? 3 : (fillers / words) * 100 < 2 ? 1.5 : 0) +
      (lens.length >= 4 && spread >= 4 && avg <= 28 ? 3 : lens.length >= 4 && avg <= 28 ? 1.5 : 0),
    15,
  );

  // 6. Length and polish (10).
  const safeLimit = wordLimit != null && Number.isFinite(wordLimit) && wordLimit > 0 ? wordLimit : null;
  let lengthScore: number;
  if (safeLimit) {
    const r = words / safeLimit;
    lengthScore = r > 1 ? 0 : r >= 0.85 ? 6 : r >= 0.6 ? 4 : 2;
  } else {
    lengthScore = words >= 250 ? 6 : words >= 150 ? 4 : 2;
  }
  const repeated = sents.some((s, i) => i > 0 && s.toLowerCase() === sents[i - 1].toLowerCase());
  const polish = clamp(lengthScore + (/ {2,}/.test(content) ? 0 : 2) + (repeated ? 0 : 2), 10);

  const over = safeLimit && words > safeLimit ? words - safeLimit : 0;
  const dimensions: RubricDimension[] = [
    { name: "Prompt fit", score: promptFit, max: 20, tip: promptFit >= 16 ? fit.good : fit.ask },
    {
      name: "Specific detail",
      score: detail,
      max: 20,
      tip: detail >= 16 ? "Names, numbers and scenes make it feel real." : "Which one moment could you slow down: what did you see, hear or say?",
    },
    {
      name: "Reflection",
      score: reflection,
      max: 20,
      tip: reflection >= 16 ? "You say what it means to you, not only what happened." : "What do you understand now that you did not before, and does the ending say it?",
    },
    {
      name: "Structure",
      score: structure,
      max: 15,
      tip:
        structure >= 12
          ? "It opens on something specific and moves in clear steps."
          : genericOpen
            ? "The opening is a general statement. Could it start at a specific moment instead?"
            : announcedEnd
              ? "The ending announces itself as a conclusion. What does the reader know about you now?"
              : "Where does the story turn, and could a paragraph break mark it?",
    },
    {
      name: "Voice",
      score: voice,
      max: 15,
      tip:
        voice >= 12
          ? "It sounds like a person talking, not a template."
          : cliches > 0
            ? "Some phrases appear in many essays. What would only you say there?"
            : "Read it aloud. Which lines would you never say in real life?",
    },
    {
      name: "Length and polish",
      score: polish,
      max: 10,
      tip: over
        ? `${over} words over the ${safeLimit}-word limit. What can go without losing the main idea?`
        : polish >= 8
          ? "Length and spacing look ready."
          : safeLimit
            ? `You have used ${words} of ${safeLimit} words. Is there a scene or a thought you skipped?`
            : "Check the word limit for this prompt and use most of it.",
    },
  ];

  const ratio = (d: RubricDimension) => d.score / d.max;
  const strengths = dimensions.filter((d) => ratio(d) >= 0.8).map((d) => `${d.name}: ${d.tip}`).slice(0, 3);
  const priorities = [...dimensions]
    .filter((d) => ratio(d) < 0.7)
    .sort((a, b) => ratio(a) - ratio(b))
    .slice(0, 3)
    .map((d) => d.tip);
  const total = Math.max(0, Math.min(100, dimensions.reduce((n, d) => n + d.score, 0)));
  return { total, dimensions, strengths, priorities };
}
