/**
 * Essay prompt library (issue: real prompts by platform).
 *
 * Every prompt below is copied word for word from the official page named in
 * its group's `source`, read on SOURCE_CHECKED. Titles are short labels we
 * wrote so students can scan the list; they are not part of the prompt.
 * When a college's prompts for this cycle could not be confirmed on its own
 * site, the college is left out (see COLLEGES_LEFT_OUT) instead of guessed.
 */
import type { EssayType } from "./feedback";

export const PROMPT_CYCLE = "2026–27";
export const SOURCE_CHECKED = "December 15, 2026";

export type PlatformId = "COMMON_APP" | "COALITION" | "UC" | "APPLYTEXAS";
/** Value stored on Essay.platform for each library group. */
export type StoredPlatform = "COMMON_APP" | "UC" | "COALITION" | "DIRECT" | "OTHER";

export type LibraryPrompt = {
  key: string;
  /** Our short label, not part of the official wording. */
  title: string;
  /** Official wording, copied exactly. */
  prompt: string;
  wordLimit: number | null;
  /** Shown when the source gives a range or a soft limit instead of a hard cap. */
  limitNote?: string;
  essayType: EssayType;
  /** Prompts sharing a theme can often reuse one story. */
  theme: string;
};

export type Source = { label: string; url: string; cycle: string };

export type PlatformGroup = {
  id: PlatformId;
  name: string;
  logo: { src: string; width: number; height: number; alt: string; onDark?: boolean };
  /** One line on how many to answer. */
  rule: string;
  source: Source;
  prompts: LibraryPrompt[];
};

export type SupplementSection = { label: string; note?: string; prompts: LibraryPrompt[] };

export type CollegeSupplement = {
  id: string;
  name: string;
  shortName?: string;
  /** Exact College.name values this entry belongs to (seeded and imported names). */
  matchNames: string[];
  appliesVia: string;
  source: Source;
  sections: SupplementSection[];
};

const commonApp: PlatformGroup = {
  id: "COMMON_APP",
  name: "Common App",
  logo: { src: "/brand/platforms/common-app.png", width: 524, height: 217, alt: "Common App logo" },
  rule: "Pick 1 of 7 · up to 650 words",
  source: { label: "commonapp.org", url: "https://www.commonapp.org/apply/essay-prompts", cycle: "2026–2027" },
  prompts: [
    { key: "ca-1", title: "Your background or story", essayType: "Personal Statement", theme: "identity", wordLimit: 650,
      prompt: "Some students have a background, identity, interest, or talent that is so meaningful they believe their application would be incomplete without it. If this sounds like you, then please share your story." },
    { key: "ca-2", title: "Lessons from a setback", essayType: "Challenge", theme: "growth", wordLimit: 650,
      prompt: "The lessons we take from obstacles we encounter can be fundamental to later success. Recount a time when you faced a challenge, setback, or failure. How did it affect you, and what did you learn from the experience?" },
    { key: "ca-3", title: "Questioning a belief", essayType: "Personal Statement", theme: "belief", wordLimit: 650,
      prompt: "Reflect on a time when you questioned or challenged a belief or idea. What prompted your thinking? What was the outcome?" },
    { key: "ca-4", title: "Gratitude that surprised you", essayType: "Personal Statement", theme: "gratitude", wordLimit: 650,
      prompt: "Reflect on something that someone has done for you that has made you happy or thankful in a surprising way. How has this gratitude affected or motivated you?" },
    { key: "ca-5", title: "A moment of growth", essayType: "Personal Statement", theme: "growth", wordLimit: 650,
      prompt: "Discuss an accomplishment, event, or realization that sparked a period of personal growth and a new understanding of yourself or others." },
    { key: "ca-6", title: "What you lose track of time doing", essayType: "Personal Statement", theme: "passion", wordLimit: 650,
      prompt: "Describe a topic, idea, or concept you find so engaging that it makes you lose all track of time. Why does it captivate you? What or who do you turn to when you want to learn more?" },
    { key: "ca-7", title: "Your own topic", essayType: "Personal Statement", theme: "open", wordLimit: 650,
      prompt: "Share an essay on any topic of your choice. It can be one you've already written, one that responds to a different prompt, or one of your own design." },
  ],
};

const coalition: PlatformGroup = {
  id: "COALITION",
  name: "Coalition on Scoir",
  logo: { src: "/brand/platforms/coalition.png", width: 760, height: 216, alt: "Coalition for College logo" },
  rule: "Pick 1 of 6 · about 500 to 650 words",
  source: { label: "coalitionforcollegeaccess.org", url: "https://www.coalitionforcollegeaccess.org/essays", cycle: "current" },
  prompts: [
    { key: "co-1", title: "A story that shows your character", essayType: "Personal Statement", theme: "identity", wordLimit: 650, limitNote: "About 500 to 650 words",
      prompt: "Tell a story from your life, describing an experience that either demonstrates your character or helped to shape it." },
    { key: "co-2", title: "What excites you", essayType: "Personal Statement", theme: "passion", wordLimit: 650, limitNote: "About 500 to 650 words",
      prompt: "What interests or excites you? How does it shape who you are now or who you might become in the future?" },
    { key: "co-3", title: "A positive impact on others", essayType: "Community", theme: "community", wordLimit: 650, limitNote: "About 500 to 650 words",
      prompt: "Describe a time when you had a positive impact on others. What were the challenges? What were the rewards?" },
    { key: "co-4", title: "When a belief was questioned", essayType: "Personal Statement", theme: "belief", wordLimit: 650, limitNote: "About 500 to 650 words",
      prompt: "Has there been a time when an idea or belief of yours was questioned? How did you respond? What did you learn?" },
    { key: "co-5", title: "Success, obstacles and advice", essayType: "Challenge", theme: "growth", wordLimit: 650, limitNote: "About 500 to 650 words",
      prompt: "What success have you achieved or obstacle have you faced? What advice would you give a sibling or friend going through a similar experience?" },
    { key: "co-6", title: "Your own topic", essayType: "Personal Statement", theme: "open", wordLimit: 650, limitNote: "About 500 to 650 words",
      prompt: "Submit an essay on a topic of your choice." },
  ],
};

const uc: PlatformGroup = {
  id: "UC",
  name: "University of California",
  logo: { src: "/brand/platforms/uc.png", width: 320, height: 160, alt: "University of California logo" },
  rule: "Answer 4 of 8 · up to 350 words each",
  source: {
    label: "admission.universityofcalifornia.edu",
    url: "https://admission.universityofcalifornia.edu/how-to-apply/applying-as-a-first-year/personal-insight-questions.html",
    cycle: "current",
  },
  prompts: [
    { key: "uc-1", title: "A leadership experience", essayType: "Extracurricular", theme: "leadership", wordLimit: 350,
      prompt: "Describe an example of your leadership experience in which you have positively influenced others, helped resolve disputes or contributed to group efforts over time." },
    { key: "uc-2", title: "Your creative side", essayType: "Personal Statement", theme: "creativity", wordLimit: 350,
      prompt: "Every person has a creative side, and it can be expressed in many ways: problem solving, original and innovative thinking, and artistically, to name a few. Describe how you express your creative side." },
    { key: "uc-3", title: "Your greatest talent", essayType: "Personal Statement", theme: "passion", wordLimit: 350,
      prompt: "What would you say is your greatest talent or skill? How have you developed and demonstrated that talent over time?" },
    { key: "uc-4", title: "An educational opportunity or barrier", essayType: "Challenge", theme: "growth", wordLimit: 350,
      prompt: "Describe how you have taken advantage of a significant educational opportunity or worked to overcome an educational barrier you have faced." },
    { key: "uc-5", title: "A significant challenge", essayType: "Challenge", theme: "growth", wordLimit: 350,
      prompt: "Describe the most significant challenge you have faced and the steps you have taken to overcome this challenge. How has this challenge affected your academic achievement?" },
    { key: "uc-6", title: "Your favourite subject", essayType: "Why Major", theme: "passion", wordLimit: 350,
      prompt: "Think about an academic subject that inspires you. Describe how you have furthered this interest inside and/or outside of the classroom." },
    { key: "uc-7", title: "Improving your community", essayType: "Community", theme: "community", wordLimit: 350,
      prompt: "What have you done to make your school or your community a better place?" },
    { key: "uc-8", title: "Beyond what we have asked", essayType: "Personal Statement", theme: "open", wordLimit: 350,
      prompt: "Beyond what has already been shared in your application, what do you believe makes you a strong candidate for admissions to the University of California?" },
  ],
};

const applyTexas: PlatformGroup = {
  id: "APPLYTEXAS",
  name: "ApplyTexas",
  logo: { src: "/brand/platforms/applytexas.png", width: 944, height: 175, alt: "ApplyTexas logo", onDark: true },
  rule: "Each school says which topic it wants",
  source: {
    label: "Texas State University admissions",
    url: "https://www.admissions.txst.edu/future-students/admission-essay.html",
    cycle: "current",
  },
  prompts: [
    { key: "tx-a", title: "Topic A: Your story", essayType: "Personal Statement", theme: "identity", wordLimit: null, limitNote: "No limit given; check each school",
      prompt: "Tell us your story. What unique opportunities or challenges have you experienced throughout your high school career that have shaped who you are today?" },
    { key: "tx-b", title: "Topic B: What defines you", essayType: "Personal Statement", theme: "identity", wordLimit: null, limitNote: "No limit given; check each school",
      prompt: "Most students have an identity, an interest, or a talent that defines them in an essential way. Tell us about yourself." },
    { key: "tx-c", title: "Topic C: A ticket in your hand", essayType: "Personal Statement", theme: "open", wordLimit: null, limitNote: "No limit given; check each school",
      prompt: "You've got a ticket in your hand. Where will you go? What will you do? What will happen when you get there?" },
  ],
};

export const PLATFORM_GROUPS: PlatformGroup[] = [commonApp, coalition, uc, applyTexas];

const p = (
  key: string,
  title: string,
  essayType: EssayType,
  theme: string,
  wordLimit: number | null,
  prompt: string,
  limitNote?: string,
): LibraryPrompt => ({ key, title, essayType, theme, wordLimit, prompt, ...(limitNote ? { limitNote } : {}) });

export const COLLEGE_SUPPLEMENTS: CollegeSupplement[] = [
  {
    id: "mit",
    name: "Massachusetts Institute of Technology",
    shortName: "MIT",
    matchNames: ["Massachusetts Institute of Technology"],
    appliesVia: "MIT's own application",
    source: { label: "mitadmissions.org", url: "https://mitadmissions.org/apply/firstyear/essays-activities-academics/", cycle: "2026–2027" },
    sections: [
      {
        label: "Short answer essays",
        note: "MIT asks for about 100 to 200 words each, depending on the question.",
        prompts: [
          p("mit-1", "Field of study", "Why Major", "passion", 200, "What field of study appeals to you the most right now? (Note: Applicants select from a drop-down list.) Reflect on what has led you to this interest.", "About 100 to 200 words"),
          p("mit-2", "Blazing your own trail", "Personal Statement", "growth", 200, "While some reach their goals following well-trodden paths, others blaze their own trails achieving the unexpected. In what ways have you done something different than what was expected in your educational journey?", "About 100 to 200 words"),
          p("mit-3", "Problems you would tackle", "Community", "community", 200, "How have your personal and academic experiences influenced the types of problems you would want to tackle with an MIT education and the impact you aim to make on your community?", "About 100 to 200 words"),
          p("mit-4", "An unexpected challenge", "Challenge", "growth", 200, "How did you manage a situation or challenge that you didn’t expect? What did you learn from it?", "About 100 to 200 words"),
        ],
      },
      {
        label: "Short responses",
        note: "MIT leaves space for 40 to 50 words each.",
        prompts: [
          p("mit-5", "Just for fun", "Personal Statement", "passion", 50, "What do you do just for fun?"),
          p("mit-6", "Someone you admire", "Personal Statement", "identity", 50, "Who is someone you admire, whether you know them personally or look up to them from afar? Tell us why."),
          p("mit-7", "Talk for hours", "Personal Statement", "passion", 50, "What’s a topic, academic or non-academic, that you could talk about for hours?"),
          p("mit-8", "Generalist or specialist", "Personal Statement", "identity", 50, "MIT values both “generalists” with varied interests and “specialists” who focus deeply on one or a few passions. Which do you think best describes you, and why?"),
        ],
      },
    ],
  },
  {
    id: "dartmouth",
    name: "Dartmouth College",
    matchNames: ["Dartmouth College"],
    appliesVia: "Common App writing supplement",
    source: { label: "admissions.dartmouth.edu", url: "https://admissions.dartmouth.edu/glossary-term/writing-supplement", cycle: "Class of 2031 (2026–27)" },
    sections: [
      {
        label: "Required of all applicants",
        prompts: [
          p("dart-1", "Why Dartmouth", "Why Us", "why-us", 100, "As you seek admission to Dartmouth's Class of 2031, what aspects of the college's academic program, community, and/or campus environment attract your interest? How is Dartmouth a good fit for you?"),
        ],
      },
      {
        label: "Answer one of these",
        note: "250 words or fewer.",
        prompts: [
          p("dart-2a", "Let your life speak", "Community", "identity", 250, "There is a Quaker saying: Let your life speak. Describe the environment in which you were raised and the impact it has had on the person you are today."),
          p("dart-2b", "Introduce yourself", "Personal Statement", "identity", 250, "\"Be yourself,\" Oscar Wilde advised. \"Everyone else is taken.\" Introduce yourself."),
        ],
      },
      {
        label: "Answer one of these",
        note: "250 words or fewer.",
        prompts: [
          p("dart-3a", "What excites you", "Personal Statement", "passion", 250, "What excites you?"),
          p("dart-3b", "A life of purpose", "Community", "community", 250, "Labor leader and civil rights activist Dolores Huerta recommended a life of purpose. \"We must use our lives to make the world a better place to live, not just to acquire things,\" she said. \"That is what we are put on the earth for.\" In what ways do you hope to make—or are you already making—an impact? Why? How?"),
          p("dart-3c", "Insight from reading", "Personal Statement", "passion", 250, "In an Instagram post, best-selling British author Matt Haig cheered the impact of reading. \"A good novel is the best invention humans have ever created for imagining other lives,\" he wrote. How have you experienced such insight from reading? What did you read and how did it alter the way you understand yourself and others?"),
          p("dart-3d", "A difficult conversation", "Personal Statement", "belief", 250, "The social and family interactions of wild chimpanzees have been the focus of Dame Jane Goodall's research for decades. Her understanding of animal behavior prompted the English primatologist to see a lesson for human communities as well: \"Change happens by listening and then starting a dialogue with the people who are doing something you don't believe is right.\" Channel Dame Goodall: Tell us about a moment when you engaged in a difficult conversation or encountered someone with an opinion or perspective that was different from your own. How did you find common ground?"),
          p("dart-3e", "Your nerdy side", "Personal Statement", "passion", 250, "Celebrate your nerdy side."),
          p("dart-3f", "Embracing difference", "Community", "identity", 250, "\"It's not easy being green…\" was the frequent refrain of Kermit the Frog. How has difference been a part of your life, and how have you embraced it as part of your identity, outlook, or sense of purpose?"),
        ],
      },
    ],
  },
  {
    id: "cornell",
    name: "Cornell University",
    matchNames: ["Cornell University"],
    appliesVia: "Common App writing supplement",
    source: {
      label: "Cornell enrollment FAQ",
      url: "https://faq.enrollment.cornell.edu/admissions/application-process-requirements/what-are-essay-questions-for-fall-2027-application",
      cycle: "Fall 2027 entry (2026–27)",
    },
    sections: [
      {
        label: "College of Agriculture and Life Sciences",
        prompts: [
          p("cu-cals-1", "CALS: your major", "Why Major", "passion", 350, "What interests you about the major you selected? Tell us about experiences (both in and outside of the classroom), questions, and goals that influenced your choice."),
          p("cu-cals-2", "CALS: why CALS", "Why Us", "why-us", 350, "What draws you to Cornell’s College of Agriculture and Life Sciences (CALS)? Reflect on the learning, community, or impact opportunities that matter most to you, and share how they align with Cornell CALS (as you understand it currently)."),
        ],
      },
      {
        label: "College of Architecture, Art, and Planning",
        note: "Write the one for your program.",
        prompts: [
          p("cu-aap-arch", "AAP: B.Arch", "Why Major", "passion", 650, "Describe how your interests connect to architecture. Include an example of a creative project, design experience, or personal passion that sparked your interest in pursuing a 5-year professional degree in architecture. Reflect on how this experience shaped your understanding of the field and your motivation to study architecture."),
          p("cu-aap-bfa", "AAP: BFA artist statement", "Why Major", "creativity", 650, "Submit an artist statement describing your creative interests and practice. Address how your work reflects your artistic voice, influences, and process, and how studying art at Cornell AAP would support and expand your practice."),
          p("cu-aap-urs", "AAP: Urban and regional studies", "Why Major", "passion", 650, "Describe your interest in urban and regional studies. Discuss experiences, ideas, or issues that have shaped your interest in cities, communities, and regional systems, and explain how URS at Cornell aligns with your academic and career goals."),
        ],
      },
      {
        label: "College of Arts and Sciences",
        prompts: [
          p("cu-as", "Arts and Sciences", "Why Major", "passion", 650, "At the College of Arts and Sciences, your education is yours to shape. Describe an intellectual passion, question, or idea that has captured your attention—whether it emerges from your studies or extends beyond your coursework. What specific aspects of our liberal arts curriculum would you draw on to explore and connect your varied interests?"),
        ],
      },
      {
        label: "Brooks School of Public Policy",
        prompts: [
          p("cu-brooks", "Brooks: why policy", "Why Major", "passion", 650, "Discuss your interest in pursuing a major in policy at the Cornell Jeb E. Brooks School of Public Policy and what draws you to this field of study. You are encouraged to consider including details related to your personal experiences, values, academic influences, or extracurricular activities that have shaped your perspective and future goals."),
          p("cu-brooks-dc", "Brooks: DC Start (only if applying)", "Why Us", "why-us", 350, "Please describe why you are interested in being considered for the Brooks School DC Start program."),
        ],
      },
      {
        label: "SC Johnson College of Business",
        prompts: [
          p("cu-business", "Business: what kind of student", "Why Major", "passion", 650, "What kind of a business student are you? Using your personal, academic, or volunteer/work experiences, describe the topics or issues that you care about and why they are important to you. Your response should convey how your interests align with the school to which you are applying within the Cornell SC Johnson College of Business (Charles H. Dyson School of Applied Economics and Management or the Cornell Peter and Stephanie Nolan School of Hotel Administration)."),
        ],
      },
      {
        label: "Duffield College of Engineering",
        note: "Two long essays (200 words each) and four short answers (100 words each).",
        prompts: [
          p("cu-eng-1", "Engineering: why engineering", "Why Major", "passion", 200, "Fundamentally, engineering is the application of math, science, and technology to solve complex problems. Why do you want to study engineering?"),
          p("cu-eng-2", "Engineering: why Duffield", "Why Us", "why-us", 200, "Why do you think you would love to study at Duffield Engineering?"),
          p("cu-eng-3", "Engineering: what brings you joy", "Personal Statement", "passion", 100, "What brings you joy?"),
          p("cu-eng-4", "Engineering: your voice", "Community", "community", 100, "What do you believe you will contribute to the Duffield Engineering community beyond what you've already detailed in your application? What unique voice will you bring?"),
          p("cu-eng-5", "Engineering: a meaningful activity", "Extracurricular", "leadership", 100, "What is one activity, club, team, organization, work/volunteer experience, or family responsibility that is especially meaningful to you? Please briefly tell us about its significance for you."),
          p("cu-eng-6", "Engineering: an award that matters", "Extracurricular", "growth", 100, "What is one award you have received, or achievement you have attained, that has meant the most to you? Please briefly describe its importance to you."),
        ],
      },
      {
        label: "College of Human Ecology",
        prompts: [
          p("cu-che", "Human Ecology", "Why Major", "community", 550, "Think about an extracurricular/community engagement/work experience that most closely connects you to the CHE mission and your intended choice of major. Tell us what that experience taught you about your broader community and its needs, and the impact you can make. How will your intended CHE major help you make that impact? (Refer to our essay application tips as you write your essay.)"),
        ],
      },
      {
        label: "School of Industrial and Labor Relations",
        prompts: [
          p("cu-ilr", "ILR", "Why Major", "passion", 650, "Using your personal, academic, or volunteer/work experiences, describe the topics or issues that you care about and why they are important to you. Your response should show us that your interests align with the ILR School."),
        ],
      },
    ],
  },
  {
    id: "bowdoin",
    name: "Bowdoin College",
    matchNames: ["Bowdoin College"],
    appliesVia: "Common App or Coalition supplement",
    source: { label: "bowdoin.edu", url: "https://www.bowdoin.edu/admissions/apply/deadlines-requirements/", cycle: "current" },
    sections: [
      {
        label: "Optional",
        note: "Both are optional, 250 words each.",
        prompts: [
          p("bow-1", "The Offer of the College", "Why Us", "why-us", 250, "The Offer of the College represents Bowdoin's values. You have the option to reflect on the line you selected and how it has meaning to you."),
          p("bow-2", "Navigating through differences", "Community", "community", 250, "If you wish, you may share anything about the unique experiences and perspectives that you would bring with you to the Bowdoin campus and community or an experience you have had that required you to navigate across or through difference."),
        ],
      },
    ],
  },
  {
    id: "reed",
    name: "Reed College",
    matchNames: ["Reed College"],
    appliesVia: "Reed writing supplement",
    source: { label: "reed.edu", url: "https://www.reed.edu/apply/guide-to-applying/", cycle: "current" },
    sections: [
      {
        label: "Required",
        prompts: [
          p("reed-1", "Paideia: what you would teach", "Why Us", "passion", 500, "For one week at the end of January, Reed students upend the traditional classroom hierarchy and teach classes about any topic they love, academic or otherwise. This week is known as Paideia, after the Greek term signifying “education”—the complete education of mind, body, and spirit. What would you teach that would contribute to the Reed community?"),
        ],
      },
    ],
  },
];

/** Seeded colleges whose own prompts we could not confirm for this cycle; they are left out, not guessed. */
export const COLLEGES_LEFT_OUT = [
  "Amherst College",
  "Purdue University",
  "University of Illinois Urbana-Champaign",
  "University of Rochester",
  "Grinnell College",
  "Colby College",
  "Macalester College",
  "Berea College",
  "DePauw University",
  "University of Massachusetts Amherst",
  "Drexel University",
  "Arizona State University",
  "Michigan State University",
  "The University of Alabama",
] as const;

/* ---------- Lookups ---------- */

export type FoundPrompt = LibraryPrompt & {
  group: { kind: "platform"; id: PlatformId; name: string } | { kind: "college"; id: string; name: string; matchNames: string[] };
  storedPlatform: StoredPlatform;
};

const STORED: Record<PlatformId, StoredPlatform> = {
  COMMON_APP: "COMMON_APP",
  COALITION: "COALITION",
  UC: "UC",
  APPLYTEXAS: "OTHER",
};

const ALL: FoundPrompt[] = [
  ...PLATFORM_GROUPS.flatMap((g) =>
    g.prompts.map((pr) => ({ ...pr, group: { kind: "platform" as const, id: g.id, name: g.name }, storedPlatform: STORED[g.id] })),
  ),
  ...COLLEGE_SUPPLEMENTS.flatMap((c) =>
    c.sections.flatMap((s) =>
      s.prompts.map((pr) => ({
        ...pr,
        group: { kind: "college" as const, id: c.id, name: c.shortName ?? c.name, matchNames: c.matchNames },
        storedPlatform: "DIRECT" as const,
      })),
    ),
  ),
];
const BY_KEY = new Map(ALL.map((x) => [x.key, x]));
const norm = (s: string) => s.replace(/\s+/g, " ").trim().toLowerCase();
const BY_TEXT = new Map(ALL.map((x) => [norm(x.prompt), x]));

export function allLibraryPrompts(): FoundPrompt[] {
  return ALL;
}

export function findLibraryPrompt(key: string): FoundPrompt | undefined {
  return BY_KEY.get(key);
}

/** The library entry whose official wording matches this prompt text, if any. */
export function findLibraryPromptByText(prompt: string): FoundPrompt | undefined {
  return BY_TEXT.get(norm(prompt));
}

/** Essay type picked by the prompt itself, when the prompt came from the library. */
export function essayTypeForPrompt(prompt: string): EssayType | undefined {
  return findLibraryPromptByText(prompt)?.essayType;
}

/** Library prompts on other platforms or colleges that share a theme (story reuse hint). */
export function similarLibraryPrompts(key: string): FoundPrompt[] {
  const me = BY_KEY.get(key);
  if (!me) return [];
  return ALL.filter((x) => x.theme === me.theme && x.key !== key && x.group.id !== me.group.id);
}

export function supplementForCollegeName(name: string): CollegeSupplement | undefined {
  const n = norm(name);
  return COLLEGE_SUPPLEMENTS.find((c) => c.matchNames.some((m) => norm(m) === n));
}

/** Supplements with the student's list colleges first, in list order. */
export function orderSupplements(listNames: string[]): { supplement: CollegeSupplement; onList: boolean }[] {
  const listed: CollegeSupplement[] = [];
  for (const name of listNames) {
    const s = supplementForCollegeName(name);
    if (s && !listed.includes(s)) listed.push(s);
  }
  return [
    ...listed.map((supplement) => ({ supplement, onList: true })),
    ...COLLEGE_SUPPLEMENTS.filter((s) => !listed.includes(s)).map((supplement) => ({ supplement, onList: false })),
  ];
}

/** Label for an essay's platform line (cards and editor). */
export function platformLabel(platform: string, prompt: string, collegeName?: string | null): string {
  if (collegeName) return collegeName;
  const hit = findLibraryPromptByText(prompt);
  if (hit) return hit.group.name;
  if (platform === "UC") return "University of California";
  if (platform === "COALITION") return "Coalition on Scoir";
  if (platform === "COMMON_APP") return "Common App";
  return "Your own prompt";
}
