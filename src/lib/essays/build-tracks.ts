import type { EssayPlatformKey } from "./prompts";

export type BuildTrackId =
  | "roots-identity"
  | "turning-points"
  | "drive-vision";

export type BuildTrackQuestion = {
  id: string;
  beat: string;
  question: string;
  helper: string;
  placeholder: string;
};

export type BuildTrack = {
  id: BuildTrackId;
  title: string;
  subtitle: string;
  bestFor: string;
  questions: [
    BuildTrackQuestion,
    BuildTrackQuestion,
    BuildTrackQuestion,
    BuildTrackQuestion,
    BuildTrackQuestion,
  ];
};

export const BUILD_TRACKS: readonly BuildTrack[] = [
  {
    id: "roots-identity",
    title: "Roots and identity",
    subtitle: "Explore the home, community, tradition, or quiet role that shaped how you move through the world.",
    bestFor: "Common App Prompt #1 · Community & identity supplements",
    questions: [
      {
        id: "scene",
        beat: "Opening moment",
        question: "What everyday detail, place, or object from your home or community feels uniquely yours?",
        helper: "Zoom into one small scene people outside your world might not notice.",
        placeholder: "Saturday mornings meant translating bank letters at our kitchen table...",
      },
      {
        id: "role",
        beat: "Your role",
        question: "What responsibility or role did you carry in that community or family?",
        helper: "Focus on what you actually did, not a label.",
        placeholder: "As the oldest cousin who read English fluently, I became...",
      },
      {
        id: "friction",
        beat: "The tension",
        question: "When did two expectations pull you in opposite directions?",
        helper: "Real essays show honesty about what was hard or confusing.",
        placeholder: "When robotics qualifiers clashed with...",
      },
      {
        id: "shift",
        beat: "What changed",
        question: "How did your view of yourself or your community change over time?",
        helper: "Show what clicked for you after that tension.",
        placeholder: "I stopped seeing translation as a chore and noticed...",
      },
      {
        id: "carry-forward",
        beat: "Looking ahead",
        question: "What habit or perspective from these roots do you still bring into new rooms?",
        helper: "Connect who you were then to who you will be on a US campus.",
        placeholder: "In lab teams and student groups now, I am always the person who...",
      },
    ],
  },
  {
    id: "turning-points",
    title: "Turning points",
    subtitle: "Trace a setback, mistake, or unexpected shift that forced you to rethink how you solve problems.",
    bestFor: "Common App Prompts #2, #3, #5 · Challenge supplements",
    questions: [
      {
        id: "before",
        beat: "Before the turn",
        question: "What did you assume or expect right before things went sideways?",
        helper: "Admissions readers care about the gap between expectation and reality.",
        placeholder: "I thought organizing the regional debate tournament only needed...",
      },
      {
        id: "moment",
        beat: "The setback or realization",
        question: "What happened at the exact moment you realized your plan wasn't working?",
        helper: "Describe one concrete moment instead of summarizing months.",
        placeholder: "Twenty minutes before round one, half the schools still had no...",
      },
      {
        id: "action",
        beat: "Your response",
        question: "What unglamorous step did you take next in your own hands?",
        helper: "Small, specific choices say more than dramatic speeches.",
        placeholder: "Instead of waiting for a faculty sponsor, I...",
      },
      {
        id: "lesson",
        beat: "What changed",
        question: "What belief or habit changed inside you because of that experience?",
        helper: "Contrast how you think today with how you started.",
        placeholder: "Failure taught me to ask better questions earlier rather than...",
      },
      {
        id: "evidence",
        beat: "Afterward",
        question: "Where have you acted differently since that turning point?",
        helper: "Give one later example proving the change stuck.",
        placeholder: "The next semester, when our science club ran low on supplies...",
      },
    ],
  },
  {
    id: "drive-vision",
    title: "Drive and vision",
    subtitle: "Follow a question you couldn't stop chasing—and how curiosity turned into action.",
    bestFor: "Common App Prompts #6, #7 · Academic interest & UC PIQ #6",
    questions: [
      {
        id: "spark",
        beat: "The first question",
        question: "What puzzle, problem, or contradiction first got stuck in your head?",
        helper: "Point to a genuine moment of curiosity, even if small.",
        placeholder: "Our town lost power three nights in a row and I kept wondering why...",
      },
      {
        id: "digging",
        beat: "Going deeper",
        question: "What did you read, build, test, or ask outside class to understand it better?",
        helper: "Show initiative with whatever resources you had.",
        placeholder: "I started tracking outage logs in a spreadsheet and reading...",
      },
      {
        id: "wall",
        beat: "Hitting a limit",
        question: "Where did your first approach fall short or surprise you?",
        helper: "Real curiosity hits dead ends and adapts.",
        placeholder: "My simple model missed the heat spike completely until...",
      },
      {
        id: "output",
        beat: "Making it real",
        question: "What did you share, build, or change for someone else because of this curiosity?",
        helper: "Tie ideas back to people or craft.",
        placeholder: "With two classmates, we tested a low-cost sensor for...",
      },
      {
        id: "future",
        beat: "Next questions",
        question: "What big question do you want to keep investigating in college and beyond?",
        helper: "Keep it honest and open-ended, not a generic career resume.",
        placeholder: "I want to learn how grid engineering and local policy...",
      },
    ],
  },
];

export type OutlineBeat = {
  heading: string;
  studentNotes: string;
  guidingPrompt: string;
};

export type AssembledOutline = {
  trackTitle: string;
  title: string;
  prompt: string;
  platform: EssayPlatformKey;
  wordLimit: number;
  beats: OutlineBeat[];
  htmlContent: string;
};

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const DEFAULT_PLATFORM_META: Record<
  EssayPlatformKey,
  { title: string; prompt: string; wordLimit: number }
> = {
  COMMON_APP: {
    title: "Common App Personal Statement",
    prompt:
      "Share an experience, identity, or realization that shows how you think and what matters to you.",
    wordLimit: 650,
  },
  UC: {
    title: "UC Personal Insight Question",
    prompt:
      "Describe an experience that shaped your leadership, creativity, curiosity, or growth.",
    wordLimit: 350,
  },
  COALITION: {
    title: "Coalition Personal Essay",
    prompt:
      "Tell a story from your life that demonstrates your character or helped shape how you see the world.",
    wordLimit: 650,
  },
  DIRECT: {
    title: "Personal Statement",
    prompt:
      "Tell a story from your life that illustrates how you learn and what you value.",
    wordLimit: 500,
  },
  OTHER: {
    title: "Personal Essay Draft",
    prompt: "Describe an authentic story and what it changed for you.",
    wordLimit: 500,
  },
};

/**
 * Turns ONLY the student's reflection answers into a clean 4-beat structural
 * outline. Caliber never writes essay prose for the student.
 */
export function assembleStoryOutline({
  trackId,
  answers,
  targetPlatform = "COMMON_APP",
  customTitle,
  customPrompt,
  wordLimit,
}: {
  trackId: BuildTrackId;
  answers: Record<string, string>;
  targetPlatform?: EssayPlatformKey;
  customTitle?: string;
  customPrompt?: string;
  wordLimit?: number | null;
}): AssembledOutline {
  const track =
    BUILD_TRACKS.find((t) => t.id === trackId) ?? BUILD_TRACKS[0];

  const cleaned = track.questions.map((q) => ({
    question: q,
    text: (answers[q.id] ?? "").trim(),
  }));

  const q1 = cleaned[0];
  const q2 = cleaned[1];
  const q3 = cleaned[2];
  const q4 = cleaned[3];
  const q5 = cleaned[4];

  const beats: OutlineBeat[] = [
    {
      heading: `1. ${q1.question.beat}`,
      studentNotes: q1.text || "[Add your opening scene in your own words]",
      guidingPrompt: q1.question.helper,
    },
    {
      heading: `2. ${q2.question.beat} & ${q3.question.beat.toLowerCase()}`,
      studentNotes: [q2.text, q3.text].filter(Boolean).join("\n\n") ||
        "[Describe what you did and where the tension showed up]",
      guidingPrompt: q3.question.helper,
    },
    {
      heading: `3. ${q4.question.beat}`,
      studentNotes: q4.text || "[Explain what changed in how you see things]",
      guidingPrompt: q4.question.helper,
    },
    {
      heading: `4. ${q5.question.beat}`,
      studentNotes: q5.text || "[Show how you carry this forward today]",
      guidingPrompt: q5.question.helper,
    },
  ];

  const meta = DEFAULT_PLATFORM_META[targetPlatform] ?? DEFAULT_PLATFORM_META.COMMON_APP;
  const resolvedLimit =
    typeof wordLimit === "number" && wordLimit > 0 ? wordLimit : meta.wordLimit;

  const htmlBlocks = beats.map((beat) => {
    const paragraphs = beat.studentNotes
      .split(/\n+/)
      .filter(Boolean)
      .map((p) => `<p>${escapeHtml(p)}</p>`)
      .join("");
    return `<p><strong>${escapeHtml(beat.heading)}</strong></p>${paragraphs}<p><em>Check: ${escapeHtml(beat.guidingPrompt)}</em></p>`;
  });

  return {
    trackTitle: track.title,
    title: customTitle?.trim() || `${meta.title} · ${track.title}`,
    prompt: customPrompt?.trim() || meta.prompt,
    platform: targetPlatform,
    wordLimit: resolvedLimit,
    beats,
    htmlContent: htmlBlocks.join(""),
  };
}
