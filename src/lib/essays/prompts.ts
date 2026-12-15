/**
 * Prompt catalogue. Prompts are short paraphrases written for Caliber, not
 * copied text: always tell students to confirm the exact wording on the
 * application portal.
 */
export type CatalogPrompt = {
  key: string;
  platform: "COMMON_APP" | "UC";
  title: string;
  prompt: string;
  wordLimit: number;
  /** Prompts sharing a theme can often reuse one story (see "Similar prompts"). */
  theme: string;
};

export const PROMPT_CATALOG: CatalogPrompt[] = [
  { key: "ca-1", platform: "COMMON_APP", title: "Your background or story", prompt: "Share a background, identity, interest, or talent that is so meaningful you believe your application would be incomplete without it.", wordLimit: 650, theme: "identity" },
  { key: "ca-2", platform: "COMMON_APP", title: "Lessons from a setback", prompt: "Describe a time you faced a challenge, setback, or failure. How did it affect you, and what did you learn?", wordLimit: 650, theme: "growth" },
  { key: "ca-3", platform: "COMMON_APP", title: "Questioning a belief", prompt: "Reflect on a time you questioned or challenged a belief or idea. What prompted your thinking, and what was the outcome?", wordLimit: 650, theme: "belief" },
  { key: "ca-4", platform: "COMMON_APP", title: "Gratitude that surprised you", prompt: "Reflect on something someone did for you that made you happy or thankful in a surprising way. How has it affected you?", wordLimit: 650, theme: "gratitude" },
  { key: "ca-5", platform: "COMMON_APP", title: "A moment of growth", prompt: "Discuss an accomplishment, event, or realization that sparked a period of personal growth and a new understanding of yourself or others.", wordLimit: 650, theme: "growth" },
  { key: "ca-6", platform: "COMMON_APP", title: "What you lose track of time doing", prompt: "Describe a topic, idea, or concept you find so engaging that it makes you lose all track of time. Why does it captivate you?", wordLimit: 650, theme: "passion" },
  { key: "ca-7", platform: "COMMON_APP", title: "Your own topic", prompt: "Share an essay on any topic of your choice. It can be one you already wrote, one that responds to a different prompt, or one of your own design.", wordLimit: 650, theme: "open" },
  { key: "uc-1", platform: "UC", title: "A leadership experience", prompt: "Describe an example of your leadership experience in which you have positively influenced others, helped resolve disputes, or contributed to group efforts.", wordLimit: 350, theme: "leadership" },
  { key: "uc-2", platform: "UC", title: "Your creative side", prompt: "Every person has a creative side. Describe how you express your creativity.", wordLimit: 350, theme: "creativity" },
  { key: "uc-3", platform: "UC", title: "Your greatest talent", prompt: "What would you say is your greatest talent or skill? How have you developed and demonstrated it over time?", wordLimit: 350, theme: "passion" },
  { key: "uc-4", platform: "UC", title: "An educational opportunity or barrier", prompt: "Describe how you have taken advantage of a significant educational opportunity or worked to overcome an educational barrier you have faced.", wordLimit: 350, theme: "growth" },
  { key: "uc-5", platform: "UC", title: "A significant challenge", prompt: "Describe the most significant challenge you have faced and the steps you have taken to overcome it. How has it affected your academic achievement?", wordLimit: 350, theme: "growth" },
  { key: "uc-6", platform: "UC", title: "Your favourite subject", prompt: "Think about an academic subject that inspires you. Describe how you have furthered this interest inside and/or outside of the classroom.", wordLimit: 350, theme: "passion" },
  { key: "uc-7", platform: "UC", title: "Improving your community", prompt: "What have you done to make your school or your community a better place?", wordLimit: 350, theme: "community" },
  { key: "uc-8", platform: "UC", title: "Beyond what we have asked", prompt: "Beyond what has already been shared in your application, what do you believe makes you a strong candidate for admissions to the University of California?", wordLimit: 350, theme: "open" },
];

export function findCatalogPrompt(key: string): CatalogPrompt | undefined {
  return PROMPT_CATALOG.find((p) => p.key === key);
}

/** Catalogue entries on other platforms that share the theme (story reuse hint). */
export function similarPrompts(theme: string, exceptKey?: string): CatalogPrompt[] {
  return PROMPT_CATALOG.filter((p) => p.theme === theme && p.key !== exceptKey);
}

/* ---------- Build my essay: three tracks, five questions each ---------- */

export type BuildTrack = {
  id: "roots" | "turning-points" | "drive";
  title: string;
  blurb: string;
  questions: string[];
};

export const BUILD_TRACKS: BuildTrack[] = [
  {
    id: "roots",
    title: "Roots",
    blurb: "Where you come from and what shaped you.",
    questions: [
      "Describe a place, object, or ritual from home that you would miss most. Why?",
      "What does your family or community do that people elsewhere might find unusual?",
      "Whose voice do you still hear when you make a hard decision?",
      "What did you believe as a child that you no longer believe?",
      "What is something you know how to do that you learned from someone close to you?",
    ],
  },
  {
    id: "turning-points",
    title: "Turning points",
    blurb: "Moments that changed how you think or act.",
    questions: [
      "Describe a moment you were wrong about something. What changed afterwards?",
      "When did you last fail at something you cared about? What did you do next?",
      "Tell about a conversation that changed your mind.",
      "What is a decision you made that nobody asked you to make?",
      "When did you feel most out of place, and what did you do about it?",
    ],
  },
  {
    id: "drive",
    title: "Drive",
    blurb: "What pulls you forward and what you will do with it.",
    questions: [
      "What question do you keep coming back to, even when nobody is making you?",
      "Describe the last time you lost track of time. What were you doing?",
      "What problem do you notice that others walk past?",
      "What have you built, fixed, or organised without being asked?",
      "What do you want to learn that your school does not offer?",
    ],
  },
];

export const BUILD_NOTICE =
  "These questions are only to get your own memories on the page. Caliber never writes any part of your essay.";
