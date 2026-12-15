import { describe, expect, it } from "vitest";
import {
  COLLEGE_SUPPLEMENTS,
  COLLEGES_LEFT_OUT,
  PLATFORM_GROUPS,
  allLibraryPrompts,
  essayTypeForPrompt,
  findLibraryPrompt,
  findLibraryPromptByText,
  orderSupplements,
  platformLabel,
  supplementForCollegeName,
} from "@/lib/essays/library";
import { ESSAY_TYPES, gradeEssayRubric } from "@/lib/essays/feedback";

describe("essay prompt library", () => {
  it("covers the four platforms with the official counts and limits", () => {
    const by = Object.fromEntries(PLATFORM_GROUPS.map((g) => [g.id, g]));
    expect(by.COMMON_APP.prompts).toHaveLength(7);
    expect(by.COALITION.prompts).toHaveLength(6);
    expect(by.UC.prompts).toHaveLength(8);
    expect(by.APPLYTEXAS.prompts).toHaveLength(3);
    expect(by.COMMON_APP.prompts.every((p) => p.wordLimit === 650)).toBe(true);
    expect(by.UC.prompts.every((p) => p.wordLimit === 350)).toBe(true);
    expect(by.COMMON_APP.source.cycle).toBe("2026–2027");
  });

  it("keeps the official wording (spot checks against the sources)", () => {
    expect(findLibraryPrompt("ca-6")?.prompt).toBe(
      "Describe a topic, idea, or concept you find so engaging that it makes you lose all track of time. Why does it captivate you? What or who do you turn to when you want to learn more?",
    );
    expect(findLibraryPrompt("uc-7")?.prompt).toBe("What have you done to make your school or your community a better place?");
    expect(findLibraryPrompt("co-6")?.prompt).toBe("Submit an essay on a topic of your choice.");
    expect(findLibraryPrompt("dart-3e")?.prompt).toBe("Celebrate your nerdy side.");
  });

  it("gives every prompt a unique key, a real essay type, a source and a logo", () => {
    const all = allLibraryPrompts();
    expect(new Set(all.map((p) => p.key)).size).toBe(all.length);
    for (const p of all) {
      expect(ESSAY_TYPES).toContain(p.essayType);
      expect(p.prompt.length).toBeGreaterThan(10);
      expect(p.key.length).toBeLessThanOrEqual(40);
    }
    for (const g of PLATFORM_GROUPS) {
      expect(g.source.url).toMatch(/^https:\/\//);
      expect(g.logo.src).toMatch(/^\/brand\/platforms\/.+\.png$/);
    }
    for (const c of COLLEGE_SUPPLEMENTS) {
      expect(c.source.url).toMatch(/^https:\/\//);
      expect(c.matchNames.length).toBeGreaterThan(0);
    }
  });

  it("never lists a college both as covered and as left out", () => {
    for (const name of COLLEGES_LEFT_OUT) expect(supplementForCollegeName(name)).toBeUndefined();
  });

  it("puts supplements for the student's list first, in list order", () => {
    const ordered = orderSupplements(["Reed College", "Arizona State University", "Cornell University"]);
    expect(ordered.slice(0, 2).map((x) => [x.supplement.id, x.onList])).toEqual([
      ["reed", true],
      ["cornell", true],
    ]);
    expect(ordered.slice(2).every((x) => !x.onList)).toBe(true);
    expect(ordered).toHaveLength(COLLEGE_SUPPLEMENTS.length);
  });

  it("maps a picked prompt to its essay type, limit and platform label", () => {
    const why = findLibraryPrompt("dart-1")!;
    expect(essayTypeForPrompt(why.prompt)).toBe("Why Us");
    expect(why.wordLimit).toBe(100);
    expect(why.storedPlatform).toBe("DIRECT");
    expect(findLibraryPromptByText(`  ${why.prompt.replace(/ /g, "  ")} `)?.key).toBe("dart-1");
    expect(essayTypeForPrompt("Something a student typed")).toBeUndefined();
    expect(platformLabel("OTHER", findLibraryPrompt("tx-a")!.prompt)).toBe("ApplyTexas");
    expect(platformLabel("COALITION", "own text")).toBe("Coalition on Scoir");
    expect(platformLabel("DIRECT", why.prompt, "Dartmouth College")).toBe("Dartmouth College");
  });

  it("scores against the picked prompt's word limit", () => {
    const p = findLibraryPrompt("mit-5")!;
    const draft = "On Sunday mornings my brother and I rebuild the same puzzle of a map of Ohio, and I time us. ".repeat(3);
    const r = gradeEssayRubric(draft, p.essayType, p.wordLimit);
    const polish = r.dimensions.find((d) => d.name === "Length and polish")!;
    expect(polish.tip).toMatch(/over the 50-word limit/);
  });
});
