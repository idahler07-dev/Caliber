"use client";
/*
 * Real-DOM product illustrations for the landing page (spec 03): the Home
 * screen in the hero frame, the five scroll-story card states, the feature
 * mini-UIs and the practice showcase. They use the same components as the app.
 */
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Checkbox, RoundChip, StatusChip } from "@/components/ui/controls";
import { AskCalBar, CountUp, DateTile, Logo, MiniBar, RangeBar, ScoreRing } from "@/components/ui/kit";
import { Cal } from "@/components/ui/cal";
import { CaliberLogo } from "@/components/ui/logo";
import { Calendar, Chat, Compass, Home, PenNib, Pencil, Wallet } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { ALEX_LIST } from "./data";

const DAY = 86400000;

/* ---------- Window chrome (macOS dots in their exact colours) ---------- */
export function WindowFrame({ url = "caliber.app/home", className, children }: { url?: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("overflow-hidden rounded-xl bg-surface shadow-frame", className)}>
      <div className="relative flex h-11 items-center border-b border-line-subtle bg-surface-2 px-5">
        <span className="flex gap-2" aria-hidden="true">
          <span className="size-3 rounded-full bg-[#FF5F57]" />
          <span className="size-3 rounded-full bg-[#FEBC2E]" />
          <span className="size-3 rounded-full bg-[#28C840]" />
        </span>
        <span className="absolute left-1/2 flex h-7 w-[min(320px,calc(100%-180px))] -translate-x-1/2 items-center justify-center gap-1.5 rounded-full bg-surface text-caption text-ink-muted">
          <svg viewBox="0 0 12 12" className="size-3" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
            <rect x="2.5" y="5.5" width="7" height="5" rx="1" />
            <path d="M4 5.5V4a2 2 0 0 1 4 0v1.5" />
          </svg>
          {url}
        </span>
      </div>
      {children}
    </div>
  );
}

/* ---------- Home (desktop), rendered at 1280 and scaled ---------- */
const NAV = [
  { icon: Home, label: "Home", active: true },
  { icon: Compass, label: "Colleges" },
  { icon: Calendar, label: "Applications" },
  { icon: PenNib, label: "Essays" },
  { icon: Wallet, label: "Money & aid" },
];
const NAV2 = [
  { icon: Pencil, label: "SAT" },
  { icon: Chat, label: "Cal" },
];

function SideItem({ icon: Icon, label, active }: { icon: React.ComponentType<{ className?: string }>; label: string; active?: boolean }) {
  return (
    <div className={cn("flex h-9 items-center gap-3 rounded-md px-2.5 text-body-sm font-medium", active ? "bg-surface text-ink shadow-[0_0_0_1px_var(--line),var(--shadow-xs)]" : "text-ink-2")}>
      <Icon className={cn("size-5", active ? "text-ink" : "text-ink-muted")} />
      {label}
    </div>
  );
}

function CountdownMini({ label, days, date }: { label: string; days: number; date: string }) {
  return (
    <div className="rounded-lg border border-line bg-surface p-6">
      <p className="text-body-sm text-ink-muted">{label}</p>
      <p className="mt-2 flex items-baseline gap-2">
        <span className="num text-num-xl text-ink">{days}</span>
        <span className="text-h3 text-ink">days</span>
      </p>
      <p className="mt-2 text-body text-ink-2">{date}</p>
    </div>
  );
}

export function HomeScreenDesktop() {
  return (
    <div className="flex h-[750px] w-[1280px] bg-paper text-left">
      <aside className="flex w-[232px] shrink-0 flex-col p-3">
        <div className="flex h-[52px] items-center pl-2">
          <CaliberLogo size={24} />
        </div>
        <div className="mt-2 flex h-9 items-center gap-2 rounded-md border border-line bg-surface px-2.5 text-body-sm text-ink-faint">
          <svg viewBox="0 0 16 16" className="size-4 text-ink-muted" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true">
            <circle cx="7" cy="7" r="4.75" />
            <path d="m10.5 10.5 3.25 3.25" strokeLinecap="round" />
          </svg>
          Search
        </div>
        <div className="mt-4 flex flex-col gap-0.5">
          {NAV.map((n) => (
            <SideItem key={n.label} {...n} />
          ))}
          <div className="my-3 h-px bg-line-subtle" />
          {NAV2.map((n) => (
            <SideItem key={n.label} {...n} />
          ))}
        </div>
        <div className="mt-auto flex h-12 items-center gap-2.5 rounded-md px-2">
          <span className="grid size-7 place-items-center rounded-full bg-tint-sage text-[11px] font-semibold text-ink-2">A</span>
          <span>
            <span className="block text-body-sm font-medium text-ink">Alex</span>
            <span className="block text-caption text-ink-muted">Class of 2027</span>
          </span>
        </div>
      </aside>
      <main className="my-2 mr-2 flex-1 overflow-hidden rounded-lg border border-line bg-surface">
        <div className="flex h-14 items-center justify-end px-8">
          <span className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-line px-3 text-label text-ink">
            <Cal size={20} alive={false} />
            Ask Cal
          </span>
        </div>
        <div className="px-10">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-h2 text-ink">Good morning, Alex</p>
              <p className="mt-1.5 text-body-sm text-ink-muted">Friday, October 16</p>
            </div>
            <span className="inline-flex h-10 items-center rounded-md bg-action px-4 text-body-sm font-medium text-on-action shadow-button">Continue Rice supplement</span>
          </div>
          <div className="mt-6 grid grid-cols-12 gap-4">
            <div className="col-span-4">
              <CountdownMini label="Early Action at Rice" days={16} date="Sun, Nov 1" />
            </div>
            <div className="col-span-4 rounded-lg border border-line bg-surface p-6">
              <div className="flex items-center justify-between">
                <p className="text-title text-ink">SAT</p>
                <span className="text-label text-action">Open SAT</span>
              </div>
              <div className="mt-3 flex items-center gap-6">
                <ScoreRing value={1450} max={1600} label="Latest" display="1450" />
                <div className="flex flex-col gap-3">
                  <div>
                    <p className="text-caption text-ink-muted">Target</p>
                    <p className="num text-num-m text-ink">1550</p>
                  </div>
                  <StatusChip tone="ok">+60 since August</StatusChip>
                </div>
              </div>
            </div>
            <div className="col-span-4 row-span-2 rounded-lg border border-line bg-surface p-6">
              <div className="flex items-center justify-between">
                <p className="text-title text-ink">Next steps</p>
                <p className="text-caption text-ink-muted">5 left</p>
              </div>
              <div className="mt-3 flex flex-col">
                {[
                  ["Finish Common App activities", "Common App · due in 9 days"],
                  ["Ask Ms. Park for a letter", "Rice · due in 16 days"],
                  ["Draft Rice supplement 2", "Rice · due in 16 days"],
                ].map(([t, s]) => (
                  <div key={t} className="flex min-h-14 items-center gap-3 border-b border-line-subtle py-2 last:border-0">
                    <Checkbox aria-label={t} tabIndex={-1} />
                    <div>
                      <p className="text-[15px] leading-[22px] font-medium text-ink">{t}</p>
                      <p className="text-body-sm text-ink-muted">{s}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="col-span-8 rounded-lg border border-line bg-surface p-6 pb-2">
              <div className="flex items-center justify-between">
                <p className="text-title text-ink">My list</p>
                <p className="text-body-sm text-ink-muted">2 reach · 3 target · 1 likely</p>
              </div>
              <div className="mt-2">
                {ALEX_LIST.slice(0, 4).map((c) => (
                  <div key={c.name} className="flex h-14 items-center gap-3 border-b border-line-subtle last:border-0">
                    <Logo name={c.name} src={c.logo} size={32} />
                    <div className="min-w-0 flex-1">
                      <p className="text-[15px] leading-[22px] font-medium text-ink">{c.name}</p>
                      <p className="text-caption text-ink-muted">{c.city}</p>
                    </div>
                    <RoundChip round={c.band === "Likely" ? "RD" : "EA"} />
                    <span className="num w-18 text-right text-body-sm text-ink-2">Nov 1</span>
                    <StatusChip className="w-18 justify-center">{c.band}</StatusChip>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

/* ---------- Home (phone) ---------- */
export function HomeScreenPhone() {
  return (
    <div className="w-full bg-surface p-5 text-left">
      <p className="text-h1 text-ink">Good morning, Alex</p>
      <p className="mt-1 text-body-sm text-ink-muted">Friday, October 16</p>
      <span className="mt-4 flex h-12 items-center justify-center rounded-md bg-action text-[15px] font-medium text-on-action shadow-button">Continue Rice supplement</span>
      <div className="mt-4 flex flex-col gap-3">
        <CountdownMini label="Early Action at Rice" days={16} date="Sun, Nov 1" />
        <div className="rounded-lg border border-line p-5">
          <p className="text-title text-ink">Next steps</p>
          {["Finish Common App activities", "Ask Ms. Park for a letter", "Draft Rice supplement 2"].map((t) => (
            <div key={t} className="flex min-h-14 items-center gap-3 border-b border-line-subtle last:border-0">
              <Checkbox aria-label={t} tabIndex={-1} />
              <p className="text-[15px] leading-[22px] font-medium text-ink">{t}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- Scroll story card states ---------- */
function CardHead({ step }: { step: string }) {
  return (
    <div className="flex h-[52px] items-center justify-between border-b border-line-subtle px-5">
      <StatusChip tone="action">{step}</StatusChip>
      <span className="text-caption text-ink-faint">Alex · Class of 2027</span>
    </div>
  );
}

function FitRing({ value }: { value: number }) {
  const r = 8.5;
  const len = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 20 20" className="size-5 -rotate-90" aria-hidden="true">
      <circle cx="10" cy="10" r={r} fill="none" stroke="var(--surface-3)" strokeWidth="3" />
      <circle cx="10" cy="10" r={r} fill="none" stroke="var(--action)" strokeWidth="3" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - value / 100)} />
    </svg>
  );
}

export function StoryProfile({ compact }: { compact?: boolean }) {
  const rows: [string, React.ReactNode, string?][] = [
    ["GPA", <><CountUp to={3.8} format={(n) => n.toFixed(1)} /> / 4.0</>, "from 18.6 / 20"],
    ["SAT", <CountUp key="sat" to={1450} format={(n) => String(Math.round(n))} />],
    ["English", "IELTS 7.5"],
    ["Budget per year", <>$<CountUp key="b" to={35000} /></>],
  ];
  return (
    <div>
      <CardHead step="Profile" />
      {rows.slice(0, compact ? 3 : 4).map(([l, v, sub]) => (
        <div key={l} className="flex h-16 items-center justify-between border-b border-line-subtle px-5">
          <span className="text-body-sm text-ink-muted">{l}</span>
          <span className="text-right">
            <span className="num block text-num-s text-ink">{v}</span>
            {sub ? <span className="block text-caption text-ink-muted">{sub}</span> : null}
          </span>
        </div>
      ))}
      <div className="flex flex-col gap-2 p-5">
        <div className="flex justify-between text-body-sm">
          <span className="text-ink-2">Profile strength</span>
          <span className="num text-ink-muted">80%</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-surface-3">
          <span className="block h-full w-4/5 origin-left animate-[grow-x_600ms_var(--ease-out)_both] rounded-full bg-ink" />
        </div>
      </div>
    </div>
  );
}

export function StoryList({ compact }: { compact?: boolean }) {
  return (
    <div>
      <CardHead step="College list" />
      <div className="grid grid-cols-3 divide-x divide-line-subtle border-b border-line-subtle px-5 py-4">
        {[
          ["2", "Reach"],
          ["3", "Target"],
          ["1", "Likely"],
        ].map(([n, l]) => (
          <div key={l} className="px-3 first:pl-0">
            <p className="num text-num-m text-ink">{n}</p>
            <p className="text-caption text-ink-muted">{l}</p>
          </div>
        ))}
      </div>
      {ALEX_LIST.slice(0, compact ? 4 : 6).map((c, i) => (
        <div key={c.name} className={cn("flex h-14 animate-[rise_240ms_var(--ease-out)_both] items-center gap-3 border-b border-line-subtle last:border-0", compact ? "px-4" : "px-5")} style={{ animationDelay: `${Math.min(i, 5) * 40}ms` }}>
          <Logo name={c.name} src={c.logo} size={32} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[15px] leading-[22px] font-medium text-ink">{c.name}</p>
            <p className="text-caption text-ink-muted">{c.city}</p>
          </div>
          <span className="num text-body-sm font-medium text-ink">{c.fit}</span>
          {compact ? null : <FitRing value={c.fit} />}
          <StatusChip className="ml-1.5">{c.band}</StatusChip>
        </div>
      ))}
    </div>
  );
}

export function StoryDeadlines({ compact }: { compact?: boolean }) {
  const rows: [Date, string, string, React.ReactNode][] = [
    [new Date(2026, 10, 1), "Rice University", "EA", <StatusChip key="a" tone="warn">2 of 3 ready</StatusChip>],
    [new Date(2026, 10, 1), "Boston University", "ED", <StatusChip key="b" tone="ok">Ready</StatusChip>],
    [new Date(2026, 10, 15), "University of Michigan", "EA", <StatusChip key="c">1 of 2 ready</StatusChip>],
    [new Date(2027, 0, 1), "NYU", "RD", <StatusChip key="d">Not started</StatusChip>],
  ];
  return (
    <div>
      <CardHead step="Deadlines" />
      <div className="px-5 pt-4 pb-3">
        <p className="text-body-sm text-ink-muted">Next: Early Action at Rice</p>
        <p className="mt-1 flex items-baseline gap-2">
          <CountUp from={30} to={16} className="text-num-xl text-ink" />
          <span className="text-h3 text-ink">days</span>
        </p>
        <p className="text-body-sm text-ink-2">Sun, Nov 1</p>
      </div>
      {rows.slice(0, compact ? 3 : 4).map(([d, name, round, chip]) => (
        <div key={name} className="flex min-h-16 items-center gap-3 border-t border-line-subtle px-5 py-2">
          <DateTile date={d} />
          <p className="min-w-0 flex-1 truncate text-[15px] leading-[22px] font-medium text-ink">{name}</p>
          <RoundChip round={round} />
          {chip}
        </div>
      ))}
    </div>
  );
}

export function StorySat() {
  return (
    <div>
      <CardHead step="SAT" />
      <div className="flex flex-wrap items-center gap-6 p-5">
        <div className="relative">
          <ScoreRing value={1450 - 400} max={1200} display={<CountUp from={1390} to={1450} format={(n) => String(Math.round(n))} />} label="Target 1550" />
        </div>
        <div className="min-w-[200px] flex-1">
          <p className="text-body-sm font-medium text-ink">Focus next</p>
          {[
            ["Inferences", 58],
            ["Boundaries", 64],
            ["Nonlinear functions", 61],
          ].map(([s, v]) => (
            <div key={s as string} className="mt-3 flex items-center justify-between gap-3">
              <span className="text-body-sm text-ink-2">{s}</span>
              <span className="flex items-center gap-2">
                <span className="relative h-1 w-20 overflow-hidden rounded-full bg-surface-3 sm:w-[120px]">
                  <span className="absolute inset-y-0 left-0 rounded-full bg-ink" style={{ width: `${v}%` }} />
                </span>
                <span className="num w-8 text-right text-caption text-ink-2">{v}%</span>
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-3 border-t border-line-subtle px-5 py-4">
        <span className="inline-flex h-8 items-center rounded-sm bg-action px-3 text-label text-on-action shadow-button">Start 20-question drill</span>
        <span className="text-caption text-ink-muted">About 25 minutes</span>
      </div>
    </div>
  );
}

export function StoryEssays({ compact }: { compact?: boolean }) {
  const fixes: ["bad" | "warn", string, string][] = [
    ["bad", "Too general in paragraph 2", "Name one Rice program you'd join."],
    ["warn", "Opening repeats the prompt", "Start with your own moment."],
    ["warn", "Last line is weak", "End on what you'll add, not what you'll get."],
  ];
  return (
    <div>
      <CardHead step="Essays" />
      <div className="flex items-baseline justify-between gap-3 px-5 pt-4">
        <p className="text-[15px] leading-[22px] font-medium text-ink">Rice supplement: why Rice?</p>
        <p className="shrink-0 text-caption text-ink-muted">248 of 250 words</p>
      </div>
      <div className="flex items-center gap-3 px-5 pt-3 pb-2">
        <span className="num text-num-l text-ink">86</span>
        <span className="text-caption text-ink-muted">out of 100</span>
        <StatusChip tone="warn" className="ml-auto">
          3 things to fix
        </StatusChip>
      </div>
      {fixes.slice(0, compact ? 2 : 3).map(([tone, t, l]) => (
        <div key={t} className="flex gap-3 border-t border-line-subtle px-5 py-3">
          <span className={cn("mt-2 size-1.5 shrink-0 rounded-full", tone === "bad" ? "bg-bad" : "bg-warn")} />
          <div>
            <p className="text-body-sm font-medium text-ink">{t}</p>
            <p className="text-body-sm text-ink-muted">{l}</p>
          </div>
        </div>
      ))}
      <div className="p-4 pt-2" inert>
        <AskCalBar placeholder="Ask Cal about this draft" />
      </div>
    </div>
  );
}

/* ---------- Feature mini-UIs (spec 03 section 5) ---------- */
export function MiniCollege() {
  return (
    <div className="rounded-lg border border-[rgba(20,20,20,0.06)] bg-surface p-5 shadow-sm md:p-6">
      <div className="flex items-center gap-3">
        <Logo name="Boston University" src="/college-logos/boston-university.png" size={48} />
        <div>
          <p className="text-title text-ink">Boston University</p>
          <p className="text-caption text-ink-muted">Boston, MA</p>
        </div>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-md border border-line-subtle bg-line-subtle">
        {[
          ["14%", "Admit rate"],
          ["$84,000", "Full cost"],
          ["1450–1540", "SAT middle 50%"],
          ["Need-aware", "International aid"],
        ].map(([v, l]) => (
          <div key={l} className="bg-surface px-4 py-3">
            <p className="num text-num-s whitespace-nowrap text-ink">{v}</p>
            <p className="mt-0.5 text-caption text-ink-muted">{l}</p>
          </div>
        ))}
      </div>
      <div className="mt-5">
        <RangeBar low={1450} high={1540} you={1450} />
      </div>
    </div>
  );
}

export function MiniTracker() {
  const rows = [
    ["Rice University", "/college-logos/rice-university.png", "EA", "Nov 1", "in 16 days", "warn", "2 of 3 ready"],
    ["Boston University", "/college-logos/boston-university.png", "ED", "Nov 1", "in 16 days", "ok", "Ready"],
    ["University of Michigan", "/college-logos/university-of-michigan-ann-arbor.png", "EA", "Nov 15", "in 30 days", "neutral", "1 of 2 ready"],
    ["NYU", "/college-logos/new-york-university.png", "RD", "Jan 1", "in 77 days", "neutral", "Not started"],
    ["Purdue University", "/college-logos/purdue-university-main-campus.png", "EA", "Nov 1", "in 16 days", "ok", "Submitted"],
  ] as const;
  return (
    <div className="overflow-hidden rounded-lg border border-[rgba(20,20,20,0.06)] bg-surface shadow-sm">
      <div className="grid h-10 grid-cols-[1fr_auto] items-center bg-surface-2 px-4 text-caption font-medium text-ink-muted sm:grid-cols-[1.6fr_0.6fr_0.9fr_1fr]">
        <span>College</span>
        <span className="hidden sm:block">Round</span>
        <span className="hidden sm:block">Due</span>
        <span>Status</span>
      </div>
      {rows.map(([n, logo, round, due, rel, tone, status]) => (
        <div key={n} className="grid min-h-[56px] grid-cols-[1fr_auto] items-center gap-3 border-t border-line-subtle px-4 py-2 sm:min-h-[52px] sm:grid-cols-[1.6fr_0.6fr_0.9fr_1fr] sm:gap-2 sm:py-1.5">
          <span className="flex min-w-0 items-center gap-2.5">
            <Logo name={n} src={logo} size={28} />
            <span className="min-w-0">
              <span className="block truncate text-body-sm font-medium text-ink">{n}</span>
              {/* phone: round and date fold under the name */}
              <span className="num block text-caption text-ink-muted sm:hidden">
                {round} · {due} · {rel}
              </span>
            </span>
          </span>
          <span className="hidden sm:block">
            <RoundChip round={round} />
          </span>
          <span className="hidden sm:block">
            <span className="num block text-body-sm text-ink-2">{due}</span>
            <span className="block text-caption text-ink-muted">{rel}</span>
          </span>
          <span>
            <StatusChip tone={tone}>{status}</StatusChip>
          </span>
        </div>
      ))}
    </div>
  );
}

export function MiniBank() {
  return (
    <div className="rounded-lg border border-[rgba(20,20,20,0.06)] bg-surface p-5 shadow-sm">
      <p className="text-[15px] leading-[22px] font-semibold text-ink">Algebra</p>
      {[
        ["Linear equations in one variable", 31, 40, "84%", false],
        ["Linear functions", 22, 40, "73%", false],
        ["Systems of two linear equations", 12, 40, "52%", true],
        ["Linear inequalities", 18, 40, "71%", false],
      ].map(([s, d, t, acc, weak]) => (
        <div key={s as string} className="flex min-h-12 items-center gap-3 border-t border-line-subtle py-2 first-of-type:mt-3">
          <span className="min-w-0 flex-1 text-body-sm text-ink-2">{s as string}</span>
          {weak ? <StatusChip tone="bad">Weak</StatusChip> : null}
          <MiniBar value={d as number} max={t as number} />
          <span className="num w-10 text-right text-caption text-ink-2">{acc as string}</span>
        </div>
      ))}
    </div>
  );
}

export function MiniEssay() {
  return (
    <div className="rounded-lg border border-[rgba(20,20,20,0.06)] bg-surface p-5 shadow-sm md:p-6">
      <p className="text-caption font-medium text-ink-muted">Paragraph 2</p>
      <p className="mt-2 text-body-sm text-ink-muted">I want to attend Rice because it has many great opportunities and a strong community.</p>
      <p className="mt-3 rounded-md bg-ok-bg p-3 text-body-sm text-ink">At Rice, I want to join the Oshman Engineering Design Kitchen, where my robotics team&apos;s water sensor could become a real product.</p>
      <div className="mt-4 flex flex-wrap items-center gap-2" inert>
        <Button variant="secondary" size="sm">
          Use this
        </Button>
        <Button variant="ghost" size="sm">
          Keep mine
        </Button>
        <Button variant="link" size="sm" className="ml-1">
          Why?
        </Button>
      </div>
    </div>
  );
}

/* ---------- Practice showcase: Bluebook-style test window and the Focus player ---------- */
export function BluebookMini() {
  return (
    <div className="flex h-full flex-col bg-white text-left font-[system-ui] text-[#1E1E1E]">
      <div className="flex h-[72px] items-center justify-between border-b border-dashed border-[#D0D5DD] px-6">
        <div>
          <p className="text-[15px] font-semibold">Section 1, Module 1: Reading and Writing</p>
          <p className="mt-0.5 text-[13px] text-[#525866]">Directions ▾</p>
        </div>
        <div className="text-center">
          <p className="num text-[19px] font-semibold">23:41</p>
          <span className="mt-1 inline-block rounded-full border border-[#525866] px-3 text-[12px] leading-5">Hide</span>
        </div>
        <div className="flex gap-6 text-[12px] text-[#525866]">
          <span>Annotate</span>
          <span>More</span>
        </div>
      </div>
      <div className="grid flex-1 grid-cols-2">
        <div className="border-r-4 border-[#D0D5DD] p-8">
          <p className="sat-passage text-[#1E1E1E]">
            In 1923 the committee released a report on the city&apos;s housing reforms. Although the reforms had been praised in the press, the report found that rents in the affected districts had changed very little over the decade.
          </p>
        </div>
        <div className="p-8">
          <div className="flex items-center gap-3 border-b border-dashed border-[#D0D5DD] bg-[#F4F6FA] pr-2">
            <span className="grid size-8 place-items-center bg-[#1E1E1E] text-[15px] font-semibold text-white">7</span>
            <span className="text-[13px]">Mark for Review</span>
            <span className="ml-auto rounded-sm border border-[#4B5563] px-1 text-[11px] font-semibold">ABC</span>
          </div>
          <p className="mt-4 text-[15px] leading-6">Which choice best states the main finding of the report?</p>
          <div className="mt-4 flex flex-col gap-2.5">
            {["The reforms had limited effects on rents.", "Rents rose sharply after the reforms.", "The press criticized the reforms.", "The committee proposed new reforms."].map((c, i) => (
              <div key={c} className={cn("flex min-h-[50px] items-center gap-3 rounded-lg border px-3 text-[14px]", i === 0 ? "border-[3px] border-[#2F5BEA]" : "border-[#4B5563]")}>
                <span className={cn("grid size-[26px] place-items-center rounded-full border text-[13px] font-semibold", i === 0 ? "border-[#2F5BEA] bg-[#2F5BEA] text-white" : "border-[#4B5563]")}>{"ABCD"[i]}</span>
                {c}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="flex h-16 items-center justify-between border-t border-dashed border-[#D0D5DD] px-6">
        <span className="text-[14px] font-semibold">Alex Morgan</span>
        <span className="rounded-full bg-[#1E1E1E] px-4 py-2 text-[14px] font-semibold text-white">Question 7 of 27 ▴</span>
        <span className="flex gap-2">
          <span className="rounded-full bg-[#2F5BEA] px-6 py-2.5 text-[14px] font-semibold text-white">Back</span>
          <span className="rounded-full bg-[#2F5BEA] px-6 py-2.5 text-[14px] font-semibold text-white">Next</span>
        </span>
      </div>
    </div>
  );
}

/* Phone version of the exam window for the landing showcase (spec 03 section 6:
   "frame 350 x 600 showing the phone versions"). Same parts as BluebookMini,
   stacked: passage above the question, so nothing is scaled down to unreadable. */
export function BluebookPhone() {
  return (
    <div className="flex h-full flex-col bg-white text-left font-[system-ui] text-[#1E1E1E]">
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-dashed border-[#D0D5DD] px-4">
        <div className="min-w-0">
          <p className="truncate text-[13px] font-semibold">Section 1, Module 1</p>
          <p className="text-[11px] text-[#525866]">Reading and Writing</p>
        </div>
        <p className="num text-[17px] font-semibold">23:41</p>
        <span className="text-[12px] text-[#525866]">More</span>
      </div>
      <div className="flex-1 overflow-hidden px-4 pt-4">
        <p className="sat-passage text-[15px] leading-[24px] text-[#1E1E1E]">
          In 1923 the committee released a report on the city&apos;s housing reforms. Although the reforms had been praised in the press, the report found that rents had changed very little.
        </p>
        <div className="mt-4 flex items-center gap-3 border-b border-dashed border-[#D0D5DD] bg-[#F4F6FA] pr-2">
          <span className="grid size-7 place-items-center bg-[#1E1E1E] text-[13px] font-semibold text-white">7</span>
          <span className="text-[12px]">Mark for Review</span>
          <span className="ml-auto rounded-sm border border-[#4B5563] px-1 text-[10px] font-semibold">ABC</span>
        </div>
        <p className="mt-3 text-[14px] leading-[21px]">Which choice best states the main finding of the report?</p>
        <div className="mt-3 flex flex-col gap-2">
          {["The reforms had limited effects on rents.", "Rents rose sharply after the reforms.", "The press criticized the reforms.", "The committee proposed new reforms."].map((c, i) => (
            <div key={c} className={cn("flex min-h-[44px] items-center gap-2.5 rounded-lg border px-2.5 text-[13px]", i === 0 ? "border-[3px] border-[#2F5BEA]" : "border-[#4B5563]")}>
              <span className={cn("grid size-[22px] shrink-0 place-items-center rounded-full border text-[11px] font-semibold", i === 0 ? "border-[#2F5BEA] bg-[#2F5BEA] text-white" : "border-[#4B5563]")}>{"ABCD"[i]}</span>
              {c}
            </div>
          ))}
        </div>
      </div>
      <div className="flex h-14 shrink-0 items-center justify-between border-t border-dashed border-[#D0D5DD] px-4">
        <span className="rounded-full bg-[#1E1E1E] px-3 py-1.5 text-[12px] font-semibold text-white">7 of 27 ▴</span>
        <span className="flex gap-1.5">
          <span className="rounded-full bg-[#2F5BEA] px-4 py-2 text-[12px] font-semibold text-white">Back</span>
          <span className="rounded-full bg-[#2F5BEA] px-4 py-2 text-[12px] font-semibold text-white">Next</span>
        </span>
      </div>
    </div>
  );
}

export function FocusMini() {
  return (
    <div className="flex h-full flex-col bg-surface text-left">
      <div className="flex h-14 items-center gap-4 border-b border-line-subtle px-4 md:px-6">
        <span className="hidden text-body-sm font-medium text-ink md:inline">Inferences · 20 questions</span>
        <div className="flex flex-1 gap-[3px]">
          {Array.from({ length: 20 }, (_, i) => (
            <span key={i} className={cn("h-1 flex-1 rounded-full", i < 6 ? "bg-ink-2" : i === 6 ? "bg-action" : i === 3 ? "bg-warn" : "bg-surface-3")} />
          ))}
        </div>
        <span className="num text-body-sm text-ink-muted">7 of 20</span>
      </div>
      <div className="mx-auto w-full max-w-[640px] flex-1 px-4 py-5 md:px-6 md:py-8">
        <div className="flex items-center gap-3">
          <span className="grid size-7 place-items-center rounded-sm bg-ink text-body-sm font-semibold text-on-action">7</span>
          <StatusChip>Inferences</StatusChip>
          <span className="ml-auto text-caption text-ink-muted">●●○ Medium</span>
        </div>
        <p className="sat-passage mt-6 text-ink-2">In 1923 the committee released a report on the city&apos;s housing reforms. Although the reforms had been praised in the press, the report found that rents had changed very little.</p>
        <p className="mt-5 text-body-lg text-ink">Which choice best states the main finding of the report?</p>
        <div className="mt-5 flex flex-col gap-3">
          {["The reforms had limited effects on rents.", "Rents rose sharply after the reforms.", "The press criticized the reforms."].map((c, i) => (
            <div key={c} className={cn("flex min-h-14 items-center gap-4 rounded-md border bg-surface px-4 text-[16px]", i === 0 ? "border-ink shadow-[inset_0_0_0_1px_var(--ink)]" : "border-line-strong")}>
              <span className={cn("grid size-7 place-items-center rounded-full border-[1.5px] text-body-sm font-semibold", i === 0 ? "border-ink bg-ink text-on-action" : "border-ink-2 text-ink-2")}>{"ABC"[i]}</span>
              {c}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export const DAYS = DAY;
