import { describe, expect, it } from "vitest";
import { placeAnnotation, snapToWords } from "@/components/bluebook/annotations";

describe("snapToWords", () => {
  const text = "In 2019, marine biologists studying deep-sea vents";
  it("takes the whole word when a drag stops mid-word", () => {
    const s = text.indexOf("deep-sea") + 2;
    expect(snapToWords(text, 3, s)).toEqual({ start: 3, end: text.indexOf(" vents") });
  });
  it("drops spaces at the edges", () => {
    const at = text.indexOf(" marine");
    expect(snapToWords(text, at, at + 8)).toEqual({ start: at + 1, end: at + 7 });
  });
});

describe("placeAnnotation", () => {
  it("splits an older mark that a new one overlaps", () => {
    const list = placeAnnotation([{ id: "a", start: 0, end: 10, style: "yellow" }], { id: "b", start: 4, end: 6, style: "pink" });
    expect(list.map((a) => [a.start, a.end, a.style])).toEqual([
      [0, 4, "yellow"],
      [4, 6, "pink"],
      [6, 10, "yellow"],
    ]);
  });
});
