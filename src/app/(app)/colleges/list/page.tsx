import { formatInTimeZone } from "date-fns-tz";
import { MyListView, type ListItemProp } from "@/components/colleges/my-list-view";
import { isPassed, resolveRoundDeadline } from "@/lib/deadlines";
import { normalizeAdmitRate } from "@/lib/fit";
import { collegeTile } from "@/server/college-colors";
import { getListForUser, getRoundOptions } from "@/server/college-list";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "My college list" };

// These catalog names omit the campus suffix used by the bundled logo files.
const logoAliases: Record<string, string> = {
  "Purdue University": "purdue-university-main-campus",
  "Arizona State University": "arizona-state-university-campus-immersion",
};

export default async function MyCollegeListPage() {
  const user = await requireCurrentUser("/colleges/list");
  const tz = user.timeZone || "UTC";
  const entries = await getListForUser(user.id);
  const roundsByCollege = await getRoundOptions(entries.map((e) => e.collegeId));

  const items: ListItemProp[] = entries.map((e) => ({
    collegeId: e.collegeId,
    slug: e.college.slug,
    name: e.college.name,
    shortName: e.college.shortName,
    logoSlug: logoAliases[e.college.name],
    tile: collegeTile(logoAliases[e.college.name] ?? e.college.slug, e.college.name),
    location: `${e.college.city}, ${e.college.state}`,
    category: e.category,
    affordabilityRisk: e.affordabilityRisk,
    prompt: e.prompt,
    admitRate: normalizeAdmitRate(e.college.admitRate),
    cost: e.college.costOfAttendance,
    sat25: e.college.sat25,
    sat75: e.college.sat75,
    testBlind: e.college.testPolicy === "TEST_BLIND",
    roundId: e.roundId,
    rounds: (roundsByCollege[e.collegeId] ?? []).map((r) => {
      const due = resolveRoundDeadline(r.deadlineAt, r.timeRule, r.collegeTimeZone, tz);
      return {
        id: r.id,
        name: r.name,
        roundType: r.roundType,
        isBinding: r.isBinding,
        isRestrictive: r.isRestrictive,
        display: due.display,
        /* The college's own calendar day, the one its website shows. */
        day: formatInTimeZone(due.at, due.effectiveTimeZone, "MMM d"),
        passed: isPassed(r.deadlineAt, r.timeRule, r.collegeTimeZone, tz),
      };
    }),
  }));

  return <MyListView initialItems={items} satScore={user.profile?.satTakenScore ?? null} />;
}
