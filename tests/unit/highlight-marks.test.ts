import { describe, expect, it } from "vitest";
import { addMark } from "@/components/sat/highlight-text";

describe("addMark", () => {
  it("keeps separate marks sorted", () => {
    expect(addMark([[10, 14]], [2, 5])).toEqual([[2, 5], [10, 14]]);
  });
  it("merges overlapping and touching marks", () => {
    expect(addMark([[2, 6], [10, 14]], [5, 11])).toEqual([[2, 14]]);
    expect(addMark([[2, 6]], [6, 9])).toEqual([[2, 9]]);
  });
});
