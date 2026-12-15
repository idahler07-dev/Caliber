import { describe, expect, it } from "vitest";
import {
  costMicroUsd, isEssayWritingRequest, offlineAnswer, suggestedPrompts, trimHistory, CAL_MAX_HISTORY,
} from "@/lib/cal-rules";
import { parseAiFeedback } from "@/server/essays";

describe("Cal rules", () => {
  it("prices tokens per million", () => {
    expect(costMicroUsd("claude-haiku-5-5", 1_000_000, 0)).toBe(1_000_000);
    expect(costMicroUsd("claude-sonnet-5-5", 1000, 1000)).toBe(18_000);
    expect(costMicroUsd("unknown-model", 1_000_000, 0)).toBe(3_000_000);
  });
  it("catches requests to write an essay but not to get feedback", () => {
    expect(isEssayWritingRequest("Write my Common App essay about soccer")).toBe(true);
    expect(isEssayWritingRequest("can you draft a personal statement for me")).toBe(true);
    expect(isEssayWritingRequest("Rewrite my supplement so it sounds better")).toBe(true);
    expect(isEssayWritingRequest("How long should an essay be?")).toBe(false);
    expect(isEssayWritingRequest("What makes a good opening?")).toBe(false);
  });
  it("keeps only recent, truncated history", () => {
    const many = Array.from({ length: 30 }, (_, i) => ({ role: "user" as const, content: "x".repeat(5000) + i }));
    const t = trimHistory(many);
    expect(t).toHaveLength(CAL_MAX_HISTORY);
    expect(t[0].content.length).toBe(2000);
  });
  it("suggests prompts per page and has a default", () => {
    expect(suggestedPrompts("/sat/practice")[0]).toMatch(/SAT/);
    expect(suggestedPrompts("/essays/abc").length).toBeGreaterThan(0);
    expect(suggestedPrompts(null).length).toBeGreaterThan(0);
  });
  it("offline answers are honest about being basic", () => {
    expect(offlineAnswer("what is a reach school")).toMatch(/Basic mode/);
    expect(offlineAnswer("zzzz")).toMatch(/basic mode/i);
    expect(offlineAnswer("is it need-blind for international students")).toMatch(/need-blind/i);
  });
});

describe("parseAiFeedback", () => {
  it("accepts well-formed JSON, drops bad groups, caps comments", () => {
    const r = parseAiFeedback('noise {"summary":"ok","comments":[{"group":"Story","note":"Why this scene?"},{"group":"Bogus","note":"x"},{"group":"Voice","note":""}]} tail');
    expect(r?.comments).toEqual([{ group: "Story", note: "Why this scene?" }]);
  });
  it("rejects junk", () => {
    expect(parseAiFeedback("no json")).toBeNull();
    expect(parseAiFeedback('{"summary":1}')).toBeNull();
    expect(parseAiFeedback('{"summary":"s","comments":[]}')).toBeNull();
  });
});
