import { expect, test, vi } from "vitest";
import { renderDigest } from "@/lib/digest";
import { parentSummary } from "@/server/parent";

vi.mock("@/server/college-fit", () => ({ listFits: async () => new Map() }));
vi.mock("@/lib/db", () => {
  const details = { college: { name: "Example College" }, dueAt: new Date("2030-02-01") };
  return {
    prisma: {
      user: { findFirst: async () => ({ name: "Demo Student", timeZone: "UTC" }) },
      listEntry: { findMany: async () => [] },
      application: { findMany: async () => [] },
      deadline: { findMany: async () => [
        { ...details, category: "custom", title: "Private reminder" },
        { ...details, category: "application", title: "Example College — Early Action" },
      ] },
    },
  };
});

test("parent pages and digests omit private reminders even for college-linked dates", async () => {
  const summary = await parentSummary("demo");
  expect(summary?.deadlines.map(d => d.title)).toEqual(["College deadline", "Example College — Early Action"]);
  expect(summary?.deadlines[0].college).toBe("Example College");
  expect(JSON.stringify(summary)).not.toContain("Private reminder");
  const digest = renderDigest(summary!);
  expect(digest.text).toContain("College deadline");
  expect(digest.text).not.toContain("Private reminder");
});
