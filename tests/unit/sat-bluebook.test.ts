import { describe, expect, it } from "vitest";
import { estimateSectionScore, routeModule2 } from "@/lib/sat/engine";
import { isActiveBluebookRef } from "@/lib/sat/qb-structure";
import { SAT_VOCAB_DECK } from "@/lib/sat/vocab";

describe("isActiveBluebookRef", () => {
  it("detects active Bluebook practice-test prefixes and tags", () => {
    expect(isActiveBluebookRef("bb-pt1-001")).toBe(true);
    expect(isActiveBluebookRef("cb-bb-0a1b2c3d")).toBe(true);
    expect(isActiveBluebookRef("bluebook-math-14")).toBe(true);
    expect(isActiveBluebookRef("cb-001-bluebook-02")).toBe(true);
  });

  it("keeps standard CB bank and Caliber Original refs active", () => {
    expect(isActiveBluebookRef("cb-0014477f")).toBe(false);
    expect(isActiveBluebookRef("alg-001")).toBe(false);
    expect(isActiveBluebookRef(null)).toBe(false);
    expect(isActiveBluebookRef(undefined)).toBe(false);
  });
});

describe("SAT_VOCAB_DECK", () => {
  it("contains 60 complete, unique Words-in-Context flashcards", () => {
    expect(SAT_VOCAB_DECK).toHaveLength(60);
    const ids = new Set(SAT_VOCAB_DECK.map((c) => c.id));
    const words = new Set(SAT_VOCAB_DECK.map((c) => c.word.toLowerCase()));
    expect(ids.size).toBe(60);
    expect(words.size).toBe(60);
    for (const card of SAT_VOCAB_DECK) {
      expect(card.definition.length).toBeGreaterThan(5);
      expect(card.contextSentence.length).toBeGreaterThan(15);
      expect(card.synonyms.length).toBeGreaterThanOrEqual(2);
    }
  });
});

describe("adaptive module sizing and scoring", () => {
  it("routes and bounds scores across short (4q) and full (27q RW / 22q Math) sections", () => {
    expect(routeModule2(3, 4)).toBe("HARD");
    expect(routeModule2(2, 4)).toBe("EASY");
    expect(routeModule2(19, 27)).toBe("HARD");
    expect(routeModule2(18, 27)).toBe("EASY");
    expect(routeModule2(16, 22)).toBe("HARD");
    expect(routeModule2(15, 22)).toBe("EASY");

    expect(estimateSectionScore(54, 54, "HARD")).toBe(800);
    expect(estimateSectionScore(0, 54, "EASY")).toBe(200);
    expect(estimateSectionScore(44, 44, "HARD")).toBe(800);
    expect(estimateSectionScore(22, 44, "EASY")).toBeGreaterThanOrEqual(200);
    expect(estimateSectionScore(22, 44, "EASY")).toBeLessThanOrEqual(800);
  });
});
