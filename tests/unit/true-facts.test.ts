/*
 * The site never contradicts itself: one live Reach / Match / Safety on every surface,
 * no round until the student picks one, and one date for a picked round.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  user: { findUnique: vi.fn(), findFirst: vi.fn() },
  listEntry: { findMany: vi.fn(), findUnique: vi.fn(), updateMany: vi.fn() },
  collegeRound: { findFirst: vi.fn() },
  application: { findMany: vi.fn(), findUnique: vi.fn(), create: vi.fn() },
  essay: { findMany: vi.fn() },
  deadline: { findMany: vi.fn() },
}));
vi.mock("@/lib/db", () => ({ prisma: db }));
vi.mock("@/server/session", () => ({ requireCurrentUser: async () => student }));
vi.mock("@/server/colleges", () => ({
  listAllCollegeOptions: async () => [],
  getCollegesForCompare: async () => [{ ...college, rounds: [ea, rd] }],
}));
vi.mock("@/server/deadlines", async (original) => ({
  ...(await original<typeof import("@/server/deadlines")>()),
  syncApplicationDeadlinesForUser: vi.fn(),
}));
vi.mock("@/components/colleges/compare-view", () => ({ CompareView: () => null }));
vi.mock("@/components/ui/layout", () => ({ PageHeader: () => null }));

import { roundFacts } from "@/lib/admissions/tracker";
import ComparePage from "@/app/(app)/colleges/compare/page";
import { exportUserData } from "@/server/account";
import { listApplications, startApplication } from "@/server/applications";
import { collegeFit } from "@/server/college-fit";
import { getListForUser, setEntryRound } from "@/server/college-list";
import { upcomingListRoundDeadlines } from "@/server/deadlines";
import { parentSummary } from "@/server/parent";
import { evaluateCollegeFitDetailed } from "@/lib/admissions/suggestions";

const profile = { satTakenScore: 1410, gpaNormalized4: 3.8, intendedMajor: "Computer science", budgetUsd: 28_000, budgetBand: "BAND_20K_35K", country: "Brazil" };
const student = { id: "u1", name: "Max", timeZone: "America/Sao_Paulo", profile, preference: null };

// A public college: the out-of-state premium is what pushes an international over budget.
const college = {
  id: "c1", slug: "uiuc", name: "Illinois", shortName: null, city: "Champaign", state: "IL", region: "Midwest",
  control: "PUBLIC", setting: "SUBURBAN", size: "LARGE", admitRate: 0.44, openAdmission: false,
  sat25: 1340, sat75: 1510, gpaAvg: null, costOfAttendance: 36_000, tuition: 36_000, tuitionInState: 13_000,
  roomBoardOnCampus: 13_000, booksSupplies: 1_200, testPolicy: "OPTIONAL", popularMajors: ["Computer Science"],
  requirements: null,
  aid: { intlAidPolicy: "NONE", meetsFullNeedIntl: false, meritAidIntl: false, isfaaAccepted: false, cssProfileRequired: false, avgIntlAwardUsd: null },
};
const rd = { id: "r1", collegeId: "c1", name: "Regular Decision", roundType: "RD", deadlineAt: new Date("2099-01-06T05:59:00Z"), timeRule: "COLLEGE_LOCAL", collegeTimeZone: "America/Chicago" };

const ea = { ...rd, id: "r0", name: "Early Action", roundType: "EA", deadlineAt: new Date("2020-11-02T05:59:00Z") };

const live = evaluateCollegeFitDetailed(
  { satScore: 1410, gpaNormalized4: 3.8, intendedMajor: "Computer science", budgetUsd: 28_000, budgetBand: "BAND_20K_35K", country: "Brazil" },
  { ...college, tuitionOutOfState: college.tuition } as never,
);
// What was saved when the college was added, and is now wrong.
const stale = { category: "MATCH", affordabilityRisk: "LIKELY_AFFORDABLE", reason: "old", fitScore: 1, signalsCompared: 1 };
const entry = (round: typeof rd | null) => ({ id: "e1", userId: "u1", collegeId: "c1", roundId: round?.id ?? null, round, position: 0, college: { ...college, rounds: [rd] }, ...stale });
const app = { id: "a1", userId: "u1", collegeId: "c1", roundType: "RD", deadlineAt: null, status: "PLANNING", items: [], college: { slug: "uiuc", name: "Illinois", aid: college.aid, rounds: [rd] } };

function given(round: typeof rd | null) {
  db.user.findUnique.mockResolvedValue({ ...student, listEntries: [entry(round)], applications: [app] });
  db.user.findFirst.mockResolvedValue({ name: "Max", timeZone: student.timeZone });
  db.listEntry.findMany.mockResolvedValue([entry(round)]);
  db.application.findMany.mockResolvedValue([app]);
  db.essay.findMany.mockResolvedValue([]);
  db.deadline.findMany.mockResolvedValue([]);
}
// what the Applications page shows for the round and deadline
async function applicationRow() {
  const [row] = await listApplications("u1");
  return roundFacts(row as never, student.timeZone, new Date("2098-12-20T12:00:00Z"));
}

beforeEach(() => vi.clearAllMocks());

describe("Reach / Match / Safety", () => {
  it("is the live one on My list, the parent page and the data export, never the saved copy", async () => {
    given(null);
    expect(live.category).toBe("REACH");
    const [row] = await getListForUser("u1");
    expect(row).toMatchObject({ category: live.category, affordabilityRisk: live.affordabilityRisk, reason: live.reason });
    expect((await parentSummary("u1"))!.colleges).toEqual([{ name: "Illinois", category: live.category }]);
    const out = await exportUserData("u1");
    expect((out.data as { listEntries: unknown[] }).listEntries[0]).toMatchObject({ category: live.category, reason: live.reason });
  });

  it("says nothing about a budget the student never gave", async () => {
    given(null);
    db.user.findUnique.mockResolvedValue({ profile: { ...profile, budgetUsd: null, budgetBand: null }, preference: null });
    const [row] = await getListForUser("u1");
    expect(row.affordabilityRisk).toBeNull();
  });
});

describe("a round the student never picked", () => {
  it("is unknown, not Regular Decision", async () => {
    given(null);
    expect((await listApplications("u1"))[0].roundType).toBeNull();
    expect(await applicationRow()).toMatchObject({ round: null, deadlineShort: null, deadlineState: "none", pickHref: "/colleges/list#college-uiuc" });
    const out = await exportUserData("u1");
    expect((out.data as { applications: { roundType: unknown }[] }).applications[0].roundType).toBeNull();
  });

  it("is not written into a new application", async () => {
    given(null);
    db.listEntry.findUnique.mockResolvedValue(entry(null));
    db.application.findUnique.mockResolvedValue(null);
    db.application.create.mockResolvedValue({ id: "a2" });
    await startApplication("u1", "c1");
    const { data } = db.application.create.mock.calls[0][0];
    expect(data).not.toHaveProperty("roundType");
    // no requirements on file: no invented platform or number of letters
    expect(data.items.create.map((i: { title: string }) => i.title).join()).not.toMatch(/Common App|teacher/);
  });
});

describe("a picked round", () => {
  it("shows its real date on Applications, the same day Home and Deadlines use", async () => {
    given(rd);
    const row = await applicationRow();
    expect(row).toMatchObject({ round: "Regular Decision", deadlineShort: "Jan 6", pickHref: null });
    const { rows } = await upcomingListRoundDeadlines("u1");
    expect(rows[0].dueAt).toEqual(rd.deadlineAt);
  });

  it("resolves an applicant-local deadline for Home and Deadlines like every other page", async () => {
    given(null);
    db.listEntry.findMany.mockResolvedValue([{ ...entry(null), college: { ...college, rounds: [{ ...rd, timeRule: "APPLICANT_LOCAL", deadlineAt: new Date("2099-01-06T04:59:00Z") }] } }]);
    const { rows } = await upcomingListRoundDeadlines("u1");
    // 11:59 PM on Jan 5 in São Paulo, not 1:59 AM on Jan 6
    expect(rows[0].dueAt.toISOString()).toBe("2099-01-06T02:59:00.000Z");
  });
});

describe("too little to judge", () => {
  const fit = (p: object, c: object = {}) =>
    collegeFit({ profile: { ...profile, ...p } as never, preference: null }, { ...college, gpaAvg: 3.7, ...c } as never);

  it("gives no category, and names what is missing", () => {
    expect(fit({ satTakenScore: null, gpaNormalized4: null })).toMatchObject({ category: null, reason: null, prompt: "Add your SAT or GPA" });
    expect(fit({ satTakenScore: null }, { gpaAvg: null })).toMatchObject({ category: null, prompt: "Add your SAT score" });
    expect(fit({ gpaNormalized4: null }, { testPolicy: "TEST_BLIND" })).toMatchObject({ category: null, prompt: "Add your GPA" });
  });

  it("judges on an SAT or a GPA alone, or a college almost nobody gets into", () => {
    expect(fit({ gpaNormalized4: null })).toMatchObject({ category: "REACH", basis: "Based on your SAT", prompt: null });
    expect(fit({ satTakenScore: null })).toMatchObject({ basis: "Based on your GPA", prompt: null });
    expect(fit({ satTakenScore: null, gpaNormalized4: null }, { admitRate: 0.05 })).toMatchObject({ category: "REACH" });
  });

  it("says no category on My list or the parent page", async () => {
    given(null);
    db.user.findUnique.mockResolvedValue({ profile: { ...profile, satTakenScore: null, gpaNormalized4: null }, preference: null });
    expect((await getListForUser("u1"))[0].category).toBeNull();
    expect((await parentSummary("u1"))!.colleges[0].category).toBeNull();
  });
});

describe("Compare's deadline", () => {
  const deadline = async () => (await ComparePage({ searchParams: Promise.resolve({ c: "uiuc" }) })).props.children[1].props.colleges[0].earliestDeadline;

  it("is the picked round, even when it has passed", async () => {
    given(null);
    db.listEntry.findMany.mockResolvedValue([{ collegeId: "c1", roundId: "r0" }]);
    expect(await deadline()).toMatch(/^Early Action: .*\(passed\)$/);
  });

  it("is the next open round until one is picked", async () => {
    given(null);
    db.listEntry.findMany.mockResolvedValue([]);
    expect(await deadline()).toMatch(/^Regular Decision: /);
  });
});

describe("a passed round", () => {
  const pick = async (saved: string | null) => {
    db.collegeRound.findFirst.mockResolvedValue(ea);
    db.user.findUnique.mockResolvedValue({ timeZone: student.timeZone });
    db.listEntry.findUnique.mockResolvedValue({ roundId: saved });
    db.listEntry.updateMany.mockResolvedValue({ count: 1 });
    return setEntryRound("u1", "c1", "r0");
  };

  it("can't be newly picked, but a saved one stays", async () => {
    expect(await pick(null)).toEqual({ ok: false, error: "round_passed" });
    expect(db.listEntry.updateMany).not.toHaveBeenCalled();
    expect(await pick("r0")).toEqual({ ok: true });
  });

  it("closes Applications' 'Pick a round' once every round has gone by", () => {
    const app = { round: null, onList: true, college: { slug: "davis", rounds: [ea] } };
    expect(roundFacts(app as never, "UTC", new Date())).toMatchObject({ pickHref: null, roundsClosed: true });
    const open = { ...app, college: { slug: "uiuc", rounds: [ea, rd] } };
    expect(roundFacts(open as never, "UTC", new Date())).toMatchObject({ roundsClosed: false, pickHref: "/colleges/list#college-uiuc" });
  });
});
