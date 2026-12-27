"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { DropdownMenu } from "radix-ui";
import { ArrowRight, Check, ChevronDown, ChevronLeft } from "lucide-react";
import { Checkbox } from "@/components/ui/controls";
import type { BankSource, BankStatus } from "@/lib/sat/qb-structure";
import { cn } from "@/lib/utils";

export type BankTopic = { slug: string; name: string; blurb: string; total: number; levels: [number, number, number]; done: number };

const LEVELS = [
  { id: 1, label: "Easy" },
  { id: 2, label: "Medium" },
  { id: 3, label: "Hard" },
] as const;
const STATUS: { id: BankStatus; label: string }[] = [
  { id: "all", label: "All questions" },
  { id: "unseen", label: "Not seen yet" },
  { id: "missed", label: "Missed before" },
];

const CHIP =
  "group inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 text-[13px] font-medium text-ink outline-none transition-colors hover:border-line-strong focus-visible:ring-2 focus-visible:ring-ink/20 data-[state=open]:border-line-strong data-[state=open]:bg-surface-2";
const MENU =
  "z-50 min-w-[220px] rounded-[14px] bg-surface p-1.5 shadow-[0_0_0_1px_var(--line),0_12px_32px_-12px_rgba(17,17,17,.25)] origin-[var(--radix-dropdown-menu-content-transform-origin)] data-[state=open]:animate-[menu-in_140ms_cubic-bezier(0.16,1,0.3,1)]";
const ITEM =
  "flex min-h-11 cursor-pointer items-center gap-2.5 rounded-[9px] px-2.5 text-[14px] text-ink outline-none select-none data-highlighted:bg-surface-2";

function Tick({ on }: { on: boolean }) {
  return (
    <span aria-hidden="true" className={cn("grid size-[18px] place-items-center rounded-[5px] border-[1.5px]", on ? "border-transparent bg-ink text-white" : "border-line-strong")}>
      {on ? <Check className="size-3" strokeWidth={3} /> : null}
    </span>
  );
}

function Dot({ on }: { on: boolean }) {
  return (
    <span aria-hidden="true" className={cn("grid size-[18px] place-items-center rounded-full border-[1.5px]", on ? "border-ink" : "border-line-strong")}>
      {on ? <span className="size-2 rounded-full bg-ink" /> : null}
    </span>
  );
}

export function BankTopics({ section, title, bankLabel, backHref, source, topics }: { section: "RW" | "MATH"; title: string; bankLabel: string; backHref: string; source: BankSource; topics: BankTopic[] }) {
  const reduce = useReducedMotion();
  const [selected, setSelected] = React.useState<string[]>([]);
  const [levels, setLevels] = React.useState<number[]>([]);
  const [status, setStatus] = React.useState<BankStatus>("all");
  const [skipTests, setSkipTests] = React.useState(false);

  const countOf = (t: BankTopic) => (levels.length ? levels.reduce((n, l) => n + t.levels[l - 1], 0) : t.total);

  const href = (skills: string[]) => {
    const qs = new URLSearchParams();
    qs.set("skills", skills.join(","));
    if (levels.length) qs.set("difficulty", [...levels].sort().join(","));
    if (status !== "all") qs.set("status", status);
    if (source !== "all") qs.set("source", source);
    if (skipTests) qs.set("excludeBluebook", "1");
    return `/sat/practice?${qs.toString()}`;
  };

  const total = topics.reduce((n, t) => n + countOf(t), 0);
  const chosen = topics.filter((t) => selected.includes(t.slug));
  const chosenCount = chosen.reduce((n, t) => n + countOf(t), 0);
  const toggle = (slug: string) => setSelected((s) => (s.includes(slug) ? s.filter((x) => x !== slug) : [...s, slug]));
  const allOn = selected.length === topics.length;

  const levelLabel = levels.length === 0 || levels.length === 3 ? "Difficulty" : levels.map((l) => LEVELS[l - 1].label).join(", ");
  const statusLabel = STATUS.find((s) => s.id === status)!.label;

  return (
    <div className="mx-auto max-w-[880px] pb-16">
      <Link href={backHref} className="inline-flex min-h-11 items-center gap-1 text-[14px] text-ink-muted no-underline hover:text-ink">
        <ChevronLeft className="size-4" aria-hidden="true" />
        {bankLabel}
      </Link>
      <h1 className="mt-3 text-[28px] leading-9 font-semibold tracking-[-0.02em] text-ink md:text-[32px] md:leading-10">{title}</h1>

      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filters">
        <DropdownMenu.Root>
          <DropdownMenu.Trigger className={CHIP}>
            {levelLabel}
            <ChevronDown className="size-3.5 text-ink-muted transition-transform duration-200 group-data-[state=open]:rotate-180" aria-hidden="true" />
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content align="start" sideOffset={6} className={MENU}>
              {LEVELS.map((l) => (
                <DropdownMenu.CheckboxItem
                  key={l.id}
                  className={ITEM}
                  checked={levels.includes(l.id)}
                  onSelect={(e) => e.preventDefault()}
                  onCheckedChange={(on) => setLevels((v) => (on ? [...v, l.id] : v.filter((x) => x !== l.id)))}
                >
                  <Tick on={levels.includes(l.id)} />
                  {l.label}
                </DropdownMenu.CheckboxItem>
              ))}
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>

        <DropdownMenu.Root>
          <DropdownMenu.Trigger className={CHIP}>
            {statusLabel}
            <ChevronDown className="size-3.5 text-ink-muted transition-transform duration-200 group-data-[state=open]:rotate-180" aria-hidden="true" />
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content align="start" sideOffset={6} className={MENU}>
              <DropdownMenu.RadioGroup value={status} onValueChange={(v) => setStatus(v as BankStatus)}>
                {STATUS.map((s) => (
                  <DropdownMenu.RadioItem key={s.id} value={s.id} className={ITEM}>
                    <Dot on={status === s.id} />
                    {s.label}
                  </DropdownMenu.RadioItem>
                ))}
              </DropdownMenu.RadioGroup>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>


        <button type="button" aria-pressed={skipTests} onClick={() => setSkipTests((v) => !v)} className={cn(CHIP, skipTests && "border-ink bg-ink text-white hover:border-ink")}>
          {skipTests ? <Check className="size-3.5" aria-hidden="true" /> : null}
          Skip practice-test questions
        </button>
      </div>

      <div className="mt-5 flex items-center gap-3 overflow-hidden rounded-[18px] border border-line bg-paper p-4 sm:py-2 md:px-6">
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-semibold tracking-tight text-ink">Practice all topics</h2>
          <p className="num text-[13px] text-ink-muted">
            {topics.length} domains · {total.toLocaleString("en-US")} questions
          </p>
        </div>
        <Image src={section === "MATH" ? "/review-art/calculator.svg" : "/review-art/layers.svg"} width={400} height={240} alt="" className="hidden h-auto w-40 sm:block" />
        <Link
          href={href(topics.map((t) => t.slug))}
          className="group inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-ink px-4 text-[14px] font-medium text-white no-underline transition-colors hover:bg-ink-2"
        >
          Start
          <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="mt-5 flex items-center justify-between rounded-t-2xl border border-line bg-paper px-4 py-3 text-[13px] text-ink-muted">
        <label className="flex cursor-pointer items-center gap-3">
          <Checkbox
            checked={allOn ? true : selected.length ? "indeterminate" : false}
            onCheckedChange={() => setSelected(allOn ? [] : topics.map((t) => t.slug))}
            aria-label="Select every topic"
          />
          Topic
        </label>
        <span>{levels.length > 0 && levels.length < 3 ? "By difficulty" : "Progress"}</span>
      </div>

      <ul className="overflow-hidden rounded-b-2xl border-x border-b border-line">
        {topics.map((t) => {
          const all = countOf(t);
          const pct = t.total ? Math.round((t.done / t.total) * 100) : 0;
          const on = selected.includes(t.slug);
          const id = `topic-${t.slug}`;
          return (
            <li key={t.slug} className={cn("flex flex-wrap items-center gap-3 border-b border-line px-4 py-4 transition-colors last:border-b-0", on ? "bg-brand-tint" : "hover:bg-paper")}>
              <Checkbox id={id} checked={on} onCheckedChange={() => toggle(t.slug)} />
              <label htmlFor={id} className="min-w-0 flex-1 cursor-pointer">
                <span className="block text-[15px] leading-6 font-medium text-ink">{t.name}</span>
                <span className="block text-[13px] leading-5 text-ink-muted">{t.blurb}</span>
              </label>
              <span className="h-1.5 w-24 shrink-0 overflow-hidden rounded-full bg-surface-2 max-sm:order-last max-sm:ml-8 max-sm:w-[calc(100%-2rem)]" role="img" aria-label={`${pct}% done`}>
                <span className="block h-full rounded-full bg-brand-deep" style={{ width: `${Math.max(pct, t.done ? 3 : 0)}%` }} />
              </span>
              <span className="num w-20 shrink-0 text-right text-[13px] text-ink-muted">
                {levels.length > 0 && levels.length < 3 ? (
                  <span className="text-ink">{all.toLocaleString("en-US")} match</span>
                ) : (
                  <>
                    <span className="text-ink">{t.done}</span>/{t.total}
                  </>
                )}
              </span>
            </li>
          );
        })}
      </ul>

      <AnimatePresence>
        {selected.length ? (
          <motion.div
            key="bar"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
            transition={{ type: "spring", stiffness: 420, damping: 34 }}
            className="sticky bottom-[calc(72px+env(safe-area-inset-bottom))] z-40 mt-6 flex justify-center md:bottom-6"
          >
            <div role="status" className="flex items-center gap-1 rounded-[24px] bg-ink py-2 pr-2 pl-4 sm:gap-3 sm:rounded-full text-white shadow-[0_12px_32px_-10px_rgba(17,17,17,.55)]">
              <span className="leading-tight">
                <span className="block text-[14px] font-medium">
                  {selected.length} {selected.length === 1 ? "topic" : "topics"} selected
                </span>
                <span className="num block text-[12px] text-white/75">{chosenCount.toLocaleString("en-US")} questions</span>
              </span>
              <button
                type="button"
                onClick={() => setSelected([])}
                className="inline-flex min-h-11 cursor-pointer items-center rounded-full px-3 text-[13px] font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white"
              >
                Clear
              </button>
              <Link
                href={href(chosen.map((t) => t.slug))}
                className="group inline-flex h-11 items-center gap-1.5 rounded-full bg-brand-deep px-4 text-[14px] font-medium text-white no-underline transition-colors hover:bg-action-hover"
              >
                Start
                <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
