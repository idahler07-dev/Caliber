import { CAL_MAX_MESSAGE_CHARS } from "@/lib/cal-rules";
import { satHtmlToPlainText } from "@/lib/sat/rich-html";

/** Keep table rows and the actual question together, even with a long passage. */
export function practicePrompt(
  question: { stem: string; passage: string | null; choicesJson: unknown; answer: string },
  chosen: string | null,
) {
  const intro = `Explain this SAT question step by step. I chose ${chosen ?? "no answer"}. The answer is ${question.answer}.`;
  const stem = satHtmlToPlainText(question.stem);
  const options = Array.isArray(question.choicesJson)
    ? question.choicesJson
        .map((choice, i) => `${String.fromCharCode(65 + i)}. ${satHtmlToPlainText(String(choice ?? ""))}`)
        .join("\n")
    : "";
  const core = [intro, stem, options].filter(Boolean).join("\n\n");
  const passage = satHtmlToPlainText(question.passage);
  if (core.length > CAL_MAX_MESSAGE_CHARS) {
    const marker = "\n[… shortened …]\n";
    const half = Math.floor((CAL_MAX_MESSAGE_CHARS - marker.length) / 2);
    return core.slice(0, half) + marker + core.slice(-half);
  }
  if (!passage) return core;
  const space = CAL_MAX_MESSAGE_CHARS - core.length - 2;
  if (space < 2) return core;
  return core + "\n\n" + (passage.length > space ? passage.slice(0, space - 1) + "…" : passage);
}
