import { describe, expect, it } from "vitest";
import { isGridInCorrect } from "@/lib/sat/engine";
import { cbBankEnabled } from "@/lib/sat/official";

describe("cbBankEnabled", () => {
  it("defaults to on and turns off when CB_BANK=off", () => {
    expect(cbBankEnabled({})).toBe(true);
    expect(cbBankEnabled({ CB_BANK: "on" })).toBe(true);
    expect(cbBankEnabled({ CB_BANK: "off" })).toBe(false);
    expect(cbBankEnabled({ CB_BANK: " OFF " })).toBe(false);
  });
});

describe("isGridInCorrect", () => {
  it("matches integers, equivalent fractions/decimals, and comma-separated alternatives", () => {
    expect(isGridInCorrect("403", "403")).toBe(true);
    expect(isGridInCorrect(" 403 ", "403")).toBe(true);
    expect(isGridInCorrect("0.75", "3/4")).toBe(true);
    expect(isGridInCorrect("3/4", "0.75")).toBe(true);
    expect(isGridInCorrect("3/17", ".1764, .1765, 3/17")).toBe(true);
    expect(isGridInCorrect("0.1765", ".1764, .1765, 3/17")).toBe(true);
    expect(isGridInCorrect("-2.5", "-5/2")).toBe(true);
    expect(isGridInCorrect("402", "403")).toBe(false);
    expect(isGridInCorrect("", "403")).toBe(false);
  });
});
