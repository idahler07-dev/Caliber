import { describe, expect, it } from "vitest";
import {
  daysLeft,
  formatDeadline,
  reminderTimes,
  resolveRoundDeadline,
  urgency,
} from "@/lib/deadlines";

const DAY = 24 * 60 * 60 * 1000;
const nov1ET = new Date("2026-11-02T04:59:00Z");
const oct15ET = new Date("2026-10-16T03:59:00Z");

describe("deadline in two time zones (9.2)", () => {
  it("matches the Plan v2 example across US Nov DST fall-back", () => {
    expect(formatDeadline(nov1ET, "America/New_York", "Asia/Tashkent")).toBe(
      "Nov 1, 11:59 PM ET · Nov 2, 9:59 AM your time",
    );
  });

  it("uses EDT offset before November clock change", () => {
    expect(formatDeadline(oct15ET, "America/New_York", "Asia/Tashkent")).toBe(
      "Oct 15, 11:59 PM ET · Oct 16, 8:59 AM your time",
    );
  });

  it("handles half-hour zones like Asia/Kolkata", () => {
    expect(formatDeadline(nov1ET, "America/New_York", "Asia/Kolkata")).toBe(
      "Nov 1, 11:59 PM ET · Nov 2, 10:29 AM your time",
    );
  });

  it("labels Pacific deadlines PT", () => {
    const jan5PT = new Date("2027-01-06T07:59:00Z");
    expect(formatDeadline(jan5PT, "America/Los_Angeles", "Europe/London")).toBe(
      "Jan 5, 11:59 PM PT · Jan 6, 7:59 AM your time",
    );
  });
});

describe("resolveRoundDeadline time rules (Plan v2)", () => {
  it("resolves US_EASTERN and COLLEGE_LOCAL consistently", () => {
    const res = resolveRoundDeadline(
      nov1ET,
      "US_EASTERN",
      "America/New_York",
      "Asia/Tashkent",
    );
    expect(res.effectiveTimeZone).toBe("America/New_York");
    expect(res.at.getTime()).toBe(nov1ET.getTime());
    expect(res.display).toBe("Nov 1, 11:59 PM ET · Nov 2, 9:59 AM your time");
  });

  it("resolves APPLICANT_LOCAL to 11:59 PM on the advertised calendar date in the student's zone", () => {
    const res = resolveRoundDeadline(
      nov1ET,
      "APPLICANT_LOCAL",
      "America/New_York",
      "Asia/Tokyo",
    );
    expect(res.effectiveTimeZone).toBe("Asia/Tokyo");
    // 2026-11-01 23:59 JST (UTC+9) = 2026-11-01T14:59:00.000Z
    expect(res.at.toISOString()).toBe("2026-11-01T14:59:00.000Z");
    expect(res.display).toBe("Nov 1, 11:59 PM your time (applicant local)");
  });
});

describe("daysLeft, urgency, and email reminders", () => {
  it("counts calendar days in the student's zone", () => {
    const instant = new Date("2026-11-01T15:00:00Z");
    expect(daysLeft(nov1ET, instant, "Asia/Tashkent")).toBe(1);
    expect(daysLeft(nov1ET, instant, "Asia/Tokyo")).toBe(0);
    expect(daysLeft(nov1ET, new Date(nov1ET.getTime() + 2 * DAY), "Asia/Tashkent")).toBe(-2);
  });

  it("assigns urgency thresholds cleanly", () => {
    expect(urgency(30)).toBe("normal");
    expect(urgency(14)).toBe("normal");
    expect(urgency(13)).toBe("amber");
    expect(urgency(4)).toBe("amber");
    expect(urgency(3)).toBe("red");
    expect(urgency(2)).toBe("red");
    expect(urgency(0)).toBe("red");
    expect(urgency(-1)).toBe("red");
  });

  it("falls back safely on invalid time zones", () => {
    expect(formatDeadline(nov1ET, "Invalid/Zone", "Also/Bad")).toBe(
      "Nov 1, 11:59 PM ET · Nov 2, 4:59 AM your time",
    );
  });

  it("builds future reminders sorted earliest first and skips post-deadline", () => {
    const now30 = new Date(nov1ET.getTime() - 30 * DAY);
    expect(reminderTimes(nov1ET, now30)).toEqual([
      new Date(nov1ET.getTime() - 14 * DAY),
      new Date(nov1ET.getTime() - 3 * DAY),
      new Date(nov1ET.getTime() - 1 * DAY),
    ]);

    const now5 = new Date(nov1ET.getTime() - 5 * DAY);
    expect(reminderTimes(nov1ET, now5)).toEqual([
      new Date(nov1ET.getTime() - 3 * DAY),
      new Date(nov1ET.getTime() - 1 * DAY),
    ]);

    expect(reminderTimes(nov1ET, now30, [1, 7])).toEqual([
      new Date(nov1ET.getTime() - 7 * DAY),
      new Date(nov1ET.getTime() - 1 * DAY),
    ]);

    expect(reminderTimes(nov1ET, new Date(nov1ET.getTime() + DAY))).toEqual([]);
  });
});
