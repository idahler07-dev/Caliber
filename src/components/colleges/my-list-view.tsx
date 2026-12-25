"use client";

import Link from "next/link";
import * as React from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { toast } from "sonner";
import { AlertTriangle, ArrowDown, ArrowUp, Check, ChevronDown, Info, Trash, X } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { CollegeLogo } from "@/components/ui/data";
import { PageHeader } from "@/components/ui/layout";
import { affordabilityLabel, type AffordabilityRiskKind, type FitCategoryKind } from "@/components/ui/states";
import { CollegeTiles, EmptyTiles, type TileCollege } from "@/components/colleges/college-tiles";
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

/* Laptop: one row per college in five columns. Phone: the name, then the SAT chart beside the round. */
const GRID =
  "grid grid-cols-[minmax(0,1fr)_124px] gap-x-4 px-4 @3xl:grid-cols-[minmax(0,1fr)_72px_252px_128px_152px] @3xl:gap-x-6 @3xl:px-6";

const percent = (rate: number) => `${rate < 0.1 ? Number((rate * 100).toFixed(1)) : Math.round(rate * 100)}%`;
const dollars = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

async function api(method: string, body: unknown) {
  const res = await fetch("/api/colleges/list", {
    method,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  return res.ok;
}

export function MyListView({ initialItems, satScore }: { initialItems: ListItemProp[]; satScore: number | null }) {
  const [items, setItems] = React.useState(initialItems);
  const [mode, setMode] = React.useState<"view" | "edit" | "compare">("view");
  const [picked, setPicked] = React.useState<string[]>([]);
  /* The college under the pointer, shared by its row and its flag on the trail. */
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
  const scale = satScale(items, satScore);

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

  const groups = [...KINDS.map((k) => ({ ...k, rows: items.filter((i) => i.category === k.key) })), { key: "NONE", label: "Not sorted yet", tone: "bg-ink-muted", rows: items.filter((i) => !i.category) }].filter((g) => g.rows.length);
  const editing = mode === "edit";
  const comparing = mode === "compare";
  let step = 0;

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex flex-col gap-6">
        <PageHeader
          title="My college list"
          aside={
            <>
              {items.length > 1 ? (
                <Button
                  variant="secondary"
                  aria-pressed={comparing}
                  onClick={() => {
                    setPicked([]);
                    setMode(comparing ? "view" : "compare");
                  }}
                >
                  {comparing ? "Cancel" : "Compare"}
                </Button>
              ) : null}
              <Button variant="secondary" aria-pressed={editing} onClick={() => setMode(editing ? "view" : "edit")}>
                {editing ? "Done" : "Edit"}
              </Button>
              <Button asChild>
                <Link href="/colleges/explore">Add college</Link>
              </Button>
            </>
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

        <section aria-label="Colleges on your list" className="@container rounded-[20px] border border-line bg-white">
          {/* column heads on a laptop, the score chip alone on a phone */}
          <div className={cn(GRID, "items-end pt-4 pb-2 text-[13px] leading-6 text-ink-muted")}>
            <span className="@max-3xl:hidden">College</span>
            <span className="text-right @max-3xl:hidden">Accepts</span>
            <span className="relative h-6">
              <ScoreChip score={satScore} scale={scale} />
            </span>
            <span className="text-right @max-3xl:hidden">Cost a year</span>
            <span className={cn("@max-3xl:hidden", editing && "text-right")}>{editing ? "Order" : "Round"}</span>
          </div>

          {groups.map((group) => (
            <div key={group.key} role="group" aria-label={group.label}>
              <div className={cn(GRID, "relative")}>
                <span className="col-start-1 row-start-1 flex items-center gap-2 py-2 text-[14px] leading-6 font-semibold text-ink">
                  <span aria-hidden="true" className={cn("size-2 rounded-full", group.tone)} />
                  {group.label}
                </span>
                {satScore != null ? (
                  <span className="relative @3xl:col-start-3 @3xl:row-start-1 @max-3xl:hidden">
                    <ScoreLine score={satScore} scale={scale} delay={step * 0.09} className="inset-y-0" />
                  </span>
                ) : null}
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
                        className={cn(GRID, "relative scroll-mt-24 items-center gap-y-3 border-t border-line py-4 transition-colors duration-200", active === item.slug ? "bg-(--row) [--row:#fff9f4]" : "[--row:#fff]", comparing && full && "opacity-50")}
                      >
                        <div className="flex min-w-0 items-center @max-3xl:col-span-2">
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
                          <CollegeLogo name={item.name} slug={item.slug} size={48} />
                          <div className="ml-4 min-w-0 flex-1">
                            <Link href={`/colleges/${item.slug}`} className="text-[16px] leading-[22px] font-semibold tracking-[-0.01em] text-ink no-underline underline-offset-4 hover:underline">
                              {item.name}
                            </Link>
                            <p className="truncate text-[14px] leading-5 text-ink-muted tabular-nums">
                              <span className="@3xl:hidden">{[item.admitRate != null && `${percent(item.admitRate)} accepted`, item.cost != null && dollars(item.cost)].filter(Boolean).join(" · ") || item.location}</span>
                              <span className="@max-3xl:hidden">{item.location}</span>
                            </p>
                            {!item.category && item.prompt ? <FitPrompt prompt={item.prompt} /> : null}
                          </div>
                        </div>

                        <span className="text-right text-[16px] leading-6 font-semibold text-ink tabular-nums @max-3xl:hidden">{item.admitRate != null ? percent(item.admitRate) : "–"}</span>

                        <div className="relative flex min-h-10 items-center self-stretch">
                          {satScore != null ? <ScoreLine score={satScore} scale={scale} delay={step * 0.09} className={cn("-top-1 h-7 @3xl:-top-[17px] @3xl:-bottom-4 @3xl:h-auto", (item.testBlind || item.sat25 == null || item.sat75 == null) && "@max-3xl:hidden")} /> : null}
                          <SatRange sat25={item.sat25} sat75={item.sat75} testBlind={item.testBlind} score={satScore} scale={scale} tone={group.tone} delay={step * 0.05} />
                        </div>

                        <span className="text-right tabular-nums @max-3xl:hidden">
                          <span className="block text-[16px] leading-6 font-semibold text-ink">{item.cost != null ? dollars(item.cost) : "–"}</span>
                          {item.affordabilityRisk ? <span className="block text-[13px] leading-5 whitespace-nowrap text-ink-muted">{affordabilityLabel(item.affordabilityRisk)}</span> : null}
                        </span>

                        {editing ? (
                          <div className="flex justify-end">
                            <Button variant="ghost" size="icon" aria-label={`Move ${item.name} up`} disabled={index === 0} onClick={() => move(item, group.rows[index - 1])} className="@max-3xl:w-10">
                              <ArrowUp className="size-4" aria-hidden="true" />
                            </Button>
                            <Button variant="ghost" size="icon" aria-label={`Move ${item.name} down`} disabled={index === group.rows.length - 1} onClick={() => move(item, group.rows[index + 1])} className="@max-3xl:w-10">
                              <ArrowDown className="size-4" aria-hidden="true" />
                            </Button>
                            <Button variant="ghost" size="icon" aria-label={`Remove ${item.name}`} onClick={() => remove(item.collegeId)} className="text-bad-dark @max-3xl:w-10">
                              <Trash className="size-4" aria-hidden="true" />
                            </Button>
                          </div>
                        ) : (
                          <RoundPicker item={item} onChoose={(value) => chooseRound(item.collegeId, value)} />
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
              className="sticky bottom-6 z-20 mx-auto flex w-full max-w-[440px] items-center gap-3 rounded-full bg-night py-2 pr-2 pl-5 text-on-night shadow-[0_12px_32px_-8px_rgb(27_26_24/.45)] max-md:bottom-[calc(88px+env(safe-area-inset-bottom))]"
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
                <Button asChild>
                  <Link href={`/colleges/compare?c=${ticked.join(",")}`}>Compare {ticked.length}</Link>
                </Button>
              ) : (
                <Button disabled>Compare</Button>
              )}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

/** What the round is and when it is due, with the phone's or browser's own menu under the finger. */
function RoundPicker({ item, onChoose }: { item: ListItemProp; onChoose: (value: string) => void }) {
  if (!item.rounds.length) return <span className="text-[13px] leading-5 text-ink-muted">Dates not out yet</span>;
  const round = item.rounds.find((r) => r.id === item.roundId);
  const next = item.rounds.find((r) => !r.passed);
  return (
    <label
      className={cn(
        "relative flex min-h-12 cursor-pointer items-center gap-1 rounded-[12px] py-1 pr-2 pl-3 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand",
        round ? "bg-brand-tint hover:bg-[#ffe6d3]" : "bg-surface-2 hover:bg-surface-3",
      )}
    >
      <span aria-hidden="true" className="min-w-0 flex-1">
        <span className="block truncate text-[14px] leading-5 font-semibold text-ink">{round ? round.name : "Pick a round"}</span>
        <span className={cn("block truncate text-[13px] leading-[18px] tabular-nums", round && !round.passed ? "text-brand-deep" : "text-ink-2")}>
          {round ? (round.passed ? `Closed ${round.day}` : `Due ${round.day}`) : next ? `Next ${next.day}` : "All closed"}
        </span>
      </span>
      <ChevronDown className="size-4 shrink-0 text-ink-2" aria-hidden="true" />
      <select aria-label="Application round" value={item.roundId ?? ""} onChange={(e) => onChoose(e.target.value)} className="absolute inset-0 size-full cursor-pointer text-[16px] opacity-0">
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
          <p className="mt-2 text-[16px] leading-6 text-(--on-night-muted)">Add colleges you can count on, a few that fit, and a few to aim for.</p>
          <Button asChild size="lg" className="mt-5 bg-white text-ink hover:bg-surface-3">
            <Link href="/colleges/explore">Explore colleges</Link>
          </Button>
        </EmptyTiles>
      </div>
    </MotionConfig>
  );
}
