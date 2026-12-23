"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Compass, Plus, X } from "@/components/ui/icons";
import type {
  AffordabilityRisk,
  ApplicationPlatform,
  FitCategory,
  IntlAidPolicy,
  TestPolicy,
} from "@/generated/prisma/client";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/controls";
import { CollegeLogo } from "@/components/ui/data";
import {
  AffordabilityBadge,
  CategoryTag,
  EmptyState,
} from "@/components/ui/states";
import { formatAdmitRate } from "@/lib/college-format";
import { cn } from "@/lib/utils";
import { en } from "@/messages/en";

export type CompareOptionProp = {
  slug: string;
  name: string;
  city: string;
  state: string;
};

export type CompareCollegeProp = {
  id: string;
  slug: string;
  name: string;
  shortName: string | null;
  location: string;
  admitRate: number | null;
  sat25: number | null;
  sat75: number | null;
  testPolicy: TestPolicy;
  costOfAttendance: number | null;
  intlAidPolicy: IntlAidPolicy;
  meetsFullNeedIntl: boolean | null;
  isfaaAccepted: boolean | null;
  cssProfileRequired: boolean | null;
  cssFeeWaiverAvailable: boolean | null;
  platform: ApplicationPlatform | null;
  supplementCount: number | null;
  englishSummary: string;
  earliestDeadline: string;
  fit: {
    category: FitCategory;
    fitScore: number | null;
    signalsCompared: number;
    affordabilityRisk: AffordabilityRisk;
  };
};

function formatAidPolicy(p: IntlAidPolicy): string {
  switch (p) {
    case "NEED_BLIND":
      return "Need-blind";
    case "NEED_AWARE":
      return "Need-aware";
    case "LIMITED":
      return "Limited aid";
    case "NONE":
      return "No need aid";
    default:
      return en.brand.notVerified;
  }
}

function formatPlatform(p: ApplicationPlatform | null): string {
  switch (p) {
    case "COMMON_APP":
      return "Common App";
    case "UC":
      return "UC Application";
    case "COALITION":
      return "Coalition App";
    case "DIRECT":
      return "Direct portal";
    case "OTHER":
      return "Other";
    default:
      return en.brand.notVerified;
  }
}

function formatTestPolicy(p: TestPolicy): string {
  if (p === "REQUIRED") return "SAT/ACT required";
  if (p === "TEST_OPTIONAL") return "Test-optional";
  if (p === "TEST_BLIND") return "Test-blind";
  return en.brand.notVerified;
}

function formatBool(v: boolean | null): string {
  if (v === null) return en.brand.notVerified;
  return v ? "Yes" : "No";
}

type CompareRowDef = {
  id: string;
  label: string;
  shortLabel?: string;
  keyForDiff: (c: CompareCollegeProp) => string;
  score?: (c: CompareCollegeProp) => number | null;
  prefer?: "max" | "min";
  render: (c: CompareCollegeProp) => React.ReactNode;
};

const COMPARE_ROWS: CompareRowDef[] = [
  {
    id: "fit",
    label: "Fit tier & score",
    keyForDiff: (c) => `${c.fit.category}:${c.fit.fitScore ?? "null"}`,
    score: (c) => c.fit.fitScore,
    prefer: "max",
    render: (c) => (
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <CategoryTag category={c.fit.category} className="max-sm:px-1.5 max-sm:text-xs" />
          {c.fit.fitScore !== null ? (
            <span className="font-semibold tabular-nums">{c.fit.fitScore}%</span>
          ) : null}
        </div>
        <div className="text-xs text-muted-foreground">
          {c.fit.fitScore !== null
            ? `Based on ${c.fit.signalsCompared} of 4 parts`
            : "Add your scores to see your fit."}
        </div>
      </div>
    ),
  },
  {
    id: "affordability",
    label: "Affordability risk",
    shortLabel: "Cost risk",
    keyForDiff: (c) => c.fit.affordabilityRisk,
    render: (c) => <AffordabilityBadge risk={c.fit.affordabilityRisk} className="max-sm:items-baseline max-sm:gap-1 max-sm:text-xs max-sm:whitespace-normal max-sm:[&>span]:shrink-0" />,
  },
  {
    id: "admit",
    label: "Admission rate",
    shortLabel: "Admit rate",
    keyForDiff: (c) =>
      formatAdmitRate(c.admitRate) ?? "na",
    score: (c) => (c.admitRate !== null ? (c.admitRate > 1 ? c.admitRate / 100 : c.admitRate) : null),
    prefer: "max",
    render: (c) => (
      <span className="tabular-nums">{formatAdmitRate(c.admitRate) ?? en.brand.notVerified}</span>
    ),
  },
  {
    id: "sat",
    label: "SAT middle 50%",
    shortLabel: "SAT 25–75%",
    keyForDiff: (c) =>
      `${c.sat25 ?? ""}-${c.sat75 ?? ""}:${c.testPolicy}`,
    render: (c) => (
      <div>
        <div className="font-medium tabular-nums">
          {c.sat25 !== null && c.sat75 !== null
            ? `${c.sat25}–${c.sat75}`
            : c.testPolicy === "TEST_BLIND"
              ? "Test-blind"
              : en.brand.notVerified}
        </div>
        <div className="text-xs text-muted-foreground">
          {formatTestPolicy(c.testPolicy)}
        </div>
      </div>
    ),
  },
  {
    id: "coa",
    label: "Cost / yr (before aid)",
    keyForDiff: (c) => String(c.costOfAttendance ?? "na"),
    score: (c) => c.costOfAttendance,
    prefer: "min",
    render: (c) => (
      <span className="tabular-nums">
        {c.costOfAttendance !== null
          ? `$${c.costOfAttendance.toLocaleString("en-US")}`
          : en.brand.notVerified}
      </span>
    ),
  },
  {
    id: "aidPolicy",
    label: "Intl aid policy",
    keyForDiff: (c) => c.intlAidPolicy,
    render: (c) => formatAidPolicy(c.intlAidPolicy),
  },
  {
    id: "fullNeed",
    label: "Meets full intl need",
    keyForDiff: (c) => String(c.meetsFullNeedIntl),
    score: (c) => (c.meetsFullNeedIntl === null ? null : c.meetsFullNeedIntl ? 1 : 0),
    prefer: "max",
    render: (c) => formatBool(c.meetsFullNeedIntl),
  },
  {
    id: "isfaa",
    label: "ISFAA accepted",
    keyForDiff: (c) => String(c.isfaaAccepted),
    score: (c) => (c.isfaaAccepted === null ? null : c.isfaaAccepted ? 1 : 0),
    prefer: "max",
    render: (c) => formatBool(c.isfaaAccepted),
  },
  {
    id: "css",
    label: "CSS Profile & fee waiver",
    keyForDiff: (c) =>
      `${String(c.cssProfileRequired)}:${String(c.cssFeeWaiverAvailable)}`,
    render: (c) => {
      if (c.cssProfileRequired === null) return en.brand.notVerified;
      if (!c.cssProfileRequired) return "Not required";
      return c.cssFeeWaiverAvailable
        ? "Required · fee waiver available"
        : "Required · no CSS waiver noted";
    },
  },
  {
    id: "platform",
    label: "Application platform",
    shortLabel: "Platform",
    keyForDiff: (c) => String(c.platform ?? "na"),
    render: (c) => formatPlatform(c.platform),
  },
  {
    id: "supplements",
    label: "Supplemental essays",
    shortLabel: "Extra essays",
    keyForDiff: (c) => String(c.supplementCount ?? "na"),
    score: (c) => c.supplementCount,
    prefer: "min",
    render: (c) =>
      c.supplementCount !== null
        ? `${c.supplementCount} essay${c.supplementCount === 1 ? "" : "s"}`
        : en.brand.notVerified,
  },
  {
    id: "english",
    label: "English proof & waiver",
    shortLabel: "English test & waiver",
    keyForDiff: (c) => c.englishSummary,
    render: (c) => c.englishSummary,
  },
  {
    id: "deadline",
    label: "Earliest deadline",
    keyForDiff: (c) => c.earliestDeadline,
    render: (c) => c.earliestDeadline,
  },
];

function findBestSlugs(row: CompareRowDef, colleges: CompareCollegeProp[]): Set<string> | null {
  if (!row.score || !row.prefer || colleges.length < 2) return null;
  const scored = colleges
    .map((c) => ({ slug: c.slug, val: row.score!(c) }))
    .filter((item): item is { slug: string; val: number } => item.val !== null);
  if (scored.length < 2) return null;
  const values = scored.map((s) => s.val);
  const target = row.prefer === "max" ? Math.max(...values) : Math.min(...values);
  const best = scored.filter((s) => s.val === target).map((s) => s.slug);
  if (best.length === scored.length) return null;
  return new Set(best);
}

export function CompareView({
  colleges,
  allOptions,
}: {
  colleges: CompareCollegeProp[];
  allOptions: CompareOptionProp[];
}) {
  const router = useRouter();
  const [differencesOnly, setDifferencesOnly] = React.useState(false);
  const differentRows = COMPARE_ROWS.filter(row => new Set(colleges.map(c => row.keyForDiff(c))).size > 1);
  const [pickSlug, setPickSlug] = React.useState("");

  const selectedSlugs = colleges.map((c) => c.slug);
  const availableOptions = allOptions.filter(
    (o) => !selectedSlugs.includes(o.slug),
  );

  function navigateSlugs(nextSlugs: string[]) {
    if (nextSlugs.length === 0) {
      router.push("/colleges/compare?c=none");
      return;
    }
    router.push(`/colleges/compare?c=${encodeURIComponent(nextSlugs.join(","))}`);
  }

  function handleAdd() {
    if (!pickSlug || selectedSlugs.length >= 4) return;
    navigateSlugs([...selectedSlugs, pickSlug]);
    setPickSlug("");
  }

  function handleRemove(slug: string) {
    navigateSlugs(selectedSlugs.filter((s) => s !== slug));
  }

  return (
    <div className="flex flex-col gap-4 pb-14">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm text-ink-2 tabular-nums">
          Comparing {colleges.length} of 4 colleges
        </div>
        <div className="flex w-full min-w-0 items-center gap-2 sm:max-w-md">
          <NativeSelect wrapperClassName="flex-1"
            aria-label="Add college to compare"
            value={pickSlug}
            onChange={(e) => setPickSlug(e.target.value)}
            disabled={colleges.length >= 4 || availableOptions.length === 0}
          >
            <option value="">
              {colleges.length >= 4
                ? "Max 4 colleges selected"
                : "Choose a college"}
            </option>
            {availableOptions.map((o) => (
              <option key={o.slug} value={o.slug}>
                {o.name} ({o.state})
              </option>
            ))}
          </NativeSelect>
          <Button
            type="button"
            variant="secondary"
            className="min-h-11 shrink-0"
            disabled={!pickSlug || colleges.length >= 4}
            onClick={handleAdd}
          >
            <Plus className="size-4" aria-hidden="true" />
            Add
          </Button>
        </div>
      </div>

      {colleges.length === 0 ? (
        <EmptyState
          art="compare"
          title="Pick colleges to compare"
          description="Select up to 4 colleges above or explore US schools to add them side by side."
          action={
            <Button asChild variant="secondary">
              <Link href="/colleges/explore">
                <Compass className="size-4" aria-hidden="true" />
                Explore colleges
              </Link>
            </Button>
          }
        />
      ) : (
        <>
        {colleges.length > 1 && (
          <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-medium">
            <input type="checkbox" className="size-4 accent-ink" checked={differencesOnly} onChange={e => setDifferencesOnly(e.currentTarget.checked)} />
            Show differences only ({differentRows.length})
          </label>
        )}
        {colleges.length > 2 && <p className="text-xs text-ink-2 sm:hidden">Swipe to compare all {colleges.length} colleges.</p>}
        <div role="region" aria-label="College comparison" tabIndex={0} className="@container min-w-0 overflow-x-auto rounded-2xl border border-line bg-surface">
          <table
            className="w-full border-collapse text-left text-sm max-sm:w-[var(--comparison-width)] max-sm:table-fixed max-sm:text-[13px] max-sm:leading-5 max-sm:[overflow-wrap:anywhere] sm:min-w-[640px]"
            style={{ "--comparison-width": `${30 + Math.max(2, colleges.length) * 35}%` } as React.CSSProperties}
          >
            <thead>
              <tr className="border-b align-top">
                <th className="sticky left-0 z-10 w-48 border-r border-line bg-paper px-5 py-4 max-sm:w-[30cqw] max-sm:px-1.5 text-[13px] font-medium text-muted-foreground">
                  Fact
                </th>
                {colleges.map((c) => (
                  <th key={c.id} className="px-1.5 py-2 sm:min-w-[204px] sm:px-4 sm:py-4">
                    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-start sm:gap-2">
                      <CollegeLogo name={c.name} slug={c.slug} size={32} />
                      <div className="min-w-0 max-sm:col-span-2 max-sm:row-start-2">
                          <Link
                            href={`/colleges/${c.slug}`}
                            title={c.name}
                            aria-label={c.name}
                            className="block font-semibold text-ink no-underline underline-offset-4 hover:underline max-sm:line-clamp-2"
                          >
                            <span className="sm:hidden">{c.shortName || c.name}</span>
                            <span className="max-sm:hidden">{c.name}</span>
                          </Link>
                          <div className="text-[13px] font-normal text-muted-foreground max-sm:hidden">
                            {c.location}
                          </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="min-h-11 min-w-11 shrink-0 max-sm:col-start-2 max-sm:row-start-1"
                        aria-label={`Remove ${c.name} from comparison`}
                        onClick={() => handleRemove(c.slug)}
                      >
                        <X className="size-4" aria-hidden="true" />
                      </Button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {(differencesOnly && colleges.length > 1 ? differentRows : COMPARE_ROWS).map((row) => {
                const best = findBestSlugs(row, colleges);
                return (
                  <tr
                    key={row.id}
                    className="transition-colors duration-150 hover:bg-subtle"
                  >
                    <th
                      scope="row"
                      className="sticky left-0 border-r border-line bg-paper px-5 py-3 align-top font-normal text-ink-2 max-sm:px-2 max-sm:text-xs"
                    >
                      {row.shortLabel ? (
                        <>
                          <span className="sm:hidden">{row.shortLabel}</span>
                          <span className="max-sm:hidden">{row.label}</span>
                        </>
                      ) : row.label}
                    </th>
                    {colleges.map((c) => {
                      const isBest = best?.has(c.slug);
                      return (
                        <td
                          key={c.id}
                          className={cn(
                            "px-4 py-3 align-top tabular-nums max-sm:px-1.5",
                            best
                              ? isBest
                                ? "font-medium text-ink"
                                : "text-muted-foreground"
                              : "text-ink",
                          )}
                        >
                          {row.render(c)}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
          {differencesOnly && colleges.length > 1 && !differentRows.length && <p className="p-4 text-sm">All listed values match.</p>}
        </div>
        </>
      )}

      <p className="text-[13px] text-muted-foreground">
        Fit is how well a college matches you, not your chance of getting in. Always confirm
        requirements, aid policies, and deadlines on each college&apos;s own site.
      </p>
    </div>
  );
}
