import Link from "next/link";
import { formatInTimeZone } from "date-fns-tz";
import {
  ArrowRight,
  Calendar,
  Chalkboard,
  CheckCircle,
  ChevronRight,
  Circle,
  Compass,
  GraduationCap,
  ListChecks,
} from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { CRing } from "@/components/ui/c-ring";
import { Cal } from "@/components/ui/cal";
import { Card, ListRow } from "@/components/ui/controls";
import {
  CardTitle,
  CollegeLogo,
  DateTile,
  DueIn,
  FocusStat,
  StepsBar,
} from "@/components/ui/data";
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
import { daysLeft } from "@/lib/deadlines";
import { prisma } from "@/lib/db";
import { listDeadlines } from "@/server/deadlines";
import { latestEstimates, practiceQuota, reviewCounts } from "@/server/sat";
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

function formatAdmitOneIn(rate: number | null | undefined): string {
  if (rate == null || rate <= 0) return en.brand.notVerified;
  const frac = rate > 1 ? rate / 100 : rate;
  if (frac <= 0) return en.brand.notVerified;
  if (frac >= 0.67) return `${Math.round(frac * 100)}%`;
  const denom = Math.max(1, Math.round(1 / frac));
  return `1 in ${denom}`;
}

export default async function HomePage() {
  const user = await requireCurrentUser("/home");
  const [colleges, deadlines, satQuota, satReview, satEst] = await Promise.all([
    prisma.college.findMany({
      include: {
        aid: true,
      },
      orderBy: { name: "asc" },
    }),
    listDeadlines(user.id),
    practiceQuota(user.id),
    reviewCounts(user.id),
    latestEstimates(user.id),
  ]);

  const displayName = user.profile?.preferredName ?? user.name ?? "Student";
  const { greeting, dateLabel, tz } = getGreetingAndDate(user.timeZone);
  const now = new Date();

  const upcomingDeadlines = deadlines
    .filter((d) => !d.completed)
    .slice(0, 3)
    .map((d) => ({
      id: d.id,
      title: d.title,
      days: daysLeft(d.dueAt, now, tz),
      shortDate: formatInTimeZone(d.dueAt, tz, "MMM d"),
    }));

  const currentSat =
    satEst.RW != null && satEst.MATH != null
      ? satEst.RW + satEst.MATH
      : (user.profile?.satTakenScore ?? null);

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
        kicker={`${dateLabel} · ${tz}${
          user.profile?.graduationYear
            ? ` · Class of ${user.profile.graduationYear}`
            : ""
        }`}
        title={`${greeting}, ${displayName}`}
        lede="Your starting plan, next steps, and 9 matched US colleges."
      />

      {/* Quiet bento strip: one dark Next step tile, deadlines, SAT today */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div className="flex flex-col justify-between gap-4 rounded-[20px] bg-ink p-5 text-white md:col-span-2 lg:col-span-1">
          <div className="space-y-2">
            <div className="text-label font-medium text-white/60">Next step</div>
            <h2 className="text-lg font-semibold leading-6 tracking-[-.015em] text-white">
              {nextChecklistItem
                ? nextChecklistItem.title
                : "Review your 9 matched colleges"}
            </h2>
            <p className="text-sm text-white/70">
              {nextChecklistItem
                ? `${nextChecklistItem.minutes} min · Sharpens your Reach, Match, and Safety bands.`
                : "Your Stage 2 profile basics are complete. Compare aid and start your list."}
            </p>
          </div>
          <div className="flex items-center justify-between gap-3 pt-1">
            <span className="text-label text-white/60 tabular-nums">
              {profileSummary.stage2CompleteCount} of{" "}
              {profileSummary.stage2TotalCount} steps done
            </span>
            <Link
              href={nextChecklistItem?.href ?? "/colleges/explore"}
              className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-[12px] bg-white px-4 text-sm font-semibold text-ink no-underline transition-transform duration-150 hover:bg-white/90 active:scale-[.985]"
            >
              {nextChecklistItem ? "Continue" : "Explore colleges"}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <Card className="gap-4 p-5">
          <CardTitle
            icon={Calendar}
            title="Deadlines"
            aside={
              <Link
                href="/deadlines"
                className="text-label font-medium text-muted-foreground hover:text-ink"
              >
                All
              </Link>
            }
          />
          {upcomingDeadlines.length === 0 ? (
            <div className="flex flex-1 flex-col justify-between gap-2 text-sm text-muted-foreground">
              <p>Pick a college round or add a task to track dates here.</p>
              <Link
                href="/deadlines"
                className="inline-flex items-center gap-1 text-sm font-medium text-ink hover:underline"
              >
                Add deadline
                <ChevronRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <div className="space-y-2.5">
              {upcomingDeadlines.map((d) => (
                <Link
                  key={d.id}
                  href="/deadlines"
                  className="flex items-center gap-3 rounded-xl px-1.5 py-1 transition-colors hover:bg-subtle"
                >
                  <DateTile date={d.shortDate} soon={d.days <= 3} />
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">
                    {d.title}
                  </span>
                  <DueIn days={d.days} date={d.shortDate} />
                </Link>
              ))}
            </div>
          )}
        </Card>

        <Card className="gap-4 p-5">
          <CardTitle
            icon={Chalkboard}
            title="SAT today"
            aside={
              <Link
                href="/sat"
                className="text-label font-medium text-muted-foreground hover:text-ink"
              >
                Overview
              </Link>
            }
          />
          <FocusStat
            label={currentSat != null ? "Score estimate" : "Daily questions left"}
            value={
              currentSat != null
                ? currentSat
                : Number.isFinite(satQuota.limit)
                  ? satQuota.left
                  : satQuota.used
            }
            unit={
              currentSat != null
                ? "/ 1600"
                : Number.isFinite(satQuota.limit)
                  ? `of ${satQuota.limit}`
                  : "answered"
            }
            line={`${satReview.due} review ${satReview.due === 1 ? "question" : "questions"} due · ${
              Number.isFinite(satQuota.limit)
                ? `${satQuota.left} of ${satQuota.limit} left today`
                : `${satQuota.used} answered today`
            }`}
          />
          <div className="mt-auto">
            <Button asChild variant="secondary" size="sm" className="w-full">
              <Link href="/sat/practice">Practice questions</Link>
            </Button>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
        <div className="space-y-6">
          {/* Stage 2 progressive setup checklist */}
          <Card className="gap-4 p-6">
            <CardTitle
              icon={ListChecks}
              title={en.home.checklistTitle}
              aside={
                <span className="text-label font-medium text-muted-foreground tabular-nums">
                  {profileSummary.stage2CompleteCount} of{" "}
                  {profileSummary.stage2TotalCount} done
                </span>
              }
            />
            <p className="text-sm text-ink-2">{en.home.checklistSubtitle}</p>

            <StepsBar
              done={profileSummary.stage2CompleteCount}
              total={profileSummary.stage2TotalCount}
            />

            <div className="divide-y">
              {profileSummary.checklist.map((item) => (
                <ListRow key={item.id} className="justify-between px-1 py-2.5">
                  <div className="flex min-w-0 items-center gap-3">
                    {item.done ? (
                      <CheckCircle
                        className="size-4 shrink-0 text-ok-dot"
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
                      <span className="ml-2 text-xs text-muted-foreground tabular-nums">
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

          {/* 9 matched colleges */}
          <Card className="gap-5 p-6">
            <CardTitle
              icon={GraduationCap}
              title={en.home.matchesTitle}
              aside={
                <Button asChild variant="secondary" size="sm">
                  <Link href="/colleges/explore">
                    Explore all {colleges.length.toLocaleString("en-US")}
                  </Link>
                </Button>
              }
            />
            <p className="-mt-2 text-sm text-ink-2">{en.home.matchesSubtitle}</p>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-y py-2.5 text-sm tabular-nums">
              <span className="inline-flex items-center gap-2 text-ink">
                <CategoryTag category="REACH" />
                <span className="text-muted-foreground">{reachCount}</span>
              </span>
              <span className="inline-flex items-center gap-2 text-ink">
                <CategoryTag category="MATCH" />
                <span className="text-muted-foreground">{matchCount}</span>
              </span>
              <span className="inline-flex items-center gap-2 text-ink">
                <CategoryTag category="SAFETY" />
                <span className="text-muted-foreground">{safetyCount}</span>
              </span>
            </div>

            {matches.length === 0 ? (
              <EmptyState
                icon={<Compass className="size-5" aria-hidden="true" />}
                title="No colleges loaded yet"
                description="Load the college catalog to see matched schools here."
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
                      className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <CollegeLogo name={college.name} size={40} />
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                            <Link
                              href={`/colleges/${college.slug}`}
                              className="text-base font-semibold text-ink underline-offset-4 hover:underline"
                            >
                              {college.name}
                            </Link>
                            <CategoryTag category={fit.category} />
                            <AffordabilityBadge risk={fit.affordabilityRisk} />
                          </div>
                          <p className="text-sm text-ink-2">{fit.reason}</p>
                          <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground tabular-nums">
                            <span>
                              {college.city}, {college.state}
                            </span>
                            <span>
                              Admit: {formatAdmitOneIn(college.admitRate)}
                            </span>
                            <span>
                              Cost: {formatMoney(college.costOfAttendance ?? null)}
                            </span>
                            <span>
                              {fullEval.fitScore !== null
                                ? `Fit: ${fullEval.fitScore}% · ${fullEval.signalsCompared} of 4 parts`
                                : "Add your scores to see your fit."}
                            </span>
                          </div>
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
                <div className="text-label font-medium text-muted-foreground">
                  Profile strength
                </div>
                <div className="mt-0.5 text-lg font-semibold text-ink tabular-nums">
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
                <div className="text-sm font-semibold text-ink">Ask Cal</div>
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
                Ask Cal what to do this week
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </Card>

          <Card className="gap-2 p-5">
            <div className="text-label font-medium text-muted-foreground">
              Jump to
            </div>
            <div className="divide-y">
              {[
                { href: "/colleges/list", label: "My college list" },
                { href: "/essays", label: "Essays & supplements" },
                { href: "/money", label: "Cost & aid estimator" },
                { href: "/sat/review", label: "SAT spaced review" },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex items-center justify-between py-2.5 text-sm font-medium text-ink-2 transition-colors hover:text-ink"
                >
                  <span>{link.label}</span>
                  <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
