import { formatInTimeZone } from "date-fns-tz";
import { PageHeader } from "@/components/ui/layout";
import { DeadlinesView, type DeadlineItemProp } from "@/components/deadlines-view";
import { daysLeft, formatDeadline, urgency } from "@/lib/deadlines";
import { listDeadlines, syncApplicationDeadlines, upcomingListRoundDeadlines } from "@/server/deadlines";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Deadlines" };

export default async function DeadlinesPage() {
  const user = await requireCurrentUser("/deadlines");
  const tz = user.timeZone || "UTC";
  await syncApplicationDeadlines(user.id, tz);
  const deadlines = await listDeadlines(user.id);
  const now = new Date();
  const suggested = deadlines.some(d => !d.completed && d.dueAt >= now)
    ? []
    : (await upcomingListRoundDeadlines(user.id, now, 3)).rows.map(d => ({
        id: d.id, title: d.title, slug: d.slug, date: formatDeadline(d.dueAt, d.sourceTimeZone, tz),
      }));

  const items: DeadlineItemProp[] = deadlines.map((d) => {
    const days = daysLeft(d.dueAt, now, tz);
    return {
      id: d.id,
      title: d.title,
      category: d.category,
      completed: d.completed,
      month: formatInTimeZone(d.dueAt, tz, "MMM"),
      day: formatInTimeZone(d.dueAt, tz, "d"),
      display: formatInTimeZone(d.dueAt, tz, "MMM d, h:mm a"),
      sourceDisplay: d.sourceTimeZone && d.sourceTimeZone !== tz
        ? formatInTimeZone(d.dueAt, d.sourceTimeZone, "MMM d, h:mm a zzz")
        : null,
      days,
      level: urgency(days),
      slug: d.college?.slug ?? null,
    };
  });

  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Apply"
        title="Deadlines"
        lede={`Application rounds and tasks in your time zone (${tz}).`}
      />
      <DeadlinesView items={items} suggested={suggested} />
    </div>
  );
}
