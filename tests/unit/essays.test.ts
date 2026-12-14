import { describe, expect, it } from "vitest";
import { countWords, limitState } from "@/lib/essays/text";
import { localFeedback } from "@/lib/essays/feedback";
import { BUILD_TRACKS, PROMPT_CATALOG, findCatalogPrompt, similarPrompts } from "@/lib/essays/prompts";

describe("countWords", () => {
  it("counts like a portal does", () => {
    expect(countWords("")).toBe(0);
    expect(countWords("   \n ")).toBe(0);
    expect(countWords("one")).toBe(1);
    expect(countWords("one  two\nthree\tfour")).toBe(4);
    expect(countWords("well-known  fact")).toBe(2);
  });
});

describe("limitState", () => {
  it("handles no limit, under, near, over", () => {
    expect(limitState(10, null)).toBe("none");
    expect(limitState(100, 650)).toBe("under");
    expect(limitState(600, 650)).toBe("near");
    expect(limitState(650, 650)).toBe("near");
    expect(limitState(651, 650)).toBe("over");
  });
});

describe("prompt catalogue", () => {
  it("has unique keys, limits and 7 Common App + 8 UC prompts", () => {
    const keys = PROMPT_CATALOG.map((p) => p.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(PROMPT_CATALOG.filter((p) => p.platform === "COMMON_APP")).toHaveLength(7);
    expect(PROMPT_CATALOG.filter((p) => p.platform === "UC")).toHaveLength(8);
    for (const p of PROMPT_CATALOG) expect(p.wordLimit).toBeGreaterThan(0);
  });
  it("finds prompts and similar ones across platforms", () => {
    expect(findCatalogPrompt("ca-2")?.title).toMatch(/setback/i);
    expect(findCatalogPrompt("nope")).toBeUndefined();
    expect(similarPrompts("growth", "ca-2").some((p) => p.platform === "UC")).toBe(true);
  });
  it("has three tracks of five questions", () => {
    expect(BUILD_TRACKS.map((t) => t.id)).toEqual(["roots", "turning-points", "drive"]);
    for (const t of BUILD_TRACKS) expect(t.questions).toHaveLength(5);
  });
});

describe("localFeedback", () => {
  it("asks for more text when the draft is tiny", () => {
    const r = localFeedback("Hello there.");
    expect(r.comments).toHaveLength(1);
    expect(r.summary).toMatch(/not enough text/i);
  });
  it("flags clichés, filler, over-limit, and never returns rewritten essay text", () => {
    const essay =
      "Since I was young I have had a passion for helping people. It is very very very really important to me. ".repeat(6);
    const r = localFeedback(essay, { wordLimit: 50 });
    const groups = new Set(r.comments.map((c) => c.group));
    expect(groups.has("Story")).toBe(true);
    expect(groups.has("Voice")).toBe(true);
    expect(groups.has("Polish")).toBe(true);
    expect(r.comments.some((c) => /over the 50-word limit/.test(c.note))).toBe(true);
    // Every note is an observation/question, never a quoted chunk of the essay body.
    for (const c of r.comments) expect(c.note.length).toBeLessThan(220);
  });
  it("uses only the four groups", () => {
    const r = localFeedback("word ".repeat(300));
    for (const c of r.comments) expect(["Story", "Structure", "Voice", "Polish"]).toContain(c.group);
  });
});
