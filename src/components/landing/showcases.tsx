"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CategoryTag } from "@/components/ui/states";
import { CollegeLogo } from "@/components/ui/data";
import { CaliberMark } from "@/components/ui/logo";
import { Bookmark, Chalkboard, Check, FileText, Home, ListChecks, Search } from "@/components/ui/icons";
import { DEMO_EASE, RollingNumber, TryIt, useDemo } from "@/components/landing/demo";
import { GoalScale } from "@/components/landing/motion-bits";
import { cn } from "@/lib/utils";

/*
 * The five live showcases on the landing page (round 6 design audit,
 * design/AUDIT-ROUND-6-PLAN.md). Each one is real UI that works by hand, and
 * each plays one short story with a pointer when it scrolls into view
 * (components/landing/demo.tsx). Figures are illustrative examples, and every
 * card that shows money or scores says so.
 */

const money = (n: number) => `$${n.toLocaleString("en-US")}`;
const short = (n: number) => `$${Math.round(n / 1000)}k`;

/* The bezel: a translucent ring around a crisp white app surface. */
function Bezel({ children, className, fill }: { children: React.ReactNode; className?: string; fill?: boolean }) {
  return (
    <div className={cn("rounded-[22px] bg-white/60 p-1.5 shadow-[0_0_0_1px_rgba(22,21,19,.06),0_24px_48px_-16px_rgba(24,24,22,.14)]", fill && "flex flex-col", className)}>
      <div className={cn("overflow-hidden rounded-[16px] bg-white shadow-[0_0_0_1px_rgba(22,21,19,.06),0_2px_6px_rgba(24,24,22,.04)]", fill && "flex flex-1 flex-col")}>{children}</div>
    </div>
  );
}

function CardHead({ title, aside }: { title: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="flex min-h-[52px] items-center justify-between gap-3 border-b px-5 py-3 sm:px-6">
      <span className="text-sm font-semibold text-ink">{title}</span>
      {aside}
    </div>
  );
}

function ExampleTag({ children = "Example" }: { children?: React.ReactNode }) {
  return <span className="rounded-full bg-stage px-2 py-0.5 text-caption font-medium text-ink-2 shadow-[inset_0_0_0_1px_var(--stage-line)]">{children}</span>;
}

/* ------------------------------------------------------------------ */
/* 1. Hero: My colleges                                                */
/* ------------------------------------------------------------------ */

type Row = {
  id: string;
  name: string;
  label: string;
  place: string;
  category: "REACH" | "MATCH" | "SAFETY";
  aid: string;
  fullNeed: boolean;
  early: boolean;
  cost: number;
  pay: number;
  due: string;
  dueOrder: number;
  round: string;
  soon: boolean;
  facts: [string, string][];
};

const ROWS: Row[] = [
  {
    id: "amherst",
    name: "Amherst College",
    label: "Amherst College",
    place: "Amherst, MA",
    category: "REACH",
    aid: "Need-blind",
    fullNeed: true,
    early: true,
    cost: 89000,
    pay: 14000,
    due: "Nov 1",
    dueOrder: 1,
    round: "Early Decision",
    soon: true,
    facts: [
      ["Admissions", "Need-blind"],
      ["Est. grant", "$75,000"],
      ["CSS Profile", "Due Nov 1"],
    ],
  },
  {
    id: "purdue",
    name: "Purdue University-Main Campus",
    label: "Purdue University",
    place: "West Lafayette, IN",
    category: "SAFETY",
    aid: "Merit & need",
    fullNeed: false,
    early: false,
    cost: 46000,
    pay: 28000,
    due: "Nov 1",
    dueOrder: 2,
    round: "Early Action",
    soon: true,
    facts: [
      ["Merit aid", "Up to $10,000"],
      ["Est. grant", "$18,000"],
      ["FAFSA", "Due Mar 1"],
    ],
  },
  {
    id: "grinnell",
    name: "Grinnell College",
    label: "Grinnell College",
    place: "Grinnell, IA",
    category: "MATCH",
    aid: "Full need met",
    fullNeed: true,
    early: false,
    cost: 84000,
    pay: 19000,
    due: "Jan 15",
    dueOrder: 3,
    round: "Regular",
    soon: false,
    facts: [
      ["Aid", "Full need met"],
      ["Est. grant", "$65,000"],
      ["CSS Profile", "Due Feb 1"],
    ],
  },
];

type Filter = "all" | "need" | "ed";
const FILTERS: { id: Filter; label: string; test: (r: Row) => boolean }[] = [
  { id: "all", label: "All", test: () => true },
  { id: "need", label: "Full need met", test: (r) => r.fullNeed },
  { id: "ed", label: "Early Decision", test: (r) => r.early },
];

const NAV = [
  { icon: Home, label: "Home" },
  { icon: ListChecks, label: "My colleges", on: true },
  { icon: Search, label: "Explore" },
  { icon: Chalkboard, label: "SAT prep" },
  { icon: FileText, label: "Essays" },
];

export function HeroShowcase() {
  const [filter, setFilter] = React.useState<Filter>("all");
  const [sort, setSort] = React.useState<"due" | "pay">("due");
  const [open, setOpen] = React.useState<string | null>(null);
  const el = React.useRef<Record<string, HTMLElement | null>>({});
  const reduce = useReducedMotion();

  const rows = ROWS.filter(FILTERS.find((f) => f.id === filter)!.test).sort((a, b) => (sort === "pay" ? a.pay - b.pay : a.dueOrder - b.dueOrder));
  const lowest = Math.min(...rows.map((r) => r.pay));

  const demo = useDemo(
    async (api) => {
      await api.move(el.current["row-amherst"], { x: 120 });
      await api.click(() => setOpen("amherst"));
      await api.wait(1500);
      await api.move(el.current["sort-pay"]);
      await api.click(() => setSort("pay"));
      await api.wait(1100);
      await api.move(el.current["filter-need"]);
      await api.click(() => setFilter("need"));
      await api.wait(900);
    },
    {
      reset: () => {
        setFilter("all");
        setSort("due");
        setOpen(null);
      },
    },
  );

  return (
    <div {...demo.rootProps} className="relative">
      <Bezel className="rounded-[26px] p-2">
        {/* window bar */}
        <div className="flex items-center justify-between gap-3 border-b bg-subtle/60 px-4 py-2.5">
          <span className="flex items-center gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-[#e6e2da]" />
            <span className="size-2.5 rounded-full bg-[#e6e2da]" />
            <span className="size-2.5 rounded-full bg-[#e6e2da]" />
          </span>
          <span className="rounded-md bg-white px-3 py-0.5 text-caption text-muted-foreground shadow-[0_0_0_1px_var(--border)]">caliber · My colleges</span>
          <span className="w-12" />
        </div>

        <div className="flex">
          {/* sidebar */}
          <div className="hidden w-52 shrink-0 border-r bg-subtle p-3 lg:block">
            <div className="flex items-center gap-2 px-2 pt-1 pb-4">
              <CaliberMark size={22} />
              <span className="text-sm font-semibold tracking-[-0.01em] text-ink">Caliber</span>
            </div>
            <ul className="space-y-0.5">
              {NAV.map((n) => {
                const I = n.icon;
                return (
                  <li
                    key={n.label}
                    className={cn(
                      "flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm",
                      n.on ? "bg-white font-semibold text-ink shadow-[0_0_0_1px_var(--border),var(--sh-xs)]" : "font-medium text-ink-2",
                    )}
                  >
                    <I className={cn("size-[18px]", n.on ? "text-ink" : "text-muted-foreground")} aria-hidden="true" />
                    {n.label}
                  </li>
                );
              })}
            </ul>
          </div>

          {/* main */}
          <div className="min-w-0 flex-1 p-4 sm:p-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="text-[22px] leading-7 font-semibold tracking-[-0.02em] text-ink">My colleges</div>
                <div className="mt-0.5 text-label text-muted-foreground">Fit, aid, cost and deadlines in one list</div>
              </div>
              <div role="group" aria-label="Filter colleges" className="flex gap-1 rounded-[10px] bg-stage p-1 shadow-[inset_0_0_0_1px_var(--stage-line)]">
                {FILTERS.map((f) => {
                  const n = ROWS.filter(f.test).length;
                  const on = filter === f.id;
                  return (
                    <button
                      key={f.id}
                      ref={(x) => {
                        el.current[`filter-${f.id}`] = x;
                      }}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setFilter(f.id)}
                      className={cn(
                        "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 text-caption font-semibold whitespace-nowrap outline-2 outline-offset-1 outline-transparent transition-[background-color,color,box-shadow] duration-150 focus-visible:outline-ring",
                        on ? "bg-white text-ink shadow-[0_0_0_1px_var(--border),var(--sh-xs)]" : "text-ink-2 hover:text-ink",
                      )}
                    >
                      {f.label}
                      <span className="text-muted-foreground tabular-nums">{n}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <dl className="mt-4 grid grid-cols-3 overflow-hidden rounded-[12px] shadow-[0_0_0_1px_var(--border)]">
              <div className="min-w-0 px-3 py-3 sm:px-4">
                <dt className="truncate text-caption font-medium text-muted-foreground">Showing</dt>
                <dd className="mt-0.5 text-lg leading-6 font-semibold tracking-[-0.02em] text-ink tabular-nums sm:text-[22px] sm:leading-7">
                  <RollingNumber value={rows.length} format={String} />
                </dd>
              </div>
              <div className="min-w-0 border-l px-3 py-3 sm:px-4">
                <dt className="truncate text-caption font-medium text-muted-foreground">Next due</dt>
                <dd className="mt-0.5 text-lg leading-6 font-semibold tracking-[-0.02em] text-ink tabular-nums sm:text-[22px] sm:leading-7">{rows[0] ? [...rows].sort((a, b) => a.dueOrder - b.dueOrder)[0].due : "—"}</dd>
              </div>
              <div className="min-w-0 border-l px-3 py-3 sm:px-4">
                <dt className="truncate text-caption font-medium text-muted-foreground">Lowest net</dt>
                <dd className="mt-0.5 text-lg leading-6 font-semibold tracking-[-0.02em] text-ink sm:text-[22px] sm:leading-7">
                  <RollingNumber value={lowest} format={short} />
                </dd>
              </div>
            </dl>

            <div className="mt-4 overflow-hidden rounded-[12px] shadow-[0_0_0_1px_var(--border)]">
              <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-4 border-b bg-subtle px-4 py-2 text-caption font-medium text-muted-foreground md:grid-cols-[minmax(0,1fr)_96px_104px_96px_92px]">
                <span>College</span>
                <span className="max-md:hidden">Fit</span>
                <span className="max-md:hidden">Aid</span>
                <button
                  ref={(x) => {
                    el.current["sort-pay"] = x;
                  }}
                  type="button"
                  onClick={() => setSort((s) => (s === "pay" ? "due" : "pay"))}
                  aria-pressed={sort === "pay"}
                  className={cn(
                    "-my-1 -mr-1 inline-flex cursor-pointer items-center justify-end gap-1 rounded-md px-1 py-1 text-right outline-2 outline-offset-1 outline-transparent hover:text-ink focus-visible:outline-ring max-md:hidden",
                    sort === "pay" && "text-ink",
                  )}
                >
                  Est. net
                  <svg viewBox="0 0 12 12" className={cn("size-3 transition-transform duration-200", sort === "pay" ? "text-brand" : "rotate-180 opacity-50")} aria-hidden="true">
                    <path d="M6 9V3m0 0L3.5 5.5M6 3l2.5 2.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <span className="text-right">Deadline</span>
              </div>
              <ul className="relative">
                <AnimatePresence initial={false} mode="popLayout">
                  {rows.map((c) => {
                    const isOpen = open === c.id;
                    return (
                      <motion.li
                        key={c.id}
                        layout={reduce ? false : "position"}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, transition: { duration: 0.16 } }}
                        transition={{ duration: 0.4, ease: DEMO_EASE }}
                        className="border-b bg-white last:border-b-0"
                      >
                        <button
                          ref={(x) => {
                            el.current[`row-${c.id}`] = x;
                          }}
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => setOpen(isOpen ? null : c.id)}
                          className={cn(
                            "grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 text-left outline-2 -outline-offset-2 outline-transparent transition-colors duration-150 hover:bg-[#faf8f4] focus-visible:outline-ring md:grid-cols-[minmax(0,1fr)_96px_104px_96px_92px] md:gap-4",
                            isOpen && "bg-[#faf8f4]",
                          )}
                        >
                          <span className="flex min-w-0 items-center gap-3">
                            <CollegeLogo name={c.name} size={40} />
                            <span className="min-w-0">
                              <span className="block truncate text-sm font-semibold text-ink">{c.label}</span>
                              <span className="block truncate text-caption text-muted-foreground md:hidden">
                                {c.aid} · {short(c.pay)}/yr
                              </span>
                              <span className="hidden truncate text-caption text-muted-foreground md:block">{c.place}</span>
                            </span>
                          </span>
                          <span className="max-md:hidden">
                            <CategoryTag category={c.category} />
                          </span>
                          <span className="text-label font-medium text-ink max-md:hidden">{c.aid}</span>
                          <span className="text-right text-sm font-semibold text-ink tabular-nums max-md:hidden">{money(c.pay)}</span>
                          <span className="text-right">
                            <span className={cn("flex items-center justify-end gap-1.5 text-sm font-semibold tabular-nums", c.soon ? "text-brand-text" : "text-ink")}>
                              {c.soon ? <span aria-hidden="true" className="size-1.5 rounded-full bg-brand" /> : null}
                              {c.due}
                            </span>
                            <span className="block text-caption text-muted-foreground">{c.round}</span>
                          </span>
                        </button>
                        <AnimatePresence initial={false}>
                          {isOpen ? (
                            <motion.div
                              key="more"
                              initial={{ height: 0 }}
                              animate={{ height: "auto" }}
                              exit={{ height: 0 }}
                              transition={{ duration: 0.32, ease: DEMO_EASE }}
                              className="overflow-hidden"
                            >
                              <div className="px-4 pb-4 md:pl-[68px]">
                                <dl className="grid grid-cols-3 gap-2">
                                  {c.facts.map(([k, v]) => (
                                    <div key={k} className="rounded-[10px] bg-subtle px-3 py-2 shadow-[inset_0_0_0_1px_var(--border)]">
                                      <dt className="text-caption text-muted-foreground">{k}</dt>
                                      <dd className="text-label font-semibold text-ink tabular-nums">{v}</dd>
                                    </div>
                                  ))}
                                </dl>
                                <div className="mt-3 flex items-center gap-3 text-caption text-muted-foreground tabular-nums">
                                  <div className="flex h-1.5 flex-1 gap-0.5" aria-hidden="true">
                                    <span className="h-full rounded-full bg-ink" style={{ width: `${Math.round(((c.cost - c.pay) / c.cost) * 100)}%` }} />
                                    <span className="h-full flex-1 rounded-full bg-brand" />
                                  </div>
                                  You pay {money(c.pay)} of {money(c.cost)}
                                </div>
                              </div>
                            </motion.div>
                          ) : null}
                        </AnimatePresence>
                      </motion.li>
                    );
                  })}
                </AnimatePresence>
              </ul>
            </div>
            <p className="mt-3 text-caption text-muted-foreground">Example figures. Net cost is an estimate for one family.</p>
          </div>
        </div>
      </Bezel>
      {demo.cursor}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Financial aid: income slider                                     */
/* ------------------------------------------------------------------ */

const AID_COST = 88000;
/* An illustrative need-based estimate: a family pays about 35% of income above $30,000, rounded to $250. */
const shareFor = (income: number) => Math.min(AID_COST, Math.max(0, Math.round(((income - 30000) * 0.35) / 250) * 250));

export function AidShowcase() {
  const [income, setIncome] = React.useState(85000);
  const slider = React.useRef<HTMLInputElement>(null);
  const share = shareFor(income);
  const grant = AID_COST - share;
  const pct = ((income - 30000) / (150000 - 30000)) * 100;

  /* Glide the income to a value, frame by frame, stopping if the visitor takes over. */
  const live = React.useRef(income);
  live.current = income;
  const glideTo = (to: number, ms: number, alive: () => boolean) =>
    new Promise<void>((res) => {
      const from = live.current;
      const t0 = performance.now();
      const tick = (t: number) => {
        if (!alive()) return res();
        const k = Math.min(1, (t - t0) / ms);
        const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        setIncome(Math.round((from + (to - from) * e) / 1000) * 1000);
        if (k < 1) requestAnimationFrame(tick);
        else res();
      };
      requestAnimationFrame(tick);
    });

  const demo = useDemo(
    async (api) => {
      const s = slider.current;
      if (!s) return;
      const w = s.getBoundingClientRect().width;
      const at = (v: number) => ({ x: 9 + ((v - 30000) / 120000) * (w - 18) });
      await api.move(s, at(85000));
      await api.click();
      await Promise.all([api.move(s, at(55000), 1300), glideTo(55000, 1300, api.alive)]);
      await api.wait(400);
    },
    { reset: () => setIncome(85000) },
  );

  return (
    <div {...demo.rootProps} className="relative space-y-1.5">
      <Bezel>
        <CardHead title="Aid policy" aside={<span className="text-caption text-muted-foreground">From the college&apos;s aid page</span>} />
        <div className="flex items-center gap-3.5 px-5 pt-4 sm:px-6">
          <CollegeLogo name="Middlebury College" size={44} />
          <div>
            <div className="text-sm font-semibold text-ink">Middlebury College</div>
            <div className="text-label text-muted-foreground">Middlebury, VT</div>
          </div>
        </div>
        <ul className="grid grid-cols-2 gap-x-6 gap-y-3 px-5 pt-4 pb-5 sm:px-6">
          {(
            [
              ["Need-blind", true],
              ["Full need met", true],
              ["CSS Profile", true],
              ["Merit aid", false],
            ] as const
          ).map(([label, yes]) => (
            <li key={label} className="flex items-center justify-between gap-3 text-sm">
              <span className="text-ink-2">{label}</span>
              {yes ? (
                <span className="inline-flex items-center gap-1 text-label font-semibold text-ink">
                  <Check className="size-3.5 text-data-high" aria-hidden="true" />
                  Yes
                </span>
              ) : (
                <span className="text-label font-medium text-muted-foreground">No</span>
              )}
            </li>
          ))}
        </ul>
      </Bezel>

      <Bezel>
        <CardHead title="What you would pay at Middlebury" aside={<ExampleTag />} />
        <div className="space-y-4 px-5 py-5 sm:px-6">
          <div>
            <div className="flex items-baseline justify-between gap-3 text-label">
              <label htmlFor="aid-income" className="text-ink-2">
                Family income
              </label>
              <span className="font-semibold text-ink tabular-nums">{money(income)}</span>
            </div>
            <input
              ref={slider}
              id="aid-income"
              type="range"
              min={30000}
              max={150000}
              step={1000}
              value={income}
              onChange={(e) => setIncome(Number(e.target.value))}
              className="range mt-2 w-full"
              style={{ "--pct": `${pct}%` } as React.CSSProperties}
            />
          </div>
          <div className="flex items-end justify-between gap-3 border-t pt-4">
            <div>
              <div className="text-label text-muted-foreground">You pay a year</div>
              <RollingNumber value={share} format={money} className="block text-[34px] leading-10 font-semibold tracking-[-0.03em] text-ink" />
            </div>
            <div className="text-right text-label text-muted-foreground tabular-nums">of {money(AID_COST)}</div>
          </div>
          <div role="img" aria-label={`${money(grant)} of ${money(AID_COST)} covered by grants, ${money(share)} left to pay`} className="flex h-2.5 gap-1">
            <motion.div className="h-full rounded-full bg-ink" initial={false} animate={{ width: `${(grant / AID_COST) * 100}%` }} transition={{ duration: 0.25, ease: DEMO_EASE }} />
            <div className="h-full min-w-1 flex-1 rounded-full bg-brand" />
          </div>
          <dl className="grid grid-cols-3 gap-3 text-label">
            {[
              ["Full cost", AID_COST, null],
              ["Grant", grant, "bg-ink"],
              ["Your share", share, "bg-brand"],
            ].map(([k, v, dot]) => (
              <div key={k as string}>
                <dt className="flex items-center gap-1.5 whitespace-nowrap text-muted-foreground">
                  {dot ? <span aria-hidden="true" className={cn("size-2 rounded-full", dot as string)} /> : null}
                  {k}
                </dt>
                <dd className="mt-0.5 font-semibold text-ink">
                  <RollingNumber value={v as number} format={money} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </Bezel>
      <TryIt>Drag the income to see the cost change</TryIt>
      {demo.cursor}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Deadlines: time zone switcher                                    */
/* ------------------------------------------------------------------ */

const ZONES = [
  { id: "Asia/Tashkent", label: "Tashkent" },
  { id: "America/New_York", label: "New York" },
  { id: "Europe/London", label: "London" },
  { id: "Asia/Seoul", label: "Seoul" },
] as const;

/* 11:59 pm Eastern on each due date, as an instant (Nov 1, 2026 is after the clocks go back). */
const DUES = [
  { name: "Dartmouth College", label: "Dartmouth College", round: "Early Decision", day: "Nov 1", at: "2026-11-02T04:59:00Z", soon: "3 days left" },
  { name: "Colby College", label: "Colby College", round: "Early Decision I", day: "Nov 15", at: "2026-11-16T04:59:00Z", soon: "2 weeks left" },
  { name: "Williams College", label: "Williams College", round: "Regular Decision", day: "Jan 8", at: "2027-01-09T04:59:00Z", soon: "" },
];

function localTime(iso: string, tz: string) {
  const d = new Date(iso);
  const date = new Intl.DateTimeFormat("en-US", { timeZone: tz, month: "short", day: "numeric" }).format(d);
  const time = new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "numeric", minute: "2-digit" }).format(d).toLowerCase().replace(/\s/g, " ");
  return `${date}, ${time}`;
}

export function DeadlineShowcase() {
  const [zone, setZone] = React.useState<string>("Asia/Tashkent");
  const pill = React.useRef<Record<string, HTMLButtonElement | null>>({});
  const demo = useDemo(
    async (api) => {
      for (const z of ["America/New_York", "Asia/Seoul", "Asia/Tashkent"]) {
        await api.move(pill.current[z]);
        await api.click(() => setZone(z));
        await api.wait(1100);
      }
    },
    { reset: () => setZone("Asia/Tashkent") },
  );

  return (
    <div {...demo.rootProps} className="relative">
      <Bezel>
        <CardHead title="Deadlines" aside={<span className="text-caption text-muted-foreground">11:59 pm Eastern, in your time</span>} />
        <div className="border-b px-5 py-3 sm:px-6">
          <div role="radiogroup" aria-label="Your time zone" className="grid grid-cols-4 gap-1 rounded-[10px] bg-stage p-1 shadow-[inset_0_0_0_1px_var(--stage-line)]">
            {ZONES.map((z) => {
              const on = zone === z.id;
              return (
                <button
                  key={z.id}
                  ref={(x) => {
                    pill.current[z.id] = x;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setZone(z.id)}
                  className={cn(
                    "relative h-8 cursor-pointer rounded-[7px] text-caption font-semibold outline-2 outline-offset-1 outline-transparent transition-colors duration-150 focus-visible:outline-ring",
                    on ? "text-ink" : "text-ink-2 hover:text-ink",
                  )}
                >
                  {on ? (
                    <motion.span layoutId="tz-pill" className="absolute inset-0 rounded-[7px] bg-white shadow-[0_0_0_1px_var(--border),var(--sh-xs)]" transition={{ duration: 0.28, ease: DEMO_EASE }} />
                  ) : null}
                  <span className="relative">{z.label}</span>
                </button>
              );
            })}
          </div>
        </div>
        <ul className="divide-y">
          {DUES.map((r, i) => (
            <li key={r.name} className="flex items-center gap-3 px-5 py-3.5 sm:px-6">
              <CollegeLogo name={r.name} size={40} />
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold text-ink">{r.label}</div>
                <div className="truncate text-label text-muted-foreground">
                  {r.round} · {r.day}
                </div>
              </div>
              <div className="shrink-0 text-right">
                <div className="relative h-5 overflow-hidden">
                  <AnimatePresence initial={false} mode="popLayout">
                    <motion.div
                      key={zone}
                      initial={{ y: 12, opacity: 0, filter: "blur(3px)" }}
                      animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                      exit={{ y: -12, opacity: 0, filter: "blur(3px)" }}
                      transition={{ duration: 0.3, delay: i * 0.04, ease: DEMO_EASE }}
                      className={cn("text-sm font-semibold whitespace-nowrap tabular-nums", i === 0 ? "text-brand-text" : "text-ink")}
                    >
                      {localTime(r.at, zone)}
                    </motion.div>
                  </AnimatePresence>
                </div>
                <div className="text-caption text-muted-foreground">{r.soon || "Regular round"}</div>
              </div>
            </li>
          ))}
        </ul>
      </Bezel>
      <TryIt>Switch the time zone</TryIt>
      {demo.cursor}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 4. SAT prep: module grid and skills                                 */
/* ------------------------------------------------------------------ */

const SKILLS = [
  { name: "Command of evidence", v: 42, drill: "Next drill: 5 targeted questions · about +40 points" },
  { name: "Nonlinear functions", v: 63, drill: "Next drill: 6 questions on quadratics and exponentials" },
  { name: "Linear equations", v: 88, drill: "Strong. Kept in your review mix once a week" },
];
const band = (v: number) => (v < 50 ? "bg-data-low" : v < 75 ? "bg-data-mid" : "bg-data-high");

export function SatShowcase() {
  const [marked, setMarked] = React.useState<Set<number>>(new Set([18]));
  const [skill, setSkill] = React.useState<number | null>(null);
  const tile = React.useRef<Record<number, HTMLButtonElement | null>>({});
  const skillEl = React.useRef<Record<number, HTMLButtonElement | null>>({});
  const toggle = (i: number) =>
    setMarked((m) => {
      const n = new Set(m);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });

  const demo = useDemo(
    async (api) => {
      await api.move(tile.current[14]);
      await api.click(() => setMarked(new Set([18, 14])));
      await api.wait(1000);
      await api.move(skillEl.current[0], { x: 90 });
      await api.click(() => setSkill(0));
      await api.wait(900);
    },
    {
      reset: () => {
        setMarked(new Set([18]));
        setSkill(null);
      },
    },
  );

  return (
    <div {...demo.rootProps} className="relative">
      <div className="grid gap-1.5 lg:grid-cols-12">
        <Bezel className="lg:col-span-7" fill>
          <CardHead
            title="Section 1, Module 2"
            aside={
              <span className="inline-flex items-center gap-1.5 rounded-full bg-stage px-2.5 py-0.5 text-caption font-semibold text-ink tabular-nums shadow-[inset_0_0_0_1px_var(--stage-line)]">
                21:08 left
              </span>
            }
          />
          <div className="flex flex-1 flex-col px-5 py-5 sm:px-6">
            <div className="grid grid-cols-9 gap-1.5">
              {Array.from({ length: 27 }, (_, i) => {
                const answered = i < 14;
                const current = i === 14;
                const isMarked = marked.has(i);
                return (
                  <button
                    key={i}
                    ref={(x) => {
                      tile.current[i] = x;
                    }}
                    type="button"
                    aria-pressed={isMarked}
                    aria-label={`Question ${i + 1}${answered ? ", answered" : ""}${isMarked ? ", marked for review" : ""}`}
                    onClick={() => toggle(i)}
                    className={cn(
                      "relative grid h-8 cursor-pointer place-items-center overflow-hidden rounded-[7px] text-caption font-semibold tabular-nums outline-2 outline-offset-1 outline-transparent transition-[background-color,color,box-shadow] duration-200 focus-visible:outline-ring sm:h-9",
                      isMarked
                        ? "bg-[#fef3c7] text-[#7a4a03] shadow-[inset_0_0_0_1px_#f3d673]"
                        : answered
                          ? "bg-ink text-white"
                          : current
                            ? "bg-white text-ink shadow-[inset_0_0_0_1.5px_var(--ink)]"
                            : "bg-tile text-ink-2 shadow-[inset_0_0_0_1px_var(--border)] hover:bg-soft",
                    )}
                  >
                    {i + 1}
                    <AnimatePresence>
                      {isMarked ? (
                        <motion.span
                          key="mark"
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0, opacity: 0 }}
                          transition={{ duration: 0.2, ease: DEMO_EASE }}
                          className="absolute top-0 right-0 size-0 border-t-[9px] border-l-[9px] border-t-[#d98f0b] border-l-transparent"
                          aria-hidden="true"
                        />
                      ) : null}
                    </AnimatePresence>
                  </button>
                );
              })}
            </div>
            {/* the question the student is on */}
            <div className="mt-5 flex-1 rounded-[12px] bg-subtle p-4 shadow-[inset_0_0_0_1px_var(--border)]">
              <div className="flex items-center justify-between text-caption font-medium text-muted-foreground">
                <span>Question 15 · Craft and Structure</span>
                <span className={cn("inline-flex items-center gap-1", marked.has(14) && "text-[#7a4a03]")}>
                  <Bookmark className="size-3.5" aria-hidden="true" />
                  {marked.has(14) ? "Marked" : "Mark for review"}
                </span>
              </div>
              <p className="mt-2 text-sm leading-6 text-ink">Which choice completes the text with the most logical and precise word or phrase?</p>
              <ol className="mt-3 grid grid-cols-2 gap-2 text-label">
                {["A. ambiguous", "B. meticulous", "C. reluctant", "D. arbitrary"].map((c, i) => (
                  <li key={c} className={cn("rounded-[8px] bg-white px-2.5 py-1.5 shadow-[0_0_0_1px_var(--border)]", i === 1 ? "font-semibold text-ink shadow-[0_0_0_1.5px_var(--ink)]" : "text-ink-2")}>
                    {c}
                  </li>
                ))}
              </ol>
            </div>
            <div className="mt-4 flex items-center justify-between gap-3 border-t pt-4 text-label text-muted-foreground tabular-nums">
              <span>14 answered</span>
              <span className="inline-flex items-center gap-1.5">
                <Bookmark className="size-4 text-[#b7791f]" aria-hidden="true" />
                <RollingNumber value={marked.size} format={(n) => `${n} marked for review`} />
              </span>
            </div>
          </div>
        </Bezel>

        <div className="grid gap-1.5 lg:col-span-5">
          <Bezel>
            <CardHead title="Your SAT" aside={<span className="rounded-full bg-brand-tint px-2.5 py-0.5 text-caption font-semibold text-brand-text tabular-nums">+160 to goal</span>} />
            <div className="px-5 pt-4 pb-1 sm:px-6">
              <div className="flex items-baseline gap-2 tabular-nums">
                <span className="text-[44px] leading-[44px] font-semibold tracking-[-0.04em] text-ink">1320</span>
                <span className="text-lead font-medium text-muted-foreground">/ 1600</span>
              </div>
              <GoalScale now={1320} goal={1480} />
            </div>
          </Bezel>
          <Bezel>
            <CardHead title="Priority skills" aside={<span className="text-caption text-muted-foreground">Weakest first</span>} />
            <ul className="space-y-1 px-3 py-3 sm:px-4">
              {SKILLS.map((s, i) => {
                const on = skill === i;
                return (
                  <li key={s.name}>
                    <button
                      ref={(x) => {
                        skillEl.current[i] = x;
                      }}
                      type="button"
                      aria-expanded={on}
                      onClick={() => setSkill(on ? null : i)}
                      className={cn(
                        "w-full cursor-pointer rounded-[10px] px-2 py-2 text-left outline-2 outline-offset-1 outline-transparent transition-colors duration-150 hover:bg-subtle focus-visible:outline-ring",
                        on && "bg-subtle",
                      )}
                    >
                      <span className="flex justify-between text-label">
                        <span className="text-ink-2">{s.name}</span>
                        <span className="font-semibold text-ink tabular-nums">{s.v}%</span>
                      </span>
                      <span aria-hidden="true" className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-track">
                        <span className={cn("block h-full rounded-full", band(s.v))} style={{ width: `${s.v}%` }} />
                      </span>
                      <AnimatePresence initial={false}>
                        {on ? (
                          <motion.span
                            initial={{ height: 0 }}
                            animate={{ height: "auto" }}
                            exit={{ height: 0 }}
                            transition={{ duration: 0.26, ease: DEMO_EASE }}
                            className="block overflow-hidden"
                          >
                            <span className="mt-2 flex items-center gap-2 rounded-[8px] bg-white px-2.5 py-1.5 text-caption font-medium text-ink shadow-[0_0_0_1px_var(--border)]">
                              <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-brand" />
                              {s.drill}
                            </span>
                          </motion.span>
                        ) : null}
                      </AnimatePresence>
                    </button>
                  </li>
                );
              })}
            </ul>
          </Bezel>
        </div>
      </div>
      <TryIt>Mark a question or open a skill</TryIt>
      {demo.cursor}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 5. Essays: highlight to comment                                     */
/* ------------------------------------------------------------------ */

const PARTS: { key: string; name: string; v: number; max: number }[] = [
  { key: "fit", name: "Prompt fit", v: 18, max: 20 },
  { key: "detail", name: "Specific detail", v: 18, max: 20 },
  { key: "reflection", name: "Reflection", v: 14, max: 20 },
  { key: "structure", name: "Structure", v: 11, max: 15 },
  { key: "voice", name: "Voice", v: 13, max: 15 },
  { key: "polish", name: "Polish", v: 8, max: 10 },
];

const NOTES: Record<string, { part: string; ask: string }> = {
  care: { part: "reflection", ask: "What did paragraph three change in how you think?" },
  saturday: { part: "detail", ask: "Who were the two students, and what did they say when they came back?" },
};

export function EssayShowcase() {
  const [note, setNote] = React.useState<string | null>(null);
  const mark = React.useRef<Record<string, HTMLSpanElement | null>>({});
  const demo = useDemo(
    async (api) => {
      await api.move(mark.current.care, { x: 60 });
      await api.click(() => setNote("care"));
      await api.wait(1200);
    },
    { reset: () => setNote(null) },
  );
  const active = note ? NOTES[note] : null;

  /* An inline highlight that wraps across lines like a marker, not a box: a span with button semantics. */
  const Mark = ({ id, children }: { id: string; children: React.ReactNode }) => {
    const on = note === id;
    const toggle = () => setNote(on ? null : id);
    return (
      <span
        ref={(x) => {
          mark.current[id] = x;
        }}
        role="button"
        tabIndex={0}
        aria-pressed={on}
        onClick={toggle}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            toggle();
          }
        }}
        className={cn(
          "cursor-pointer rounded-[3px] [box-decoration-break:clone] px-0.5 underline decoration-2 underline-offset-[5px] transition-colors duration-200 outline-none [-webkit-box-decoration-break:clone] focus-visible:ring-2 focus-visible:ring-ring",
          on ? "bg-[#fbe3d6] decoration-brand" : "bg-brand-tint decoration-brand/60 hover:bg-[#fbe8dd]",
        )}
      >
        {children}
      </span>
    );
  };

  return (
    <div {...demo.rootProps} className="relative">
      <Bezel>
        <CardHead title="Essay review" aside={<span className="rounded-full bg-stage px-2.5 py-0.5 text-caption font-semibold text-ink shadow-[inset_0_0_0_1px_var(--stage-line)]">Common App · Personal Statement</span>} />
        <div className="grid md:grid-cols-12">
          {/* the student's own words */}
          <div className="border-b px-5 py-5 md:col-span-7 md:border-r md:border-b-0 sm:px-7 sm:py-7">
            <div className="text-caption font-medium text-muted-foreground">Paragraph 3 of 5 · your words, never rewritten</div>
            <p className="mt-3 font-display text-[18px] leading-[1.8] font-normal text-ink sm:text-[19px]">
              I used to think careful people were cautious people. <Mark id="care">Now I think care is a way of paying attention to what others need before they say it.</Mark>{" "}
              Three younger students had stopped coming to the observatory club. <Mark id="saturday">I moved one session to Saturday mornings, and two of them came back.</Mark>
            </p>
          </div>

          {/* the rubric and the one question */}
          <div className="px-5 py-5 md:col-span-5 sm:px-6 sm:py-6">
            <div className="flex items-baseline justify-between">
              <span className="text-label text-muted-foreground">Score</span>
              <span className="tabular-nums">
                <span className="text-[36px] leading-10 font-semibold tracking-[-0.04em] text-ink">82</span>
                <span className="text-sm text-muted-foreground"> / 100</span>
              </span>
            </div>
            <ul className="mt-3 space-y-2.5">
              {PARTS.map((p) => {
                const on = active?.part === p.key;
                return (
                  <li key={p.key} className={cn("grid grid-cols-[minmax(0,7rem)_minmax(0,1fr)_2.5rem] items-center gap-3 rounded-[8px] px-1.5 py-0.5 text-label transition-colors duration-200", on && "bg-brand-tint")}>
                    <span className={cn("truncate", on ? "font-semibold text-ink" : "text-ink-2")}>{p.name}</span>
                    <span aria-hidden="true" className="block h-1.5 overflow-hidden rounded-full bg-track">
                      <span className={cn("block h-full rounded-full transition-colors duration-200", on ? "bg-brand" : "bg-ink")} style={{ width: `${Math.round((p.v / p.max) * 100)}%` }} />
                    </span>
                    <span className="text-right font-semibold text-ink tabular-nums">
                      {p.v}/{p.max}
                    </span>
                  </li>
                );
              })}
            </ul>
            <div className="mt-4 min-h-[72px]">
              <AnimatePresence mode="wait" initial={false}>
                {active ? (
                  <motion.p
                    key={note}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.24, ease: DEMO_EASE }}
                    className="flex gap-3 rounded-[12px] bg-white px-4 py-3 text-label text-ink shadow-[0_0_0_1px_var(--border),var(--sh-md)]"
                  >
                    <span aria-hidden="true" className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand" />
                    {active.ask}
                  </motion.p>
                ) : (
                  <motion.p key="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="rounded-[12px] bg-subtle px-4 py-3 text-label text-muted-foreground shadow-[inset_0_0_0_1px_var(--border)]">
                    Tap a highlighted sentence to see the question it raises.
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </Bezel>
      <TryIt>Tap a highlight</TryIt>
      {demo.cursor}
    </div>
  );
}
