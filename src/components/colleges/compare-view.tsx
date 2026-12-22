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
  admit: { label: "Admit rate", hint: "Applicants who get in" },
  sat: { label: "SAT middle 50%", hint: "Where you stand" },
  aid: { label: "Aid for you", hint: "International students" },
};

/* Everything else waits behind "More details" so the page stays calm. */
const DETAIL_ROWS: DetailRow[] = [
  { id: "testPolicy", label: "SAT policy", render: (c) => formatTestPolicy(c.testPolicy) },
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

/* An 800 to 1600 ruler: the college's middle half is a solid orange pill, your score a ringed dot. */
function SatScale({ lo, hi, you }: { lo: number; hi: number; you: number | null }) {
  const pos = (v: number) => ((Math.min(1600, Math.max(800, v)) - 800) / 800) * 100;
  const label = `Middle half scored ${lo} to ${hi}` + (you != null ? `; your score is ${you}` : "");
  return (
    <div role="img" aria-label={label} className={cn("w-full sm:max-w-[220px]", you != null && "pt-6")}>
      <div className="relative h-3">
        <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-track" />
        <div
          className="absolute inset-y-0 rounded-full bg-[linear-gradient(90deg,#ff7a33,var(--brand))] shadow-[0_1px_3px_rgba(201,55,0,.3)]"
          style={{ left: `${pos(lo)}%`, width: `${Math.max(3, pos(hi) - pos(lo))}%` }}
        />
        {you != null ? (
          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ left: `${pos(you)}%` }}>
            <span className="absolute bottom-full left-1/2 mb-1.5 -translate-x-1/2 rounded-[6px] bg-ink px-1.5 py-px text-[10px] leading-4 font-semibold whitespace-nowrap text-white tabular-nums shadow-sm">
              You {you}
            </span>
            <span className="block size-4 rounded-full bg-white shadow-[0_0_0_2.5px_var(--ink),0_1px_3px_rgba(0,0,0,.25)]" />
          </div>
        ) : null}
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] text-muted-foreground tabular-nums">
        <span>800</span>
        <span>1600</span>
      </div>
    </div>
  );
}

function satWhere(lo: number, hi: number, you: number | null): { text: string; tone: "ok" | "warn" | "bad" | "none" } {
  if (you == null) return { text: "Add your SAT to see where you stand", tone: "none" };
  if (you > hi) return { text: `You're ${you - hi} above`, tone: "ok" };
  if (you >= lo) return { text: "You're inside the middle half", tone: "ok" };
  return { text: `You're ${lo - you} below`, tone: lo - you > 100 ? "bad" : "warn" };
}

function selectivity(p: number): { text: string; tone: "ok" | "warn" | "bad" } {
  if (p < 15) return { text: "Very selective", tone: "bad" };
  if (p < 40) return { text: "Selective", tone: "warn" };
  if (p < 70) return { text: "Less selective", tone: "ok" };
  return { text: "Most get in", tone: "ok" };
}

const AFFORD: Record<CompareCollegeProp["fit"]["affordabilityRisk"], { text: string; tone: "ok" | "warn" | "bad" }> = {
  LIKELY_AFFORDABLE: { text: "Likely affordable", tone: "ok" },
  DEPENDS_ON_FULL_AID: { text: "Depends on full aid", tone: "warn" },
  BUDGET_STRETCH: { text: "Budget stretch", tone: "bad" },
};

const DOT = { ok: "bg-ok-dot", warn: "bg-warn-dot", bad: "bg-bad-dot", none: "bg-line-strong" } as const;
function Dotted({ tone, children }: { tone: keyof typeof DOT; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-2">
      <span aria-hidden="true" className={cn("size-1.5 shrink-0 rounded-full", DOT[tone])} />
      {children}
    </span>
  );
}

function aidTone(c: CompareCollegeProp): "ok" | "warn" | "bad" | "none" {
  if (c.intlAidPolicy === "UNKNOWN") return "none";
  if (c.intlAidPolicy === "NONE") return "bad";
  if (c.meetsFullNeedIntl) return "ok";
  return "warn";
}

/** Admit rate is always one whole percent, the same on every page ("8%", "<1%"). */
function admitText(rate: number | null): string | null {
  const f = frac(rate);
  if (f == null || f <= 0) return null;
  const p = f * 100;
  return p < 1 ? "<1%" : `${Math.round(p)}%`;
}

type Parts = { value: React.ReactNode; visual?: React.ReactNode; note?: React.ReactNode };

/* One fact for one college, split into its number, its little picture and a short note,
   so the laptop columns and the phone rows show exactly the same thing. */
function factParts(row: (typeof KEY_ROWS)[number], c: CompareCollegeProp, you: number | null): Parts | null {
  if (row === "cost") {
    if (c.costOfAttendance == null) return null;
    const aff = AFFORD[c.fit.affordabilityRisk];
    return { value: money(c.costOfAttendance), note: <Dotted tone={aff.tone}>{aff.text}</Dotted> };
  }
  if (row === "admit") {
    const text = admitText(c.admitRate);
    const f = frac(c.admitRate);
    if (!text || f == null) return null;
    const sel = selectivity(f * 100);
    return { value: text, note: <Dotted tone={sel.tone}>{sel.text}</Dotted> };
  }
  if (row === "sat") {
    if (c.sat25 == null || c.sat75 == null) return c.testPolicy === "TEST_BLIND" ? { value: "Test-blind" } : null;
    const where = satWhere(c.sat25, c.sat75, you);
    return {
      value: `${c.sat25}–${c.sat75}`,
      visual: <SatScale lo={c.sat25} hi={c.sat75} you={you} />,
      note: <Dotted tone={where.tone}>{where.text}</Dotted>,
    };
  }
  const tone = aidTone(c);
  return {
    value: formatAidPolicy(c.intlAidPolicy),
    note: (
      <Dotted tone={tone}>
        {c.meetsFullNeedIntl == null ? "Full need not verified" : c.meetsFullNeedIntl ? "Meets full need" : "Doesn't meet full need"}
      </Dotted>
    ),
  };
}

const NOT_VERIFIED = <span className="text-[13px] text-muted-foreground">{en.brand.notVerified}</span>;

function KeyValue({ row, c, you }: { row: (typeof KEY_ROWS)[number]; c: CompareCollegeProp; you: number | null }) {
  const parts = factParts(row, c, you);
  if (!parts) return NOT_VERIFIED;
  return (
    <div className="flex flex-col gap-2">
      <span className={cn("font-semibold tracking-[-0.01em] text-ink tabular-nums", row === "aid" ? "text-[17px] leading-7" : "text-[20px] leading-7")}>{parts.value}</span>
      {parts.visual}
      {parts.note}
    </div>
  );
}

export function CompareView({
  colleges,
  allOptions,
  yourSat = null,
}: {
  colleges: CompareCollegeProp[];
  allOptions: CompareOptionProp[];
  /** The student's own SAT, pinned on each college's range. */
  yourSat?: number | null;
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
        <CompareGrid colleges={colleges} onRemove={handleRemove} you={yourSat} />
      )}

      <p className="text-[13px] text-muted-foreground">
        Fit is how well a college matches you, not your chance of getting in. Always confirm
        requirements, aid policies, and deadlines on each college&apos;s own site.
      </p>
    </div>
  );
}

function CompareGrid({ colleges, onRemove, you }: { colleges: CompareCollegeProp[]; onRemove: (slug: string) => void; you: number | null }) {
  return (
    <div className="rounded-[16px] bg-white shadow-[0_0_0_1px_var(--border)]">
      <CompareColumns colleges={colleges} onRemove={onRemove} you={you} />
      <CompareStack colleges={colleges} onRemove={onRemove} you={you} />
    </div>
  );
}

function RemoveButton({ c, onRemove, className }: { c: CompareCollegeProp; onRemove: (slug: string) => void; className?: string }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className={cn("size-9 min-h-9 min-w-9 shrink-0 text-muted-foreground", className)}
      aria-label={`Remove ${c.name} from comparison`}
      onClick={() => onRemove(c.slug)}
    >
      <X className="size-4" aria-hidden="true" />
    </Button>
  );
}

/* Laptop and tablet: one column per college, the facts down the left. */
function CompareColumns({ colleges, onRemove, you }: { colleges: CompareCollegeProp[]; onRemove: (slug: string) => void; you: number | null }) {
  const cols = { "--n": colleges.length } as React.CSSProperties;
  const grid = "grid gap-x-6 md:grid-cols-[150px_repeat(var(--n),minmax(0,1fr))] lg:grid-cols-[180px_repeat(var(--n),minmax(0,1fr))]";
  return (
    <div className="max-md:hidden">
      <div role="table" aria-label="College comparison" style={cols} className="px-7">
        <div role="row" className={cn(grid, "items-start border-b py-6")}>
          <span role="columnheader">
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
              <RemoveButton c={c} onRemove={onRemove} className="absolute -top-2 -right-2" />
            </div>
          ))}
        </div>
        {KEY_ROWS.map((row) => (
          <div role="row" key={row} className={cn(grid, "items-start border-b py-6 last:border-b-0")}>
            <div role="rowheader" className="flex flex-col">
              <span className="text-sm font-medium text-ink">{KEY_LABEL[row].label}</span>
              <span className="text-[13px] text-muted-foreground">{KEY_LABEL[row].hint}</span>
            </div>
            {colleges.map((c) => (
              <div role="cell" key={c.id} className="min-w-0">
                <KeyValue row={row} c={c} you={you} />
              </div>
            ))}
          </div>
        ))}
      </div>
      <details className="group border-t">
        <MoreSummary />
        <div role="table" aria-label="More details" style={cols} className="px-7 pb-3">
          {DETAIL_ROWS.map((row) => (
            <div role="row" key={row.id} className={cn(grid, "items-start border-t py-3.5 text-sm")}>
              <div role="rowheader" className="text-ink-2">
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
      </details>
    </div>
  );
}

function MoreSummary() {
  return (
    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 text-sm font-medium text-ink select-none md:px-7 [&::-webkit-details-marker]:hidden">
      More details
      <span className="text-[13px] font-normal text-muted-foreground group-open:hidden">Aid forms, essays, English, deadlines</span>
      <span className="hidden text-[13px] font-normal text-muted-foreground group-open:inline">Hide</span>
    </summary>
  );
}

/* Phone: no sideways scrolling. Each fact is a short list, one college per line. */
function CompareStack({ colleges, onRemove, you }: { colleges: CompareCollegeProp[]; onRemove: (slug: string) => void; you: number | null }) {
  const name = (c: CompareCollegeProp) => c.shortName || c.name;
  return (
    <div className="md:hidden">
      <ul className="flex flex-col divide-y px-5 py-2">
        {colleges.map((c) => (
          <li key={c.id} className="flex items-center gap-3 py-3">
            <CollegeLogo name={c.name} size={36} />
            <div className="min-w-0 flex-1">
              <Link href={`/colleges/${c.slug}`} className="block truncate text-[15px] leading-5 font-semibold text-ink no-underline">
                {c.name}
              </Link>
              <div className="truncate text-[13px] text-muted-foreground">{c.location}</div>
            </div>
            <CategoryTag category={c.fit.category} />
            <RemoveButton c={c} onRemove={onRemove} className="-mr-2" />
          </li>
        ))}
      </ul>
      {KEY_ROWS.map((row) => (
        <section key={row} aria-label={KEY_LABEL[row].label} className="border-t px-5 py-5">
          <h3 className="text-sm font-medium text-ink">
            <span>{KEY_LABEL[row].label}</span> <span className="font-normal text-muted-foreground">· {KEY_LABEL[row].hint}</span>
          </h3>
          <ul className="mt-3 flex flex-col gap-4">
            {colleges.map((c) => {
              const parts = factParts(row, c, you);
              return (
                <li key={c.id} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex min-w-0 items-center gap-2 text-sm text-ink-2">
                      <CollegeLogo name={c.name} size={20} />
                      <span className="truncate">{name(c)}</span>
                    </span>
                    <span className={cn("shrink-0 text-right tabular-nums", parts ? "text-[17px] leading-6 font-semibold text-ink" : "")}>
                      {parts ? parts.value : NOT_VERIFIED}
                    </span>
                  </div>
                  {parts?.visual}
                  {parts?.note ? <div className="flex justify-end">{parts.note}</div> : null}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      <details className="group border-t">
        <MoreSummary />
        <div className="flex flex-col px-5 pb-4">
          {DETAIL_ROWS.map((row) => (
            <div key={row.id} className="border-t py-3">
              <div className="text-[13px] font-medium text-ink-2">{row.label}</div>
              <ul className="mt-1.5 flex flex-col gap-1">
                {colleges.map((c) => (
                  <li key={c.id} className="flex justify-between gap-3 text-sm">
                    <span className="min-w-0 truncate text-muted-foreground">{name(c)}</span>
                    <span className="text-right text-ink">{row.render(c)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </details>
    </div>
  );
}
