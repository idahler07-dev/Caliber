import Link from "next/link";
import { Compass, GraduationCap } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/layout";
import { EmptyState } from "@/components/ui/states";
import { MyListView, type ListItemProp } from "@/components/colleges/my-list-view";
import { resolveRoundDeadline } from "@/lib/deadlines";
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
    roundId: e.roundId,
    rounds: (roundsByCollege[e.collegeId] ?? []).map((r) => ({
      id: r.id,
      name: r.name,
      roundType: r.roundType,
      isBinding: r.isBinding,
      isRestrictive: r.isRestrictive,
      display: resolveRoundDeadline(r.deadlineAt, r.timeRule, r.collegeTimeZone, tz)
        .display,
    })),
  }));

  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Colleges"
        title="My college list"
        lede="Balance Reach, Match, and Safety choices with international aid and round conflict checks."
        aside={
          <Button asChild>
            <Link href="/colleges/explore">Explore colleges</Link>
          </Button>
        }
      />
      {items.length === 0 ? (
        <EmptyState
          icon={<GraduationCap className="size-5" aria-hidden="true" />}
          title="Your college list is empty"
          description="Explore the seeded US colleges and add 2 to 4 Reach, Match, and Safety schools (up to 8 free)."
          action={
            <Button asChild variant="secondary">
              <Link href="/colleges/explore">
                <Compass className="size-4" aria-hidden="true" />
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
