import { PageHeader } from "@/components/ui/layout";
import {
  ApplicationsView,
  type ApplicationProp,
} from "@/components/applications-view";
import { formatDeadline, resolveRoundDeadline } from "@/lib/deadlines";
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

  const applications: ApplicationProp[] = apps.map((a) => {
    let deadlineDisplay: string | null = null;
    if (a.round) {
      deadlineDisplay = resolveRoundDeadline(
        a.round.deadlineAt,
        a.round.timeRule,
        a.round.collegeTimeZone,
        tz,
      ).display;
    } else if (a.deadlineAt) {
      deadlineDisplay = formatDeadline(a.deadlineAt, "America/New_York", tz);
    }

    return {
      id: a.id,
      slug: a.college.slug,
      name: a.college.name,
      status: a.status,
      deadlineDisplay,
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
