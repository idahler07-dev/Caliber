import { ApplicationsView, type ApplicationProp } from "@/components/applications-view";
import { aidFormsFor, roundFacts } from "@/lib/admissions/tracker";
import { isPassed, resolveRoundDeadline, safeTimeZone } from "@/lib/deadlines";
import { listApplications, startableColleges } from "@/server/applications";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Applications" };

export default async function ApplicationsPage() {
  const user = await requireCurrentUser("/applications");
  const tz = safeTimeZone(user.timeZone, "UTC");
  const [apps, startable] = await Promise.all([listApplications(user.id), startableColleges(user.id)]);

  const now = new Date();
  const isSubmitted = (status: string) => !["PLANNING", "IN_PROGRESS"].includes(status);
  const decorated = apps.map((a, index) => {
    const facts = roundFacts(a, tz, now);
    const pickedPassed = a.round
      ? isPassed(a.round.deadlineAt, a.round.timeRule, a.round.collegeTimeZone, tz, now)
      : false;
    const deadlineAtMs = a.round
      ? resolveRoundDeadline(a.round.deadlineAt, a.round.timeRule, a.round.collegeTimeZone, tz).at.getTime()
      : null;
    const prop: ApplicationProp = {
      id: a.id,
      collegeId: a.collegeId,
      onList: a.onList,
      roundId: a.round?.id ?? null,
      rounds: a.college.rounds.map((round) => ({
        id: round.id,
        name: round.name,
        binding: round.isBinding,
        passed: isPassed(round.deadlineAt, round.timeRule, round.collegeTimeZone, tz, now),
        display: resolveRoundDeadline(round.deadlineAt, round.timeRule, round.collegeTimeZone, tz).display,
      })),
      slug: a.college.slug,
      name: a.college.name,
      status: a.status,
      ...facts,
      passed: pickedPassed,
      deadlineState: pickedPassed ? "passed" : facts.deadlineState,
      essays: a.essays,
      aidForms: aidFormsFor(a.items, a.college.aid),
      items: a.items.map((i) => ({
        id: i.id,
        groupName: i.groupName,
        title: i.title,
        done: i.done,
        notes: i.notes,
      })),
    };
    const bucket = isSubmitted(a.status)
      ? 3
      : deadlineAtMs == null
        ? 1
        : pickedPassed
          ? 2
          : 0;
    return { prop, bucket, deadlineAtMs, index };
  });

  decorated.sort((a, b) => {
    if (a.bucket !== b.bucket) return a.bucket - b.bucket;
    const aMs = a.deadlineAtMs ?? Number.POSITIVE_INFINITY;
    const bMs = b.deadlineAtMs ?? Number.POSITIVE_INFINITY;
    if (aMs !== bMs) return aMs - bMs;
    const byName = a.prop.name.localeCompare(b.prop.name);
    if (byName !== 0) return byName;
    return a.index - b.index;
  });

  const applications: ApplicationProp[] = decorated.map((d) => d.prop);

  return <ApplicationsView applications={applications} startable={startable} />;
}
