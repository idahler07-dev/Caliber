import Link from "next/link";
import { formatInTimeZone } from "date-fns-tz";
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Compass,
  Sparkles,
} from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { CRing } from "@/components/ui/c-ring";
import { Cal } from "@/components/ui/cal";
import { Badge, Card, ListRow, Overline, Progress } from "@/components/ui/controls";
import { PageHeader } from "@/components/ui/layout";
import {
  AffordabilityBadge,
  CategoryTag,
  EmptyState,
} from "@/components/ui/states";
import { computeProfileCompletion } from "@/lib/admissions/profile";
import {
  evaluateCollegeFit,
  suggestColleges,
  type CollegeFitInput,
  type StudentFitInput,
} from "@/lib/admissions/suggestions";
import { prisma } from "@/lib/db";
import { requireCurrentUser } from "@/server/session";
import { en } from "@/messages/en";

export const dynamic = "force-dynamic";

function getGreetingAndDate(timeZone: string) {
  const now = new Date();
  let tz = timeZone || "UTC";
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz });
  } catch {
    tz = "UTC";
  }

  const hourStr = formatInTimeZone(now, tz, "H");
  const hour = Number(hourStr);
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const dateLabel = formatInTimeZone(now, tz, "EEEE, MMM d");
  return { greeting, dateLabel, tz };
}

function formatMoney(usd: number | null): string {
  if (usd === null) return en.brand.notVerified;
  return `$${usd.toLocaleString("en-US")}/yr`;
}

export default async function HomePage() {
  const user = await requireCurrentUser("/home");
  const colleges = await prisma.college.findMany({
    include: {
      aid: true,
    },
    orderBy: { name: "asc" },
  });

  const displayName = user.profile?.preferredName ?? user.name ?? "Student";
  const { greeting, dateLabel, tz } = getGreetingAndDate(user.timeZone);

  const profileSummary = computeProfileCompletion({
    ageConfirmedAt: user.ageConfirmedAt,
    preferredName: user.profile?.preferredName ?? user.name,
    gradeLevel: user.profile?.gradeLevel,
    graduationYear: user.profile?.graduationYear,
    country: user.profile?.country,
    budgetBand: user.profile?.budgetBand,
    intendedMajor: user.profile?.intendedMajor,
    satStatus: user.profile?.satStatus,
    satTakenScore: user.profile?.satTakenScore,
    satTargetScore: user.profile?.satTargetScore,
    gpaNormalized4: user.profile?.gpaNormalized4,
    gpaRaw: user.profile?.gpaRaw,
    englishTestType: user.profile?.englishTestType,
    studyWindow: user.profile?.studyWindow,
    activitiesCount: user.activities.length,
    honorsCount: user.honors.length,
    listCount: user._count.listEntries,
  });

  const studentFit: StudentFitInput = {
    satScore: user.profile?.satTakenScore ?? null,
    gpaNormalized4: user.profile?.gpaNormalized4 ?? null,
    intendedMajor: user.profile?.intendedMajor ?? null,
    budgetBand: user.profile?.budgetBand ?? null,
    country: user.profile?.country ?? null,
    preferredSize: user.preference?.preferredSize ?? null,
    preferredSetting: user.preference?.preferredSetting ?? null,
    preferredRegions: user.preference?.preferredRegions ?? [],
  };

  const fitInputs: CollegeFitInput[] = colleges.map((c) => ({
    id: c.id,
    slug: c.slug,
    name: c.name,
    shortName: c.shortName,
    city: c.city,
    state: c.state,
    region: c.region,
    control: c.control,
    setting: c.setting,
    size: c.size,
    admitRate: c.admitRate,
    sat25: c.sat25,
    sat75: c.sat75,
    gpaAvg: c.gpaAvg,
    costOfAttendance: c.costOfAttendance,
    testPolicy: c.testPolicy,
    popularMajors: c.popularMajors,
    aid: c.aid
      ? {
          intlAidPolicy: c.aid.intlAidPolicy,
          meetsFullNeedIntl: c.aid.meetsFullNeedIntl,
          meritAidIntl: c.aid.meritAidIntl,
          isfaaAccepted: c.aid.isfaaAccepted,
          avgIntlAwardUsd: c.aid.avgIntlAwardUsd,
        }
      : null,
  }));

  const matches = suggestColleges(studentFit, fitInputs, 9);
  const reachCount = matches.filter((m) => m.fit.category === "REACH").length;
  const matchCount = matches.filter((m) => m.fit.category === "MATCH").length;
  const safetyCount = matches.filter((m) => m.fit.category === "SAFETY").length;

  const nextChecklistItem =
    profileSummary.checklist.find((item) => !item.done) ?? null;

  return (
    <div className="space-y-8">
      <PageHeader
        kicker={`${dateLabel} · ${tz}`}
        title={`${greeting}, ${displayName}`}
        lede="Your starting plan, next steps, and 9 matched US colleges."
        aside={
          user.profile?.graduationYear ? (
            <Badge variant="muted" className="h-7 px-3 text-xs">
              Class of {user.profile.graduationYear}
            </Badge>
          ) : null
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <div className="space-y-6">
          {/* Next step card */}
          <Card className="gap-4 p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-1">
                <Overline className="mb-1">Next step</Overline>
                <h2 className="text-xl font-bold tracking-[-0.015em] text-ink">
                  {nextChecklistItem
                    ? `${nextChecklistItem.title} · ${nextChecklistItem.minutes} min`
                    : "Explore and compare your 9 matched colleges"}
                </h2>
                <p className="text-sm text-ink-2">
                  {nextChecklistItem
                    ? "Adding Stage 2 details sharpens your Reach, Match, and Safety bands."
                    : "Your Stage 2 profile basics are complete. Review aid details and start building your list."}
                </p>
              </div>
              <Button asChild>
                <Link href={nextChecklistItem?.href ?? "/colleges/explore"}>
                  {nextChecklistItem ? "Continue" : "Explore colleges"}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </Card>

          {/* Stage 2 progressive setup checklist */}
          <Card className="gap-4 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-ink">
                  {en.home.checklistTitle}
                </h2>
                <p className="text-sm text-ink-2">{en.home.checklistSubtitle}</p>
              </div>
              <span className="text-xs font-semibold text-muted-foreground">
                {profileSummary.stage2CompleteCount} of{" "}
                {profileSummary.stage2TotalCount} done
              </span>
            </div>

            <Progress
              value={
                (profileSummary.stage2CompleteCount /
                  Math.max(1, profileSummary.stage2TotalCount)) *
                100
              }
              aria-label="Stage 2 setup checklist progress"
            />

            <div className="divide-y">
              {profileSummary.checklist.map((item) => (
                <ListRow key={item.id} className="justify-between px-1 py-2.5">
                  <div className="flex min-w-0 items-center gap-3">
                    {item.done ? (
                      <CheckCircle2
                        className="size-4 shrink-0 text-ok"
                        aria-hidden="true"
                      />
                    ) : (
                      <Circle
                        className="size-4 shrink-0 text-dis"
                        aria-hidden="true"
                      />
                    )}
                    <div className="min-w-0">
                      <span
                        className={
                          item.done
                            ? "text-sm font-medium text-muted-foreground line-through"
                            : "text-sm font-semibold text-ink"
                        }
                      >
                        {item.title}
                      </span>
                      <span className="ml-2 text-xs text-muted-foreground">
                        · {item.minutes} min
                      </span>
                    </div>
                  </div>
                  <Button asChild variant="ghost" size="sm">
                    <Link href={item.href}>{item.done ? "Edit" : "Start"}</Link>
                  </Button>
                </ListRow>
              ))}
            </div>
          </Card>

          {/* 9 matched sample colleges */}
          <Card className="gap-5 p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-ink">
                  {en.home.matchesTitle}
                </h2>
                <p className="text-sm text-ink-2">{en.home.matchesSubtitle}</p>
              </div>
              <Button asChild variant="secondary" size="sm">
                <Link href="/colleges/explore">Explore all 20</Link>
              </Button>
            </div>

            {/* Balance summary */}
            <div className="grid grid-cols-3 gap-3 rounded-2xl bg-subtle p-3.5">
              <div>
                <div className="text-xs font-semibold text-bad-dark">Reach</div>
                <div className="text-xl font-extrabold text-ink">{reachCount}</div>
              </div>
              <div>
                <div className="text-xs font-semibold text-warn">Match</div>
                <div className="text-xl font-extrabold text-ink">{matchCount}</div>
              </div>
              <div>
                <div className="text-xs font-semibold text-ok-dark">Safety</div>
                <div className="text-xl font-extrabold text-ink">{safetyCount}</div>
              </div>
            </div>

            {matches.length === 0 ? (
              <EmptyState
                icon={<Compass className="size-5" aria-hidden="true" />}
                title="No sample colleges loaded yet"
                description="Run the database seed to load the 20 sample international-aid colleges."
                action={
                  <Button asChild>
                    <Link href="/colleges/explore">Open Explore</Link>
                  </Button>
                }
              />
            ) : (
              <div className="divide-y">
                {matches.map(({ college, fit }) => {
                  const fullEval = evaluateCollegeFit(studentFit, college);
                  return (
                    <div
                      key={college.id}
                      className="flex flex-col gap-2.5 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            href={`/colleges/${college.slug}`}
                            className="text-base font-bold text-ink underline-offset-4 hover:underline"
                          >
                            {college.name}
                          </Link>
                          <CategoryTag category={fit.category} />
                          <AffordabilityBadge risk={fit.affordabilityRisk} />
                        </div>
                        <p className="text-sm text-ink-2">{fit.reason}</p>
                        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                          <span>
                            {college.city}, {college.state}
                          </span>
                          <span>
                            Admit:{" "}
                            {college.admitRate != null
                              ? `${Math.round(college.admitRate * 100)}%`
                              : en.brand.notVerified}
                          </span>
                          <span>
                            Cost: {formatMoney(college.costOfAttendance ?? null)}
                          </span>
                          <span>
                            {fullEval.fitScore !== null
                              ? `Fit: ${fullEval.fitScore}% · Based on ${fullEval.signalsCompared} of 4 parts`
                              : "Add your scores to see your fit."}
                          </span>
                        </div>
                      </div>
                      <Button
                        asChild
                        variant="secondary"
                        size="sm"
                        className="self-start sm:self-center"
                      >
                        <Link href={`/colleges/${college.slug}`}>Inspect</Link>
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}

            <p className="border-t pt-3 text-xs text-muted-foreground">
              Fit is how well a college matches you, not your chance of getting in.
            </p>
          </Card>
        </div>

        {/* Right rail */}
        <div className="space-y-6">
          <Card className="gap-4 p-5">
            <div className="flex items-center gap-4">
              <CRing value={profileSummary.percent / 100} size={72} label />
              <div>
                <Overline className="mb-1">Profile strength</Overline>
                <div className="text-lg font-extrabold text-ink">
                  {profileSummary.percent} / 100
                </div>
                <p className="text-xs text-muted-foreground">
                  Completeness score
                </p>
              </div>
            </div>

            {profileSummary.topFixes.length > 0 ? (
              <div className="space-y-1.5 border-t pt-3">
                <div className="text-xs font-semibold text-ink">Top fixes</div>
                <ul className="space-y-1 text-xs text-ink-2">
                  {profileSummary.topFixes.map((fix) => (
                    <li key={fix}>• {fix}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            <p className="border-t pt-3 text-xs leading-relaxed text-muted-foreground">
              {en.brand.nonAdmissionDisclaimer}
            </p>
          </Card>

          {/* Single <Cal /> on /home */}
          <Card className="gap-4 p-5">
            <div className="flex items-center gap-3">
              <Cal size={32} />
              <div>
                <div className="text-sm font-bold text-ink">Ask Cal</div>
                <div className="text-xs text-muted-foreground">
                  Counselor &amp; SAT tutor
                </div>
              </div>
            </div>
            <p className="text-sm text-ink-2">
              Need help deciding which early rounds fit your aid needs or target SAT score?
            </p>
            <Button asChild variant="secondary" className="w-full">
              <Link href="/cal">
                <Sparkles className="size-4" aria-hidden="true" />
                Ask Cal what to do this week
              </Link>
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
