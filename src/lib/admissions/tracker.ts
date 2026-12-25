/*
 * The College Tracker on /applications (issue #56, A2): one row per application with its round,
 * deadline, status and checklist progress, the aid forms it needs, and the one thing to do next.
 * Pure, so the page only lays it out; tests/unit/evaluation.test.ts and tracker.test.ts check it.
 */
import { formatInTimeZone } from "date-fns-tz";
import { daysLeft, isPassed, resolveRoundDeadline, safeTimeZone, type DeadlineTimeRuleKind } from "@/lib/deadlines";

export type AidFormStatus = { form: "ISFAA" | "CSS Profile"; done: boolean };

type ItemLike = { groupName: string; title: string; done: boolean };

/** The aid forms a college asks internationals for, ticked off from its checklist items. */
export function aidFormsFor(
  items: ItemLike[],
  aid: { isfaaAccepted: boolean; cssProfileRequired: boolean } | null,
): AidFormStatus[] {
  const find = (needle: RegExp) => items.find((i) => i.groupName === "Financial aid" && needle.test(i.title));
  const forms: AidFormStatus[] = [];
  const isfaa = find(/ISFAA/i);
  if (isfaa || aid?.isfaaAccepted) forms.push({ form: "ISFAA", done: Boolean(isfaa?.done) });
  const css = find(/CSS Profile/i);
  if (css || aid?.cssProfileRequired) forms.push({ form: "CSS Profile", done: Boolean(css?.done) });
  return forms;
}

export type DeadlineState = "none" | "passed" | "soon" | "upcoming";

/** Passed below 0 days; due soon at 3 days or fewer (the kit's red dot); otherwise upcoming. */
export function deadlineState(days: number | null): DeadlineState {
  if (days == null) return "none";
  if (days < 0) return "passed";
  if (days <= 3) return "soon";
  return "upcoming";
}

const ROUND_LABEL: Record<string, string> = {
  ED: "Early Decision",
  ED2: "Early Decision II",
  EA: "Early Action",
  REA: "Restrictive Early Action",
  SCEA: "Single-Choice Early Action",
  PRIORITY: "Priority",
  RD: "Regular Decision",
  ROLLING: "Rolling",
};

export function roundLabel(roundType: string | null | undefined, roundName?: string | null): string {
  if (roundName) return roundName;
  if (!roundType) return "No round picked";
  return ROUND_LABEL[roundType] ?? roundType;
}

type RoundFactsInput = {
  round: { name: string; roundType: string; deadlineAt: Date; timeRule: DeadlineTimeRuleKind; collegeTimeZone: string } | null;
  onList: boolean;
  college: { slug: string; rounds: { deadlineAt: Date; timeRule: DeadlineTimeRuleKind; collegeTimeZone: string }[] };
};

/*
 * An application's round and deadline, from the round picked on My list and nowhere else.
 * Without one both are unknown, and pickHref says where to choose (null when nothing is open).
 * roundsClosed: none was picked and every round we hold has passed.
 */
export function roundFacts(app: RoundFactsInput, tz: string, now: Date) {
  const resolved = app.round
    ? resolveRoundDeadline(app.round.deadlineAt, app.round.timeRule, app.round.collegeTimeZone, tz)
    : null;
  const days = resolved ? daysLeft(resolved.at, now, tz) : null;
  const open = app.college.rounds.some((r) => !isPassed(r.deadlineAt, r.timeRule, r.collegeTimeZone, tz, now));
  return {
    roundsClosed: !app.round && !open && app.college.rounds.length > 0,
    round: app.round ? roundLabel(app.round.roundType, app.round.name) : null,
    pickHref:
      !app.round && open
        ? app.onList
          ? `/colleges/list#college-${app.college.slug}`
          : `/colleges/${app.college.slug}`
        : null,
    deadlineDisplay: resolved?.display ?? null,
    deadlineShort: resolved ? formatInTimeZone(resolved.at, safeTimeZone(tz, "UTC"), "MMM d") : null,
    daysLeft: days,
    deadlineState: deadlineState(days),
    dueAt: resolved?.at.toISOString() ?? null,
  };
}

export function statusLabel(status: string): string {
  return status.charAt(0) + status.slice(1).toLowerCase().replace("_", " ");
}

export const APPLICATION_STATUSES = [
  "PLANNING",
  "IN_PROGRESS",
  "SUBMITTED",
  "ACCEPTED",
  "WAITLISTED",
  "DEFERRED",
  "REJECTED",
] as const;
export type ApplicationStatusValue = (typeof APPLICATION_STATUSES)[number];

const DECISIONS: ApplicationStatusValue[] = ["ACCEPTED", "WAITLISTED", "DEFERRED", "REJECTED"];

/*
 * The states an application can move to from where it is. A decision only exists after a
 * submission, and a submitted application can step back one state (to fix a mistaken tap) but
 * never to Planning. Server and UI share this list, so the menu never offers a move the API refuses.
 */
export function nextStatuses(current: string): ApplicationStatusValue[] {
  switch (current) {
    case "PLANNING":
    case "IN_PROGRESS":
      return ["PLANNING", "IN_PROGRESS", "SUBMITTED"];
    case "SUBMITTED":
      return ["IN_PROGRESS", "SUBMITTED", ...DECISIONS];
    case "DEFERRED":
    case "WAITLISTED":
      return ["SUBMITTED", ...DECISIONS];
    case "ACCEPTED":
    case "REJECTED":
      return ["SUBMITTED", ...DECISIONS];
    default:
      return ["PLANNING", "IN_PROGRESS", "SUBMITTED"];
  }
}

export function canMoveStatus(from: string, to: string): boolean {
  return from === to || nextStatuses(from).includes(to as ApplicationStatusValue);
}

/* ---------- What the Applications page shows ---------- */

export type TrackedStep = { id: string; groupName: string; title: string; done: boolean };

export type Tracked = {
  id: string;
  name: string;
  status: string;
  /** Null until the student picks one. */
  round: string | null;
  pickHref: string | null;
  roundsClosed: boolean;
  /** The picked round's deadline as an ISO instant. */
  dueAt: string | null;
  /** In checklist order. */
  items: TrackedStep[];
  aidForms: AidFormStatus[];
  essays: { total: number; started: number };
};

export function isSubmitted(status: string): boolean {
  return status !== "PLANNING" && status !== "IN_PROGRESS";
}

/** The steps that live on the essays pages. */
export function isEssayStep(step: { groupName: string; title: string }): boolean {
  return step.groupName === "Application" && /essay/i.test(step.title);
}

const AID_TITLE: Record<AidFormStatus["form"], RegExp> = { ISFAA: /ISFAA/i, "CSS Profile": /CSS Profile/i };

/* Aid forms still to send that have a step to tick: without one they could never be cleared. */
function openAidSteps(app: Tracked) {
  return app.aidForms.flatMap((f) => {
    const step = f.done ? undefined : app.items.find((i) => i.groupName === "Financial aid" && AID_TITLE[f.form].test(i.title));
    return step ? [{ form: f.form, step }] : [];
  });
}

function dueIn(app: Tracked, today: Date, timeZone: string) {
  if (!app.dueAt) return null;
  const at = new Date(app.dueAt);
  const days = daysLeft(at, today, timeZone);
  return {
    at,
    days,
    passed: deadlineState(days) === "passed",
    date: formatInTimeZone(at, safeTimeZone(timeZone, "UTC"), "MMM d"),
  };
}

export type RowStatus = { text: string; tone: "plain" | "soon" | "passed" };

/** The one line under a college's name. */
export function rowStatus(app: Tracked, today: Date, timeZone: string): RowStatus {
  if (isSubmitted(app.status)) {
    const open = app.status === "REJECTED" ? [] : openAidSteps(app);
    const forms = open.map((o) => o.form).join(" and ");
    return { text: statusLabel(app.status) + (forms ? ` · ${forms} to send` : ""), tone: "plain" };
  }
  const due = dueIn(app, today, timeZone);
  if (app.round && due) {
    const round = app.round.replace(/^Regular (Decision|Action)$/, "Regular");
    const left = due.passed ? "Deadline passed" : due.days === 0 ? "Today" : due.days === 1 ? "1 day" : `${due.days} days`;
    return {
      text: `${round}, ${due.date} · ${left}`,
      tone: due.passed ? "passed" : deadlineState(due.days) === "soon" ? "soon" : "plain",
    };
  }
  if (app.roundsClosed) return { text: "Deadline passed", tone: "passed" };
  if (app.pickHref) return { text: "Pick a round", tone: "plain" };
  return { text: "No deadline yet", tone: "plain" };
}

/** Open deadlines, nearest first; then no date; then passed; submitted and decided last. */
export function sortApplications<T extends Tracked>(apps: T[], today: Date, timeZone: string): T[] {
  const key = (app: T): [number, number] => {
    if (isSubmitted(app.status)) return [3, 0];
    const due = app.round ? dueIn(app, today, timeZone) : null;
    if (!due) return [app.roundsClosed ? 2 : 1, 0];
    return [due.passed ? 2 : 0, due.at.getTime()];
  };
  // On a tie, the one closest to finished comes first.
  const share = (app: T) => (app.items.length ? app.items.filter((i) => i.done).length / app.items.length : 0);
  return [...apps].sort((a, b) => {
    const [ga, ta] = key(a);
    const [gb, tb] = key(b);
    return ga - gb || ta - tb || share(b) - share(a) || a.name.localeCompare(b.name);
  });
}

export type NextAction = {
  kind: "submit" | "step" | "essay" | "round" | "aid" | "waiting";
  title: string;
  line: string;
  /** Null when there is nothing to do. */
  cta: { label: string; href: string; appId: string | null; anchor: string | null } | null;
};

function openApp(app: Tracked, label: string, anchor: string | null): NextAction["cta"] {
  return { label, href: `/applications/${app.id}${anchor ? `#${anchor}` : ""}`, appId: app.id, anchor };
}

/** The one thing to do next, or null when nothing can be done or awaited. */
export function nextAction(apps: Tracked[], today: Date, timeZone: string): NextAction | null {
  const ordered = sortApplications(apps, today, timeZone);
  const pending = ordered.filter((a) => !isSubmitted(a.status));

  for (const app of pending) {
    const due = app.round ? dueIn(app, today, timeZone) : null;
    if (!due || due.passed) continue;
    const when = due.days === 0 ? "due today" : `due ${due.date}`;
    const step = app.items.find((i) => !i.done);
    if (!step) {
      const n = app.items.length;
      return {
        kind: "submit",
        title: `Submit ${app.name}`,
        line: n ? `${n === 1 ? "1 step" : `All ${n} steps`} done, ${when}` : `D${when.slice(1)}`,
        cta: openApp(app, "Open checklist", "status"),
      };
    }
    const line = `${app.name} · ${when}`;
    if (isEssayStep(step)) {
      const started = app.essays.total ? ` · ${app.essays.started} of ${app.essays.total} started` : "";
      return { kind: "essay", title: step.title, line: line + started, cta: { label: "Write essays", href: "/essays", appId: null, anchor: null } };
    }
    return { kind: "step", title: step.title, line, cta: openApp(app, "Open step", `step-${step.id}`) };
  }

  const unpicked = pending.find((a) => !a.round && a.pickHref);
  if (unpicked?.pickHref) {
    return {
      kind: "round",
      title: `Pick a round for ${unpicked.name}`,
      line: "It sets your deadline",
      cta: { label: "Pick a round", href: unpicked.pickHref, appId: null, anchor: null },
    };
  }

  const submitted = ordered.filter((a) => isSubmitted(a.status));
  for (const app of submitted) {
    const open = app.status === "REJECTED" ? undefined : openAidSteps(app)[0];
    if (open) {
      return { kind: "aid", title: open.step.title, line: `${app.name} · application submitted`, cta: openApp(app, "Open step", `step-${open.step.id}`) };
    }
  }
  if (!submitted.length || pending.length) return null;
  const waiting = submitted.filter((a) => ["SUBMITTED", "DEFERRED", "WAITLISTED"].includes(a.status)).length;
  return waiting
    ? { kind: "waiting", title: "Waiting for decisions", line: waiting === 1 ? "1 application in" : `${waiting} applications in`, cta: null }
    : { kind: "waiting", title: "All decisions are in", line: "", cta: null };
}
