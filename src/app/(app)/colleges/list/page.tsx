import { formatInTimeZone } from "date-fns-tz";
import { eligibleIntlAward, intlCostOfAttendance } from "@/lib/money";
import { MyListView, type ListItemProp } from "@/components/colleges/my-list-view";
import { isPassed, resolveRoundDeadline, safeTimeZone } from "@/lib/deadlines";
import { getListForUser, getRoundOptions } from "@/server/college-list";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "My college list" };

export default async function MyCollegeListPage() {
  const user = await requireCurrentUser("/colleges/list");
  const tz = safeTimeZone(user.timeZone, "UTC");
  const entries = await getListForUser(user.id);
  const roundsByCollege = await getRoundOptions(entries.map((e) => e.collegeId));
  const now = new Date();

  const items: ListItemProp[] = entries.map((e) => ({
    collegeId: e.collegeId,
    slug: e.college.slug,
    name: e.college.name,
    location: `${e.college.city}, ${e.college.state}`,
    category: e.category,
    applicationId: e.college.applications[0]?.id,
    cost: estimate(e.college),
    affordabilityRisk: e.affordabilityRisk,
    reason: e.reason,
    prompt: e.prompt,
    roundId: e.roundId,
    rounds: (roundsByCollege[e.collegeId] ?? []).map((r) => {
      const resolved = resolveRoundDeadline(r.deadlineAt, r.timeRule, r.collegeTimeZone, tz);
      return {
        id: r.id,
        name: r.name,
        roundType: r.roundType,
        isBinding: r.isBinding,
        isRestrictive: r.isRestrictive,
        display: resolved.display,
        localDate: formatInTimeZone(resolved.at, tz, "MMM d"),
        passed: isPassed(r.deadlineAt, r.timeRule, r.collegeTimeZone, tz, now),
      };
    }),
  }));

  return <MyListView initialItems={items} />;
}

function estimate(college: Awaited<ReturnType<typeof getListForUser>>[number]["college"]) {
  const cost = intlCostOfAttendance(college);
  return cost === null ? null : Math.max(0, cost - (eligibleIntlAward(college.aid ?? {}) ?? 0));
}
