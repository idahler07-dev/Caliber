import { TaskArt } from "@/components/ui/task-art";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/states";
import { PageHeader } from "@/components/ui/layout";
import { MyListView, type ListItemProp } from "@/components/colleges/my-list-view";
import { isPassed, resolveRoundDeadline } from "@/lib/deadlines";
import { getListForUser, getRoundOptions } from "@/server/college-list";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "My college list" };

export default async function MyCollegeListPage() {
  const user = await requireCurrentUser("/colleges/list");
  const tz = user.timeZone || "UTC";
  const entries = await getListForUser(user.id);
  const roundsByCollege = await getRoundOptions(entries.map((e) => e.collegeId));

  const items: ListItemProp[] = entries.map((e) => ({
    collegeId: e.collegeId,
    slug: e.college.slug,
    name: e.college.name,
    location: `${e.college.city}, ${e.college.state}`,
    category: e.category,
    affordabilityRisk: e.affordabilityRisk,
    reason: e.reason,
    prompt: e.prompt,
    roundId: e.roundId,
    rounds: (roundsByCollege[e.collegeId] ?? []).map((r) => ({
      id: r.id,
      name: r.name,
      roundType: r.roundType,
      isBinding: r.isBinding,
      isRestrictive: r.isRestrictive,
      display: resolveRoundDeadline(r.deadlineAt, r.timeRule, r.collegeTimeZone, tz)
        .display,
      passed: isPassed(r.deadlineAt, r.timeRule, r.collegeTimeZone, tz),
    })),
  }));

  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Colleges"
        title="My college list"
        lede="Check your mix of schools and choose application rounds."
        aside={items.length > 0 && (
          <Button asChild>
            <Link href="/colleges/explore">Explore colleges</Link>
          </Button>
        )}
      />
      {items.length === 0 ? (
        <EmptyState
          art={<TaskArt name="campus" className="w-full max-w-[260px]" />}
          title="Your college list is empty"
          description="Add two to four Reach, Match and Safety colleges from Explore. The free plan holds up to 8."
          action={
            <Button asChild variant="secondary">
              <Link href="/colleges/explore">
                Browse colleges
              </Link>
            </Button>
          }
        />
      ) : (
        <MyListView initialItems={items} />
      )}
    </div>
  );
}
