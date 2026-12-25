import { ApplicationsView } from "@/components/applications-view";
import { nextAction, rowStatus, sortApplications } from "@/lib/admissions/tracker";
import { safeTimeZone } from "@/lib/deadlines";
import { applicationViews } from "@/server/application-view";
import { startableColleges } from "@/server/applications";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Applications" };

export default async function ApplicationsPage() {
  const user = await requireCurrentUser("/applications");
  const tz = safeTimeZone(user.timeZone, "UTC");
  const now = new Date();
  const [applications, startable] = await Promise.all([
    applicationViews(user.id, tz, now),
    startableColleges(user.id),
  ]);

  return (
    <ApplicationsView
      applications={sortApplications(applications, now, tz).map((a) => ({ ...a, row: rowStatus(a, now, tz) }))}
      next={nextAction(applications, now, tz)}
      startable={startable}
    />
  );
}
