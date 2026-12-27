/*
 * The College Tracker on /applications (issue #56, A2): one row per application with its round,
 * deadline, status, checklist and essay progress, and the aid forms it needs. Pure, so the page only
 * lays it out and tests/unit/evaluation.test.ts can check it.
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
    passed: resolved ? resolved.at.getTime() < now.getTime() : false,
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
