"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { BankSource, BankStatus } from "@/lib/sat/qb-structure";
import { SKILLS } from "@/lib/sat/skills";
import { QuestionPlayer, type PlayerQuestion } from "./question-player";

export function PracticeClient({
  initialSkill,
  initialSource = "all",
  initialDifficulty = null,
  initialStatus = "all",
  initialExcludeBluebook = false,
}: {
  initialSkill: string | null;
  initialSource?: BankSource;
  initialDifficulty?: number | null;
  initialStatus?: BankStatus;
  initialExcludeBluebook?: boolean;
}) {
  const [skill, setSkill] = React.useState<string | null>(initialSkill);
  const [bankSource, setBankSource] = React.useState<BankSource>(initialSource);
  const [difficulty, setDifficulty] = React.useState<number | null>(initialDifficulty);
  const [status, setStatus] = React.useState<BankStatus>(initialStatus);
  const [excludeBluebook, setExcludeBluebook] = React.useState<boolean>(initialExcludeBluebook);

  const source = React.useCallback(async () => {
    const qs = new URLSearchParams({ count: "5" });
    if (skill) qs.set("skill", skill);
    if (bankSource !== "all") qs.set("source", bankSource);
    if (difficulty) qs.set("difficulty", String(difficulty));
    if (status !== "all") qs.set("status", status);
    if (excludeBluebook) qs.set("excludeBluebook", "1");
    const r = await fetch(`/api/sat/questions?${qs.toString()}`);
    const d = await r.json().catch(() => ({}));
    if (r.status === 402) return { questions: [] as PlayerQuestion[], limited: true };
    if (!r.ok) throw new Error("load");
    return { questions: d.questions as PlayerQuestion[] };
  }, [skill, bankSource, difficulty, status, excludeBluebook]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Source and difficulty">
        {(["all", "cb", "caliber"] as const).map((s) => (
          <Button key={s} variant={bankSource === s ? "default" : "secondary"} onClick={() => setBankSource(s)} aria-pressed={bankSource === s}>
            {s === "all" ? "All sources" : s === "cb" ? "Official CB" : "Caliber Original"}
          </Button>
        ))}
        {([null, 1, 2, 3] as const).map((d) => (
          <Button key={String(d)} variant={difficulty === d ? "default" : "secondary"} onClick={() => setDifficulty(d)} aria-pressed={difficulty === d}>
            {d === null ? "Any level" : d === 1 ? "Easy" : d === 2 ? "Medium" : "Hard"}
          </Button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Status and Bluebook filter">
        {(["all", "unseen", "missed"] as const).map((st) => (
          <Button
            key={st}
            variant={status === st ? "default" : "secondary"}
            onClick={() => setStatus(st)}
            aria-pressed={status === st}
          >
            {st === "all" ? "All status" : st === "unseen" ? "Unseen" : "Missed"}
          </Button>
        ))}
        <Button
          variant={excludeBluebook ? "default" : "secondary"}
          onClick={() => setExcludeBluebook((v) => !v)}
          aria-pressed={excludeBluebook}
        >
          Exclude active Bluebook
        </Button>
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Choose a skill">
        <Button variant={skill === null ? "default" : "secondary"} onClick={() => setSkill(null)} aria-pressed={skill === null}>All skills</Button>
        {SKILLS.map((s) => (
          <Button key={s.slug} variant={skill === s.slug ? "default" : "secondary"} onClick={() => setSkill(s.slug)} aria-pressed={skill === s.slug}>
            {s.name}
          </Button>
        ))}
      </div>
      <QuestionPlayer
        key={`${skill ?? "all"}-${bankSource}-${difficulty ?? "any"}-${status}-${excludeBluebook ? "nobb" : "allbb"}`}
        mode="PRACTICE"
        source={source}
        onEmpty={<p className="text-sm text-muted-foreground">No questions here yet. <Link href="/sat/bank" className="underline">Back to Question Bank</Link></p>}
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
        <p className="rounded-xl bg-subtle p-4 text-sm" data-testid="review-empty">
          Nothing to review right now. Missed questions come back after 1, 3, 7 and 21 days.
        </p>
      }
    />
  );
}
