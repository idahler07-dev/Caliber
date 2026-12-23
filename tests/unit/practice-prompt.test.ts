import { describe, expect, it } from "vitest";
import { practicePrompt } from "@/lib/sat/practice-prompt";
import { CAL_MAX_MESSAGE_CHARS } from "@/lib/cal-rules";

const question = { stem: "row\n".repeat(80) + "Which value?", choicesJson: ["4", "8"], answer: "B", passage: null };

describe("practice chat context", () => {
  it("keeps the question after a long table and includes choices before clipping the passage", () => {
    const prompt = practicePrompt({ ...question, passage: "x".repeat(3000) }, "A");
    expect(prompt).toContain("I chose A. The answer is B.");
    expect(prompt).toContain("Which value?\n\nA. 4\nB. 8");
    expect(prompt.length).toBe(CAL_MAX_MESSAGE_CHARS);
  });

  it("keeps both ends of oversized free response prompts", () => {
    const prompt = practicePrompt({ ...question, choicesJson: null, stem: "a".repeat(3000) + "Solve for x." }, null);
    expect(prompt).toContain("no answer");
    expect(prompt).toContain("Solve for x.");
    expect(prompt.length).toBeLessThanOrEqual(CAL_MAX_MESSAGE_CHARS);
  });

  it("strips HTML from stem, passage, and choices", () => {
    const prompt = practicePrompt(
      {
        stem: '<p>What is <math alttext="2x + 1"><mi>x</mi></math>?</p>',
        passage: '<p>Read this <em>excerpt</em>.</p>',
        choicesJson: ["<p><strong>3</strong></p>", "<span>5</span>"],
        answer: "A",
      },
      "B",
    );
    expect(prompt).toContain("What is 2x + 1 ?");
    expect(prompt).toContain("Read this excerpt.");
    expect(prompt).toContain("A. 3\nB. 5");
    expect(prompt).not.toContain("<p>");
    expect(prompt).not.toContain("<math");
  });
});
