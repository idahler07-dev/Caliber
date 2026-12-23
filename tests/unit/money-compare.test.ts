import { describe, expect, it } from "vitest";
import { moneyScale, pct, sortByMoney, yearlyCost } from "@/lib/money";

const row = (name: string, cost: number | null, aid: number | null, gives = true) => ({
  name,
  costOfAttendance: cost,
  avgIntlAwardUsd: aid,
  givesIntlAid: gives,
});

describe("money comparison", () => {
  it("takes the average aid off the cost, never below zero", () => {
    expect(yearlyCost(row("A", 85960, 68400))).toEqual({ cost: 85960, aid: 68400, pay: 17560 });
    expect(yearlyCost(row("B", 50000, 90000))).toEqual({ cost: 50000, aid: 50000, pay: 0 });
  });

  it("counts no aid when the college gives none to international students", () => {
    expect(yearlyCost(row("C", 58900, 20000, false))).toEqual({ cost: 58900, aid: 0, pay: 58900 });
  });

  it("has no payment when the cost is not published", () => {
    expect(yearlyCost(row("D", null, 30000))).toEqual({ cost: null, aid: 0, pay: null });
  });

  it("sorts by payment or aid, unknown costs last, ties in list order", () => {
    const rows = [row("A", 85960, 68400), row("U", null, null), row("B", 58200, 54500), row("C", 46400, null, false), row("E", 58200, 54500)];
    expect(sortByMoney(rows, "pay").map((r) => r.name)).toEqual(["B", "E", "A", "C", "U"]);
    expect(sortByMoney(rows, "aid").map((r) => r.name)).toEqual(["A", "B", "E", "C", "U"]);
    expect(sortByMoney(rows, "list").map((r) => r.name)).toEqual(["A", "U", "B", "C", "E"]);
  });

  it("scales every bar to the dearest college or the budget", () => {
    const rows = [row("A", 80000, 0), row("B", 40000, 0)];
    expect(moneyScale(rows, null)).toBe(80000);
    expect(moneyScale(rows, 100000)).toBe(100000);
    expect(pct(40000, 80000)).toBe(50);
    expect(pct(120000, 80000)).toBe(100);
    expect(pct(50, 0)).toBe(0);
    expect(pct(Number.NaN, 80000)).toBe(0);
    expect(pct(50, Number.NaN)).toBe(0);
  });

  it("uses out-of-state cost and clamps negative/NaN awards", () => {
    expect(
      yearlyCost({
        control: "PUBLIC",
        costOfAttendance: 35000,
        tuitionInState: 15000,
        tuitionOutOfState: 45000,
        avgIntlAwardUsd: 10000,
        givesIntlAid: false,
        intlAidPolicy: "NONE",
        meritAidIntl: true,
      }),
    ).toEqual({ cost: 65000, aid: 10000, pay: 55000 });
  });
});
