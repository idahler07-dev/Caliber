// Deadline rules, from PLAN.md 6 (Home deadlines) and 9.2 (Deadlines).
// Contract for src/lib/deadlines.ts. Deadlines are stored as an exact instant
// plus the college's IANA time zone; Plan v2 (#9) adds rules for which zone a
// deadline is set in, which resolve to the same instant before this point.
import { describe, expect, it } from "vitest";
import { tryImport } from "./try-import";

type Urgency = "normal" | "amber" | "red";
type DeadlinesModule = {
  /** "Nov 1, 11:59 PM ET · Nov 2, 9:59 AM your time" */
  formatDeadline(at: Date, collegeTimeZone: string, studentTimeZone: string): string;
  /** Calendar days from today to the deadline's date, both in the student's zone. Negative once passed. */
  daysLeft(at: Date, now: Date, studentTimeZone: string): number;
  /** Amber under 14 days, red under 3 days or passed. */
  urgency(daysLeft: number): Urgency;
  /** Reminder instants still in the future, earliest first. Default 14, 3 and 1 days before. */
  reminderTimes(at: Date, now: Date, offsetsDays?: number[]): Date[];
};

const dl = await tryImport<DeadlinesModule>("@/lib/deadlines");

const DAY = 24 * 60 * 60 * 1000;
// Nov 1, 2026, 11:59 PM in New York. US clocks went back at 2 AM that day, so it is EST (UTC-5).
const nov1ET = new Date("2026-11-02T04:59:00Z");
// Oct 15, 2026, 11:59 PM in New York, still EDT (UTC-4).
const oct15ET = new Date("2026-10-16T03:59:00Z");

describe.skipIf(!dl)("deadline in two time zones (9.2)", () => {
  it("matches the plan's example for a student in Tashkent", () => {
    expect(dl!.formatDeadline(nov1ET, "America/New_York", "Asia/Tashkent")).toBe(
      "Nov 1, 11:59 PM ET · Nov 2, 9:59 AM your time",
    );
  });

  it("uses daylight time before the US clock change", () => {
    expect(dl!.formatDeadline(oct15ET, "America/New_York", "Asia/Tashkent")).toBe(
      "Oct 15, 11:59 PM ET · Oct 16, 8:59 AM your time",
    );
  });

  it("handles half-hour zones", () => {
    expect(dl!.formatDeadline(nov1ET, "America/New_York", "Asia/Kolkata")).toBe(
      "Nov 1, 11:59 PM ET · Nov 2, 10:29 AM your time",
    );
  });

  it("labels Pacific deadlines PT", () => {
    // Jan 5, 2027, 11:59 PM in Los Angeles (PST, UTC-8)
    const at = new Date("2027-01-06T07:59:00Z");
    expect(dl!.formatDeadline(at, "America/Los_Angeles", "Europe/London")).toBe(
      "Jan 5, 11:59 PM PT · Jan 6, 7:59 AM your time",
    );
  });
});

describe.skipIf(!dl)("days left and colour (6, 9.2)", () => {
  it("counts calendar days in the student's zone", () => {
    // Nov 1, 8:00 PM in Tashkent; deadline is Nov 2, 9:59 AM there
    expect(dl!.daysLeft(nov1ET, new Date("2026-11-01T15:00:00Z"), "Asia/Tashkent")).toBe(1);
    // same moment, but already Nov 2 in Tokyo
    expect(dl!.daysLeft(nov1ET, new Date("2026-11-01T15:00:00Z"), "Asia/Tokyo")).toBe(0);
  });

  it("goes negative once the deadline has passed", () => {
    expect(dl!.daysLeft(nov1ET, new Date(nov1ET.getTime() + 2 * DAY), "Asia/Tashkent")).toBe(-2);
  });

  it("is normal at 14 days or more, amber 4-13, red at 3 or less", () => {
    expect(dl!.urgency(30)).toBe("normal");
    expect(dl!.urgency(14)).toBe("normal");
    expect(dl!.urgency(13)).toBe("amber");
    expect(dl!.urgency(4)).toBe("amber");
    expect(dl!.urgency(3)).toBe("red");
    expect(dl!.urgency(2)).toBe("red");
    expect(dl!.urgency(0)).toBe("red");
    expect(dl!.urgency(-1)).toBe("red");
  });
});

describe.skipIf(!dl)("email reminders (9.2)", () => {
  it("sends 14, 3 and 1 day before by default", () => {
    const now = new Date(nov1ET.getTime() - 30 * DAY);
    expect(dl!.reminderTimes(nov1ET, now)).toEqual([
      new Date(nov1ET.getTime() - 14 * DAY),
      new Date(nov1ET.getTime() - 3 * DAY),
      new Date(nov1ET.getTime() - 1 * DAY),
    ]);
  });

  it("skips reminders that are already in the past", () => {
    const now = new Date(nov1ET.getTime() - 5 * DAY);
    expect(dl!.reminderTimes(nov1ET, now)).toEqual([
      new Date(nov1ET.getTime() - 3 * DAY),
      new Date(nov1ET.getTime() - 1 * DAY),
    ]);
  });

  it("takes the student's own offsets from Settings", () => {
    const now = new Date(nov1ET.getTime() - 30 * DAY);
    expect(dl!.reminderTimes(nov1ET, now, [1, 7])).toEqual([
      new Date(nov1ET.getTime() - 7 * DAY),
      new Date(nov1ET.getTime() - 1 * DAY),
    ]);
  });

  it("sends nothing after the deadline", () => {
    expect(dl!.reminderTimes(nov1ET, new Date(nov1ET.getTime() + DAY))).toEqual([]);
  });
});
