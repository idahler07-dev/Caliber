"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Compass, Layers, Plus, X } from "@/components/ui/icons";
import type {
  AffordabilityRisk,
  ApplicationPlatform,
  FitCategory,
  IntlAidPolicy,
  TestPolicy,
} from "@/generated/prisma/client";
import { Button } from "@/components/ui/button";
import { Badge, Card } from "@/components/ui/controls";
import {
  AffordabilityBadge,
  CategoryTag,
  EmptyState,
} from "@/components/ui/states";
import { CollegeLogoPlaceholder } from "@/components/colleges/college-logo-placeholder";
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
  keyForDiff: (c: CompareCollegeProp) => string;
  render: (c: CompareCollegeProp) => React.ReactNode;
};

const COMPARE_ROWS: CompareRowDef[] = [
  {
    id: "fit",
    label: "Fit tier & score",
    keyForDiff: (c) => `${c.fit.category}:${c.fit.fitScore ?? "null"}`,
    render: (c) => (
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <CategoryTag category={c.fit.category} />
          {c.fit.fitScore !== null ? (
            <span className="font-bold text-ink">{c.fit.fitScore}%</span>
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
    keyForDiff: (c) => c.fit.affordabilityRisk,
    render: (c) => <AffordabilityBadge risk={c.fit.affordabilityRisk} />,
  },
  {
    id: "admit",
    label: "Admission rate",
    keyForDiff: (c) =>
      c.admitRate !== null ? String(Math.round(c.admitRate * 100)) : "na",
    render: (c) =>
      c.admitRate !== null
        ? `${Math.round(c.admitRate * 100)}%`
        : en.brand.notVerified,
  },
  {
    id: "sat",
    label: "SAT middle 50%",
    keyForDiff: (c) =>
      `${c.sat25 ?? ""}-${c.sat75 ?? ""}:${c.testPolicy}`,
    render: (c) => (
      <div>
        <div className="font-semibold text-ink">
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
    render: (c) =>
      c.costOfAttendance !== null
        ? `$${c.costOfAttendance.toLocaleString("en-US")}`
        : en.brand.notVerified,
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
    render: (c) => formatBool(c.meetsFullNeedIntl),
  },
  {
    id: "isfaa",
    label: "ISFAA accepted",
    keyForDiff: (c) => String(c.isfaaAccepted),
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
    keyForDiff: (c) => String(c.platform ?? "na"),
    render: (c) => formatPlatform(c.platform),
  },
  {
    id: "supplements",
    label: "Supplemental essays",
    keyForDiff: (c) => String(c.supplementCount ?? "na"),
    render: (c) =>
      c.supplementCount !== null
        ? `${c.supplementCount} essay${c.supplementCount === 1 ? "" : "s"}`
        : en.brand.notVerified,
  },
  {
    id: "english",
    label: "English proof & waiver",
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

export function CompareView({
  colleges,
  allOptions,
}: {
  colleges: CompareCollegeProp[];
  allOptions: CompareOptionProp[];
}) {
  const router = useRouter();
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
    <div className="space-y-6">
      <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="text-sm font-semibold text-ink">
          Comparing {colleges.length} of 4 colleges
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Add college to compare"
            className="h-11 rounded-lg border border-border bg-white px-3 text-sm text-ink"
            value={pickSlug}
            onChange={(e) => setPickSlug(e.target.value)}
            disabled={colleges.length >= 4 || availableOptions.length === 0}
          >
            <option value="">
              {colleges.length >= 4
                ? "Max 4 colleges selected"
                : "Select a college to add..."}
            </option>
            {availableOptions.map((o) => (
              <option key={o.slug} value={o.slug}>
                {o.name} ({o.state})
              </option>
            ))}
          </select>
          <Button
            type="button"
            variant="secondary"
            className="min-h-11 px-4"
            disabled={!pickSlug || colleges.length >= 4}
            onClick={handleAdd}
          >
            <Plus className="size-4" aria-hidden="true" />
            Add
          </Button>
        </div>
      </Card>

      {colleges.length === 0 ? (
        <EmptyState
          icon={<Layers className="size-5" aria-hidden="true" />}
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
        <div className="overflow-x-auto rounded-[20px] bg-white shadow-[0_0_0_1px_var(--border),var(--sh-sm)]">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b bg-tile/70 align-top">
                <th className="w-48 px-4 py-4 text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
                  Metric
                </th>
                {colleges.map((c) => (
                  <th key={c.id} className="min-w-[180px] px-4 py-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-start gap-2.5">
                        <CollegeLogoPlaceholder
                          name={c.name}
                          shortName={c.shortName}
                          size="sm"
                          className="mt-0.5"
                        />
                        <div className="min-w-0">
                          <Link
                            href={`/colleges/${c.slug}`}
                            className="block font-bold text-ink hover:underline"
                          >
                            {c.name}
                          </Link>
                          <div className="text-xs font-normal text-muted-foreground">
                            {c.location}
                          </div>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="min-h-11 min-w-11 shrink-0"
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
              {COMPARE_ROWS.map((row) => {
                const differs =
                  colleges.length > 1 &&
                  new Set(colleges.map((c) => row.keyForDiff(c))).size > 1;
                return (
                  <tr
                    key={row.id}
                    className={cn(differs && "bg-subtle/60")}
                  >
                    <th
                      scope="row"
                      className="px-4 py-3.5 align-top font-semibold text-ink-2"
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span>{row.label}</span>
                        {differs ? (
                          <Badge variant="muted">Differs</Badge>
                        ) : null}
                      </div>
                    </th>
                    {colleges.map((c) => (
                      <td
                        key={c.id}
                        className="px-4 py-3.5 align-top text-ink"
                      >
                        {row.render(c)}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        Fit is how well a college matches you, not your chance of getting in. Always confirm
        requirements, aid policies, and deadlines on each college&apos;s own site.
      </p>
    </div>
  );
}
