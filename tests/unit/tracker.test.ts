import { describe, expect, it } from "vitest";
import { nextAction, rowStatus, sortApplications, type Tracked, type TrackedStep } from "@/lib/admissions/tracker";

const TODAY = new Date("2026-12-24T12:00:00Z");
const TZ = "UTC";

const step = (id: string, done: boolean, title = "Ask 2 teachers for recommendations", groupName = "Recommendations"): TrackedStep => ({
  id,
  groupName,
  title,
  done,
});

function app(name: string, over: Partial<Tracked> = {}): Tracked {
  return {
    id: name.toLowerCase(),
    name,
    status: "PLANNING",
    round: "Regular Decision",
    pickHref: null,
    roundsClosed: false,
    dueAt: "2027-01-06T23:00:00Z",
    items: [step("a", false)],
    aidForms: [],
    essays: { total: 0, started: 0 },
    ...over,
  };
}
const next = (...apps: Tracked[]) => nextAction(apps, TODAY, TZ);
const noRound = { round: null, dueAt: null };
const css = step("css", false, "Submit the CSS Profile", "Financial aid");

describe("nextAction", () => {
  it("says to submit when every step of the nearest application is done", () => {
    const items = [step("a", true), step("b", true)];
    expect(next(app("Illinois", { items }))).toMatchObject({
      kind: "submit",
      title: "Submit Illinois",
      line: "All 2 steps done, due Jan 6",
      cta: { href: "/applications/illinois#status", appId: "illinois" },
    });
  });

  it("otherwise gives the first open step of the nearest deadline", () => {
    const near = app("Yale", { dueAt: "2027-01-02T23:00:00Z", items: [step("x", true), step("y", false, "Check the interview option", "Application")] });
    expect(next(app("Illinois"), near)).toMatchObject({
      kind: "step",
      title: "Check the interview option",
      line: "Yale · due Jan 2",
      cta: { href: "/applications/yale#step-y" },
    });
  });

  it("sends an essay step to essays", () => {
    const items = [step("e", false, "Write 3 supplemental essays", "Application")];
    expect(next(app("Yale", { items, essays: { total: 3, started: 1 } }))).toMatchObject({
      kind: "essay",
      line: "Yale · due Jan 6 · 1 of 3 started",
      cta: { href: "/essays" },
    });
  });

  it("counts a deadline today as open and a passed one never", () => {
    expect(next(app("Yale", { dueAt: "2026-12-24T23:00:00Z" }))?.line).toBe("Yale · due today");
    const passed = app("Duke", { dueAt: "2026-12-23T23:00:00Z" });
    expect(next(passed, app("Yale"))?.line).toContain("Yale");
    expect(next(passed)).toBeNull();
  });

  it("reads the day in the student's time zone", () => {
    // 02:00 UTC on the 24th is still the 23rd in New York, the same day as the deadline
    const at = app("Yale", { dueAt: "2026-12-23T23:00:00Z" });
    expect(nextAction([at], new Date("2026-12-24T02:00:00Z"), "America/New_York")?.line).toBe("Yale · due today");
  });

  it("breaks a tie on the same instant by name, whatever the order given", () => {
    expect(next(app("Yale"), app("Brown"))?.line).toBe("Brown · due Jan 6");
    expect(next(app("Brown"), app("Yale"))?.line).toBe("Brown · due Jan 6");
  });

  it("skips submitted applications", () => {
    expect(next(app("Brown", { status: "SUBMITTED" }), app("Yale"))?.line).toContain("Yale");
  });

  it("asks for a round when no application with one is open", () => {
    const unpicked = app("Duke", { ...noRound, pickHref: "/colleges/list#college-duke" });
    expect(next(unpicked, app("Yale", { dueAt: "2026-12-01T00:00:00Z" }))).toMatchObject({
      kind: "round",
      title: "Pick a round for Duke",
      cta: { href: "/colleges/list#college-duke" },
    });
    expect(next(unpicked, app("Yale"))?.kind).toBe("step");
  });

  it("asks for the round of the application closest to finished first", () => {
    const pickHref = "/colleges/list";
    const done = app("Yale", { ...noRound, pickHref, items: [step("a", true)] });
    expect(next(app("Duke", { ...noRound, pickHref }), done)?.title).toBe("Pick a round for Yale");
  });

  it("asks for nothing when no round is left to pick", () => {
    expect(next(app("Duke", { ...noRound, roundsClosed: true }))).toBeNull();
  });

  it("gives open aid forms once everything is submitted", () => {
    const done = app("Yale", { status: "SUBMITTED", items: [css], aidForms: [{ form: "CSS Profile", done: false }] });
    expect(next(done)).toMatchObject({ kind: "aid", title: "Submit the CSS Profile", cta: { href: "/applications/yale#step-css" } });
  });

  it("ignores aid forms of a rejection and forms with no step", () => {
    const rejected = app("Yale", { status: "REJECTED", items: [css], aidForms: [{ form: "CSS Profile", done: false }] });
    const stepless = app("Duke", { status: "SUBMITTED", items: [], aidForms: [{ form: "ISFAA", done: false }] });
    expect(next(rejected, stepless)?.kind).toBe("waiting");
  });

  it("waits for decisions with no button", () => {
    expect(next(app("Yale", { status: "SUBMITTED" }), app("Duke", { status: "DEFERRED" }))).toEqual({
      kind: "waiting",
      title: "Waiting for decisions",
      line: "2 applications in",
      cta: null,
    });
    expect(next(app("Yale", { status: "ACCEPTED" }))?.title).toBe("All decisions are in");
    expect(next()).toBeNull();
  });
});

describe("rowStatus", () => {
  const text = (over: Partial<Tracked>) => rowStatus(app("Yale", over), TODAY, TZ);

  it("says round, date and days left", () => {
    expect(text({})).toEqual({ text: "Regular, Jan 6 · 13 days", tone: "plain" });
    expect(text({ round: "Early Decision", dueAt: "2026-12-25T23:00:00Z" })).toEqual({ text: "Early Decision, Dec 25 · 1 day", tone: "soon" });
  });

  it("marks passed deadlines, missing rounds and results", () => {
    expect(text({ dueAt: "2026-12-01T00:00:00Z" })).toEqual({ text: "Regular, Dec 1 · Deadline passed", tone: "passed" });
    expect(text({ ...noRound, pickHref: "/x" }).text).toBe("Pick a round");
    expect(text({ ...noRound, roundsClosed: true }).tone).toBe("passed");
    expect(text(noRound).text).toBe("No deadline yet");
    expect(text({ status: "WAITLISTED" }).text).toBe("Waitlisted");
    expect(text({ status: "SUBMITTED", items: [css], aidForms: [{ form: "CSS Profile", done: false }] }).text).toBe("Submitted · CSS Profile to send");
  });
});

describe("sortApplications", () => {
  it("puts open deadlines first, then undated, passed and submitted", () => {
    const apps = [
      app("Done", { status: "SUBMITTED" }),
      app("Passed", { dueAt: "2026-12-01T00:00:00Z" }),
      app("Later"),
      app("Unpicked", noRound),
      app("Soon", { dueAt: "2026-12-26T00:00:00Z" }),
    ];
    expect(sortApplications(apps, TODAY, TZ).map((a) => a.name)).toEqual(["Soon", "Later", "Unpicked", "Passed", "Done"]);
  });
});
