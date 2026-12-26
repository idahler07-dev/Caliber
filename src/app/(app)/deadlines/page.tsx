import { formatInTimeZone } from "date-fns-tz";
import { DeadlinesView, type DeadlineItemProp } from "@/components/deadlines-view";
import { prisma } from "@/lib/db";
import { daysLeft, formatDeadline, safeTimeZone } from "@/lib/deadlines";
import { listDeadlines, syncApplicationDeadlines, upcomingListRoundDeadlines } from "@/server/deadlines";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Deadlines" };

export default async function DeadlinesPage() {
  const user = await requireCurrentUser("/deadlines");
  const tz = safeTimeZone(user.timeZone);
  await syncApplicationDeadlines(user.id, tz);
  const [deadlines, entries] = await Promise.all([
    listDeadlines(user.id),
    prisma.listEntry.findMany({
      where: { userId: user.id },
      select: { college: { select: { id: true, name: true } } },
      orderBy: { college: { name: "asc" } },
    }),
  ]);
  const now = new Date();
  const suggested = deadlines.some(d => !d.completed && d.dueAt >= now)
    ? []
    : (await upcomingListRoundDeadlines(user.id, now, 3)).rows.map(d => ({
        id: d.id, title: d.title, slug: d.slug,
        date: formatInTimeZone(d.dueAt, tz, "MMM d, h:mm a 'your time'"),
      }));

  const today = formatInTimeZone(now, tz, "yyyy-MM-dd");
  const daysInWeek = 8 - Number(formatInTimeZone(now, tz, "i"));
  const items: DeadlineItemProp[] = deadlines.map(d => {
    const days = daysLeft(d.dueAt, now, tz);
    return {
      id: d.id,
      title: d.title,
      custom: d.category === "custom",
      completed: d.completed,
      college: d.college,
      dueAt: d.dueAt.toISOString(),
      past: d.dueAt < now,
      days,
      date: formatInTimeZone(d.dueAt, tz, "yyyy-MM-dd"),
      time: formatInTimeZone(d.dueAt, tz, "HH:mm"),
      localTime: formatInTimeZone(d.dueAt, tz, "h:mm a"),
      localDate: formatInTimeZone(d.dueAt, tz, "MMM d"),
      group: days < daysInWeek ? "This week" : formatInTimeZone(d.dueAt, tz, "MMMM yyyy"),
      display: formatDeadline(d.dueAt, d.sourceTimeZone || tz, tz),
    };
  });

  return <DeadlinesView items={items} suggested={suggested} today={today}
    colleges={entries.map(entry => entry.college)} zone={tz} />;
}
