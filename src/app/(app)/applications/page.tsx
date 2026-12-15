import { PageHeader } from "@/components/ui/layout";
import {
  ApplicationsView,
  type ApplicationProp,
} from "@/components/applications-view";
import { aidFormsFor, deadlineState, roundLabel } from "@/lib/admissions/tracker";
import { daysLeft, formatDeadline, resolveRoundDeadline } from "@/lib/deadlines";
import { formatInTimeZone } from "date-fns-tz";
import { listApplications, startableColleges } from "@/server/applications";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Applications" };

export default async function ApplicationsPage() {
  const user = await requireCurrentUser("/applications");
  const tz = user.timeZone || "UTC";
  const [apps, startable] = await Promise.all([
    listApplications(user.id),
    startableColleges(user.id),
  ]);

  const now = new Date();
  const applications: ApplicationProp[] = apps.map((a) => {
    let deadlineDisplay: string | null = null;
    let dueAt: Date | null = null;
    if (a.round) {
      const resolved = resolveRoundDeadline(
        a.round.deadlineAt,
        a.round.timeRule,
        a.round.collegeTimeZone,
        tz,
      );
      deadlineDisplay = resolved.display;
      dueAt = resolved.at;
    } else if (a.deadlineAt) {
      deadlineDisplay = formatDeadline(a.deadlineAt, "America/New_York", tz);
      dueAt = a.deadlineAt;
    }
    const days = dueAt ? daysLeft(dueAt, now, tz) : null;

    return {
      id: a.id,
      slug: a.college.slug,
      name: a.college.name,
      status: a.status,
      deadlineDisplay,
      round: roundLabel(a.round?.roundType ?? a.roundType, a.round?.name),
      deadlineShort: dueAt ? formatInTimeZone(dueAt, tz, "MMM d") : null,
      daysLeft: days,
      deadlineState: deadlineState(days),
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

  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Apply"
        title="Applications"
        lede="Checklists across Common App, UC, Coalition, and Direct portals, including ISFAA and fee waivers."
      />
      <ApplicationsView applications={applications} startable={startable} />
    </div>
  );
}
