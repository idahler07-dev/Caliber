"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  Flag,
  Lock,
} from "@/components/ui/icons";
import type {
  AffordabilityRisk,
  ApplicationPlatform,
  ApplicationRoundType,
  CampusSetting,
  CollegeControl,
  CollegeSize,
  FitCategory,
  IntlAidPolicy,
  TestPolicy,
} from "@/generated/prisma/client";
import { AddRemoveButton } from "@/components/ui/add-remove-button";
import { Button } from "@/components/ui/button";
import { Badge, Card, Overline } from "@/components/ui/controls";
import { CollegeLogo, MeterBar } from "@/components/ui/data";
import { AffordabilityBadge, CategoryTag } from "@/components/ui/states";
import { cn } from "@/lib/utils";
import { en } from "@/messages/en";

function formatAdmitOneIn(rate: number | null): string {
  if (rate == null || rate <= 0) return en.brand.notVerified;
  const frac = rate > 1 ? rate / 100 : rate;
  if (frac <= 0) return en.brand.notVerified;
  if (frac >= 0.67) return `${Math.round(frac * 100)}%`;
  const denom = Math.max(1, Math.round(1 / frac));
  return `1 in ${denom}`;
}

export type CollegeDetailRound = {
  id: string;
  name: string;
  roundType: ApplicationRoundType;
  isBinding: boolean;
  isRestrictive: boolean;
  deadlineDisplay: string;
  daysLeft: number;
  urgency: "normal" | "amber" | "red";
};

export type CollegeDetailSource = {
  id: string;
  category: string;
  sourceName: string;
  sourceUrl: string | null;
  checkedDateLabel: string;
  notes: string | null;
};

export type CollegeDetailProp = {
  id: string;
  slug: string;
  name: string;
  shortName: string | null;
  city: string;
  state: string;
  region: string;
  control: CollegeControl;
  setting: CampusSetting;
  size: CollegeSize;
  undergradCount: number | null;
  admitRate: number | null;
  sat25: number | null;
  sat75: number | null;
  gpaAvg: number | null;
  costOfAttendance: number | null;
  tuition: number | null;
  intlPercent: number | null;
  retentionRate: number | null;
  graduationRate: number | null;
  testPolicy: TestPolicy;
  popularMajors: string[];
  websiteUrl: string | null;
  aid: {
    intlAidPolicy: IntlAidPolicy;
    meetsFullNeedIntl: boolean;
    meritAidIntl: boolean;
    isfaaAccepted: boolean;
    cssProfileRequired: boolean;
    cssFeeWaiverAvailable: boolean;
    intlRecipientsCount: number | null;
    avgIntlAwardUsd: number | null;
    aidDeadlineNote: string | null;
    netPriceCalcUrl: string | null;
  } | null;
  requirements: {
    platform: ApplicationPlatform;
    commonAppRequired: boolean;
    supplementCount: number;
    recCount: number;
    interviewPolicy: string | null;
    englishMinIelts: number | null;
    englishMinToefl: number | null;
    englishMinDet: number | null;
    englishWaiverAvailable: boolean;
    appFeeUsd: number | null;
    feeWaiverAvailable: boolean;
    notes: string | null;
  } | null;
  rounds: CollegeDetailRound[];
  sources: CollegeDetailSource[];
  anonymizedOutcomes: {
    count: number;
    avgAidUsd: number | null;
    avgNetCostUsd: number | null;
  };
};

export type CollegeDetailFitProp = {
  category: FitCategory;
  fitScore: number | null;
  affordabilityRisk: AffordabilityRisk;
  signalsCompared: number;
  reason: string;
  parts: {
    academic: number | "n/a";
    affordability: number | "n/a";
    major: number | "n/a";
    preferences: number | "n/a";
  };
  whatWouldChange: string[];
} | null;

type TabId = "fit" | "applying" | "aid" | "academics" | "students";

const TABS: { id: TabId; label: string }[] = [
  { id: "fit", label: "Fit" },
  { id: "applying", label: "Applying" },
  { id: "aid", label: "Costs & aid" },
  { id: "academics", label: "Academics" },
  { id: "students", label: "Students" },
];

function formatUsd(n: number | null | undefined): string {
  if (n === null || n === undefined) return en.brand.notVerified;
  return `$${n.toLocaleString("en-US")}`;
}

function formatBool(v: boolean | null | undefined): string {
  if (v === null || v === undefined) return en.brand.notVerified;
  return v ? "Yes" : "No";
}

function formatAidPolicyLabel(policy?: IntlAidPolicy | null): string {
  switch (policy) {
    case "NEED_BLIND":
      return "Need-blind for internationals";
    case "NEED_AWARE":
      return "Need-aware for internationals";
    case "LIMITED":
      return "Limited aid for internationals";
    case "NONE":
      return "No need-based international aid";
    default:
      return en.brand.notVerified;
  }
}

function formatPlatformLabel(platform?: ApplicationPlatform | null): string {
  switch (platform) {
    case "COMMON_APP":
      return "Common App";
    case "UC":
      return "UC Application";
    case "COALITION":
      return "Coalition App";
    case "DIRECT":
      return "Direct college portal";
    default:
      return en.brand.notVerified;
  }
}

function formatTestPolicy(policy: TestPolicy): string {
  switch (policy) {
    case "REQUIRED":
      return "SAT / ACT required";
    case "TEST_OPTIONAL":
      return "Test-optional";
    case "TEST_BLIND":
      return "Test-blind";
    default:
      return en.brand.notVerified;
  }
}

function formatSizeLabel(size: CollegeSize): string {
  if (size === "SMALL") return "Small (<3,000)";
  if (size === "MEDIUM") return "Medium (3,000–12,000)";
  return "Large (12,000+)";
}

function formatSettingLabel(setting: CampusSetting): string {
  if (setting === "URBAN") return "Urban";
  if (setting === "SUBURBAN") return "Suburban";
  return "Rural";
}

function FactRow({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  const isMissing = value === en.brand.notVerified;
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
      <span className="text-ink-2">{label}</span>
      <span
        className={cn(
          "text-right font-semibold",
          isMissing ? "font-medium text-muted-foreground" : "text-ink",
        )}
      >
        {value}
      </span>
    </div>
  );
}

export function CollegeDetailView({
  college,
  fit,
  isSignedIn,
  initiallyOnList,
  hasApplication,
  studentMajor,
  studentTimeZone,
}: {
  college: CollegeDetailProp;
  fit: CollegeDetailFitProp;
  isSignedIn: boolean;
  initiallyOnList: boolean;
  hasApplication: boolean;
  studentMajor: string | null;
  studentTimeZone: string;
}) {
  const [activeTab, setActiveTab] = React.useState<TabId>("fit");
  const [onList, setOnList] = React.useState(initiallyOnList);
  const [listBusy, setListBusy] = React.useState(false);

  const signInReturnUrl = `/sign-in?next=${encodeURIComponent(`/colleges/${college.slug}`)}`;

  const handleToggleList = async () => {
    if (!isSignedIn || listBusy) return;
    setListBusy(true);
    try {
      if (onList) {
        const res = await fetch(
          `/api/colleges/list?collegeId=${encodeURIComponent(college.id)}`,
          { method: "DELETE" },
        );
        if (!res.ok) {
          toast.error("Could not remove college from your list.");
          return;
        }
        setOnList(false);
        toast("Removed from your list", {
          action: {
            label: "Undo",
            onClick: () => void handleAddQuiet(),
          },
        });
      } else {
        const res = await fetch("/api/colleges/list", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ collegeId: college.id }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          error?: string;
          limit?: number;
        };
        if (!res.ok) {
          if (data.error === "free_limit_reached") {
            toast.error(`Free plans save up to ${data.limit ?? 8} colleges.`, {
              description: "Remove a college or preview Plus to expand your list.",
            });
          } else {
            toast.error("Could not add college to your list.");
          }
          return;
        }
        setOnList(true);
        toast.success("Added to your list", {
          action: {
            label: "Undo",
            onClick: () => void handleRemoveQuiet(),
          },
        });
      }
    } finally {
      setListBusy(false);
    }
  };

  const handleAddQuiet = async () => {
    const res = await fetch("/api/colleges/list", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ collegeId: college.id }),
    });
    if (res.ok) setOnList(true);
  };

  const handleRemoveQuiet = async () => {
    const res = await fetch(
      `/api/colleges/list?collegeId=${encodeURIComponent(college.id)}`,
      { method: "DELETE" },
    );
    if (res.ok) setOnList(false);
  };

  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number,
  ) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setActiveTab(TABS[(idx + 1) % TABS.length].id);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setActiveTab(TABS[(idx - 1 + TABS.length) % TABS.length].id);
    }
  };

  const listButton = isSignedIn ? (
    <AddRemoveButton
      added={onList}
      pending={listBusy}
      variant="default"
      onAdd={handleToggleList}
      onRemove={handleToggleList}
      className="px-4"
    />
  ) : (
    <Button asChild className="min-h-11 px-4">
      <Link href={signInReturnUrl}>
        <Bookmark className="size-4" aria-hidden="true" />
        Add to list
      </Link>
    </Button>
  );

  const applyButton = (
    <Button asChild variant="secondary" className="min-h-11 px-4">
      <Link href={isSignedIn ? "/applications" : signInReturnUrl}>
        {hasApplication ? "Open application" : "Start application"}
      </Link>
    </Button>
  );

  return (
    <div className={cn("space-y-8 pt-6", isSignedIn ? "pb-24 lg:pb-12" : "pb-24 md:pb-12")}>
      {/* Back link */}
      <div>
        <Link
          href="/colleges/explore"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-ink-2 transition-colors hover:text-ink"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Explore colleges
        </Link>
      </div>

      {/* Header */}
      <header className="flex flex-col justify-between gap-5 border-b pb-7 md:flex-row md:items-center">
        <div className="flex items-start gap-4">
          <CollegeLogo name={college.name} size={52} />
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-[28px] leading-[34px] font-semibold tracking-[-0.025em] text-ink sm:text-[32px] sm:leading-[40px]">
                {college.name}
              </h1>
              {college.aid?.meetsFullNeedIntl ? (
                <Badge variant="ok">Meets full intl need</Badge>
              ) : null}
            </div>
            <p className="text-sm text-ink-2">
              {college.city}, {college.state} ·{" "}
              {college.control === "PRIVATE" ? "Private" : "Public"} ·{" "}
              {college.undergradCount !== null
                ? `${college.undergradCount.toLocaleString("en-US")} undergraduates`
                : en.brand.notVerified}
            </p>
          </div>
        </div>

        <div className="hidden shrink-0 items-center gap-2.5 md:flex">
          {listButton}
          {applyButton}
        </div>
      </header>

      {/* Headline facts (2x2 on phone, 4 across on desktop) */}
      <section aria-label="Headline facts" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card className="justify-between gap-2 p-4">
          <Overline className="mb-0">Your fit</Overline>
          {fit ? (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <CategoryTag category={fit.category} />
                {fit.fitScore !== null ? (
                  <span className="text-sm font-semibold text-ink tabular-nums">
                    {fit.fitScore}%
                  </span>
                ) : null}
              </div>
              <p className="text-xs font-medium text-muted-foreground">
                {fit.fitScore !== null
                  ? `Based on ${fit.signalsCompared} of 4 parts`
                  : "Add your scores to see your fit."}
              </p>
              <AffordabilityBadge risk={fit.affordabilityRisk} />
            </div>
          ) : (
            <div className="space-y-1">
              <div className="text-sm font-semibold text-ink">Sign in to score</div>
              <Link
                href={signInReturnUrl}
                className="text-xs font-medium text-ink-2 underline underline-offset-4 hover:text-ink"
              >
                See your Reach/Match/Safety
              </Link>
            </div>
          )}
        </Card>

        <Card className="justify-between gap-2 p-4">
          <Overline className="mb-0">Admission rate</Overline>
          <div className="text-2xl font-medium tracking-[-0.025em] whitespace-nowrap text-ink tabular-nums">
            {formatAdmitOneIn(college.admitRate)}
          </div>
          <p className="text-xs text-muted-foreground">Overall acceptance</p>
        </Card>

        <Card className="justify-between gap-2 p-4">
          <Overline className="mb-0">SAT middle 50%</Overline>
          <div className="text-2xl font-medium tracking-[-0.025em] whitespace-nowrap text-ink tabular-nums">
            {college.sat25 !== null && college.sat75 !== null
              ? `${college.sat25}–${college.sat75}`
              : college.testPolicy === "TEST_BLIND"
                ? "Test-blind"
                : en.brand.notVerified}
          </div>
          <p className="text-xs text-muted-foreground">
            {formatTestPolicy(college.testPolicy)}
          </p>
        </Card>

        <Card className="justify-between gap-2 p-4">
          <Overline className="mb-0">Cost per year</Overline>
          <div className="text-2xl font-medium tracking-[-0.025em] whitespace-nowrap text-ink tabular-nums">
            {formatUsd(college.costOfAttendance)}
          </div>
          <p className="text-xs text-muted-foreground">
            Before aid · {formatAidPolicyLabel(college.aid?.intlAidPolicy)}
          </p>
        </Card>
      </section>

      {/* Tabs */}
      <div>
        <div className="relative">
          <div
            role="tablist"
            aria-label="College sections"
            className="flex gap-1 overflow-x-auto border-b pr-10 md:pr-0"
          >
            {TABS.map((tab, idx) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`tab-${tab.id}`}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  aria-controls={`panel-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={cn(
                    "min-h-11 shrink-0 cursor-pointer border-b-2 px-4 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                    selected
                      ? "border-ink text-ink"
                      : "border-transparent text-muted-foreground hover:text-ink",
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-background to-transparent md:hidden"
          />
        </div>

        <div className="pt-6">
          {/* FIT TAB */}
          {activeTab === "fit" ? (
            <div
              id="panel-fit"
              role="tabpanel"
              aria-labelledby="tab-fit"
              className="space-y-6"
            >
              {fit ? (
                <>
                  <Card className="gap-4 p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <Overline className="mb-1">How your fit is built</Overline>
                        <h2 className="text-lg font-bold text-ink">
                          {fit.reason}
                        </h2>
                      </div>
                      <span className="text-xs font-semibold text-muted-foreground">
                        {fit.fitScore !== null
                          ? `Based on ${fit.signalsCompared} of 4 parts`
                          : `Add your scores to see your fit. (${fit.signalsCompared} of 4 parts)`}
                      </span>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      {(
                        [
                          {
                            key: "academic",
                            label: "Academic readiness",
                            weight: "35%",
                            val: fit.parts.academic,
                          },
                          {
                            key: "affordability",
                            label: "Affordability & intl aid",
                            weight: "25%",
                            val: fit.parts.affordability,
                          },
                          {
                            key: "major",
                            label: "Intended major match",
                            weight: "20%",
                            val: fit.parts.major,
                          },
                          {
                            key: "preferences",
                            label: "Campus preferences",
                            weight: "20%",
                            val: fit.parts.preferences,
                          },
                        ] as const
                      ).map((part) => (
                        <div
                          key={part.key}
                          className="space-y-2 rounded-xl bg-subtle p-3.5"
                        >
                          <div className="flex items-center justify-between text-xs font-medium tabular-nums">
                            <span className="text-ink">
                              {part.label} ({part.weight})
                            </span>
                            <span className="text-ink-2">
                              {part.val === "n/a" ? "n/a" : `${part.val}%`}
                            </span>
                          </div>
                          <MeterBar
                            value={part.val === "n/a" ? 0 : part.val}
                            label={part.label}
                          />
                        </div>
                      ))}
                    </div>

                    <p className="border-t pt-3 text-xs text-muted-foreground">
                      {en.brand.nonAdmissionDisclaimer}
                    </p>
                  </Card>

                  <Card className="gap-3 p-6">
                    <Overline className="mb-0">What would change it</Overline>
                    {fit.whatWouldChange.length === 0 ? (
                      <p className="text-sm text-ink-2">
                        Your profile already includes SAT, GPA, budget, and major signals for this college.
                      </p>
                    ) : (
                      <ul className="space-y-2 text-sm text-ink-2">
                        {fit.whatWouldChange.map((line) => (
                          <li key={line} className="flex items-start gap-2">
                            <CheckCircle2
                              className="mt-0.5 size-4 shrink-0 text-cal"
                              aria-hidden="true"
                            />
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </Card>
                </>
              ) : (
                <Card className="gap-4 p-6">
                  <Overline className="mb-0">Personalized fit</Overline>
                  <h2 className="text-lg font-semibold text-ink">
                    See whether {college.shortName || college.name} is a Reach, Match, or Safety for you
                  </h2>
                  <p className="text-sm leading-relaxed text-ink-2">
                    Caliber scores Academic readiness (35%), International affordability (25%), Major (20%), and Campus preferences (20%)—never labeling selective or need-aware aid-limited colleges as automatic Safeties.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <Button asChild>
                      <Link href={signInReturnUrl}>Sign in to check your fit</Link>
                    </Button>
                    <Button asChild variant="secondary">
                      <Link href="/tools/sat-target">Estimate with SAT Target tool</Link>
                    </Button>
                  </div>
                </Card>
              )}

              {/* Calm inline Plus preview (never locks free content) */}
              <Card className="gap-4 bg-subtle/40 p-6">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <Badge variant="cal">Plus</Badge>
                    <span className="text-sm font-semibold text-ink">
                      Cal&apos;s deep international admissions read
                    </span>
                  </div>
                  <Lock className="size-4 text-muted-foreground" aria-hidden="true" />
                </div>
                <p className="text-sm text-ink-2">
                  Context on how past international aid decisions, supplement essays, and ED vs RD admit rates interact for your country and budget.
                </p>
                <div className="rounded-xl bg-white p-3.5 text-xs text-muted-foreground shadow-[0_0_0_1px_var(--border)] blur-[2px] select-none">
                  For students applying from outside the US with need, early round strategy depends on how {college.name} balances merit vs need-based aid...
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button asChild variant="secondary" size="sm" className="min-h-11 px-4">
                    <Link href={isSignedIn ? "/settings/plan" : signInReturnUrl}>
                      Learn about Plus
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </Card>
            </div>
          ) : null}

          {/* APPLYING TAB */}
          {activeTab === "applying" ? (
            <div
              id="panel-applying"
              role="tabpanel"
              aria-labelledby="tab-applying"
              className="space-y-6"
            >
              <Card className="gap-4 p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <Overline className="mb-1">Rounds &amp; deadlines</Overline>
                    <h2 className="text-lg font-semibold text-ink">
                      Upcoming admission deadlines
                    </h2>
                  </div>
                  <span className="text-xs font-medium text-muted-foreground">
                    Shown in {studentTimeZone}
                  </span>
                </div>

                {college.rounds.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    Round dates are not verified yet. Check the college&apos;s admissions page below.
                  </p>
                ) : (
                  <div className="divide-y">
                    {college.rounds.map((round) => (
                      <div
                        key={round.id}
                        className="flex flex-col gap-2 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="text-sm font-semibold text-ink">
                              {round.name}
                            </span>
                            <span className="text-label text-muted-foreground">
                              {round.roundType}
                            </span>
                            {round.isBinding ? (
                              <Badge variant="bad">Binding</Badge>
                            ) : null}
                            {round.isRestrictive && !round.isBinding ? (
                              <Badge variant="warn">Restrictive</Badge>
                            ) : null}
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-ink-2 tabular-nums">
                            <CalendarClock className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                            <span>{round.deadlineDisplay}</span>
                          </div>
                        </div>

                        <Badge
                          variant={
                            round.urgency === "red"
                              ? "bad"
                              : round.urgency === "amber"
                                ? "warn"
                                : "muted"
                          }
                          className="tabular-nums"
                        >
                          {round.daysLeft < 0
                            ? "Passed"
                            : round.daysLeft === 0
                              ? "Due today"
                              : `Due in ${round.daysLeft} days`}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              <Card className="gap-0 divide-y p-6">
                <Overline className="mb-2">Application requirements</Overline>
                <FactRow
                  label="Application platform"
                  value={formatPlatformLabel(college.requirements?.platform)}
                />
                <FactRow
                  label="Supplemental essays"
                  value={
                    college.requirements
                      ? `${college.requirements.supplementCount}`
                      : en.brand.notVerified
                  }
                />
                <FactRow
                  label="Teacher recommendations"
                  value={
                    college.requirements
                      ? `${college.requirements.recCount}`
                      : en.brand.notVerified
                  }
                />
                <FactRow
                  label="Interview policy"
                  value={
                    college.requirements?.interviewPolicy ?? en.brand.notVerified
                  }
                />
                <FactRow
                  label="Application fee"
                  value={
                    college.requirements?.appFeeUsd !== null &&
                    college.requirements?.appFeeUsd !== undefined
                      ? `$${college.requirements.appFeeUsd}`
                      : en.brand.notVerified
                  }
                />
                <FactRow
                  label="Fee waiver available"
                  value={formatBool(college.requirements?.feeWaiverAvailable)}
                />
                <FactRow
                  label="Minimum IELTS / TOEFL / Duolingo"
                  value={
                    college.requirements &&
                    (college.requirements.englishMinIelts ||
                      college.requirements.englishMinToefl ||
                      college.requirements.englishMinDet)
                      ? [
                          college.requirements.englishMinIelts
                            ? `IELTS ${college.requirements.englishMinIelts}`
                            : null,
                          college.requirements.englishMinToefl
                            ? `TOEFL ${college.requirements.englishMinToefl}`
                            : null,
                          college.requirements.englishMinDet
                            ? `DET ${college.requirements.englishMinDet}`
                            : null,
                        ]
                          .filter(Boolean)
                          .join(" · ")
                      : en.brand.notVerified
                  }
                />
                <FactRow
                  label="English test waiver possible"
                  value={formatBool(college.requirements?.englishWaiverAvailable)}
                />
                {college.requirements?.notes ? (
                  <p className="pt-3 text-xs leading-relaxed text-ink-2">
                    {college.requirements.notes}
                  </p>
                ) : null}
              </Card>
            </div>
          ) : null}

          {/* COSTS & AID TAB */}
          {activeTab === "aid" ? (
            <div
              id="panel-aid"
              role="tabpanel"
              aria-labelledby="tab-aid"
              className="space-y-6"
            >
              {college.costOfAttendance != null &&
              college.costOfAttendance > 0 &&
              college.aid?.avgIntlAwardUsd != null &&
              college.aid.avgIntlAwardUsd > 0 ? (
                <Card className="gap-4 p-6">
                  <Overline className="mb-0">Estimated cost split (per year)</Overline>
                  {(() => {
                    const coa = college.costOfAttendance;
                    const award = Math.min(coa, college.aid.avgIntlAwardUsd);
                    const pay = Math.max(0, coa - award);
                    const aidPct = Math.round((award / coa) * 100);
                    return (
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm tabular-nums">
                          <span className="text-ink-2">
                            Sticker price{" "}
                            <strong className="font-semibold text-ink">
                              ${coa.toLocaleString("en-US")}
                            </strong>
                          </span>
                          <span className="font-semibold text-ink">
                            Est. you pay: ${pay.toLocaleString("en-US")}/yr
                          </span>
                        </div>
                        <div
                          role="img"
                          aria-label={`Average aid covers $${award.toLocaleString("en-US")} (${aidPct}%), leaving $${pay.toLocaleString("en-US")} per year.`}
                          className="flex h-3 w-full overflow-hidden rounded-full bg-track"
                        >
                          <span
                            className="bg-cal-strong"
                            style={{ width: `${aidPct}%` }}
                          />
                        </div>
                        <div className="flex flex-wrap justify-between gap-2 text-xs text-muted-foreground tabular-nums">
                          <span className="inline-flex items-center gap-1.5">
                            <span aria-hidden="true" className="size-2 rounded-full bg-cal-strong" />
                            Avg intl aid: ${award.toLocaleString("en-US")} ({aidPct}%)
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <span aria-hidden="true" className="size-2 rounded-full bg-track shadow-[inset_0_0_0_1px_var(--border)]" />
                            You pay: ${pay.toLocaleString("en-US")}
                          </span>
                        </div>
                      </div>
                    );
                  })()}
                </Card>
              ) : null}

              <Card className="gap-0 divide-y p-6">
                <Overline className="mb-2">Costs &amp; international financial aid</Overline>
                <FactRow
                  label="Estimated cost of attendance (COA)"
                  value={formatUsd(college.costOfAttendance)}
                />
                <FactRow label="Tuition" value={formatUsd(college.tuition)} />
                <FactRow
                  label="International admissions &amp; aid policy"
                  value={formatAidPolicyLabel(college.aid?.intlAidPolicy)}
                />
                <FactRow
                  label="Meets 100% of demonstrated intl need"
                  value={formatBool(college.aid?.meetsFullNeedIntl)}
                />
                <FactRow
                  label="ISFAA accepted"
                  value={formatBool(college.aid?.isfaaAccepted)}
                />
                <FactRow
                  label="CSS Profile required"
                  value={formatBool(college.aid?.cssProfileRequired)}
                />
                <FactRow
                  label="CSS Profile fee waiver available"
                  value={formatBool(college.aid?.cssFeeWaiverAvailable)}
                />
                <FactRow
                  label="Merit scholarships for internationals"
                  value={formatBool(college.aid?.meritAidIntl)}
                />
                <FactRow
                  label="Internationals receiving aid"
                  value={
                    college.aid?.intlRecipientsCount !== null &&
                    college.aid?.intlRecipientsCount !== undefined
                      ? `${college.aid.intlRecipientsCount.toLocaleString("en-US")} students`
                      : en.brand.notVerified
                  }
                />
                <FactRow
                  label="Average international aid package"
                  value={formatUsd(college.aid?.avgIntlAwardUsd)}
                />
                {college.aid?.aidDeadlineNote ? (
                  <FactRow
                    label="Aid deadline note"
                    value={college.aid.aidDeadlineNote}
                  />
                ) : null}
                {college.aid?.netPriceCalcUrl ? (
                  <div className="pt-4">
                    <a
                      href={college.aid.netPriceCalcUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-ink underline underline-offset-4"
                    >
                      Open official Net Price Calculator
                      <ExternalLink className="size-3.5" aria-hidden="true" />
                    </a>
                  </div>
                ) : null}
              </Card>

              <Card className="gap-2 p-6">
                <Overline className="mb-0">Opt-in anonymized aid outcomes</Overline>
                {college.anonymizedOutcomes.count > 0 ? (
                  <div className="space-y-1 text-sm text-ink-2">
                    <p>
                      Based on{" "}
                      <strong className="text-ink">
                        {college.anonymizedOutcomes.count}
                      </strong>{" "}
                      anonymized admitted student package(s):
                    </p>
                    <p>
                      Average grant:{" "}
                      <strong className="text-ink">
                        {formatUsd(college.anonymizedOutcomes.avgAidUsd)}
                      </strong>{" "}
                      · Average net cost:{" "}
                      <strong className="text-ink">
                        {formatUsd(college.anonymizedOutcomes.avgNetCostUsd)}
                      </strong>
                    </p>
                  </div>
                ) : (
                  <p className="text-sm text-ink-2">
                    No anonymized student aid packages have been shared for this college yet. Admitted Caliber students can optionally share theirs after decisions arrive.
                  </p>
                )}
              </Card>
            </div>
          ) : null}

          {/* ACADEMICS TAB */}
          {activeTab === "academics" ? (
            <div
              id="panel-academics"
              role="tabpanel"
              aria-labelledby="tab-academics"
              className="space-y-6"
            >
              <Card className="gap-4 p-6">
                <Overline className="mb-0">Popular majors</Overline>
                {college.popularMajors.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    {en.brand.notVerified}
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {college.popularMajors.map((major) => {
                      const matchesStudent =
                        Boolean(studentMajor) &&
                        studentMajor!.toLowerCase() !== "not sure yet" &&
                        (major.toLowerCase().includes(studentMajor!.toLowerCase()) ||
                          studentMajor!.toLowerCase().includes(major.toLowerCase()));
                      return (
                        <span
                          key={major}
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-[10px] px-3 py-1 text-xs font-medium",
                            matchesStudent
                              ? "bg-ok-bg/60 text-ok-dark shadow-[0_0_0_1px_var(--ok-line)]"
                              : "bg-subtle text-ink shadow-[0_0_0_1px_var(--border)]",
                          )}
                        >
                          {matchesStudent ? (
                            <span aria-hidden="true" className="size-1.5 rounded-full bg-ok-dot" />
                          ) : null}
                          {major}
                          {matchesStudent ? " · matches yours" : ""}
                        </span>
                      );
                    })}
                  </div>
                )}
              </Card>

              <Card className="gap-0 divide-y p-6">
                <Overline className="mb-2">Academic profile</Overline>
                <FactRow
                  label="Institution type"
                  value={college.control === "PRIVATE" ? "Private" : "Public"}
                />
                <FactRow label="Campus size" value={formatSizeLabel(college.size)} />
                <FactRow
                  label="Campus setting"
                  value={formatSettingLabel(college.setting)}
                />
                <FactRow label="US region" value={college.region} />
                <FactRow
                  label="Average enrolled high school GPA"
                  value={
                    college.gpaAvg !== null
                      ? college.gpaAvg.toFixed(2)
                      : en.brand.notVerified
                  }
                />
                {college.websiteUrl ? (
                  <div className="pt-4">
                    <a
                      href={college.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-ink underline underline-offset-4"
                    >
                      Official admissions website
                      <ExternalLink className="size-3.5" aria-hidden="true" />
                    </a>
                  </div>
                ) : null}
              </Card>
            </div>
          ) : null}

          {/* STUDENTS TAB */}
          {activeTab === "students" ? (
            <div
              id="panel-students"
              role="tabpanel"
              aria-labelledby="tab-students"
              className="space-y-6"
            >
              <Card className="gap-0 divide-y p-6">
                <Overline className="mb-2">Student community</Overline>
                <FactRow
                  label="Undergraduate enrollment"
                  value={
                    college.undergradCount !== null
                      ? college.undergradCount.toLocaleString("en-US")
                      : en.brand.notVerified
                  }
                />
                <FactRow
                  label="International undergraduates"
                  value={
                    college.intlPercent !== null
                      ? `${(college.intlPercent <= 1 ? college.intlPercent * 100 : college.intlPercent).toFixed(1)}%`
                      : en.brand.notVerified
                  }
                />
                <FactRow
                  label="First-year retention rate"
                  value={
                    college.retentionRate !== null
                      ? `${Math.round(college.retentionRate <= 1 ? college.retentionRate * 100 : college.retentionRate)}%`
                      : en.brand.notVerified
                  }
                />
                <FactRow
                  label="6-year graduation rate"
                  value={
                    college.graduationRate !== null
                      ? `${Math.round(college.graduationRate <= 1 ? college.graduationRate * 100 : college.graduationRate)}%`
                      : en.brand.notVerified
                  }
                />
              </Card>
            </div>
          ) : null}
        </div>
      </div>

      {/* Sources (collapsible) + Report a mistake */}
      <Card className="gap-4 p-5">
        <details className="group">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 text-sm font-bold text-ink">
            <span>
              Sources ({college.sources.length})
            </span>
            <ChevronDown
              className="size-4 text-muted-foreground transition-transform group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>

          <div className="mt-3 space-y-2 border-t pt-3">
            {college.sources.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No source citations recorded yet.
              </p>
            ) : (
              college.sources.map((src) => (
                <div
                  key={src.id}
                  className="flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div className="space-y-0.5">
                    <div className="font-semibold text-ink">
                      {src.sourceName} ({src.category})
                    </div>
                    {src.notes ? (
                      <div className="text-muted-foreground">{src.notes}</div>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <span>Checked {src.checkedDateLabel}</span>
                    {src.sourceUrl ? (
                      <a
                        href={src.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-ink underline underline-offset-4"
                      >
                        Source
                        <ExternalLink className="size-3" aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                </div>
              ))
            )}
          </div>
        </details>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
          <p className="text-xs text-muted-foreground">
            Spot outdated aid policy, fees, or deadlines?
          </p>
          <Button
            type="button"
            variant="ghost"
            className="min-h-11 px-3 text-xs"
            onClick={() =>
              toast.info("Flagged for verification review. Thank you!")
            }
          >
            <Flag className="size-3.5" aria-hidden="true" />
            Report a mistake
          </Button>
        </div>
      </Card>

      {/* Sticky mobile action bar */}
      <div
        className={cn(
          "fixed inset-x-0 z-20 flex items-center gap-2 border-t bg-white/95 px-4 py-2.5 backdrop-blur-md md:hidden",
          isSignedIn ? "bottom-16" : "bottom-0",
        )}
      >
        <div className="flex-1 [&_a]:w-full [&_button]:w-full">{listButton}</div>
        <div className="flex-1 [&_a]:w-full [&_button]:w-full">{applyButton}</div>
      </div>
    </div>
  );
}
