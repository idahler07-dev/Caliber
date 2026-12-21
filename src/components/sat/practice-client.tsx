"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { NativeSelect, Switch } from "@/components/ui/controls";
import { EmptyState } from "@/components/ui/feedback";
import { Sheet } from "@/components/ui/overlays";
import { ArrowLeft, Sliders } from "@/components/ui/icons";

import type { BankSource, BankStatus } from "@/lib/sat/qb-structure";
import { SKILLS } from "@/lib/sat/skills";
import { FilterField } from "./parts";
import { QuestionPlayer, type PlayerQuestion } from "./question-player";

type Filters = {
  skills: string[];
  bankSource: BankSource;
  difficulty: number[];
  status: BankStatus;
  excludeBluebook: boolean;
};

const defaults: Filters = { skills: [], bankSource: "all", difficulty: [], status: "all", excludeBluebook: false };
const levels = ["Easy", "Medium", "Hard"];
const sources = { all: "All banks", cb: "College Board", caliber: "Caliber" };

function toggle<T>(values: T[], value: T) {
  return values.includes(value) ? values.filter((v) => v !== value) : [...values, value];
}

function FilterEditor({ current, apply }: { current: Filters; apply: (filters: Filters) => void }) {
  const [open, setOpen] = React.useState(false);
  const [draft, setDraft] = React.useState(current);
  const { skills, difficulty, bankSource, status, excludeBluebook } = current;
  function applyDraft() {
    const sameSelection = <T,>(a: T[], b: T[]) => a.length === b.length && a.every((value) => b.includes(value));
    if (draft.bankSource !== bankSource || draft.status !== status || draft.excludeBluebook !== excludeBluebook ||
      !sameSelection(skills, draft.skills) || !sameSelection(difficulty, draft.difficulty)) {
      apply(draft);
    }
    setOpen(false);
  }

  const summary = [
    sources[bankSource],
    skills.length === 1 ? SKILLS.find((s) => s.slug === skills[0])?.name : skills.length ? `${skills.length} skills` : "All skills",
    difficulty.length ? difficulty.map((n) => levels[n - 1]).join(" + ") : "Mixed",
    status === "missed" ? "Missed" : status === "unseen" ? "Unseen" : "",
    excludeBluebook && "No Bluebook",
  ].filter(Boolean).join(" · ");

  return (
    <>
      <div className="flex min-h-14 items-center gap-3">
        <Link href="/sat/bank" aria-label="Back to question bank" className="grid size-11 shrink-0 place-items-center rounded-full border border-line text-ink hover:bg-surface-2">
          <ArrowLeft className="size-5" aria-hidden="true" />
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="text-lg font-semibold tracking-tight text-ink">Focus practice</h1>
          <p className="truncate text-[13px] text-ink-muted" title={summary}>{summary}</p>
        </div>
        <Button variant="secondary" className="min-h-11" aria-haspopup="dialog" onClick={() => { setDraft(current); setOpen(true); }}>
          <Sliders aria-hidden="true" /> Filters
        </Button>
      </div>
      <Sheet
        open={open}
        onOpenChange={setOpen}
        title="Practice filters"
        description="Leave skills or levels blank to include all. Changing filters starts a new set."
        footer={
          <>
            <Button variant="ghost" onClick={() => setDraft(defaults)}>Reset</Button>
            <Button onClick={applyDraft}>Apply filters</Button>
          </>
        }
      >
        <div className="space-y-5">
          <FilterField id="f-source" label="Question bank">
            <NativeSelect id="f-source" value={draft.bankSource} onChange={(e) => setDraft({ ...draft, bankSource: e.target.value as BankSource })}>
              {Object.entries(sources).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
            </NativeSelect>
          </FilterField>
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Level</legend>
            <div className="flex gap-2">
              {levels.map((level, i) => (
                <button key={level} type="button" aria-pressed={draft.difficulty.includes(i + 1)}
                  onClick={() => setDraft({ ...draft, difficulty: toggle(draft.difficulty, i + 1) })}
                  className="min-h-11 flex-1 rounded-full border border-line text-sm font-medium hover:border-ink aria-pressed:bg-ink aria-pressed:text-white">
                  {level}
                </button>
              ))}
            </div>
          </fieldset>
          <FilterField id="f-status" label="Questions">
            <NativeSelect id="f-status" value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value as BankStatus })}>
              <option value="all">All</option>
              <option value="unseen">Not seen yet</option>
              <option value="missed">Missed before</option>
            </NativeSelect>
          </FilterField>
          <label className="flex min-h-11 items-center gap-3 text-sm">
            <Switch checked={draft.excludeBluebook} onCheckedChange={(excludeBluebook) => setDraft({ ...draft, excludeBluebook })} />
            Skip Bluebook test questions
          </label>
          {(["RW", "MATH"] as const).map((section) => (
            <fieldset key={section}>
              <legend className="pb-1 font-semibold">{section === "RW" ? "Reading and Writing" : "Math"}</legend>
              {SKILLS.filter((s) => s.section === section).map(({ slug, name }) => (
                <label key={slug} className="flex min-h-11 cursor-pointer items-center gap-3 border-t border-line text-sm">
                  <input type="checkbox" className="size-4 accent-ink" checked={draft.skills.includes(slug)}
                    onChange={() => setDraft({ ...draft, skills: toggle(draft.skills, slug) })} />
                  {name}
                </label>
              ))}
            </fieldset>
          ))}
        </div>
      </Sheet>
    </>
  );
}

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
  const [filters, setFilters] = React.useState<Filters>({
    skills: initialSkills,
    bankSource: initialSource,
    difficulty: initialDifficulty,
    status: initialStatus,
    excludeBluebook: initialExcludeBluebook,
  });
  const { skills, bankSource, difficulty, status, excludeBluebook } = filters;
  const filtered = skills.length > 0 || bankSource !== "all" || difficulty.length > 0 || status !== "all" || excludeBluebook;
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
    <div className="mx-auto max-w-[770px] space-y-3 pt-2 md:space-y-5 md:pt-5 lg:has-[.focus-split]:max-w-none">
      <FilterEditor current={filters} apply={setFilters} />
      <QuestionPlayer
        key={`${skills.join(",") || "all"}-${bankSource}-${difficulty.join(",") || "any"}-${status}-${excludeBluebook ? "nobb" : "allbb"}`}
        mode="PRACTICE"
        source={source}
        onEmpty={
          <div className="rounded-[12px] bg-white shadow-[0_0_0_1px_var(--border)]">
            <EmptyState
              art="search"
              title="No questions match"
              line={status === "missed" ? "You haven't missed any of these yet." : "Try another skill or level, or clear the filters."}
              action={
                filtered ? (
                  <Button variant="secondary" onClick={() => setFilters(defaults)}>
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
