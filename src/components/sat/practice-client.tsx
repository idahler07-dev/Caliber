"use client";

import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SKILLS } from "@/lib/sat/skills";
import { QuestionPlayer, type PlayerQuestion } from "./question-player";

export function PracticeClient({ initialSkill }: { initialSkill: string | null }) {
  const [skill, setSkill] = React.useState<string | null>(initialSkill);
  const source = React.useCallback(async () => {
    const r = await fetch(`/api/sat/questions?count=5${skill ? `&skill=${skill}` : ""}`);
    const d = await r.json().catch(() => ({}));
    if (r.status === 402) return { questions: [] as PlayerQuestion[], limited: true };
    if (!r.ok) throw new Error("load");
    return { questions: d.questions as PlayerQuestion[] };
  }, [skill]);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Choose a skill">
        <Button variant={skill === null ? "default" : "secondary"} onClick={() => setSkill(null)}>All skills</Button>
        {SKILLS.map((s) => (
          <Button key={s.slug} variant={skill === s.slug ? "default" : "secondary"} onClick={() => setSkill(s.slug)} aria-pressed={skill === s.slug}>
            {s.name}
          </Button>
        ))}
      </div>
      <QuestionPlayer
        key={skill ?? "all"}
        mode="PRACTICE"
        source={source}
        onEmpty={<p className="text-sm text-muted-foreground">No questions here yet. <Link href="/sat" className="underline">Back to SAT</Link></p>}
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
