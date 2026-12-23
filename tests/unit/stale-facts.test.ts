import { describe, expect, it } from "vitest";
import { evaluateCollegeFreshness } from "@/lib/admissions/stale-facts";

describe("evaluateCollegeFreshness", () => {
  const now = new Date("2026-12-14T00:00:00Z");

  it("marks colleges with zero sources as MISSING", () => {
    expect(evaluateCollegeFreshness([], now).status).toBe("MISSING");
  });

  it("marks recent categories as FRESH", () => {
    const res = evaluateCollegeFreshness(
      [
        { category: "admissions", checkedAt: "2026-10-01T00:00:00Z" },
        { category: "aid", checkedAt: "2026-06-01T00:00:00Z" },
      ],
      now,
    );
    expect(res.status).toBe("FRESH");
    expect(res.staleCategories).toEqual([]);
  });

  it("flags any category whose latest check is over 365 days old as STALE", () => {
    const res = evaluateCollegeFreshness(
      [
        { category: "admissions", checkedAt: "2026-11-01T00:00:00Z" },
        { category: "aid", checkedAt: "2025-09-01T00:00:00Z" },
      ],
      now,
    );
    expect(res.status).toBe("STALE");
    expect(res.staleCategories).toEqual(["aid"]);
  });

  it("uses the newest check per category so refreshed categories become FRESH", () => {
    const res = evaluateCollegeFreshness(
      [
        { category: "aid", checkedAt: "2024-01-01T00:00:00Z" },
        { category: "aid", checkedAt: "2026-11-15T00:00:00Z" },
      ],
      now,
    );
    expect(res.status).toBe("FRESH");
    expect(res.staleCategories).toEqual([]);
  });

  it("clamps future checkedAt timestamps to now", () => {
    const res = evaluateCollegeFreshness(
      [{ category: "admissions", checkedAt: "2028-01-01T00:00:00Z" }],
      now,
    );
    expect(res.newestCheckedAt?.getTime()).toBe(now.getTime());
    expect(res.daysSinceNewest).toBe(0);
    expect(res.status).toBe("FRESH");
  });
});
