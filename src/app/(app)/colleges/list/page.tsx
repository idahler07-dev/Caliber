import Link from "next/link";
import { FeaturePrompt } from "@/components/ui/feature-prompt";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/layout";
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
        lede="Check your mix of schools and choose application rounds."
        aside={items.length > 0 && (
          <Button asChild>
            <Link href="/colleges/explore">Explore colleges</Link>
          </Button>
        )}
      />
      {items.length === 0 ? (
        <>
          <FeaturePrompt art="saved" title="Build your college list" body="Bookmark a college to compare costs, financial aid and deadlines here." href="/colleges/explore" label="Browse colleges" />
          <section aria-labelledby="fit-guide">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 id="fit-guide" className="text-lg font-semibold tracking-tight">How to balance your list</h2>
              <Link href="/profile" className="text-sm font-medium text-ink-2 underline underline-offset-4">Update profile</Link>
            </div>
            <dl className="grid divide-y overflow-hidden rounded-2xl border border-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {[
                ["Reach", "Admission is competitive for your profile.", "bg-bad-dot"],
                ["Match", "Your grades and scores line up with typical admits.", "bg-warn-dot"],
                ["Safety", "Your academics are strong for this school. Check that you can afford it, too.", "bg-ok-dot"],
              ].map(([label, line, color]) => (
                <div key={label} className="grid grid-cols-[74px_minmax(0,1fr)] items-baseline gap-2 p-4 sm:block sm:p-5">
                  <dt className="flex items-center gap-2 text-sm font-semibold"><span className={`size-2 rounded-full ${color}`} />{label}</dt>
                  <dd className="text-sm leading-5 text-ink-2 sm:mt-2">{line}</dd>
                </div>
              ))}
            </dl>
          </section>
        </>
      ) : (
        <MyListView initialItems={items} />
      )}
    </div>
  );
}
