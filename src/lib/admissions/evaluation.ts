/*
 * Admissions intelligence (issue #56, A3): a deterministic read of the student's whole application.
 *
 * - evaluateProfile: four parts of 25 points each (Academics, Testing, Activities & Honors,
 *   Application Readiness), a total out of 100 and one or two concrete next steps per part.
 * - analyzeActivity: Common App character limits (position 50, organization 100, description 150),
 *   plus whether the description opens with an action and shows a number.
 * - checkNarrativeCohesion: one sentence on how the intended major, activities, honors and essay
 *   titles fit together, and what would tie them closer.
 * - buildAdmissionsRoadmap: six ordered stages with done flags and a link to the next step.
 *
 * None of this is a chance of admission: it measures how complete and specific the application is
 * against what the student has entered. Pure functions, no database, so the same input always
 * gives the same answer (tests/unit/evaluation.test.ts).
 */

import { en } from "@/messages/en";

/* ---------- inputs ---------- */

export type ActivityInput = {
  title: string;
  role?: string | null;
  organization?: string | null;
  description?: string | null;
  hoursPerWeek?: number | null;
  weeksPerYear?: number | null;
};

export type HonorInput = {
  title: string;
  level?: string | null;
};

export type EvaluationInput = {
  gpaNormalized4?: number | null;
  curriculum?: string | null;
  intendedMajor?: string | null;
  satTakenScore?: number | null;
  satStatus?: string | null;
  satTargetScore?: number | null;
  englishTestType?: string | null;
  activities: ActivityInput[];
  honors: HonorInput[];
  /** Colleges on the student's list. */
  listCount: number;
  /** List entries with an application round picked. */
  roundsPicked: number;
  /** Essays with any words written. */
  essaysStarted: number;
  /** Applications started (checklists created). */
  applicationsStarted: number;
  /** Checklist items across every application. */
  checklistDone: number;
  checklistTotal: number;
};

/* ---------- Common App limits and the activity checker ---------- */

export const COMMON_APP_LIMITS = { role: 50, organization: 100, description: 150 } as const;

type LimitField = keyof typeof COMMON_APP_LIMITS;

export type FieldCount = { used: number; limit: number; over: boolean };

export type ActivityAnalysis = {
  counts: Record<LimitField, FieldCount>;
  overLimit: LimitField[];
  hasActionVerb: boolean;
  hasNumber: boolean;
  /** Within every limit, starts with an action and shows a number. */
  strong: boolean;
  tips: string[];
};

const ACTION_VERBS = new Set([
  "achieved", "analyzed", "built", "captained", "championed", "coached", "competed", "composed",
  "conducted", "coordinated", "created", "designed", "developed", "directed", "earned", "edited",
  "established", "expanded", "founded", "grew", "guided", "hosted", "improved", "increased",
  "initiated", "invented", "launched", "led", "managed", "mentored", "organized", "organised",
  "performed", "planned", "presented", "produced", "programmed", "published", "raised", "ran",
  "recruited", "represented", "researched", "restored", "started", "taught", "trained",
  "translated", "tutored", "volunteered", "won", "wrote", "build", "coach", "create", "design",
  "develop", "direct", "lead", "manage", "mentor", "organize", "organise", "plan", "run", "teach",
  "train", "tutor", "write", "volunteer",
]);

const NUMBER_WORDS =
  /\b(two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty|forty|fifty|hundred|hundreds|thousand|thousands|dozen|dozens)\b/i;

function words(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z']+/)
    .filter(Boolean);
}

/** True when the first word of the text, or of any clause after ; or ., is an action verb. */
export function startsWithAction(text: string): boolean {
  return text
    .split(/[.;:]/)
    .map((part) => words(part)[0])
    .some((w) => w !== undefined && ACTION_VERBS.has(w));
}

export function hasQuantity(text: string): boolean {
  return /\d/.test(text) || NUMBER_WORDS.test(text);
}

export function analyzeActivity(act: ActivityInput): ActivityAnalysis {
  const len = (s: string | null | undefined) => (s ?? "").trim().length;
  const counts = Object.fromEntries(
    (Object.keys(COMMON_APP_LIMITS) as LimitField[]).map((f) => {
      const used = len(act[f]);
      return [f, { used, limit: COMMON_APP_LIMITS[f], over: used > COMMON_APP_LIMITS[f] }];
    }),
  ) as Record<LimitField, FieldCount>;
  const overLimit = (Object.keys(counts) as LimitField[]).filter((f) => counts[f].over);

  const description = (act.description ?? "").trim();
  const hasActionVerb = description.length > 0 && startsWithAction(description);
  const hasNumber = description.length > 0 && hasQuantity(description);

  const tips: string[] = [];
  const label: Record<LimitField, string> = { role: "Position", organization: "Organization", description: "Description" };
  for (const f of overLimit) {
    tips.push(`${label[f]} is ${counts[f].used - counts[f].limit} characters over the Common App limit of ${counts[f].limit}.`);
  }
  if (!description) {
    tips.push("Add a description: what you did and what came of it, in up to 150 characters.");
  } else {
    if (!hasActionVerb) tips.push("Start the description with what you did, like “Led”, “Built” or “Taught”.");
    if (!hasNumber) tips.push("Add a number that shows the result, like people reached, money raised or hours given.");
  }
  if (!act.role?.trim()) tips.push("Add your position, so readers see what you were responsible for.");

  return {
    counts,
    overLimit,
    hasActionVerb,
    hasNumber,
    strong: overLimit.length === 0 && hasActionVerb && hasNumber,
    tips,
  };
}

/* ---------- the four-part evaluation ---------- */

export type DimensionId = "academics" | "testing" | "activities" | "readiness";

export type Dimension = {
  id: DimensionId;
  label: string;
  score: number;
  max: 25;
  /** False when the student has entered nothing this part can read. */
  hasData: boolean;
  tips: string[];
};

export type ProfileEvaluation = {
  total: number;
  max: 100;
  dimensions: Dimension[];
  disclaimer: string;
};

const clamp01 = (n: number) => (Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : 0);
const finiteOrNull = (n: number | null | undefined): number | null =>
  typeof n === "number" && Number.isFinite(n) ? n : null;
const nonNeg = (n: number | null | undefined): number =>
  typeof n === "number" && Number.isFinite(n) ? Math.max(0, n) : 0;

function academics(input: EvaluationInput): Dimension {
  const tips: string[] = [];
  let score = 0;
  const gpa = finiteOrNull(input.gpaNormalized4);
  if (gpa == null) {
    tips.push("Add your GPA and grading scale so this part can be read.");
  } else {
    // 2.0 to 4.0 on the normalized scale maps to 0 to 20 points
    score += Math.round(clamp01((gpa - 2) / 2) * 20);
    if (gpa < 3.5) tips.push("Strong grades in your final years matter most. Note any upward trend on your profile.");
  }
  if (input.curriculum?.trim()) score += 5;
  else tips.push("Add your curriculum (for example IB, A-levels or a national system), so colleges read your grades in context.");
  return { id: "academics", label: "Academics", score, max: 25, hasData: gpa != null || Boolean(input.curriculum?.trim()), tips: tips.slice(0, 2) };
}

function testing(input: EvaluationInput): Dimension {
  const tips: string[] = [];
  let score = 0;
  const sat = finiteOrNull(input.satTakenScore);
  const satTarget = finiteOrNull(input.satTargetScore);
  if (sat != null && sat > 0) {
    // 1000 to 1550 maps to 0 to 20 points
    score += Math.round(clamp01((sat - 1000) / 550) * 20);
    if (satTarget != null && satTarget > sat) {
      tips.push(`Your target is ${satTarget}. Timed practice tests close the gap fastest.`);
    }
  } else if (input.satStatus === "BOOKED") {
    score += 5;
    tips.push("Your SAT is booked. Take a full practice test first to see where you stand.");
  } else {
    tips.push("Add an SAT score or book a test date. Many colleges are test-optional, but a strong score still helps.");
  }
  const english = input.englishTestType && input.englishTestType !== "NONE";
  if (english) score += 5;
  else tips.push("Add an English test (IELTS, TOEFL or Duolingo) or note a waiver; most colleges ask international students.");
  return { id: "testing", label: "Testing", score, max: 25, hasData: Boolean((sat && sat > 0) || input.satStatus || english), tips: tips.slice(0, 2) };
}

function activitiesAndHonors(input: EvaluationInput): Dimension {
  const tips: string[] = [];
  const acts = input.activities;
  const strong = acts.filter((a) => analyzeActivity(a).strong).length;
  const countPts = Math.min(acts.length, 8); // up to 8
  const qualityPts = acts.length ? Math.round((strong / acts.length) * 7) : 0; // up to 7
  const honorPts = Math.min(input.honors.length, 5) * 2; // up to 10
  const score = countPts + qualityPts + honorPts;

  if (acts.length === 0) tips.push("Add your activities. The Common App has room for 10.");
  else if (strong < acts.length) tips.push(`${acts.length - strong} of ${acts.length} activity descriptions could start with an action and show a number.`);
  if (acts.length > 0 && acts.length < 6) tips.push("Add more activities: clubs, jobs, family duties and personal projects all count.");
  if (input.honors.length === 0) tips.push("Add honors or awards, from school prizes to national competitions. The Common App has room for 5.");
  return { id: "activities", label: "Activities & Honors", score, max: 25, hasData: acts.length + input.honors.length > 0, tips: tips.slice(0, 2) };
}

function readiness(input: EvaluationInput): Dimension {
  const tips: string[] = [];
  const listCount = nonNeg(input.listCount);
  const roundsPicked = nonNeg(input.roundsPicked);
  const essaysStarted = nonNeg(input.essaysStarted);
  const applicationsStarted = nonNeg(input.applicationsStarted);
  const checklistTotal = nonNeg(input.checklistTotal);
  const checklistDone = Math.min(checklistTotal, nonNeg(input.checklistDone));

  const listPts = (Math.min(listCount, 8) / 8) * 6;
  const roundPts = listCount ? (Math.min(roundsPicked, listCount) / listCount) * 6 : 0;
  const essayPts = (Math.min(essaysStarted, 3) / 3) * 6;
  const checklistPts = checklistTotal ? (checklistDone / checklistTotal) * 7 : 0;
  const score = Math.round(listPts + roundPts + essayPts + checklistPts);

  if (listCount < 8) tips.push(`Add ${8 - listCount} more ${8 - listCount === 1 ? "college" : "colleges"} to your list, with reach, match and safety choices.`);
  else if (roundsPicked < listCount) tips.push(`Pick an application round for ${listCount - roundsPicked} more ${listCount - roundsPicked === 1 ? "college" : "colleges"} so your deadlines are set.`);
  if (essaysStarted === 0) tips.push("Start your personal essay; it takes the longest.");
  else if (applicationsStarted === 0) tips.push("Start an application to get its checklist.");
  return {
    id: "readiness",
    label: "Application Readiness",
    score,
    max: 25,
    hasData: listCount + essaysStarted + applicationsStarted > 0,
    tips: tips.slice(0, 2),
  };
}

export function evaluateProfile(input: EvaluationInput): ProfileEvaluation {
  const dimensions = [academics(input), testing(input), activitiesAndHonors(input), readiness(input)].map((d) => ({
    ...d,
    score: Number.isFinite(d.score) ? Math.max(0, Math.min(25, d.score)) : 0,
  }));
  return {
    total: dimensions.reduce((s, d) => s + d.score, 0),
    max: 100,
    dimensions,
    disclaimer: en.brand.nonAdmissionDisclaimer,
  };
}

/* ---------- narrative check ---------- */

export type Theme = "STEM" | "Business" | "Arts" | "Humanities" | "Health" | "Service" | "Sports";

const THEME_WORDS: Record<Theme, string[]> = {
  STEM: ["math", "physics", "chemistry", "robot", "code", "coding", "program", "software", "computer", "engineer", "science", "research", "olympiad", "data", "ai", "app", "hackathon", "astronomy", "stem"],
  Business: ["business", "econom", "finance", "entrepreneur", "startup", "marketing", "invest", "accounting", "deca", "sales", "management"],
  Arts: ["art", "music", "theatre", "theater", "film", "design", "paint", "dance", "photo", "choir", "orchestra", "band", "drawing", "architecture"],
  Humanities: ["history", "debate", "model un", "mun", "writing", "writer", "journal", "newspaper", "literature", "philosophy", "language", "poetry", "politic", "law", "english", "international relations"],
  Health: ["medic", "health", "hospital", "biology", "clinic", "nurs", "pharma", "psychology", "neuro", "first aid", "red crescent", "red cross"],
  Service: ["volunteer", "community", "charity", "ngo", "tutor", "fundrais", "mentor", "orphan", "shelter", "service"],
  Sports: ["sport", "team", "football", "soccer", "basketball", "swim", "athlet", "tennis", "volleyball", "chess", "running", "martial", "wrestling", "boxing", "cricket"],
};

const THEME_PHRASE: Record<Theme, string> = {
  STEM: "science and technology",
  Business: "business and economics",
  Arts: "the arts",
  Humanities: "writing, debate and the humanities",
  Health: "health and medicine",
  Service: "service to others",
  Sports: "sport and competition",
};

const EXACT_THEME_WORDS = new Set(["math", "band", "art", "code", "data", "sales", "team", "sport", "film", "law"]);

function themeWordRegex(w: string): RegExp {
  const escaped = w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  if (w === "invest") return /\binvest(?:s|ed|ing|ment|ments|or|ors)?\b/;
  if (w.length <= 3 || EXACT_THEME_WORDS.has(w)) return new RegExp(`\\b${escaped}\\b`);
  return new RegExp(`\\b${escaped}`);
}

const THEME_REGEXES: Record<Theme, RegExp[]> = Object.fromEntries(
  (Object.keys(THEME_WORDS) as Theme[]).map((theme) => [theme, THEME_WORDS[theme].map(themeWordRegex)]),
) as Record<Theme, RegExp[]>;

export function themesOf(text: string): Theme[] {
  const t = ` ${text.toLowerCase()} `;
  return (Object.keys(THEME_REGEXES) as Theme[]).filter((theme) =>
    THEME_REGEXES[theme].some((re) => re.test(t)),
  );
}

export type NarrativeInput = {
  intendedMajor?: string | null;
  activities: ActivityInput[];
  honors: HonorInput[];
  /** Essay titles only; essay text is never read here. */
  essayTitles: string[];
};

export type NarrativeCheck = {
  /** "strong": most pieces point to the major; "some": a few do; "thin": none do; "unknown": too little to read. */
  cohesion: "strong" | "some" | "thin" | "unknown";
  summary: string;
  majorThemes: Theme[];
  topTheme: Theme | null;
  /** Activities and honors that point to the major's theme, of all entered. */
  aligned: number;
  pieces: number;
  tips: string[];
};

export function checkNarrativeCohesion(input: NarrativeInput): NarrativeCheck {
  const major = input.intendedMajor?.trim() || null;
  const majorThemes = major ? themesOf(major) : [];
  const pieces = [
    ...input.activities.map((a) => [a.title, a.role, a.organization, a.description].filter(Boolean).join(" ")),
    ...input.honors.map((h) => h.title),
  ];

  const tally = new Map<Theme, number>();
  for (const p of pieces) for (const th of themesOf(p)) tally.set(th, (tally.get(th) ?? 0) + 1);
  const topTheme = [...tally.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0] ?? null;
  const aligned = majorThemes.length ? pieces.filter((p) => themesOf(p).some((t) => majorThemes.includes(t))).length : 0;
  const essayAligned = majorThemes.length ? input.essayTitles.filter((t) => themesOf(t).some((x) => majorThemes.includes(x))).length : 0;

  const tips: string[] = [];
  if (!major) tips.push("Add an intended major, even a rough one, so your application can point somewhere.");
  if (pieces.length < 3) tips.push("Add 3 activities to unlock your narrative review.");

  if (!major || pieces.length < 3) {
    return {
      cohesion: "unknown",
      summary: major
        ? `You plan to study ${major}. Add a few activities and honors to see how they fit.`
        : "Add an intended major and a few activities to see the story your application tells.",
      majorThemes,
      topTheme,
      aligned,
      pieces: pieces.length,
      tips,
    };
  }

  const share = aligned / pieces.length;
  const cohesion = share >= 0.5 ? "strong" : aligned > 0 ? "some" : "thin";
  const focus = topTheme ? THEME_PHRASE[topTheme] : "a range of interests";
  const summary =
    cohesion === "strong"
      ? `A future ${major} student whose activities show it: ${aligned} of ${pieces.length} point to the same interest.`
      : cohesion === "some"
        ? `A future ${major} student with a wide range: ${aligned} of ${pieces.length} activities and honors connect to the major, and the most common thread is ${focus}.`
        : `A future ${major} student whose activities centre on ${focus}, with none yet tied to the major.`;

  if (cohesion !== "strong") {
    tips.push(
      majorThemes.length === 0
        ? `Say in your descriptions how each activity connects to ${major}.`
        : `Show your interest in ${major} through one sustained project, course or competition, and describe it first.`,
    );
  }
  if (input.essayTitles.length === 0) tips.push("When you start your essays, let at least one show why this subject matters to you.");
  else if (majorThemes.length && essayAligned === 0 && cohesion !== "strong") tips.push("None of your essay titles mention your subject yet; one supplement is a natural place for it.");

  return { cohesion, summary, majorThemes, topTheme, aligned, pieces: pieces.length, tips: tips.slice(0, 2) };
}

/* ---------- roadmap ---------- */

export type RoadmapStage = {
  id: "profile" | "testing" | "activities" | "list" | "rounds" | "applications";
  title: string;
  line: string;
  done: boolean;
  href: string;
};

export type AdmissionsRoadmap = {
  stages: RoadmapStage[];
  doneCount: number;
  next: RoadmapStage | null;
};

export function buildAdmissionsRoadmap(input: EvaluationInput & { country?: string | null }): AdmissionsRoadmap {
  const hasEnglish = Boolean(input.englishTestType && input.englishTestType !== "NONE");
  const hasSat = Boolean(input.satTakenScore) || input.satStatus === "BOOKED";
  const stages: RoadmapStage[] = [
    {
      id: "profile",
      title: "Set up your profile",
      line: "GPA, curriculum and intended major",
      done: input.gpaNormalized4 != null && Boolean(input.intendedMajor?.trim()),
      href: "/profile",
    },
    {
      id: "testing",
      title: "Plan your tests",
      line: "An SAT score or date, and an English test",
      done: hasSat && hasEnglish,
      href: hasSat ? "/profile" : "/sat",
    },
    {
      id: "activities",
      title: "Add activities and honors",
      line: "At least 3 activities and 1 honor",
      done: input.activities.length >= 3 && input.honors.length >= 1,
      href: "/profile",
    },
    {
      id: "list",
      title: "Build your college list",
      line: "6 or more colleges across reach, match and safety",
      done: input.listCount >= 6,
      href: "/colleges/explore",
    },
    {
      id: "rounds",
      title: "Pick your rounds",
      line: "A round, and so a deadline, for every college",
      done: input.listCount > 0 && input.roundsPicked >= input.listCount,
      href: "/colleges/list",
    },
    {
      id: "applications",
      title: "Start applications and essays",
      line: "A checklist and your personal essay under way",
      done: input.applicationsStarted > 0 && input.essaysStarted > 0,
      href: input.applicationsStarted > 0 ? "/essays" : "/applications",
    },
  ];
  return { stages, doneCount: stages.filter((s) => s.done).length, next: stages.find((s) => !s.done) ?? null };
}
