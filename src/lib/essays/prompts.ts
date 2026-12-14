export type EssayPlatformKey =
  | "COMMON_APP"
  | "UC"
  | "COALITION"
  | "DIRECT"
  | "OTHER";

export type EssayPreset = {
  id: string;
  platform: EssayPlatformKey;
  title: string;
  prompt: string;
  wordLimit: number;
};

export const PLATFORM_ESSAY_PRESETS: EssayPreset[] = [
  {
    id: "common-app-background",
    platform: "COMMON_APP",
    title: "Common App · Background, identity, or talent",
    prompt:
      "Some students have a background, identity, interest, or talent that is so meaningful they believe their application would be incomplete without it. Share your story.",
    wordLimit: 650,
  },
  {
    id: "common-app-challenge",
    platform: "COMMON_APP",
    title: "Common App · Challenge, setback, or failure",
    prompt:
      "Recount a time when you faced a challenge, setback, or failure. How did it affect you, and what did you learn from the experience?",
    wordLimit: 650,
  },
  {
    id: "common-app-questioned-belief",
    platform: "COMMON_APP",
    title: "Common App · Questioned or challenged a belief",
    prompt:
      "Reflect on a time when you questioned or challenged a belief or idea. What prompted your thinking, and what was the outcome?",
    wordLimit: 650,
  },
  {
    id: "common-app-growth",
    platform: "COMMON_APP",
    title: "Common App · Realization or personal growth",
    prompt:
      "Discuss an accomplishment, event, or realization that sparked a period of personal growth and a new understanding of yourself or others.",
    wordLimit: 650,
  },
  {
    id: "uc-piq-leadership",
    platform: "UC",
    title: "UC PIQ #1 · Leadership experience",
    prompt:
      "Describe an example of your leadership experience in which you have positively influenced others, helped resolve disputes, or contributed to group efforts over time.",
    wordLimit: 350,
  },
  {
    id: "uc-piq-creative",
    platform: "UC",
    title: "UC PIQ #2 · Creative side",
    prompt:
      "Every person has a creative side, and it can be expressed in many ways. Describe how you express your creative side.",
    wordLimit: 350,
  },
  {
    id: "uc-piq-barrier",
    platform: "UC",
    title: "UC PIQ #5 · Significant educational challenge",
    prompt:
      "Describe the most significant challenge you have faced and the steps you have taken to overcome this challenge. How has this challenge affected your academic achievement?",
    wordLimit: 350,
  },
  {
    id: "uc-piq-academic",
    platform: "UC",
    title: "UC PIQ #6 · Favorite academic subject",
    prompt:
      "Think about an academic subject that inspires you. Describe how you have furthered this interest inside and/or outside of the classroom.",
    wordLimit: 350,
  },
  {
    id: "coalition-statement",
    platform: "COALITION",
    title: "Coalition / Direct · Personal essay",
    prompt:
      "Tell a story from your life, describing an experience that either demonstrates your character or helped to shape it.",
    wordLimit: 650,
  },
];

export type SupplementPreset = {
  id: string;
  title: string;
  promptTemplate: (collegeName: string) => string;
  wordLimit: number;
};

export const COLLEGE_SUPPLEMENT_PRESETS: SupplementPreset[] = [
  {
    id: "why-us",
    title: "Why this college & major",
    promptTemplate: (collegeName) =>
      `Why are you interested in attending ${collegeName}, and what academic or community resources will help you pursue your goals there?`,
    wordLimit: 250,
  },
  {
    id: "community",
    title: "Community & perspective",
    promptTemplate: (collegeName) =>
      `How has your community, background, or family shaped who you are, and what perspective will you bring to ${collegeName}?`,
    wordLimit: 250,
  },
  {
    id: "activity",
    title: "Meaningful extracurricular or impact",
    promptTemplate: () =>
      "Briefly elaborate on one of your extracurricular activities, research projects, or work experiences that mattered most to you.",
    wordLimit: 150,
  },
  {
    id: "curiosity",
    title: "Intellectual curiosity or challenge",
    promptTemplate: () =>
      "Tell us about an academic question you explored outside of required classwork or a challenge that changed how you learn.",
    wordLimit: 250,
  },
];

export type EssayTheme =
  | "community"
  | "why_major"
  | "activity"
  | "challenge"
  | "identity"
  | "why_us"
  | "personal_statement"
  | "other";

export function classifyEssayTheme(title: string, prompt: string): EssayTheme {
  const combined = `${title} ${prompt}`.toLowerCase();

  if (
    /personal statement|common app|personal insight|tell a story from your life/.test(
      combined,
    )
  ) {
    return "personal_statement";
  }

  if (
    /community|belong|neighborhood|hometown|peers|culture you grew up|perspective you|contribute to campus/.test(
      combined,
    )
  ) {
    return "community";
  }

  if (
    /why (do you want to attend|are you interested in attending|this college|us)|what attracts you to|programs? at\b|why [a-z][a-z .&-]{2,30}\?/.test(
      combined,
    )
  ) {
    return "why_us";
  }

  if (
    /extracurricular|activity|work experience|job|club|sport|volunteer|impact you made/.test(
      combined,
    )
  ) {
    return "activity";
  }

  if (
    /intended major|field of study|academic interest|why major|subject that inspires|intellectual curiosity/.test(
      combined,
    )
  ) {
    return "why_major";
  }

  if (
    /challenge|obstacle|setback|failure|hardship|barrier|difficult time/.test(
      combined,
    )
  ) {
    return "challenge";
  }

  if (/background|identity|roots|heritage|upbringing|family story/.test(combined)) {
    return "identity";
  }

  return "other";
}

const REUSABLE_THEMES: ReadonlySet<EssayTheme> = new Set([
  "community",
  "why_major",
  "activity",
  "challenge",
  "identity",
]);

const THEME_LABELS: Record<
  "community" | "why_major" | "activity" | "challenge" | "identity",
  { label: string; summaryNoun: string }
> = {
  community: {
    label: "Community & perspective",
    summaryNoun: "community essay",
  },
  why_major: {
    label: "Intended major & intellectual curiosity",
    summaryNoun: "academic interest essay",
  },
  activity: {
    label: "Meaningful extracurricular",
    summaryNoun: "activity essay",
  },
  challenge: {
    label: "Challenge & setback",
    summaryNoun: "challenge essay",
  },
  identity: {
    label: "Background & identity",
    summaryNoun: "identity essay",
  },
};

export type SimilarEssayInput = {
  id: string;
  title: string;
  prompt: string;
  collegeId: string | null;
  collegeName?: string | null;
  wordLimit?: number | null;
};

export type SimilarEssayGroup = {
  theme: "community" | "why_major" | "activity" | "challenge" | "identity";
  label: string;
  summary: string;
  collegeCount: number;
  essays: Array<{
    id: string;
    title: string;
    collegeId: string;
    collegeName: string;
    wordLimit: number | null;
  }>;
};

/**
 * Groups school supplements with reusable themes (excluding school-specific
 * "Why us" essays and platform personal statements) so students see where
 * one strong core story can be adapted across multiple colleges.
 */
export function groupSimilarEssays(
  essays: SimilarEssayInput[],
): SimilarEssayGroup[] {
  const byTheme = new Map<
    SimilarEssayGroup["theme"],
    SimilarEssayGroup["essays"]
  >();

  for (const essay of essays) {
    if (!essay.collegeId) continue;
    const theme = classifyEssayTheme(essay.title, essay.prompt);
    if (!REUSABLE_THEMES.has(theme)) continue;
    const typedTheme = theme as SimilarEssayGroup["theme"];
    const bucket = byTheme.get(typedTheme) ?? [];
    bucket.push({
      id: essay.id,
      title: essay.title,
      collegeId: essay.collegeId,
      collegeName: essay.collegeName || "College",
      wordLimit: essay.wordLimit ?? null,
    });
    byTheme.set(typedTheme, bucket);
  }

  const groups: SimilarEssayGroup[] = [];
  for (const [theme, items] of byTheme.entries()) {
    const distinctColleges = new Set(items.map((item) => item.collegeId));
    if (distinctColleges.size < 2) continue;
    const meta = THEME_LABELS[theme];
    const collegeCount = distinctColleges.size;
    groups.push({
      theme,
      label: meta.label,
      summary: `Your ${meta.summaryNoun} fits ${collegeCount} colleges`,
      collegeCount,
      essays: items,
    });
  }

  return groups.sort((a, b) => b.collegeCount - a.collegeCount);
}
