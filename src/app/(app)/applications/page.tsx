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
  const applications: ApplicationProp[] = apps.map((a) => {
    return {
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
      ...roundFacts(a, tz, now),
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
  });

  return <ApplicationsView applications={applications} startable={startable} />;
}
