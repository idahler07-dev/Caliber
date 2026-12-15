/**
 * Prompt catalogue: the official prompt library (see ./library.ts), flattened.
 * Prompts are the official wording from each platform's or college's own page.
 */
import { allLibraryPrompts, findLibraryPrompt, similarLibraryPrompts, type FoundPrompt } from "./library";

export type CatalogPrompt = FoundPrompt;

export const PROMPT_CATALOG: CatalogPrompt[] = allLibraryPrompts();

export function findCatalogPrompt(key: string): CatalogPrompt | undefined {
  return findLibraryPrompt(key);
}

/** Library prompts from other platforms or colleges that share the theme (story reuse hint). */
export function similarPrompts(key: string): CatalogPrompt[] {
  return similarLibraryPrompts(key);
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
