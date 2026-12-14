import { describe, expect, it } from "vitest";
import { normalizeListOrder } from "@/lib/admissions/list-order";

describe("normalizeListOrder", () => {
  it("appends omitted owned IDs in their existing order so positions never collide", () => {
    expect(normalizeListOrder(["a", "b", "c", "d"], ["c", "a"])).toEqual([
      "c",
      "a",
      "b",
      "d",
    ]);
  });

  it("ignores unknown IDs and deduplicates repeated IDs", () => {
    expect(
      normalizeListOrder(["a", "b", "c"], ["unknown", "b", "b", "c", "nope"]),
    ).toEqual(["b", "c", "a"]);
  });

  it("returns existing order unchanged when requestedIds is empty", () => {
    expect(normalizeListOrder(["a", "b", "c"], [])).toEqual(["a", "b", "c"]);
  });
});
