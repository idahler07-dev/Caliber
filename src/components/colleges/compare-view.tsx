"use client";

import { FitPrompt } from "@/components/colleges/fit-prompt";
import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, Compass, Plus, X } from "@/components/ui/icons";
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
import { intlCostOfAttendance } from "@/lib/money";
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
  control?: string | null;
  admitRate: number | null;
  openAdmission?: boolean | null;
  sat25: number | null;
  sat75: number | null;
  testPolicy: TestPolicy;
  costOfAttendance: number | null;
  tuitionInState?: number | null;
  tuitionOutOfState?: number | null;
  roomBoardOnCampus?: number | null;
  booksSupplies?: number | null;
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
    category: FitCategory | null;
    prompt: string | null;
    fitScore: number | null;
    signalsCompared: number;
    affordabilityRisk: AffordabilityRisk | null;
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
type KeyRow = (typeof KEY_ROWS)[number];
const KEY_LABEL: Record<KeyRow, { label: string; hint?: string }> = {
  cost: { label: "Cost per year", hint: "Before aid" },
  admit: { label: "Admit rate" },
  sat: { label: "SAT middle 50%" },
  aid: { label: "Aid for you", hint: "International students" },
};

/* Everything else waits behind "More details" so the page stays calm. */
const DETAIL_ROWS: DetailRow[] = [
  { id: "fullNeed", label: "Meets full need", render: (c) => formatBool(c.meetsFullNeedIntl) },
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
  { id: "deadline", label: "Deadline", render: (c) => c.earliestDeadline },
];

const frac = (rate: number | null) => {
  if (rate == null || !Number.isFinite(rate) || rate < 0) return null;
  const f = rate > 1 ? rate / 100 : rate;
  return f > 1 ? 1 : f;
};
const money = (n: number) => (Number.isFinite(n) ? `$${Math.round(n).toLocaleString("en-US")}` : en.brand.notVerified);
const costOf = (c: CompareCollegeProp) =>
  intlCostOfAttendance({
    control: c.control,
    costOfAttendance: c.costOfAttendance,
    tuitionInState: c.tuitionInState,
    tuitionOutOfState: c.tuitionOutOfState,
    roomBoardOnCampus: c.roomBoardOnCampus,
    booksSupplies: c.booksSupplies,
  });

type Tone = "ok" | "warn" | "bad";
const TONE_TEXT: Record<Tone, string> = { ok: "text-ok-ink", warn: "text-warn-ink", bad: "text-bad-ink" };

/* One SAT scale for the whole page, so every bar can be read against the same ruler. */
function axisMin(colleges: CompareCollegeProp[], you: number | null): 800 | 1000 {
  const lows = colleges.flatMap((c) => (c.sat25 != null && Number.isFinite(c.sat25) ? [c.sat25] : []));
  if (you != null && Number.isFinite(you)) lows.push(you);
  return lows.length > 0 && Math.min(...lows) < 1000 ? 800 : 1000;
}
const pct = (v: number, min: number) => ((Math.min(1600, Math.max(min, v)) - min) / (1600 - min)) * 100;
const ticksFor = (min: number) => (min === 800 ? [800, 1200, 1600] : [1000, 1200, 1400, 1600]);

function satVerdict(lo: number, hi: number, you: number | null): { text: string; tone: Tone } | null {
  if (you == null || !Number.isFinite(you)) return null;
  if (you > hi) return { text: `${you - hi} above range`, tone: "ok" };
  if (you >= lo) return { text: "In range", tone: "ok" };
  return { text: `${lo - you} below range`, tone: lo - you <= 100 ? "warn" : "bad" };
}

const satLabel = (lo: number, hi: number, you: number | null) =>
  `Middle 50% scored ${lo} to ${hi}` + (you != null ? `; your score ${you}` : "");

function selectivity(p: number): string {
  if (p < 15) return "Very selective";
  if (p < 40) return "Selective";
  if (p < 70) return "Less selective";
  return "Most get in";
}

const AID_VERDICT: Record<NonNullable<CompareCollegeProp["fit"]["affordabilityRisk"]>, { text: string; tone: Tone }> = {
  LIKELY_AFFORDABLE: { text: "Aid likely covers it", tone: "ok" },
  DEPENDS_ON_FULL_AID: { text: "Only with full aid", tone: "warn" },
  BUDGET_STRETCH: { text: "Over budget", tone: "bad" },
};

/** Admit rate is always one whole percent, the same on every page ("8%", "<1%"). */
function admitText(rate: number | null, openAdmission?: boolean | null): string | null {
  if (openAdmission === true) return "Open admission";
  const f = frac(rate);
  if (f == null || f <= 0) return null;
  const p = f * 100;
  return p < 1 ? "<1%" : `${Math.round(p)}%`;
}

/* The best value in a row gets a small tag: lowest cost, highest admit rate.
   Only when at least two colleges have the fact and they don't all tie. */
type Best = { cost: Set<string>; admit: Set<string> };
function winners(vals: { id: string; v: number }[], pick: "min" | "max"): Set<string> {
  if (vals.length < 2) return new Set();
  const nums = vals.map((x) => x.v);
  const target = pick === "min" ? Math.min(...nums) : Math.max(...nums);
  if (nums.every((n) => n === target)) return new Set();
  return new Set(vals.filter((x) => x.v === target).map((x) => x.id));
}
function bestOf(colleges: CompareCollegeProp[]): Best {
  const cost = colleges.flatMap((c) => {
    const v = costOf(c);
    return v != null ? [{ id: c.id, v }] : [];
  });
  const admit = colleges.flatMap((c) => {
    if (c.openAdmission === true) return [{ id: c.id, v: 100 }];
    const f = frac(c.admitRate);
    if (f == null || f <= 0) return [];
    const p = f * 100;
    return [{ id: c.id, v: p < 1 ? 0.5 : Math.round(p) }];
  });
  return { cost: winners(cost, "min"), admit: winners(admit, "max") };
}

function BestTag({ children }: { children: React.ReactNode }) {
  return (
    <span data-slot="best-tag" className="inline-flex h-5 shrink-0 items-center rounded-full bg-ink/[0.06] px-2 text-[12px] leading-4 font-semibold text-ink">
      {children}
    </span>
  );
}

type Fact = {
  /** null means the fact isn't verified for this college. */
  value: string | null;
  /** Colours the main value (the aid verdict). */
  tone?: Tone;
  /** "Lowest" / "Highest", shown inline right after the value. */
  tag?: string;
  note?: string;
  verdict?: { text: string; tone: Tone } | null;
  range?: { lo: number; hi: number };
};

/* One fact for one college, so the laptop columns and the phone rows show exactly the same thing. */
function keyFact(row: KeyRow, c: CompareCollegeProp, you: number | null, best: Best): Fact {
  if (row === "cost") {
    const v = costOf(c);
    return {
      value: v != null ? money(v) : null,
      tag: best.cost.has(c.id) ? "Lowest" : undefined,
    };
  }
  if (row === "admit") {
    if (c.openAdmission === true) {
      return { value: "Open admission", note: "Most get in", tag: best.admit.has(c.id) ? "Highest" : undefined };
    }
    const text = admitText(c.admitRate, c.openAdmission);
    const f = frac(c.admitRate);
    if (!text || f == null) return { value: null };
    return { value: text, note: selectivity(f * 100), tag: best.admit.has(c.id) ? "Highest" : undefined };
  }
  if (row === "sat") {
    if (c.sat25 == null || c.sat75 == null || !Number.isFinite(c.sat25) || !Number.isFinite(c.sat75)) {
      return { value: c.testPolicy === "TEST_BLIND" ? "Test-blind" : null };
    }
    const lo = Math.min(c.sat25, c.sat75);
    const hi = Math.max(c.sat25, c.sat75);
    return { value: `${lo}–${hi}`, range: { lo, hi }, verdict: satVerdict(lo, hi, you) };
  }
  /* Aid: the verdict is the answer, the college's policy the note under it. */
  const verdict = c.fit.affordabilityRisk ? AID_VERDICT[c.fit.affordabilityRisk] : null;
  return {
    value: verdict?.text ?? "Set your budget",
    tone: verdict?.tone,
    note: c.intlAidPolicy === "UNKNOWN" ? `Aid policy ${en.brand.notVerified.toLowerCase()}` : formatAidPolicy(c.intlAidPolicy),
  };
}

const NOT_VERIFIED = <span className="text-[13px] text-muted-foreground">{en.brand.notVerified}</span>;

/* Ruler labels under a bar: first and last sit inside the track's ends, the rest centre on their mark. */
function SatTicks({ min }: { min: number }) {
  const ticks = ticksFor(min);
  return (
    <div data-slot="sat-ticks" aria-hidden="true" className="relative h-4 text-[11px] whitespace-nowrap text-muted-foreground">
      {ticks.map((t, i) => (
        <span
          key={t}
          className={cn("absolute top-0", i === 0 ? "translate-x-0" : i === ticks.length - 1 ? "-translate-x-full" : "-translate-x-1/2")}
          style={{ left: `${pct(t, min)}%` }}
        >
          {t}
        </span>
      ))}
    </div>
  );
}

/* The college's middle 50% as one solid bar with its own ruler, your score a dark tick. */
function SatBar({ lo, hi, you, min }: { lo: number; hi: number; you: number | null; min: number }) {
  return (
    <div data-slot="sat-bar" className="flex w-full max-w-[240px] flex-col gap-1">
      <div role="img" aria-label={satLabel(lo, hi, you)} className="relative h-5 w-full">
        <div className="absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 rounded-full bg-track" />
        <div
          className="absolute top-1/2 h-2 -translate-y-1/2 rounded-full bg-brand"
          style={{ left: `${pct(lo, min)}%`, width: `${Math.max(2, pct(hi, min) - pct(lo, min))}%` }}
        />
        {you != null ? (
          <div
            className="absolute top-1/2 h-5 w-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink shadow-[0_0_0_2px_#fff]"
            style={{ left: `${pct(you, min)}%` }}
          />
        ) : null}
      </div>
      <SatTicks min={min} />
    </div>
  );
}

const compareHref = (slugs: string) => `/colleges/compare?c=${slugs ? encodeURIComponent(slugs) : "none"}`;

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

  /* Now and then the new page data arrives but the screen keeps the old one (about 1 click in 13),
     so remember what was asked for and ask again if it hasn't shown up. */
  const [wanted, setWanted] = React.useState<string | null>(null);
  const shown = selectedSlugs.join(",");
  React.useEffect(() => {
    if (wanted === null) return;
    if (wanted === shown) {
      setWanted(null);
      return;
    }
    const again = setInterval(() => router.replace(compareHref(wanted)), 1500);
    const stop = setTimeout(() => setWanted(null), 5000);
    return () => {
      clearInterval(again);
      clearTimeout(stop);
    };
  }, [wanted, shown, router]);

  function navigateSlugs(nextSlugs: string[]) {
    const next = nextSlugs.join(",");
    setWanted(next);
    router.push(compareHref(next));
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
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <p className="text-[13px] font-medium text-ink-2 tabular-nums">
          Comparing {colleges.length} of 4 colleges
        </p>
        <div className="flex items-center gap-2">
          <NativeSelect
            wrapperClassName="flex-1 md:w-[320px] md:flex-none"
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
            className="shrink-0"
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
        Reach, Match and Safety show fit, not your chance of getting in. Confirm details on each college&apos;s own site.
      </p>
    </div>
  );
}

type LayoutProps = {
  colleges: CompareCollegeProp[];
  onRemove: (slug: string) => void;
  you: number | null;
  best: Best;
  min: number;
};

function CompareGrid({ colleges, onRemove, you }: { colleges: CompareCollegeProp[]; onRemove: (slug: string) => void; you: number | null }) {
  const best = bestOf(colleges);
  const min = axisMin(colleges, you);
  return (
    <div className="overflow-hidden rounded-[16px] bg-white shadow-[0_0_0_1px_var(--border)]">
      <CompareColumns colleges={colleges} onRemove={onRemove} you={you} best={best} min={min} />
      <CompareStack colleges={colleges} onRemove={onRemove} you={you} best={best} min={min} />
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

const NUM_LG = "text-[26px] leading-8 font-semibold tracking-[-0.02em] tabular-nums";
const AID_LG = "text-[20px] leading-7 font-semibold tracking-[-0.01em]";
const NUM_SM = "text-[20px] leading-7 font-semibold tabular-nums";
const AID_SM = "text-[17px] leading-6 font-semibold";
const valueColor = (f: Fact) => (f.tone ? TONE_TEXT[f.tone] : "text-ink");

function ColumnCell({ row, f, you, min }: { row: KeyRow; f: Fact; you: number | null; min: number }) {
  return (
    <div role="cell" className="flex min-w-0 flex-col items-start gap-2">
      {f.value == null ? (
        NOT_VERIFIED
      ) : (
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <span className={cn(row === "aid" ? AID_LG : NUM_LG, valueColor(f))}>{f.value}</span>
          {f.tag ? <BestTag>{f.tag}</BestTag> : null}
        </div>
      )}
      {f.range ? <SatBar lo={f.range.lo} hi={f.range.hi} you={you} min={min} /> : null}
      {f.note ? <span className="text-[13px] leading-5 text-muted-foreground">{f.note}</span> : null}
      {f.verdict ? <span className={cn("text-[13px] leading-5 font-medium", TONE_TEXT[f.verdict.tone])}>{f.verdict.text}</span> : null}
    </div>
  );
}

/* Laptop and tablet: one column per college, the facts down the left. */
function CompareColumns({ colleges, onRemove, you, best, min }: LayoutProps) {
  const cols = { "--n": colleges.length } as React.CSSProperties;
  const grid = "grid gap-x-8 md:grid-cols-[150px_repeat(var(--n),minmax(0,1fr))] lg:grid-cols-[180px_repeat(var(--n),minmax(0,1fr))]";
  return (
    <div className="max-md:hidden">
      <div role="table" aria-label="College comparison" style={cols} className="px-8">
        <div role="row" className={cn(grid, "items-stretch border-b py-6")}>
          <span role="columnheader">
            <span className="sr-only">Fact</span>
          </span>
          {colleges.map((c) => (
            <div role="columnheader" key={c.id} className="relative flex h-full min-w-0 flex-col items-start gap-3 pr-10">
              <CollegeLogo name={c.name} size={44} />
              <div className="w-full min-w-0">
                <Link href={`/colleges/${c.slug}`} className="line-clamp-2 text-[15px] leading-5 font-semibold text-ink no-underline underline-offset-4 hover:underline">
                  {c.name}
                </Link>
                <div className="mt-0.5 truncate text-[13px] font-normal text-muted-foreground">{c.location}</div>
              </div>
              {c.fit.category ? <CategoryTag category={c.fit.category} className="mt-auto" /> : <FitPrompt prompt={c.fit.prompt!} className="mt-auto" />}
              <RemoveButton c={c} onRemove={onRemove} className="absolute -top-1 -right-1" />
            </div>
          ))}
        </div>
        {KEY_ROWS.map((row) => (
          <div role="row" key={row} className={cn(grid, "items-start border-b py-7 last:border-b-0")}>
            <div role="rowheader" className="flex flex-col">
              <span className="text-[13px] font-medium text-ink-2">{KEY_LABEL[row].label}</span>
              {KEY_LABEL[row].hint ? <span className="text-[12px] text-muted-foreground">{KEY_LABEL[row].hint}</span> : null}
              {row === "sat" ? (
                you != null ? (
                  <span className="mt-2 inline-flex items-center gap-1.5 text-[12px] text-muted-foreground tabular-nums">
                    <span aria-hidden="true" className="h-3.5 w-[3px] rounded-full bg-ink" />
                    You {you}
                  </span>
                ) : (
                  <Link href="/profile" className="mt-2 text-[12px] font-medium text-ink underline underline-offset-4">
                    Add your SAT
                  </Link>
                )
              ) : null}
            </div>
            {colleges.map((c) => (
              <ColumnCell key={c.id} row={row} f={keyFact(row, c, you, best)} you={you} min={min} />
            ))}
          </div>
        ))}
      </div>
      <details className="group border-t">
        <MoreSummary />
        <div role="table" aria-label="More details" style={cols} className="px-8 pb-3">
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
    <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-3 px-4 text-sm font-medium text-ink transition-colors select-none hover:bg-surface-2 md:px-8 [&::-webkit-details-marker]:hidden">
      <span>More details</span>
      <span className="flex items-center gap-2">
        <span className="text-[13px] font-normal text-muted-foreground max-sm:hidden">Aid forms, essays, English, deadlines</span>
        <ChevronDown className="size-4 text-muted-foreground transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none" aria-hidden="true" />
      </span>
    </summary>
  );
}

const shortName = (c: CompareCollegeProp) => c.shortName || c.name;

/* Phone: every college's SAT range on one shared axis, with your score as one dashed line. */
function SatChart({ colleges, you, min }: { colleges: CompareCollegeProp[]; you: number | null; min: number }) {
  const withData = colleges.filter((c) => c.sat25 != null && c.sat75 != null);
  const k = you == null ? 0 : withData.filter((c) => you >= (c.sat25 as number)).length;
  const ticks = ticksFor(min);
  const youPct = you == null ? null : pct(you, min);
  /* 116px = the 104px name column plus the 12px gap, so the line sits on the bars' own scale. */
  const youLeft = youPct == null ? undefined : `calc(116px + (100% - 116px) * ${youPct / 100})`;
  return (
    <>
      {you != null ? (
        <p className="mt-1 text-[13px] text-ink-2">
          Your {you} is in range or above at {k} of {withData.length}.
        </p>
      ) : (
        <p className="mt-1 text-[13px] text-ink-2">
          <Link href="/profile" className="font-medium text-ink underline underline-offset-4">
            Add your SAT
          </Link>{" "}
          on your profile to see where you stand
        </p>
      )}
      <div className="relative mt-4" data-testid="sat-chart">
        <div data-testid="sat-axis" aria-hidden="true" className="grid grid-cols-[104px_1fr] gap-3">
          <span />
          <div className="relative h-4 text-[11px] whitespace-nowrap text-muted-foreground">
            {ticks.map((t, i) => (
              <span
                key={t}
                className={cn("absolute top-0", i === 0 ? "translate-x-0" : i === ticks.length - 1 ? "-translate-x-full" : "-translate-x-1/2")}
                style={{ left: `${pct(t, min)}%` }}
              >
                {t}
              </span>
            ))}
          </div>
        </div>
        <div className="relative mt-2">
          <ul className="flex flex-col gap-3">
            {colleges.map((c) => {
              const has = c.sat25 != null && c.sat75 != null;
              return (
                <li key={c.id} className="grid grid-cols-[104px_1fr] items-center gap-3">
                  <div className="min-w-0">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <CollegeLogo name={c.name} size={20} />
                      <span className="truncate text-[13px] font-medium text-ink">{shortName(c)}</span>
                    </div>
                    {has ? (
                      <div className="text-[12px] text-muted-foreground tabular-nums">
                        {c.sat25}–{c.sat75}
                      </div>
                    ) : null}
                  </div>
                  {has ? (
                    <div role="img" aria-label={satLabel(c.sat25 as number, c.sat75 as number, you)} className="relative h-2">
                      <div className="absolute inset-0 rounded-full bg-track" />
                      <div
                        className="absolute inset-y-0 rounded-full bg-brand"
                        style={{
                          left: `${pct(c.sat25 as number, min)}%`,
                          width: `${Math.max(2, pct(c.sat75 as number, min) - pct(c.sat25 as number, min))}%`,
                        }}
                      />
                    </div>
                  ) : (
                    <span className="text-[12px] text-muted-foreground">{c.testPolicy === "TEST_BLIND" ? "Test-blind" : en.brand.notVerified}</span>
                  )}
                </li>
              );
            })}
          </ul>
          {youLeft ? (
            <span
              aria-hidden="true"
              data-testid="sat-you-line"
              className="pointer-events-none absolute -top-1 -bottom-1 -translate-x-1/2 border-l-2 border-dashed border-ink"
              style={{ left: youLeft }}
            />
          ) : null}
        </div>
        {youLeft ? (
          <div aria-hidden="true" className="relative mt-1 h-5">
            <span
              className={cn(
                "absolute top-0.5 text-[11px] leading-4 font-semibold whitespace-nowrap text-ink tabular-nums",
                (youPct as number) > 80 ? "-translate-x-full" : "-translate-x-1/2",
              )}
              style={{ left: youLeft }}
            >
              You {you}
            </span>
          </div>
        ) : null}
      </div>
    </>
  );
}

/* Phone: no sideways scrolling. Each fact is a short list, one college per line. */
function CompareStack({ colleges, onRemove, you, best, min }: LayoutProps) {
  return (
    <div className="md:hidden">
      <ul className="flex flex-col divide-y px-4 py-1">
        {colleges.map((c) => (
          <li key={c.id} className="flex items-center gap-3 py-3">
            <CollegeLogo name={c.name} size={32} />
            <div className="min-w-0 flex-1">
              <Link href={`/colleges/${c.slug}`} className="block truncate text-[15px] leading-5 font-semibold text-ink no-underline">
                {shortName(c)}
              </Link>
              <div className="truncate text-[13px] text-muted-foreground">{c.location}</div>
            </div>
            {c.fit.category ? <CategoryTag category={c.fit.category} className="h-5 px-1.5 text-[12px]" /> : <FitPrompt prompt={c.fit.prompt!} className="shrink-0 text-[12px]" />}
            <RemoveButton c={c} onRemove={onRemove} className="-mr-1.5" />
          </li>
        ))}
      </ul>
      {KEY_ROWS.map((row) => (
        <section key={row} aria-label={KEY_LABEL[row].label} className="border-t px-4 py-6">
          <h3 className="text-[15px] leading-6 font-semibold text-ink">
            <span>{KEY_LABEL[row].label}</span>
            {KEY_LABEL[row].hint ? <span className="font-normal text-muted-foreground"> · {KEY_LABEL[row].hint}</span> : null}
          </h3>
          {row === "sat" ? (
            <SatChart colleges={colleges} you={you} min={min} />
          ) : (
            <ul className="mt-3 flex flex-col gap-3">
              {colleges.map((c) => {
                const f = keyFact(row, c, you, best);
                const line2 = f.note ? <span className="truncate text-[12px] leading-4 text-muted-foreground">{f.note}</span> : null;
                return (
                  <li key={c.id} className="flex min-h-11 items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <CollegeLogo name={c.name} size={24} />
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <span className="truncate text-sm font-medium text-ink">{shortName(c)}</span>
                        {line2}
                      </div>
                    </div>
                    {f.value == null ? (
                      <span className="shrink-0 text-right">{NOT_VERIFIED}</span>
                    ) : (
                      <span className="flex shrink-0 items-center gap-2">
                        {f.tag ? <BestTag>{f.tag}</BestTag> : null}
                        <span className={cn("text-right", row === "aid" ? AID_SM : NUM_SM, valueColor(f))}>{f.value}</span>
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      ))}
      <details className="group border-t">
        <MoreSummary />
        <div className="flex flex-col px-4 pb-4">
          {DETAIL_ROWS.map((row) => (
            <div key={row.id} className="border-t py-3">
              <div className="text-[13px] font-medium text-ink-2">{row.label}</div>
              <ul className="mt-1.5 flex flex-col gap-1">
                {colleges.map((c) => (
                  <li key={c.id} className="flex justify-between gap-3 text-sm">
                    <span className="min-w-0 truncate text-muted-foreground">{shortName(c)}</span>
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
