import { SKILLS } from "@/lib/sat/skills";

/*
 * The free SAT check, described once. Every page that mentions its size or length reads these,
 * so the landing, SAT prep and the check itself always say "24 questions · ~25 min".
 */
export const DIAGNOSTIC_PER_SKILL = 3;
export const DIAGNOSTIC_MINUTES = 25;
export const DIAGNOSTIC_QUESTIONS = SKILLS.length * DIAGNOSTIC_PER_SKILL;
export const DIAGNOSTIC_LABEL = `${DIAGNOSTIC_QUESTIONS} questions · ~${DIAGNOSTIC_MINUTES} min`;
