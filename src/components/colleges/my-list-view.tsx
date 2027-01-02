"use client";

import Link from "next/link";
import * as React from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { toast } from "sonner";
import { AlertTriangle, ArrowDown, ArrowUp, Check, ChevronDown, Info, Pencil, Plus, ScalesFill, Trash, X } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/layout";
import { PageActions } from "@/components/ui/page-actions";
import { affordabilityLabel, type AffordabilityRiskKind, type FitCategoryKind } from "@/components/ui/states";
import { CollegeTiles, EmptyTiles, Mark, percent, type TileCollege } from "@/components/colleges/college-tiles";
import { FitPrompt } from "@/components/colleges/fit-prompt";
import { SatRange, satScale, ScoreChip, ScoreLine } from "@/components/colleges/sat-range";
import { checkRoundConflicts, type RoundType } from "@/lib/admissions/round-conflicts";
import { DURATION, EASE_EDITORIAL } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type ListRoundProp = {
  id: string;
  name: string;
  roundType: RoundType;
  isBinding: boolean;
  isRestrictive: boolean;
  display: string;
  day: string;
  passed: boolean;
};

export type ListItemProp = {
  collegeId: string;
  slug: string;
  name: string;
  shortName: string | null;
  tile: TileCollege["tile"];
  location: string;
  category: FitCategoryKind | null;
  prompt: string | null;
  affordabilityRisk: AffordabilityRiskKind | null;
  /** 0 to 1. */
  admitRate: number | null;
  cost: number | null;
  sat25: number | null;
  sat75: number | null;
  testBlind: boolean;
  roundId: string | null;
  rounds: ListRoundProp[];
};

/* The same red, yellow and green as the Reach, Match and Safety tags elsewhere. */
const KINDS = [
  { key: "REACH", label: "Reach", tone: "bg-bad-dot" },
  { key: "MATCH", label: "Match", tone: "bg-warn-dot" },
  { key: "SAFETY", label: "Safety", tone: "bg-ok-dot" },
] as const;

const MAX_COMPARE = 4;

/* Measure available list width after the sidebar, including room for comparison controls. */
const GRID =
  "grid grid-cols-1 gap-x-4 px-4 @min-[824px]:grid-cols-[minmax(0,1fr)_72px_minmax(154px,21%)_124px_170px] @min-[1000px]:gap-x-7 @min-[824px]:px-6";

const dollars = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

async function api(method: string, body: unknown) {
  const res = await fetch("/api/colleges/list", {
    method,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  }).catch(() => null);
  return res?.ok ?? false;
}

export function MyListView({ initialItems, satScore }: { initialItems: ListItemProp[]; satScore: number | null }) {
  const [items, setItems] = React.useState(initialItems);
  const [mode, setMode] = React.useState<"view" | "edit" | "compare">("view");
  const [picked, setPicked] = React.useState<string[]>([]);
  /* Highlight the same college in the table and preview. */
  const [active, setActive] = React.useState<string | null>(null);
  const ticked = items.filter((i) => picked.includes(i.slug)).map((i) => i.slug);

  const chosen = items.flatMap((i) => {
    const round = i.rounds.find((r) => r.id === i.roundId);
    return round
      ? [
          {
            collegeId: i.collegeId,
            collegeName: i.name,
            roundType: round.roundType,
            isRestrictive: round.isRestrictive,
          },
        ]
      : [];
  });
  const conflicts = checkRoundConflicts(chosen);
  const scale = satScale(items.filter((item) => !item.testBlind), satScore);

  /* Up and down swap a college with its neighbour in the same group; the whole order is saved. */
  async function move(from: ListItemProp, to: ListItemProp) {
    const prev = items;
    const next = items.map((i) => (i === from ? to : i === to ? from : i));
    setItems(next);
    if (!(await api("PATCH", { order: next.map((i) => i.collegeId) }))) {
      setItems(prev);
      toast.error("Could not reorder. Try again.");
    }
  }

  async function remove(collegeId: string) {
    const prev = items;
    setItems(items.filter((i) => i.collegeId !== collegeId));
    if (!(await api("DELETE", { collegeId }))) {
      setItems(prev);
      toast.error("Could not remove that college.");
    }
  }

  async function chooseRound(collegeId: string, value: string) {
    const roundId = value || null;
    const prev = items;
    setItems(items.map((i) => (i.collegeId === collegeId ? { ...i, roundId } : i)));
    if (!(await api("PATCH", { collegeId, roundId }))) {
      setItems(prev);
      toast.error("Could not save the round.");
    }
  }

  if (!items.length) return <EmptyList />;

  const groups = [...KINDS.map((k) => ({ ...k, rows: items.filter((i) => i.category === k.key) })), { key: "NONE", label: "Not sorted yet", tone: "bg-ink-muted", tag: "bg-surface-3 text-ink", rows: items.filter((i) => !i.category) }].filter((g) => g.rows.length);
  const editing = mode === "edit";
  const comparing = mode === "compare";
  let step = 0;

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex flex-col gap-6">
        <PageHeader
          title="My college list"
          aside={
            <PageActions>
              <div className="flex h-11 items-center rounded-full bg-surface p-1 shadow-[inset_0_0_0_1px_var(--line),0_1px_2px_rgb(25_24_22/.06)] max-md:flex-1 md:h-9 md:p-[3px]">
                {items.length > 1 ? (
                  <>
                    <Tool
                      icon={comparing ? X : ScalesFill}
                      on={comparing}
                      onClick={() => {
                        setPicked([]);
                        setMode(comparing ? "view" : "compare");
                      }}
                    >
                      {comparing ? "Cancel" : "Compare"}
                    </Tool>
                    <span aria-hidden="true" className={cn("h-4 w-px shrink-0 bg-line", mode !== "view" && "opacity-0")} />
                  </>
                ) : null}
                <Tool icon={editing ? Check : Pencil} on={editing} onClick={() => setMode(editing ? "view" : "edit")}>
                  {editing ? "Done" : "Edit"}
                </Tool>
              </div>
              <Button asChild className="max-md:flex-1 max-md:px-3 max-[365px]:px-2 max-[365px]:text-[13px] max-[365px]:[&_svg]:hidden md:h-9 md:min-h-9 md:pr-4 md:pl-3">
                <Link href="/colleges/explore">
                  <Plus className="size-4" aria-hidden="true" />
                  Add college
                </Link>
              </Button>
            </PageActions>
          }
        />

        <CollegeTiles colleges={items} active={active} onActive={setActive} />

        {conflicts.length > 0 ? (
          <ul className="flex flex-col gap-2" role="status">
            {conflicts.map((c) => (
              <li key={c.code} className={cn("flex gap-3 rounded-[12px] bg-white p-4 text-[14px] leading-5 shadow-[0_0_0_1px_var(--border)]", c.severity === "error" ? "text-bad-dark" : c.severity === "warning" ? "text-ink" : "text-ink-2")}>
                {c.severity === "info" ? <Info className="mt-0.5 size-4 shrink-0 text-ink-muted" aria-hidden="true" /> : <AlertTriangle className={cn("mt-0.5 size-4 shrink-0", c.severity === "error" ? "text-bad" : "text-warn")} aria-hidden="true" />}
                <span>{c.message}</span>
              </li>
            ))}
          </ul>
        ) : null}

        <section aria-label="Colleges on your list" className="@container rounded-[20px] bg-white shadow-[0_0_0_1px_var(--line)]">
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-2 px-4 pt-4 @max-[824px]:pb-3 @min-[824px]:px-6">
            <h2 className="font-heading text-[21px] font-semibold tracking-tight">{items.length} {items.length === 1 ? "college" : "colleges"}</h2>
            <span className="relative h-6 w-[124px] @min-[824px]:hidden">
              <ScoreChip score={satScore} scale={scale} />
            </span>
            <p className="text-[13px] text-ink-muted @max-[824px]:w-full">Fit is estimated · SAT ranges show the middle 50%</p>
          </div>
          {/* The score chip sits over the shared scale on wide screens. */}
          <div className={cn(GRID, "items-center pt-2 pb-3 @max-[824px]:hidden text-[13px] leading-6 font-medium text-ink-muted")}>
            <span className="@max-[824px]:hidden">College</span>
            <span className="@max-[824px]:hidden">Admit rate</span>
            <span className="relative h-6">
              <ScoreChip score={satScore} scale={scale} />
            </span>
            <span className="text-right @max-[824px]:hidden">Yearly cost<span className="block leading-4">before aid</span></span>
            <span className={cn("@max-[824px]:hidden", editing && "text-right")}>{editing ? "Order" : "Round"}</span>
          </div>

          {groups.map((group) => (
            <div key={group.key} role="group" aria-label={group.label}>
              <div className="border-t border-line bg-paper px-4 @min-[824px]:px-6">
                <span className="flex items-center gap-2 py-2.5 text-[14px] leading-5 text-ink-muted">
                  <span aria-hidden="true" className={cn("size-2 rounded-full", group.tone)} />
                  <span className="font-semibold text-ink">{group.label}</span>
                  {group.rows.length} {group.rows.length === 1 ? "college" : "colleges"}
                </span>
              </div>
              <ul>
                <AnimatePresence initial={false}>
                  {group.rows.map((item, index) => {
                    step += 1;
                    const on = picked.includes(item.slug);
                    const full = !on && ticked.length >= MAX_COMPARE;
                    return (
                      <motion.li
                        key={item.collegeId}
                        id={`college-${item.slug}`}
                        layout="position"
                        exit={{ opacity: 0 }}
                        transition={{ duration: DURATION.ui, ease: EASE_EDITORIAL }}
                        onPointerEnter={(e) => e.pointerType === "mouse" && setActive(item.slug)}
                        onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
                        className={cn(GRID, "group/row relative scroll-mt-24 items-center gap-y-2.5 border-t border-line py-3.5 @min-[824px]:min-h-[81px] transition-colors duration-200", active === item.slug ? "bg-(--row) [--row:#fff9f4]" : "[--row:#fff]", comparing && full && "opacity-50")}
                      >
                        <div className="flex min-w-0 items-center">
                          <span className={cn("shrink-0 overflow-hidden transition-[width] duration-200 ease-[var(--ease-app)]", comparing ? "w-9" : "w-0")}>
                            {comparing ? (
                              <label className="cursor-pointer has-disabled:cursor-not-allowed">
                                <input
                                  type="checkbox"
                                  aria-label={`Compare ${item.name}`}
                                  checked={on}
                                  disabled={full}
                                  onChange={(e) => setPicked(e.target.checked ? [...picked, item.slug] : picked.filter((s) => s !== item.slug))}
                                  className="peer sr-only"
                                />
                                {/* the whole row is the target */}
                                <span aria-hidden="true" className="absolute inset-0 z-10 peer-focus-visible:outline-2 peer-focus-visible:-outline-offset-2 peer-focus-visible:outline-brand" />
                                <span aria-hidden="true" className={cn("grid size-6 place-items-center rounded-full border-2 text-white transition-colors", on ? "border-brand-deep bg-brand-deep" : "border-ink-muted bg-white")}>
                                  {on ? <Check className="size-4" /> : null}
                                </span>
                              </label>
                            ) : null}
                          </span>
                          <Mark college={item} size={44} line />
                          <div className="ml-3.5 min-w-0 flex-1">
                            <Link tabIndex={comparing ? -1 : undefined} href={`/colleges/${item.slug}`} className="block font-heading text-[17px] [overflow-wrap:anywhere] leading-[22px] font-semibold tracking-[-0.01em] text-ink no-underline underline-offset-4 hover:underline" title={item.name} aria-label={item.name}>
                              {item.shortName ?? item.name}
                            </Link>
                            <p className="text-[14px] leading-5 text-ink-muted tabular-nums">
                              {item.location}
                                                        </p>
                            {!item.category && item.prompt ? <FitPrompt prompt={item.prompt} /> : null}
                          </div>
                        </div>

                        <span className="text-[16px] leading-6 font-semibold text-ink tabular-nums @max-[824px]:hidden">
                          {item.admitRate != null ? percent(item.admitRate) : "–"}
                        </span>

                        <div className="flex flex-wrap items-baseline justify-between gap-x-2 text-[13px] text-ink-2 tabular-nums @min-[824px]:hidden">
                          <span><strong>{item.admitRate == null ? "—" : percent(item.admitRate)}</strong> admit rate</span>
                          <span><strong>{item.cost == null ? "—" : dollars(item.cost)}</strong>/yr before aid</span>
                        </div>

                        <div className="relative flex items-center self-stretch @min-[824px]:min-h-10">
                          {satScore != null && !item.testBlind && item.sat25 != null && item.sat75 != null ? <ScoreLine score={satScore} scale={scale} className="-inset-y-3.5 @max-[824px]:hidden" /> : null}
                          <SatRange sat25={item.sat25} sat75={item.sat75} testBlind={item.testBlind} score={satScore} scale={scale} tone={group.tone} delay={Math.min(step, 6) * 0.04} />
                        </div>

                        <span className="text-right tabular-nums @max-[824px]:hidden">
                          <span className="block text-[16px] leading-6 font-semibold text-ink">{item.cost != null ? dollars(item.cost) : "–"}</span>
                          {item.affordabilityRisk ? <span className="block text-[13px] leading-5 text-ink-muted">{affordabilityLabel(item.affordabilityRisk)}</span> : null}
                        </span>

                        {editing ? (
                          <div className="flex justify-end">
                            <Button variant="ghost" size="icon" aria-label={`Move ${item.name} up`} disabled={index === 0} onClick={() => move(item, group.rows[index - 1])} className="@max-[824px]:w-10">
                              <ArrowUp className="size-4" aria-hidden="true" />
                            </Button>
                            <Button variant="ghost" size="icon" aria-label={`Move ${item.name} down`} disabled={index === group.rows.length - 1} onClick={() => move(item, group.rows[index + 1])} className="@max-[824px]:w-10">
                              <ArrowDown className="size-4" aria-hidden="true" />
                            </Button>
                            <Button variant="ghost" size="icon" aria-label={`Remove ${item.name}`} onClick={() => remove(item.collegeId)} className="text-bad-dark @max-[824px]:w-10">
                              <Trash className="size-4" aria-hidden="true" />
                            </Button>
                          </div>
                        ) : (
                          <div inert={comparing} className={cn("@max-[824px]:border-t @max-[824px]:border-line @max-[824px]:pt-1.5", comparing && "@max-[824px]:hidden")}>
                            <RoundPicker item={item} onChoose={(value) => chooseRound(item.collegeId, value)} />
                          </div>
                        )}
                      </motion.li>
                    );
                  })}
                </AnimatePresence>
              </ul>
            </div>
          ))}
        </section>

        <AnimatePresence>
          {comparing ? (
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={{ duration: DURATION.ui, ease: EASE_EDITORIAL }}
              className="sticky bottom-6 z-20 mx-auto flex w-full max-w-[440px] items-center gap-1 rounded-full bg-night py-2 pr-2 pl-4 text-on-night shadow-[0_12px_32px_-8px_rgb(27_26_24/.45)] max-md:bottom-[calc(88px+env(safe-area-inset-bottom))]"
            >
              <p className="flex-1 text-[14px] leading-5 font-medium" role="status">
                {ticked.length === 0 ? `Pick 2 to ${MAX_COMPARE} colleges` : ticked.length === 1 ? "Pick one more" : `${ticked.length} picked`}
              </p>
              {ticked.length > 0 ? (
                <button type="button" aria-label="Clear picks" onClick={() => setPicked([])} className="grid size-11 place-items-center rounded-full text-on-night-muted hover:text-on-night">
                  <X className="size-5" aria-hidden="true" />
                </button>
              ) : null}
              {ticked.length > 1 ? (
                <Button variant="night" asChild>
                  <Link href={`/colleges/compare?c=${ticked.join(",")}`}>Compare {ticked.length}</Link>
                </Button>
              ) : (
                <Button variant="night" disabled>Compare</Button>
              )}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

/** One half of the Compare and Edit pair in the top bar. */
function Tool({ icon: Icon, on, onClick, children }: { icon: typeof X; on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        "nav-press inline-flex h-full cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 text-[14px] leading-5 font-semibold whitespace-nowrap transition-colors max-md:flex-1 max-md:px-2 max-[365px]:[&_svg]:hidden",
        on ? "bg-night text-on-night" : "text-ink hover:bg-surface-2",
      )}
    >
      <Icon className={cn("size-4", on ? "" : "text-ink-2")} aria-hidden="true" />
      {children}
    </button>
  );
}

const DATE_BAND = {
  due: "bg-brand-deep text-white",
  next: "bg-ink text-white",
  closed: "bg-surface-3 text-ink-muted",
};

/** A calendar date: orange once a round is picked, black until then, grey when it is over. */
function DateTile({ month, date, tone }: { month?: string; date?: string; tone: keyof typeof DATE_BAND }) {
  return (
    <span aria-hidden="true" className="block w-10 shrink-0 overflow-hidden rounded-[12px] bg-white text-center shadow-[inset_0_0_0_1px_var(--line)]">
      <span className={cn("block h-[18px] text-[13px] leading-[18px] font-semibold", DATE_BAND[tone])}>{month}</span>
      <span className={cn("grid h-[26px] place-items-center text-[18px] leading-none font-semibold tracking-[-0.02em] tabular-nums", tone === "closed" ? "text-ink-muted" : "text-ink")}>
        {date ?? <X className="size-4" />}
      </span>
    </span>
  );
}

/** The round and its date, with the phone's or browser's own menu under the finger. */
function RoundPicker({ item, onChoose }: { item: ListItemProp; onChoose: (value: string) => void }) {
  if (!item.rounds.length) return <span className="text-[13px] leading-5 text-ink-muted">Dates not out yet</span>;
  const round = item.rounds.find((r) => r.id === item.roundId);
  const shown = round ?? item.rounds.find((r) => !r.passed);
  const [month, date] = shown ? shown.day.split(" ") : [];
  const due = round && !round.passed;
  return (
    <label className="group/pick relative -mx-2 flex cursor-pointer items-center rounded-[12px] px-2 py-1 transition-colors duration-200 hover:bg-surface-2 has-focus-visible:outline-2 has-focus-visible:outline-brand min-h-[52px] gap-3">
      <DateTile month={month} date={date} tone={due ? "due" : round?.passed || !shown ? "closed" : "next"} />
      <span aria-hidden="true" className="min-w-0 flex-1">
        <span className={cn("flex items-center gap-1 text-[14px] leading-5", shown ? "font-semibold text-ink" : "text-ink-muted")}>
          <span className="flex-1 [overflow-wrap:anywhere]">{round ? round.name : shown ? "Pick a round" : "All closed"}</span>
          {shown ? <ChevronDown className="size-3.5 shrink-0 text-ink-muted" /> : null}
        </span>
        {round ? <span className="block text-[13px] leading-[18px] text-ink-muted">{due ? "Due" : "Closed"}</span> : null}
      </span>
      <select aria-label={`Application round for ${item.name}`} value={item.roundId ?? ""} onChange={(e) => onChoose(e.target.value)} className="absolute inset-0 size-full cursor-pointer text-[16px] opacity-0">
        <option value="">Choose a round</option>
        {item.rounds.map((r) => (
          <option key={r.id} value={r.id} disabled={r.passed && r.id !== item.roundId}>
            {r.name}
            {r.isBinding ? " (binding)" : ""}
            {r.passed ? " (passed)" : ""} · {r.display}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Nothing saved yet: one tile to start, and the three kinds a list needs. */
function EmptyList() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="flex flex-col gap-6">
        <PageHeader title="My college list" />
        <EmptyTiles>
          <h2 className="text-[28px] leading-9 font-semibold tracking-[-0.02em] text-balance">Build your list</h2>
          <p className="mt-2 text-[16px] leading-6 text-(--on-night-muted)">Save colleges to compare costs, SAT ranges and deadlines. Fit is an estimate, even for a safety.</p>
          <Button asChild size="lg" className="mt-5 bg-white text-ink hover:bg-surface-3">
            <Link href="/colleges/explore">Explore colleges</Link>
          </Button>
        </EmptyTiles>
      </div>
    </MotionConfig>
  );
}
