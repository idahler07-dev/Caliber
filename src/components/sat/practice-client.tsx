"use client";

import { SessionPanel } from "./session-panel";
import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { NativeSelect, Segmented, Switch } from "@/components/ui/controls";
import { EmptyState } from "@/components/ui/feedback";
import { Play } from "@/components/ui/icons";

import type { BankSource, BankStatus } from "@/lib/sat/qb-structure";
import { REVIEW_DAYS } from "@/lib/sat/engine";
import { SKILLS } from "@/lib/sat/skills";
import { FilterField } from "./parts";
import { QuestionPlayer, type PlayerQuestion } from "./question-player";

const RW = SKILLS.filter((s) => s.section === "RW");
const MATH = SKILLS.filter((s) => s.section === "MATH");

export function PracticeClient({
  initialSkills,
  initialSource = "all",
  initialDifficulty = [],
  initialStatus = "all",
  initialExcludeBluebook = false,
}: {
  initialSkills: string[];
  initialSource?: BankSource;
  initialDifficulty?: number[];
  initialStatus?: BankStatus;
  initialExcludeBluebook?: boolean;
}) {
  const [skills, setSkills] = React.useState<string[]>(initialSkills);
  const [bankSource, setBankSource] = React.useState<BankSource>(initialSource);
  const [difficulty, setDifficulty] = React.useState<number[]>(initialDifficulty);
  const [status, setStatus] = React.useState<BankStatus>(initialStatus);
  const [excludeBluebook, setExcludeBluebook] = React.useState<boolean>(initialExcludeBluebook);
  const [setSize, setSetSize] = React.useState<"5" | "10" | "20" | "50">("20");
  /* A link from a skill (Practice algebra, the week plan) opens the player at once; the plain page shows the setup first. */
  const [playing, setPlaying] = React.useState<boolean>(initialSkills.length > 0);

  const filtered = skills.length > 0 || bankSource !== "all" || difficulty.length > 0 || status !== "all" || excludeBluebook;
  function clear() {
    setSkills([]);
    setBankSource("all");
    setDifficulty([]);
    setStatus("all");
    setExcludeBluebook(false);
  }

  const source = React.useCallback(async () => {
    const qs = new URLSearchParams({ count: setSize });
    if (skills.length) qs.set("skills", skills.join(","));
    if (bankSource !== "all") qs.set("source", bankSource);
    if (difficulty.length) qs.set("difficulty", difficulty.join(","));
    if (status !== "all") qs.set("status", status);
    if (excludeBluebook) qs.set("excludeBluebook", "1");
    const r = await fetch(`/api/sat/questions?${qs.toString()}`);
    const d = await r.json().catch(() => ({}));
    if (r.status === 402) return { questions: [] as PlayerQuestion[], limited: true };
    if (!r.ok) throw new Error("load");
    return { questions: d.questions as PlayerQuestion[] };
  }, [setSize, skills, bankSource, difficulty, status, excludeBluebook]);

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
              line={status === "missed" ? "You haven't missed any of these yet." : "Try another skill or level, or clear the filters."}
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
    <SessionPanel
      title="Focus session"
      art="layers"
      description={<span className="tabular-nums">Up to {setSize} questions · {skills.length ? skills.length === 1 ? SKILLS.find((s) => s.slug === skills[0])?.name : `${skills.length} skills` : "All skills"}</span>}
    >
      <section aria-label="Choose questions" className="grid grid-cols-2 gap-3 sm:gap-4">
        <FilterField id="f-skill" label="Skill" className="col-span-2">
          <NativeSelect id="f-skill" value={skills.length > 1 ? "__many" : (skills[0] ?? "")} onChange={(e) => setSkills(e.target.value && e.target.value !== "__many" ? [e.target.value] : [])}>
            <option value="">All skills</option>
            {skills.length > 1 ? <option value="__many">{skills.length} skills chosen</option> : null}
            <optgroup label="Reading and Writing">
              {RW.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.name}
                </option>
              ))}
            </optgroup>
            <optgroup label="Math">
              {MATH.map((s) => (
                <option key={s.slug} value={s.slug}>
                  {s.name}
                </option>
              ))}
            </optgroup>
          </NativeSelect>
        </FilterField>
        <FilterField id="f-level" label="Level">
          <NativeSelect id="f-level" value={difficulty.length > 1 ? "__many" : (difficulty[0] ?? "")} onChange={(e) => setDifficulty(e.target.value && e.target.value !== "__many" ? [Number(e.target.value)] : [])}>
            <option value="">Any</option>
            {difficulty.length > 1 ? <option value="__many">{difficulty.length} levels chosen</option> : null}
            <option value="1">Easy</option>
            <option value="2">Medium</option>
            <option value="3">Hard</option>
          </NativeSelect>
        </FilterField>
        <FilterField id="f-status" label="Questions">
          <NativeSelect id="f-status" value={status} onChange={(e) => setStatus(e.target.value as BankStatus)}>
            <option value="all">All</option>
            <option value="unseen">Unseen</option>
            <option value="missed">Missed</option>
          </NativeSelect>
        </FilterField>
        <FilterField id="f-source" label="Source" className="col-span-2">
          <NativeSelect id="f-source" value={bankSource} onChange={(e) => setBankSource(e.target.value as BankSource)}>
            <option value="all">All sources</option>
            <option value="cb">Official bank</option>
            <option value="caliber">Caliber Original</option>
          </NativeSelect>
        </FilterField>
        <div className="col-span-2 flex flex-wrap items-center justify-between gap-3">
          <span className="text-label font-medium text-muted-foreground">Set length</span>
          <Segmented
            label="Number of questions"
            className="h-11 md:h-11 max-sm:w-full [&>button]:px-2"
            value={setSize}
            onChange={setSetSize}
            options={[
              { value: "5", label: "5" },
              { value: "10", label: "10" },
              { value: "20", label: "20" },
              { value: "50", label: "50" },
            ]}
          />
        </div>
        <div className="col-span-2 flex flex-wrap items-center justify-between gap-3 border-t pt-3">
          <label className="flex cursor-pointer items-center gap-3 text-sm text-ink">
            <Switch checked={excludeBluebook} onCheckedChange={setExcludeBluebook} aria-describedby="bb-line" />
            <span>
              <span className="block font-medium">Skip Bluebook test questions</span>
              <span id="bb-line" className="block text-label text-muted-foreground">
                Save them for full tests.
              </span>
            </span>
          </label>
          {filtered ? (
            <Button variant="ghost" size="sm" onClick={clear}>
              Clear filters
            </Button>
          ) : null}
        </div>
      </section>

      <div className="flex flex-wrap items-center mt-5 gap-x-4 gap-y-3">
        <Button size="lg" onClick={() => setPlaying(true)} className="w-full">
          <Play filled aria-hidden="true" />
          Start practice
        </Button>
      </div>
    </SessionPanel>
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
        <div data-testid="review-empty">
          <SessionPanel title="All caught up" art="marked" description="No questions are due for review right now.">
            <h3 className="font-semibold tracking-tight">Review schedule</h3>
            <p className="mt-2 text-sm text-ink-2">Each correct review gives you more time before the question returns.</p>
            <ol className="my-6 flex justify-between" aria-label="Intervals between reviews">
              {REVIEW_DAYS.map((days) => (
                <li className="relative flex flex-1 flex-col items-center gap-2 text-[13px] font-medium tabular-nums before:absolute before:inset-x-0 before:top-1.5 before:border-t before:border-line-strong first:before:left-1/2 last:before:right-1/2" key={days}>
                  <span className="relative size-3 rounded-full border-2 border-brand-deep bg-surface" />
                  {days} {days === 1 ? "day" : "days"}
                </li>
              ))}
            </ol>
            <Button asChild className="min-h-11 max-sm:w-full">
              <Link href="/sat/practice">Practice a few</Link>
            </Button>
          </SessionPanel>
        </div>
      }
    />
  );
}
