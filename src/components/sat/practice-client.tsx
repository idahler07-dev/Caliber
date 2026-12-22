"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { NativeSelect, Switch } from "@/components/ui/controls";
import { EmptyState } from "@/components/ui/feedback";
import { Play } from "@/components/ui/icons";

import type { BankSource, BankStatus } from "@/lib/sat/qb-structure";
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
    const qs = new URLSearchParams({ count: "5" });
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
  }, [skills, bankSource, difficulty, status, excludeBluebook]);

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      {/* One quiet filter row: selects for the lists, a switch for on and off */}
      <section
        aria-label="Choose questions"
        className="@container grid grid-cols-2 gap-x-3 gap-y-3 rounded-[20px] border bg-surface p-4 md:p-6"
      >
        <div className="col-span-2 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1 border-b border-line-subtle pb-4">
          <h2 className="text-lg font-semibold">5 questions</h2>
          <p className="text-sm text-ink-2">Timed practice</p>
        </div>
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
        <FilterField id="f-level" label="Level" className="col-span-1">
          <NativeSelect id="f-level" className="@max-[255px]:pl-2 @max-[255px]:pr-7" value={difficulty.length > 1 ? "__many" : (difficulty[0] ?? "")} onChange={(e) => setDifficulty(e.target.value && e.target.value !== "__many" ? [Number(e.target.value)] : [])}>
            <option value="">Any</option>
            {difficulty.length > 1 ? <option value="__many">{difficulty.length} levels chosen</option> : null}
            <option value="1">Easy</option>
            <option value="2">Medium</option>
            <option value="3">Hard</option>
          </NativeSelect>
        </FilterField>
        <FilterField id="f-status" label="History" className="col-span-1">
          <NativeSelect id="f-status" className="@max-[255px]:pl-2 @max-[255px]:pr-7" value={status} onChange={(e) => setStatus(e.target.value as BankStatus)}>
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
        <p className="col-span-2 -mt-2 text-sm text-ink-muted">Choose College Board questions, Caliber originals or both.</p>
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

        <Button size="lg" onClick={() => setPlaying(true)} className="col-span-2 w-full">
          <Play filled aria-hidden="true" />
          Start practice
        </Button>

      </section>

      {playing ? (
        <QuestionPlayer
          key={`${skills.join(",") || "all"}-${bankSource}-${difficulty.join(",") || "any"}-${status}-${excludeBluebook ? "nobb" : "allbb"}`}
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
                    <Button variant="secondary" onClick={clear}>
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
      ) : null}
    </div>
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
