"use client";

import { FitPrompt } from "@/components/colleges/fit-prompt";
import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X } from "@/components/ui/icons";
import type {
  AffordabilityRisk,
  ApplicationPlatform,
  FitCategory,
  IntlAidPolicy,
  TestPolicy,
} from "@/generated/prisma/client";
import { Button } from "@/components/ui/button";
import { Input, Switch } from "@/components/ui/controls";
import { Sheet } from "@/components/ui/overlays";
import { toast } from "sonner";
import { CollegeLogo } from "@/components/ui/data";
import { CategoryTag, EmptyState } from "@/components/ui/states";
import { intlCostOfAttendance } from "@/lib/money";
import { cn } from "@/lib/utils";
import { en } from "@/messages/en";

export type CompareOptionProp = {
  slug: string;
  name: string;
  shortName: string | null;
  city: string;
  state: string;
};

export type CompareCollegeProp = {
  id: string;
  slug: string;
  name: string;
  shortName: string | null;
  saved: boolean;
  award: number | null;
  graduationRate: number | null;
  medianEarnings10yr: number | null;
  studentFacultyRatio: number | null;
  popularMajors: string[];
  undergradCount: number | null;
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

const frac = (rate: number | null) => {
  if (rate == null || !Number.isFinite(rate) || rate < 0) return null;
  const f = rate > 1 ? rate / 100 : rate;
  return f > 1 ? 1 : f;
};
const money = (n: number) =>
  Number.isFinite(n) ? `$${Math.round(n).toLocaleString("en-US")}` : en.brand.notVerified;
const costOf = (c: CompareCollegeProp) =>
  intlCostOfAttendance({
    control: c.control,
    costOfAttendance: c.costOfAttendance,
    tuitionInState: c.tuitionInState,
    tuitionOutOfState: c.tuitionOutOfState,
    roomBoardOnCampus: c.roomBoardOnCampus,
    booksSupplies: c.booksSupplies,
  });

/* One SAT scale for the whole page, so every bar can be read against the same ruler. */
function axisMin(colleges: CompareCollegeProp[], you: number | null): 800 | 1000 {
  const lows = colleges.flatMap((c) => (c.sat25 != null && Number.isFinite(c.sat25) ? [c.sat25] : []));
  if (you != null && Number.isFinite(you)) lows.push(you);
  return lows.length > 0 && Math.min(...lows) < 1000 ? 800 : 1000;
}
const pct = (v: number, min: number) => ((Math.min(1600, Math.max(min, v)) - min) / (1600 - min)) * 100;
const ticksFor = (min: number) => (min === 800 ? [800, 1200, 1600] : [1000, 1200, 1400, 1600]);

const satLabel = (lo: number, hi: number, you: number | null) =>
  `Middle 50% scored ${lo} to ${hi}` + (you != null ? `; your score ${you}` : "");

function admitText(rate: number | null, openAdmission?: boolean | null): string | null {
  if (openAdmission === true) return "Open admission";
  const f = frac(rate);
  if (f == null || f <= 0) return null;
  const p = f * 100;
  return p < 1 ? "<1%" : `${Math.round(p)}%`;
}

/* Ruler labels under a bar: first and last sit inside the track's ends, the rest centre on their mark. */
function SatTicks({ min }: { min: number }) {
  const ticks = ticksFor(min);
  return (
    <div
      data-slot="sat-ticks"
      aria-hidden="true"
      className="relative h-4 text-[11px] whitespace-nowrap text-muted-foreground"
    >
      {ticks.map((t, i) => (
        <span
          key={t}
          className={cn(
            "absolute top-0",
            i === 0 ? "translate-x-0" : i === ticks.length - 1 ? "-translate-x-full" : "-translate-x-1/2",
          )}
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
            className="absolute top-1/2 h-5 w-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink shadow-[0_0_0_2px_var(--surface)]"
            style={{ left: `${pct(you, min)}%` }}
          />
        ) : null}
      </div>
      <SatTicks min={min} />
    </div>
  );
}

const shortName = (c: CompareCollegeProp) => c.shortName || c.name;

/* Phone: every college's SAT range on one shared axis, with your score as one dashed line. */
function SatChart({
  colleges,
  you,
  min,
}: {
  colleges: CompareCollegeProp[];
  you: number | null;
  min: number;
}) {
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
                className={cn(
                  "absolute top-0",
                  i === 0
                    ? "translate-x-0"
                    : i === ticks.length - 1
                      ? "-translate-x-full"
                      : "-translate-x-1/2",
                )}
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
                      <CollegeLogo name={c.name} slug={c.slug} size={20} />
                      <span className="truncate text-[13px] font-medium text-ink">{shortName(c)}</span>
                    </div>
                    {has ? (
                      <div className="text-[12px] text-muted-foreground tabular-nums">
                        {c.sat25}–{c.sat75}
                      </div>
                    ) : null}
                  </div>
                  {has ? (
                    <div
                      role="img"
                      aria-label={satLabel(c.sat25 as number, c.sat75 as number, you)}
                      className="relative h-2"
                    >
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
                    <span className="text-[12px] text-muted-foreground">
                      {c.testPolicy === "TEST_BLIND" ? "Test-blind" : en.brand.notVerified}
                    </span>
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
type College = CompareCollegeProp;
type Row = {
  label: string;
  value: (c: College) => string | null;
  rank?: (c: College) => number | null;
  best?: "Highest" | "Lowest";
  note?: string;
};
const amount = (n: number | null) => (n == null ? null : money(n));
function afterAid(c: College) {
  const full = costOf(c);
  return c.award == null || full == null ? null : Math.max(0, full - c.award);
}
function graduation(c: College) {
  const rate = frac(c.graduationRate);
  return rate == null ? null : Math.round(rate * 100);
}
const groups: { title: string; rows: Row[] }[] = [
  {
    title: "Your fit",
    rows: [
      { label: "Admission fit", value: (c) => c.fit.category ?? c.fit.prompt },
      {
        label: "SAT middle 50%",
        value: (c) =>
          c.sat25 != null && c.sat75 != null
            ? `${c.sat25}–${c.sat75}`
            : c.testPolicy === "TEST_BLIND"
              ? "Test-blind"
              : null,
      },
    ],
  },
  {
    title: "Cost",
    rows: [
      {
        label: "Cost per year",
        note: "Before aid",
        value: (c) => amount(costOf(c)),
        rank: costOf,
        best: "Lowest",
      },
      {
        label: "Average aid",
        note: "International recipients",
        value: (c) => amount(c.award),
        rank: (c) => c.award,
        best: "Highest",
      },
      {
        label: "Estimated after aid",
        note: "Using average awards. Your aid may differ.",
        value: (c) => amount(afterAid(c)),
        rank: afterAid,
        best: "Lowest",
      },
      { label: "Aid policy", note: "International students", value: (c) => formatAidPolicy(c.intlAidPolicy) },
      { label: "Meets full need", value: (c) => formatBool(c.meetsFullNeedIntl) },
      { label: "ISFAA accepted", value: (c) => formatBool(c.isfaaAccepted) },
      {
        label: "CSS Profile",
        value: (c) =>
          c.cssProfileRequired === null
            ? null
            : !c.cssProfileRequired
              ? "Not required"
              : c.cssFeeWaiverAvailable
                ? "Required, waiver available"
                : "Required",
      },
    ],
  },
  {
    title: "Getting in",
    rows: [
      { label: "Admit rate", value: (c) => admitText(c.admitRate, c.openAdmission) },
      { label: "SAT policy", value: (c) => formatTestPolicy(c.testPolicy) },
      { label: "English test", value: (c) => c.englishSummary },
      { label: "Applies through", value: (c) => formatPlatform(c.platform) },
      { label: "Extra essays", value: (c) => c.supplementCount?.toString() ?? null },
      { label: "Deadline", value: (c) => c.earliestDeadline },
    ],
  },
  {
    title: "Studying",
    rows: [
      { label: "Undergraduates", value: (c) => c.undergradCount?.toLocaleString("en-US") ?? null },
      {
        label: "Student to faculty",
        value: (c) => (c.studentFacultyRatio ? `${c.studentFacultyRatio} to 1` : null),
      },
      { label: "Popular majors", value: (c) => c.popularMajors.join(", ") || null },
    ],
  },
  {
    title: "Life after",
    rows: [
      {
        label: "Graduation rate",
        note: "Within 6 years",
        value: (c) => (graduation(c) == null ? null : graduation(c) + "%"),
        rank: graduation,
        best: "Highest",
      },
      {
        label: "Median earnings",
        note: "10 years after starting",
        value: (c) => amount(c.medianEarnings10yr),
        rank: (c) => c.medianEarnings10yr,
        best: "Highest",
      },
    ],
  },
];

function Scales() {
  const id = React.useId();
  return (
    <svg aria-hidden="true" viewBox="0 0 240 130" className="w-56 max-w-full">
      <defs>
        <linearGradient id={id} x1="0" x2="0.7" y1="0" y2="1">
          <stop stopColor="var(--color-brand-tint)" />
          <stop offset=".52" stopColor="var(--brand)" />
          <stop offset="1" stopColor="var(--brand-deep)" />
        </linearGradient>
      </defs>
      <ellipse cx="120" cy="111" rx="88" ry="6" fill="var(--ink)" opacity=".06" />
      <path
        d="M24 88 Q72 -14 185 26 Q218 34 218 79 Q209 116 104 107 Q15 108 24 88"
        className="fill-brand-tint"
        opacity=".6"
      />
      <g stroke="var(--ink)" strokeLinecap="round" fill="none">
        <path d="M120 26V98 M103 102H137 M92 110H148" strokeWidth="8" />
        <path d="M47 46L193 30" strokeWidth="5" />
        <path d="M28 85L57 45L86 85Z M154 71L183 31L212 71Z" strokeWidth="2" strokeLinejoin="round" />
      </g>
      <g fill={`url(#${id})`}>
        <path d="M25 84H89C83 110 31 110 25 84 M151 70H215C209 96 157 96 151 70" />
        <circle cx="120" cy="38" r="11" />
      </g>
      <circle cx="120" cy="38" r="4" fill="var(--ink)" />
    </svg>
  );
}

function ListAction({ college }: { college: College }) {
  const [busy, setBusy] = React.useState(false);
  const [added, setAdded] = React.useState(false);
  const router = useRouter();
  if (college.saved || added)
    return (
      <Button asChild variant="secondary">
        <Link href={"/colleges/" + college.slug}>Open</Link>
      </Button>
    );
  async function add() {
    setBusy(true);
    try {
      const res = await fetch("/api/colleges/list", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ collegeId: college.id }),
      });
      if (!res.ok) {
        if ((await res.json().catch(() => null))?.error === "free_limit_reached") {
          toast.error("Your list is full", {
            action: { label: "Edit my list", onClick: () => router.push("/colleges/list") },
          });
          return;
        }
        throw new Error();
      }
      setAdded(true);
      router.refresh();
    } catch {
      toast.error("Couldn’t save this college. Try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <Button variant="secondary" disabled={busy} onClick={add}>
      Add to list
    </Button>
  );
}

function CompareCell({
  row,
  college: c,
  all,
  you,
  min,
}: {
  row: Row;
  college: College;
  all: College[];
  you: number | null;
  min: number;
}) {
  const value = row.value(c);
  if (row.label === "Admission fit") {
    if (c.fit.category) return <CategoryTag category={c.fit.category} className="shadow-none" />;
    if (c.fit.prompt) return <FitPrompt prompt={c.fit.prompt} />;
  }
  if (row.label === "SAT middle 50%" && c.sat25 != null && c.sat75 != null) {
    return (
      <div className="mx-auto flex max-w-[200px] flex-col items-center gap-1">
        {value}
        <SatBar lo={c.sat25} hi={c.sat75} you={you} min={min} />
      </div>
    );
  }
  if (value == null || value === en.brand.notVerified)
    return <span className="font-normal text-ink-muted">{en.brand.notVerified}</span>;
  const ranks = row.rank ? all.map(row.rank).filter((n): n is number => n != null) : [];
  const winner =
    row.rank &&
    ranks.length === all.length &&
    new Set(ranks).size > 1 &&
    row.rank(c) === (row.best === "Highest" ? Math.max(...ranks) : Math.min(...ranks));
  return winner ? (
    <span className="font-semibold">
      <span data-slot="best-tag" className="mr-1.5 inline-block size-1.5 rounded-full bg-brand align-middle">
        <span className="sr-only">{row.best} </span>
      </span>
      {value}
    </span>
  ) : (
    value
  );
}

function subscribeNarrow(notify: () => void) {
  const media = window.matchMedia("(max-width: 759px)");
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}

export function CompareView({
  colleges,
  allOptions,
  yourSat = null,
}: {
  colleges: College[];
  allOptions: CompareOptionProp[];
  yourSat?: number | null;
}) {
  const router = useRouter();
  const [busy, startTransition] = React.useTransition();
  const [query, setQuery] = React.useState("");
  const [open, setOpen] = React.useState(false);
  const [diff, setDiff] = React.useState(false);
  const mediaPhone = React.useSyncExternalStore(
    subscribeNarrow,
    () => window.matchMedia("(max-width: 759px)").matches,
    () => false,
  );
  const [measuredPhone, setMeasuredPhone] = React.useState<boolean | null>(null);
  const phone = measuredPhone ?? mediaPhone;
  const [page, setPage] = React.useState(0);
  const root = React.useRef<HTMLDivElement>(null);
  const touch = React.useRef<{ x: number; y: number } | null>(null);
  const count = colleges.length;
  const selected = colleges.map((c) => c.slug);
  const last = Math.max(0, count - 2);
  const start = phone ? Math.min(page, last) : 0;
  const shown = phone ? colleges.slice(start, start + 2) : colleges;
  const min = axisMin(colleges, yourSat);
  React.useEffect(() => {
    const el = root.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setMeasuredPhone(entry.contentRect.width < 760));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  function navigate(slugs: string[], added = false) {
    setOpen(false);
    const nextLast = Math.max(0, slugs.length - 2);
    setPage((prev) => (added ? nextLast : Math.max(0, Math.min(prev, nextLast))));
    startTransition(() =>
      router.push("/colleges/compare?c=" + (slugs.length ? encodeURIComponent(slugs.join(",")) : "none"), {
        scroll: false,
      }),
    );
  }
  function search() {
    setQuery("");
    setOpen(true);
  }
  const results = open
    ? allOptions
        .filter(
          (c) =>
            !selected.includes(c.slug) &&
            [c.name, c.shortName, c.city, c.state, c.slug]
              .join(" ")
              .toLowerCase()
              .includes(query.trim().toLowerCase()),
        )
        .slice(0, 50)
    : [];
  const active = groups
    .map((group) => ({
      ...group,
      rows: group.rows.filter(
        (row) =>
          !diff || count < 2 || new Set(colleges.map((c) => row.value(c) ?? en.brand.notVerified)).size > 1,
      ),
    }))
    .filter((group) => group.rows.length);
  const grid: React.CSSProperties = {
    gridTemplateColumns: phone
      ? "repeat(2,minmax(0,1fr))"
      : `160px repeat(${Math.max(3, count)},minmax(0,1fr))`,
  };
  const add = (
    <Button variant="secondary" disabled={busy} onClick={search}>
      Add college
    </Button>
  );
  return (
    <div ref={root} className="min-w-0 space-y-5 text-ink">
      <header className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
        <div>
          <h1 className="text-[28px] font-semibold tracking-tight md:text-[32px]">Compare colleges</h1>
          <p aria-live="polite" className="mt-1 text-sm text-ink-muted">
            Comparing {count} of 4 colleges
          </p>
        </div>
        {count >= 2 && (
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium">
            Show differences only{" "}
            <Switch aria-label="Show differences only" checked={diff} onCheckedChange={setDiff} />
          </label>
        )}
      </header>
      {count === 0 ? (
        <EmptyState
          art={<Scales />}
          title="Put colleges side by side"
          description="Compare costs, admissions and outcomes at up to four colleges."
          action={<Button onClick={search}>Add a college</Button>}
        />
      ) : (
        <div
          role="table"
          aria-label="College comparison"
          aria-busy={busy}
          onTouchStart={(e) => {
            const t = e.touches[0];
            touch.current = e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
          }}
          onTouchEnd={(e) => {
            const t = e.changedTouches[0],
              from = touch.current;
            touch.current = null;
            if (!from || !phone || !last) return;
            const dx = t.clientX - from.x;
            if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(t.clientY - from.y) * 1.4)
              setPage(Math.max(0, Math.min(last, start + (dx < 0 ? 1 : -1))));
          }}
        >
          <div role="rowgroup" className="sticky top-14 z-20 border-y border-line bg-surface">
            <div role="row" style={grid} className="grid items-stretch">
              {!phone && (
                <div role="columnheader" className="flex items-center text-sm font-medium text-ink-muted">
                  {count === 3 ? add : "College"}
                </div>
              )}
              {shown.map((c) => (
                <div
                  role="columnheader"
                  className="relative flex min-w-0 flex-col items-center gap-1 px-2 py-3 text-center"
                  key={c.id}
                >
                  <CollegeLogo name={c.name} slug={c.slug} size={40} />
                  <Link
                    title={c.name}
                    href={"/colleges/" + c.slug}
                    className="line-clamp-2 text-sm font-semibold text-ink [overflow-wrap:anywhere] hover:underline"
                  >
                    {c.shortName || c.name}
                  </Link>
                  <span className="text-xs text-ink-muted">{c.location}</span>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => navigate(selected.filter((s) => s !== c.slug))}
                    aria-label={`Remove ${c.name} from comparison`}
                    className="absolute right-0 top-1 grid size-10 cursor-pointer place-items-center rounded-full text-ink-muted hover:bg-surface-2 hover:text-ink"
                  >
                    <X aria-hidden className="size-4" />
                  </button>
                </div>
              ))}
              {count < (phone ? 2 : 3) && (
                <div
                  role="columnheader"
                  className="my-3 grid place-items-center rounded-xl border border-dashed border-line-strong"
                >
                  {add}
                </div>
              )}
            </div>
            {phone && count >= 2 && (
              <div role="row">
                <div role="cell" aria-colspan={2} className="flex min-h-11 items-center justify-between gap-1 pb-1">
                  {last > 0 && (
                    <div role="group" aria-label="Visible colleges" className="flex items-center">
                      {Array.from({ length: last + 1 }, (_, i) => (
                        <button
                          key={i}
                          type="button"
                          aria-pressed={i === start}
                          aria-label={`Show colleges ${i + 1} and ${i + 2}`}
                          onClick={() => setPage(i)}
                          className="grid size-10 cursor-pointer place-items-center"
                        >
                          <span
                            className={cn(
                              "h-2 rounded-full motion-safe:transition-all",
                              i === start ? "w-5 bg-ink" : "w-2 bg-line-strong",
                            )}
                          />
                        </button>
                      ))}
                      <span className="text-xs text-ink-muted" aria-live="polite">
                        {start + 1}–{start + 2} of {count}
                      </span>
                    </div>
                  )}
                  {count < 4 && <div className="ml-auto">{add}</div>}
                </div>
              </div>
            )}
          </div>
          {!active.length && (
            <div role="row">
              <div role="cell" className="py-6 text-center text-sm text-ink-muted">No differences in the available data.</div>
            </div>
          )}
          {active.map((group) => (
            <div key={group.title} role="rowgroup" aria-label={group.title}>
              <div role="row">
                <h2
                  role="rowheader"
                  className="border-b border-line pb-2 pt-6 text-lg font-semibold tracking-tight"
                >
                  {group.title}
                </h2>
              </div>
              {group.rows.map((row) => {
                const sat = row.label === "SAT middle 50%";
                return (
                  <div
                    key={row.label}
                    role="row"
                    style={grid}
                    className="grid min-h-12 items-center gap-y-2 border-b border-line-subtle py-3"
                  >
                    <div
                      role="rowheader"
                      className={cn("text-[13px] font-medium text-ink-2", phone && "col-span-2")}
                    >
                      <span>{row.label}</span>
                      {row.note && (
                        <span
                          className={cn(
                            "text-xs font-normal text-ink-muted",
                            phone ? "ml-2" : "mt-0.5 block",
                          )}
                        >
                          {row.note}
                        </span>
                      )}
                      {sat && !phone && (
                        <div className="mt-1 text-sm text-ink">
                          {yourSat != null ? (
                            `You ${yourSat}`
                          ) : (
                            <Link className="underline underline-offset-4" href="/profile">
                              Add your SAT
                            </Link>
                          )}
                        </div>
                      )}
                    </div>
                    {phone && sat ? (
                      <div role="cell" className="col-span-2">
                        <SatChart colleges={shown} you={yourSat} min={min} />
                      </div>
                    ) : (
                      shown.map((c) => (
                        <div
                          key={c.id}
                          role="cell"
                          className="min-w-0 px-2 text-center text-sm font-medium tabular-nums [overflow-wrap:anywhere]"
                        >
                          <CompareCell college={c} all={colleges} row={row} you={yourSat} min={min} />
                        </div>
                      ))
                    )}
                  </div>
                );
              })}
            </div>
          ))}
          <div role="row" className="grid py-5" style={grid}>
            {!phone && (
              <span role="rowheader" className="self-center text-sm text-ink-muted">
                My list
              </span>
            )}
            {shown.map((c) => (
              <div key={c.id} role="cell" className="text-center">
                <ListAction college={c} />
              </div>
            ))}
          </div>
        </div>
      )}
      <Sheet open={open} onOpenChange={setOpen} title="Add a college">
        <Input
          aria-label="Search colleges"
          placeholder="College, city or state"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {results.length === 0 ? (
          <p className="py-6 text-sm text-ink-muted">No colleges match your search.</p>
        ) : (
          <ul className="mt-3 divide-y divide-line-subtle">
            {results.map((c) => (
              <li key={c.slug}>
                <button
                  type="button"
                  data-slug={c.slug}
                  disabled={busy}
                  className="flex w-full cursor-pointer items-center gap-3 rounded-lg py-3 text-left text-sm hover:bg-surface-2"
                  onClick={() => navigate([...selected, c.slug], true)}
                >
                  <CollegeLogo name={c.name} slug={c.slug} size={32} />
                  <span className="min-w-0 [overflow-wrap:anywhere]">
                    <span className="block font-medium">{c.name}</span>
                    <span className="text-xs text-ink-muted">
                      {c.city}, {c.state}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Sheet>
    </div>
  );
}
