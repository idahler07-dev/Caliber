"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Info } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Card, Input, Label, NativeSelect, Textarea } from "@/components/ui/controls";
import { PageHeader } from "@/components/ui/layout";
import { RubricCard } from "@/components/essays/rubric-card";
import type { EssayType } from "@/lib/essays/feedback";
import { countWords } from "@/lib/essays/text";
import { COLLEGE_SUPPLEMENTS, PLATFORM_GROUPS, findLibraryPrompt } from "@/lib/essays/library";

export function EssayGrader({ isSignedIn }: { isSignedIn: boolean }) {
  const [content, setContent] = React.useState("");
  const [type, setType] = React.useState<EssayType>("Personal Statement");
  const [limitRaw, setLimitRaw] = React.useState("650");
  const limit = /^\d{2,4}$/.test(limitRaw.trim()) ? Number(limitRaw) : null;
  const words = countWords(content);
  const [promptKey, setPromptKey] = React.useState("");
  const picked = promptKey ? findLibraryPrompt(promptKey) : undefined;

  function pickPrompt(key: string) {
    setPromptKey(key);
    const p = key ? findLibraryPrompt(key) : undefined;
    if (!p) return;
    setType(p.essayType);
    setLimitRaw(p.wordLimit ? String(p.wordLimit) : "");
  }

  return (
    <div className="space-y-8 py-6">
      <PageHeader
        kicker="Free admissions tool"
        title="College essay rubric grader"
        lede="Paste a draft to see a 0 to 100 score in six parts and what to work on next."
        aside={
          <Button asChild className="min-h-11 px-4">
            <Link href={isSignedIn ? "/essays" : "/sign-in?next=%2Fessays"}>
              Write in Caliber
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <Card className="gap-4 p-6">
          <div className="space-y-1.5">
            <Label htmlFor="grader-prompt">Prompt (optional)</Label>
            <NativeSelect id="grader-prompt" value={promptKey} onChange={(e) => pickPrompt(e.target.value)}>
              <option value="">No prompt picked</option>
              {PLATFORM_GROUPS.map((g) => (
                <optgroup key={g.id} label={g.name}>
                  {g.prompts.map((p) => (
                    <option key={p.key} value={p.key}>
                      {p.title}
                    </option>
                  ))}
                </optgroup>
              ))}
              {COLLEGE_SUPPLEMENTS.map((c) => (
                <optgroup key={c.id} label={c.shortName ?? c.name}>
                  {c.sections.flatMap((sec) => sec.prompts).map((p) => (
                    <option key={p.key} value={p.key}>
                      {p.title}
                    </option>
                  ))}
                </optgroup>
              ))}
            </NativeSelect>
            {picked ? (
              <p className="text-sm text-muted-foreground" data-testid="grader-prompt-text">
                {picked.prompt}
              </p>
            ) : null}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="grader-text">Your draft</Label>
            <Textarea
              id="grader-text"
              value={content}
              maxLength={20000}
              spellCheck
              onChange={(e) => setContent(e.target.value)}
              className="min-h-[320px] resize-y text-base leading-relaxed"
              placeholder="Paste or type your essay in your own words."
            />
          </div>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="grader-limit">Word limit</Label>
              <Input
                id="grader-limit"
                inputMode="numeric"
                value={limitRaw}
                maxLength={4}
                onChange={(e) => setLimitRaw(e.target.value)}
                className="w-28 tabular-nums"
              />
            </div>
            <p className="text-sm font-medium text-ink tabular-nums" data-testid="grader-words" aria-live="polite">
              {words}
              {limit ? ` / ${limit}` : ""} words
            </p>
          </div>
          <div className="flex items-start gap-2 rounded-xl bg-subtle p-3.5 text-xs leading-relaxed text-ink-2">
            <Info className="mt-0.5 size-4 shrink-0 text-cal" aria-hidden="true" />
            <p>
              Feedback only. This grader scores and asks questions; it never writes or rewrites any part of your essay.
              Your text stays in this browser and is not saved or sent anywhere. The score is a guide from automatic
              checks, not how a college will read it.
            </p>
          </div>
        </Card>

        <RubricCard
          content={content}
          wordLimit={limit}
          essayType={type}
          onTypeChange={setType}
          defaultOpen
          idPrefix="grader"
        />
      </div>
    </div>
  );
}
