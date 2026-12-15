import { describe, expect, it } from "vitest";
import { cn } from "../../src/lib/utils";

describe("cn (tailwind-merge custom font-size safety)", () => {
  it("preserves text-white alongside Caliber font-size tokens on primary buttons", () => {
    const smClasses = cn("bg-ink text-white", "h-8 px-3 text-label");
    expect(smClasses).toContain("text-white");
    expect(smClasses).toContain("text-label");

    const lgClasses = cn("bg-ink text-white", "h-12 px-5 text-body");
    expect(lgClasses).toContain("text-white");
    expect(lgClasses).toContain("text-body");
  });

  it("still deduplicates conflicting text color classes", () => {
    expect(cn("text-white", "text-ink")).toBe("text-ink");
  });
});
