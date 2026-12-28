"use client";

import localFont from "next/font/local";
import styles from "./college-controls.module.css";
import { ChevronDown, ArrowLeft, ExternalLink } from "@/components/ui/icons";
import { motion, MotionConfig } from "motion/react";
import * as React from "react";
import { toast } from "sonner";
import Link from "next/link";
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
import { COLLEGE_LOGO_SOURCE_LABEL, collegeLogoPath } from "@/lib/college-logos";
import { SPRING_TACTILE } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { CollegeAnswers } from "./college-answers";
import type { CollegeFactsProp } from "./college-facts";
import { PAGE_INK } from "./college-visuals";
import { CollegeHero } from "./college-hero";
import { ApplyingSection, CampusSection, MoneySection } from "./college-sections";
import type { TileCollege } from "./college-tiles";

const detailFont = localFont({
  src: "./dm-sans.woff2",
  weight: "100 900",
  variable: "--detail-face",
  display: "swap",
});

export type CollegeDetailRound = {
  id: string;
  name: string;
  roundType: ApplicationRoundType;
  isBinding: boolean;
  isRestrictive: boolean;
  deadlineDisplay: string;
  /** The deadline's day, the same one Home and Applications show. */
  dateLabel: string;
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
  /** College Scorecard and HUD facts (data/colleges); absent for sample colleges. */
  facts?: CollegeFactsProp | null;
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
  category: FitCategory | null;
  fitScore: number | null;
  affordabilityRisk: AffordabilityRisk | null;
  signalsCompared: number;
  reason: string | null;
  basis: string | null;
  prompt: string | null;
  parts: {
    academic: number | "n/a";
    affordability: number | "n/a";
    major: number | "n/a";
    preferences: number | "n/a";
  };
  whatWouldChange: string[];
} | null;

const TABS = [
  { id: "applying", label: "Applying" },
  { id: "aid", label: "Cost & aid" },
  { id: "campus", label: "Campus" },
] as const;

type TabId = (typeof TABS)[number]["id"];

/*
 * One college. Top to bottom: who it is, three answers (Can I get in? Can I afford it? When is it due?),
 * then the detail under three tabs. Each fact stands in one place, and a missing fact isn't shown.
 */
export function CollegeDetailView({
  college,
  tile,
  fit,
  isSignedIn,
  initiallyOnList,
  applicationId,
  studentMajor,
  studentSat,
}: {
  college: CollegeDetailProp;
  tile: TileCollege["tile"];
  fit: CollegeDetailFitProp;
  isSignedIn: boolean;
  initiallyOnList: boolean;
  applicationId: string | null;
  studentMajor: string | null;
  studentSat?: number | null;
}) {
  const [activeTab, setActiveTab] = React.useState<TabId>("applying");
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
    } catch {
      toast.error("Couldn’t update your list. Try again.");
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

  const onTabKey = (e: React.KeyboardEvent, index: number) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    const next = TABS[e.key === "Home" ? 0 : e.key === "End" ? TABS.length - 1 : (index + step + TABS.length) % TABS.length];
    setActiveTab(next.id);
    document.getElementById(`tab-${next.id}`)?.focus();
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className={cn(detailFont.variable, styles.detail, "@container flex flex-col gap-4 @3xl:gap-5")}>
        {/* Signed in, the app's own top bar already leads back. */}
        {!isSignedIn ? (
          <Link
            href="/colleges/explore"
            className="inline-flex min-h-11 items-center gap-1 self-start text-sm font-medium text-ink-muted transition-colors duration-[var(--t-press)] hover:text-ink"
          >
            <ArrowLeft className="size-[18px] stroke-2" aria-hidden="true" />
            Colleges
          </Link>
        ) : null}

        <CollegeHero
          college={college}
          tile={tile}
          fit={fit}
          isSignedIn={isSignedIn}
          onList={onList}
          listBusy={listBusy}
          applicationId={applicationId}
          signInUrl={signInReturnUrl}
          onToggle={() => void handleToggleList()}
          onRequirements={() => {
            setActiveTab("applying");
            const tab = document.getElementById("tab-applying");
            tab?.focus({ preventScroll: true });
            tab?.scrollIntoView({ block: "start" });
          }}
        />

        <div style={PAGE_INK} className="flex flex-col gap-3 @3xl:gap-4">
        <CollegeAnswers
          college={college}
          fit={fit}
          isSignedIn={isSignedIn}
          signInUrl={signInReturnUrl}
          studentSat={studentSat ?? null}
        />

        <section>
          <div role="tablist" aria-label="College sections" className="mb-5 flex scroll-mt-20 items-center justify-between border-b border-[#dedee2] @sm:justify-start @sm:gap-10 @3xl:mb-6">
            {TABS.map((tab, index) => {
              const on = tab.id === activeTab;
              return (
                <button
                  key={tab.id}
                  id={`tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  aria-controls={`panel-${tab.id}`}
                  tabIndex={on ? 0 : -1}
                  onClick={() => setActiveTab(tab.id)}
                  onKeyDown={(e) => onTabKey(e, index)}
                  className={cn(
                    "relative min-h-12 px-1 font-heading text-[16px] font-[680] tracking-[-0.025em] whitespace-nowrap @3xl:text-[18px] transition-colors duration-[var(--t-press)]",
                    on ? "text-[#3144bd]" : "text-ink-muted hover:text-ink",
                  )}
                >
                  {on ? (
                    <motion.span
                      layoutId="college-tab"
                      transition={SPRING_TACTILE}
                      className="absolute inset-x-0 -bottom-px h-[3px] rounded-full bg-[#4559d9]"
                      aria-hidden="true"
                    />
                  ) : null}
                  {tab.label}
                </button>
              );
            })}
          </div>
          {TABS.map((tab) => (
            <div
              key={tab.id}
              id={`panel-${tab.id}`}
              role="tabpanel"
              aria-labelledby={`tab-${tab.id}`}
              tabIndex={0}
              hidden={tab.id !== activeTab}
              className="rounded-[20px]"
            >
              {tab.id === "applying" ? <ApplyingSection college={college} fit={fit} /> : null}
              {tab.id === "aid" ? <MoneySection college={college} /> : null}
              {tab.id === "campus" ? <CampusSection college={college} major={studentMajor} /> : null}
            </div>
          ))}
        </section>
        </div>

        <Sources college={college} />
      </div>
    </MotionConfig>
  );
}

function Sources({ college }: { college: CollegeDetailProp }) {
  const hasLogo = Boolean(collegeLogoPath(college.name));
  const hasSources = college.sources.length > 0 || hasLogo;
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-6 px-1 text-sm">
    {hasSources ? <details className="group min-w-0 open:w-full">
      <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 font-medium text-ink-muted hover:text-ink [&::-webkit-details-marker]:hidden">
        Sources{college.sources.length ? ` (${college.sources.length})` : ""}
        <ChevronDown className="size-[18px] stroke-[2.5] transition-transform duration-[var(--t-move)] group-open:rotate-180" aria-hidden="true" />
      </summary>
      <ul className="divide-y divide-line border-t border-line">
        {college.sources.map((src) => (
          <li key={src.id} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3">
            <span className="min-w-0 max-w-[60ch]">
              <span className="font-medium text-ink">{src.sourceName}</span>
              {src.notes ? <span className="block text-ink-muted">{src.notes}</span> : null}
            </span>
            <span className="flex items-center gap-4 text-ink-muted">
              Checked {src.checkedDateLabel}
              {src.sourceUrl ? (
                <a href={src.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1 font-medium text-ink underline underline-offset-4">
                  Open<span className="sr-only"> {src.sourceName}</span>
                  <ExternalLink className="size-4 stroke-2" aria-hidden="true" />
                </a>
              ) : null}
            </span>
          </li>
        ))}
        {hasLogo ? (
          <li className="py-3 text-ink-muted">
            Logo from {COLLEGE_LOGO_SOURCE_LABEL}. Caliber is not affiliated with {college.name}.
          </li>
        ) : null}
      </ul>
    </details> : null}
    <a
      href={`mailto:hello@caliberadmissions.com?subject=${encodeURIComponent(`Mistake on ${college.name}`)}`}
      className="inline-flex min-h-11 items-center font-medium text-ink-muted underline-offset-4 hover:text-ink hover:underline"
    >
      Report a mistake
    </a>
    </div>
  );
}
