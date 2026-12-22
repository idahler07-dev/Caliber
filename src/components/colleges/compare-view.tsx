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

function formatAdmitOneIn(rate: number | null): string {
  if (rate == null || rate <= 0) return en.brand.notVerified;
  const frac = rate > 1 ? rate / 100 : rate;
  if (frac <= 0) return en.brand.notVerified;
  if (frac >= 0.67) return `${Math.round(frac * 100)}%`;
  const denom = Math.max(1, Math.round(1 / frac));
  return `1 in ${denom}`;
}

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

type DetailRow = {
  id: string;
  label: string;
  render: (c: CompareCollegeProp) => React.ReactNode;
};

/* The facts most students decide on. Each gets room and a small picture. */
const KEY_ROWS = ["cost", "admit", "sat", "aid"] as const;
const KEY_LABEL: Record<(typeof KEY_ROWS)[number], { label: string; hint: string }> = {
  cost: { label: "Cost per year", hint: "Before aid" },
  admit: { label: "Admission", hint: "Share admitted" },
  sat: { label: "SAT middle 50%", hint: "Scale 800 to 1600" },
  aid: { label: "Aid for you", hint: "International students" },
};

/* Everything else waits behind "More details" so the page stays calm. */
const DETAIL_ROWS: DetailRow[] = [
  { id: "isfaa", label: "ISFAA accepted", render: (c) => formatBool(c.isfaaAccepted) },
  {
    id: "css",
    label: "CSS Profile",
    render: (c) => {
      if (c.cssProfileRequired === null) return en.brand.notVerified;
      if (!c.cssProfileRequired) return "Not required";
      return c.cssFeeWaiverAvailable ? "Required, fee waiver available" : "Required";
    },
  },
  { id: "platform", label: "Applies through", render: (c) => formatPlatform(c.platform) },
  {
    id: "supplements",
    label: "Extra essays",
    render: (c) => (c.supplementCount !== null ? `${c.supplementCount} essay${c.supplementCount === 1 ? "" : "s"}` : en.brand.notVerified),
  },
  { id: "english", label: "English test", render: (c) => c.englishSummary },
  { id: "deadline", label: "First deadline", render: (c) => c.earliestDeadline },
];

const frac = (rate: number | null) => (rate == null ? null : rate > 1 ? rate / 100 : rate);
const money = (n: number) => `$${n.toLocaleString("en-US")}`;

function Bar({ pct, tone = "ink", label }: { pct: number; tone?: "ink" | "ok"; label: string }) {
  return (
    <div role="img" aria-label={label} className="h-1.5 w-full max-w-[160px] overflow-hidden rounded-full bg-track">
      <div className={cn("h-full rounded-full", tone === "ok" ? "bg-ok" : "bg-ink-2")} style={{ width: `${Math.max(4, Math.min(100, pct))}%` }} />
    </div>
  );
}

function SatRange({ lo, hi }: { lo: number; hi: number }) {
  const pos = (v: number) => ((Math.min(1600, Math.max(800, v)) - 800) / 800) * 100;
  return (
    <div role="img" aria-label={`Middle half scored ${lo} to ${hi}`} className="relative h-1.5 w-full max-w-[160px] rounded-full bg-track">
      <div className="absolute inset-y-0 rounded-full bg-ink-2" style={{ left: `${pos(lo)}%`, width: `${Math.max(3, pos(hi) - pos(lo))}%` }} />
    </div>
  );
}

function aidTone(c: CompareCollegeProp): "ok" | "warn" | "bad" | "none" {
  if (c.intlAidPolicy === "UNKNOWN") return "none";
  if (c.intlAidPolicy === "NONE") return "bad";
  if (c.meetsFullNeedIntl) return "ok";
  return "warn";
}

function KeyValue({ row, c, maxCost, minCost }: { row: (typeof KEY_ROWS)[number]; c: CompareCollegeProp; maxCost: number; minCost: number | null }) {
  const big = "text-[20px] leading-7 font-semibold tracking-[-0.01em] text-ink tabular-nums";
  const small = "text-[13px] text-muted-foreground";
  if (row === "cost") {
    if (c.costOfAttendance == null) return <span className={small}>{en.brand.notVerified}</span>;
    const lowest = minCost === c.costOfAttendance;
    return (
      <div className="flex flex-col gap-2">
        <span className={big}>{money(c.costOfAttendance)}</span>
        <Bar pct={(c.costOfAttendance / maxCost) * 100} tone={lowest ? "ok" : "ink"} label={`${money(c.costOfAttendance)} a year before aid`} />
        <AffordabilityBadge risk={c.fit.affordabilityRisk} />
      </div>
    );
  }
  if (row === "admit") {
    const f = frac(c.admitRate);
    if (f == null || f <= 0) return <span className={small}>{en.brand.notVerified}</span>;
    return (
      <div className="flex flex-col gap-2">
        <span className={big}>{formatAdmitOneIn(c.admitRate)}</span>
        <Bar pct={f * 100} label={`${Math.round(f * 100)}% of applicants admitted`} />
        <span className={small}>{Math.round(f * 100)}% admitted</span>
      </div>
    );
  }
  if (row === "sat") {
    if (c.sat25 == null || c.sat75 == null)
      return <span className={small}>{c.testPolicy === "TEST_BLIND" ? "Test-blind" : en.brand.notVerified}</span>;
    return (
      <div className="flex flex-col gap-2">
        <span className={big}>
          {c.sat25}–{c.sat75}
        </span>
        <SatRange lo={c.sat25} hi={c.sat75} />
        <span className={small}>{formatTestPolicy(c.testPolicy)}</span>
      </div>
    );
  }
  const tone = aidTone(c);
  return (
    <div className="flex flex-col gap-1.5">
      <span className="flex items-center gap-2 text-[15px] leading-6 font-semibold text-ink">
        <span
          aria-hidden="true"
          className={cn("size-2 shrink-0 rounded-full", tone === "ok" ? "bg-ok-dot" : tone === "warn" ? "bg-warn-dot" : tone === "bad" ? "bg-bad-dot" : "bg-line-strong")}
        />
        {formatAidPolicy(c.intlAidPolicy)}
      </span>
      <span className={small}>{c.meetsFullNeedIntl == null ? "Full need not verified" : c.meetsFullNeedIntl ? "Meets full need" : "Doesn't meet full need"}</span>
    </div>
  );
}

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
    <div className="flex flex-col gap-4 pb-14">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm text-ink-2 tabular-nums">
          Comparing {colleges.length} of 4 colleges
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <NativeSelect wrapperClassName="w-auto"
      aria-label="Add college to compare"
      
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
          </NativeSelect>
          <Button
            type="button"
            variant="secondary"
            size="sm"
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
        <CompareGrid colleges={colleges} onRemove={handleRemove} />
      )}

      <p className="text-[13px] text-muted-foreground">
        Fit is how well a college matches you, not your chance of getting in. Always confirm
        requirements, aid policies, and deadlines on each college&apos;s own site.
      </p>
    </div>
  );
}

function CompareGrid({ colleges, onRemove }: { colleges: CompareCollegeProp[]; onRemove: (slug: string) => void }) {
  const n = colleges.length;
  const costs = colleges.map((c) => c.costOfAttendance).filter((v): v is number => v != null);
  const maxCost = Math.max(1, ...costs);
  const minCost = costs.length > 1 ? Math.min(...costs) : null;
  // Phone: each label sits on its own line above the colleges. Wider: a label column on the left.
  const cols = { "--n": n } as React.CSSProperties;
  const grid = "grid grid-cols-[repeat(var(--n),minmax(0,1fr))] gap-x-6 sm:grid-cols-[150px_repeat(var(--n),minmax(0,1fr))] lg:grid-cols-[180px_repeat(var(--n),minmax(0,1fr))]";
  const label = "col-span-full flex flex-col pb-3 sm:col-span-1 sm:pb-0";

  return (
    <div className="rounded-[16px] bg-white shadow-[0_0_0_1px_var(--border)]">
      <div className="overflow-x-auto">
        <div role="table" aria-label="College comparison" style={cols} className="min-w-[max(100%,calc(var(--n)*160px_+_40px))] px-5 sm:min-w-[max(100%,calc(var(--n)*160px_+_210px))] lg:min-w-full sm:px-7">
          <div role="row" className={cn(grid, "items-start border-b py-6")}>
            <span role="columnheader" className="max-sm:hidden">
              <span className="sr-only">Fact</span>
            </span>
            {colleges.map((c) => (
              <div role="columnheader" key={c.id} className="relative flex min-w-0 flex-col items-start gap-3 pr-9">
                <CollegeLogo name={c.name} size={44} />
                <div className="min-w-0">
                  <Link href={`/colleges/${c.slug}`} className="block text-[15px] leading-5 font-semibold text-ink no-underline underline-offset-4 hover:underline">
                    {c.name}
                  </Link>
                  <div className="mt-0.5 text-[13px] font-normal text-muted-foreground">{c.location}</div>
                </div>
                <CategoryTag category={c.fit.category} />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute -top-2 -right-2 size-9 min-h-9 min-w-9 text-muted-foreground"
                  aria-label={`Remove ${c.name} from comparison`}
                  onClick={() => onRemove(c.slug)}
                >
                  <X className="size-4" aria-hidden="true" />
                </Button>
              </div>
            ))}
          </div>

          {KEY_ROWS.map((row) => (
            <div role="row" key={row} data-testid={`compare-${row}`} className={cn(grid, "items-start border-b py-6 last:border-b-0")}>
              <div role="rowheader" className={label}>
                <span className="text-sm font-medium text-ink">{KEY_LABEL[row].label}</span>
                <span className="text-[13px] text-muted-foreground">{KEY_LABEL[row].hint}</span>
              </div>
              {colleges.map((c) => (
                <div role="cell" key={c.id} className="min-w-0">
                  <KeyValue row={row} c={c} maxCost={maxCost} minCost={minCost} />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <details className="group border-t">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 text-sm font-medium text-ink select-none sm:px-7 [&::-webkit-details-marker]:hidden">
          More details
          <span className="text-[13px] font-normal text-muted-foreground group-open:hidden">Aid forms, essays, English, deadlines</span>
          <span className="hidden text-[13px] font-normal text-muted-foreground group-open:inline">Hide</span>
        </summary>
        <div className="overflow-x-auto">
          <div role="table" aria-label="More details" style={cols} className="min-w-[max(100%,calc(var(--n)*160px_+_40px))] px-5 sm:min-w-[max(100%,calc(var(--n)*160px_+_210px))] lg:min-w-full pb-3 sm:px-7">
            {DETAIL_ROWS.map((row) => (
              <div role="row" key={row.id} className={cn(grid, "items-start border-t py-3.5 text-sm")}>
                <div role="rowheader" className={cn(label, "pb-1.5 text-ink-2")}>
                  {row.label}
                </div>
                {colleges.map((c) => (
                  <div role="cell" key={c.id} className="min-w-0 text-ink">
                    {row.render(c)}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </details>
    </div>
  );
}
