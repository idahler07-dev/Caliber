"use client";

import * as React from "react";
import Link from "next/link";
import { MotionConfig } from "motion/react";
import { Button } from "@/components/ui/button";
import { Chip, NativeSelect, Segmented, Switch } from "@/components/ui/controls";
import { EmptyState } from "@/components/ui/feedback";
import { SKILLS } from "@/lib/sat/skills";
import { parsePracticeOptions, practiceQuery, type PracticeOptions } from "@/lib/sat/practice-options";
import { FilterField } from "./parts";
import { QuestionPlayer, type PlayerQuestion } from "./question-player";

const preference = "caliber:practice-options";
const track = "flex h-11 w-full rounded-full md:h-10 [&>button]:rounded-full [&>button]:px-1 [&>button>span]:rounded-full";
const row = "grid gap-2 sm:grid-cols-[140px_minmax(0,1fr)] sm:items-center";
const label = "text-sm font-medium text-ink";

function toggle<T>(values: T[], item: T) {
  return values.includes(item) ? values.filter((v) => v !== item) : [...values, item];
}

function MatchCount({ query }: { query: string }) {
  const [matches, setMatches] = React.useState<number | null | undefined>(undefined);
  React.useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const r = await fetch(`/api/sat/questions?matches=1&${query}`, { signal: controller.signal });
        if (!r.ok) throw new Error("count");
        const data = await r.json();
        if (!controller.signal.aborted) setMatches(data.matches);
      } catch {
        if (!controller.signal.aborted) setMatches(null);
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);
  if (matches === null) return "Count unavailable";
  if (matches === undefined) return "Finding questions…";
  if (!matches) return "No questions match";
  return matches === 1 ? "1 question matches" : `${matches.toLocaleString("en-US")} questions match`;
}

export function PracticeClient({ initial, restore, setup }: { initial: PracticeOptions; restore: boolean; setup: boolean }) {
  const [options, setOptions] = React.useState(initial);
  const [ready, setReady] = React.useState(false);
  const [playing, setPlaying] = React.useState(!setup && initial.skills.length > 0);
  const { skills, section, difficulty, status, source: bankSource, count: setSize, excludeBluebook } = options;
  const available = SKILLS.filter((s) => section === "mixed" || section === s.section);
  const selected = available.filter((s) => skills.includes(s.slug));
  const query = practiceQuery(options);
  // Existing skill links launch directly. A refresh while choosing topics must keep the form open.
  if (skills.length && !playing) query.set("setup", "1");
  const url = query.toString();
  query.delete("setup");
  if (section !== "mixed") query.set("skills", (selected.length ? selected : available).map((s) => s.slug).join(","));
  query.delete("section");
  query.delete("count");
  const filters = query.toString();
  const filtered = !!filters;
  function update(patch: Partial<PracticeOptions>) {
    setOptions((prev) => ({ ...prev, ...patch }));
  }
  function clear() {
    setOptions(parsePracticeOptions({}));
  }

  React.useEffect(() => {
    if (restore) {
      try {
        const saved = localStorage.getItem(preference);
        if (saved) setOptions(parsePracticeOptions(Object.fromEntries(new URLSearchParams(saved))));
      } catch {
        /* Browser storage can be unavailable. */
      }
    }
    setReady(true);
  }, [restore]);

  React.useEffect(() => {
    if (!ready) return;
    const next = location.pathname + (url ? "?" + url : "") + location.hash;
    if (next !== location.pathname + location.search + location.hash) window.history.replaceState(null, "", next);
    if (!playing) {
      try {
        localStorage.setItem(preference, url);
      } catch {
        /* Keep practicing without storage. */
      }
    }
  }, [ready, url, playing]);

  const source = React.useCallback(async () => {
    const r = await fetch(`/api/sat/questions?count=${setSize}&${filters}`);
    const d = await r.json().catch(() => ({}));
    if (r.status === 402) return { questions: [] as PlayerQuestion[], limited: true };
    if (!r.ok) throw new Error("load");
    return { questions: d.questions as PlayerQuestion[] };
  }, [setSize, filters]);

  // PRAC-02: unmount the setup form while the Focus player is active so only one layer is in the DOM.
  if (playing) {
    return (
      <QuestionPlayer
        key={`${skills.join(",") || "all"}-${bankSource}-${difficulty.join(",") || "any"}-${status}-${excludeBluebook ? "nobb" : "allbb"}-${setSize}`}
        mode="PRACTICE"
        layout="focus"
        onExit={() => setPlaying(false)}
        source={source}
        onEmpty={
          <div className="rounded-[12px] bg-white shadow-[0_0_0_1px_var(--border)]">
            <EmptyState
              art="search"
              title="No questions match"
              line={
                status === "missed" ? "You haven't missed any of these yet." : "Try another skill or level, or clear the filters."
              }
              action={
                filtered ? (
                  <Button
                    variant="secondary"
                    onClick={() => {
                      clear();
                      setPlaying(false);
                    }}
                  >
                    Clear filters
                  </Button>
                ) : (
                  <Button asChild variant="secondary">
                    <Link href="/sat/bank">Open the question bank</Link>
                  </Button>
                )
              }
            />
          </div>
        }
      />
    );
  }
  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-labelledby="setup-title"
        className="max-w-[640px] overflow-hidden rounded-[20px] border border-line bg-surface"
      >
        <div className="relative isolate flex min-h-20 items-center overflow-hidden bg-surface-2 px-4 sm:px-6">
          <h2 id="setup-title" className="text-xl font-semibold tracking-tight">
            Customize
          </h2>
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute -right-3 -bottom-2 -z-10 w-32 sm:w-44"
            viewBox="0 0 172 100"
            fill="none"
          >
            <defs>
              <linearGradient id="paper-fold" x2=".8" y2="1">
                <stop stopColor="var(--surface)" />
                <stop offset="1" stopColor="var(--line)" />
              </linearGradient>
            </defs>
            <g transform="rotate(-9 88 60)">
              <rect x="28" y="19" width="92" height="100" rx="8" fill="var(--ink)" opacity=".1" />
              <rect x="30" y="15" width="92" height="100" rx="8" fill="url(#paper-fold)" stroke="var(--line)" />
              {[0, 1, 2].map((i) => (
                <g key={i} transform={`translate(48 ${36 + i * 22})`}>
                  <path d="M-6 0h5" stroke="var(--ink-muted)" strokeWidth="2" />
                  {[0, 1, 2, 3].map((j) => (
                    <circle key={j} cx={10 + 14 * j} r="4" stroke="var(--ink-2)" fill={j === 2 - i ? "var(--ink)" : "none"} />
                  ))}
                </g>
              ))}
            </g>
            <g transform="translate(139 22) rotate(34)">
              <path d="M-7 12h14v61L0 89l-7-16Z" fill="var(--ink)" opacity=".1" transform="translate(3 3)" />
              <rect x="-7" width="14" height="75" rx="4" fill="var(--brand)" />
              <path d="M-7 73h14L0 89Z" fill="var(--brand-tint)" />
              <path d="M-3 82h6L0 89ZM-7 9H7v6H-7Z" fill="var(--ink)" />
              <path d="M-4 16v56" stroke="var(--surface)" strokeWidth="3" opacity=".4" />
              <path d="M5 16v56" stroke="var(--brand-deep)" strokeWidth="3" />
            </g>
          </svg>
        </div>
        <div className="space-y-4 p-4 sm:p-6">
          <div className={row}>
            <span className={label}>Section</span>
            <Segmented
              label="Section"
              className={track + " [&>button:nth-child(2)]:flex-[2.4]"}
              value={section}
              onChange={(section) => update({ section, skills: [] })}
              options={[
                { value: "mixed", label: "Mixed" },
                { value: "RW", label: <span className="leading-tight whitespace-normal">Reading and Writing</span> },
                { value: "MATH", label: "Math" },
              ]}
            />
          </div>
          <details className="group">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-xl border border-line px-3 text-sm hover:bg-surface-2 [&::-webkit-details-marker]:hidden">
              <span className={label}>Topics</span>
              <span className="min-w-0 truncate text-ink-2">
                {selected.length === 0 ? "All topics" : selected.length === 1 ? selected[0].name : selected.length + " selected"}
              </span>
              <span className="text-action group-open:hidden">Choose</span>
              <span className="hidden text-action group-open:block">Done</span>
            </summary>
            <div className="grid gap-x-4 pt-2 sm:grid-cols-2">
              {available.map((s) => (
                <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm" key={s.slug}>
                  <input
                    className="size-4 shrink-0 accent-ink"
                    type="checkbox"
                    checked={skills.includes(s.slug)}
                    onChange={() => update({ skills: toggle(skills, s.slug) })}
                  />
                  {s.name}
                </label>
              ))}
            </div>
          </details>
          <div className={row}>
            <span className={label}>Difficulty</span>
            <div className="flex min-h-11 flex-wrap items-center gap-1.5" role="group" aria-label="Difficulty">
              {["Easy", "Medium", "Hard"].map((name, i) => (
                <Chip
                  key={name}
                  pressed={difficulty.includes(i + 1)}
                  onPressedChange={() => update({ difficulty: toggle(difficulty, i + 1) })}
                >
                  {name}
                </Chip>
              ))}
            </div>
          </div>
          <div className={row}>
            <span className={label}>Status</span>
            <Segmented
              label="Status"
              className={track}
              value={status}
              onChange={(status) => update({ status })}
              options={[
                { value: "all", label: "All" },
                { value: "unseen", label: "Unseen" },
                { value: "missed", label: "Missed" },
              ]}
            />
          </div>
          <div className={row}>
            <span className={label}>Questions</span>
            <Segmented
              label="Number of questions"
              className={track}
              value={setSize}
              onChange={(count) => update({ count })}
              options={[
                { value: "5", label: "5" },
                { value: "10", label: "10" },
                { value: "20", label: "20" },
                { value: "50", label: "50" },
              ]}
            />
          </div>
          <div className="grid items-center gap-3 border-t border-line pt-4 sm:grid-cols-[180px_1fr] sm:gap-6">
            <FilterField id="f-source" label="Source">
              <NativeSelect
                id="f-source"
                value={bankSource}
                onChange={(e) => update({ source: e.target.value as PracticeOptions["source"] })}
              >
                <option value="all">All sources</option>
                <option value="cb">Official bank</option>
                <option value="caliber">Caliber Original</option>
              </NativeSelect>
            </FilterField>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-medium">
              <Switch checked={excludeBluebook} onCheckedChange={(excludeBluebook) => update({ excludeBluebook })} />
              Skip Bluebook test questions
            </label>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line p-4 sm:px-6">
          <span role="status" className="text-sm text-ink-2">
            {ready && <MatchCount key={filters} query={filters} />}
          </span>
          {url && (
            <Button variant="ghost" className="px-2" onClick={clear}>
              Reset
            </Button>
          )}
          <Button
            size="lg"
            disabled={!ready}
            aria-label="Start practice"
            onClick={() => setPlaying(true)}
            className="w-full sm:w-auto sm:min-w-36"
          >
            Start
          </Button>
        </div>
      </section>
    </MotionConfig>
  );
}

export function ReviewClient() {
  const source = React.useCallback(async () => {
    const r = await fetch("/api/sat/review");
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error("load");
    return { questions: (d.queue as { question: PlayerQuestion }[]).map((x) => x.question) };
  }, []);
  return (
    <QuestionPlayer
      mode="REVIEW"
      source={source}
      onEmpty={
        <div className="rounded-[12px] bg-white shadow-[0_0_0_1px_var(--border)]" data-testid="review-empty">
          <EmptyState
            art="done"
            title="Nothing to review right now"
            line="Missed questions come back after 1, 3, 7 and 21 days, so they stick."
            action={
              <Button asChild variant="secondary">
                <Link href="/sat/practice">Practice a few</Link>
              </Button>
            }
          />
        </div>
      }
    />
  );
}
