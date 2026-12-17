"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Card, Input, Label, NativeSelect, Textarea } from "@/components/ui/controls";
import { ToolHero } from "@/components/tools/tool-hero";
import { RubricCard } from "@/components/essays/rubric-card";
import type { EssayType } from "@/lib/essays/feedback";
import { countWords } from "@/lib/essays/text";
import { COLLEGE_SUPPLEMENTS, PLATFORM_GROUPS, findLibraryPrompt, type PlatformId } from "@/lib/essays/library";
import { PLATFORM_NOT_AFFILIATED, PlatformLogo } from "@/components/essays/platform-logo";
import { cn } from "@/lib/utils";

type Source = PlatformId | "COLLEGES";

const SHORT: Partial<Record<PlatformId, string>> = { COALITION: "Coalition", UC: "UC" };
const SOURCES: { value: Source; text: string }[] = [
  ...PLATFORM_GROUPS.map((g) => ({ value: g.id as Source, text: SHORT[g.id] ?? g.name })),
  { value: "COLLEGES", text: "Colleges" },
];

export function EssayGrader({ isSignedIn }: { isSignedIn: boolean }) {
  const [content, setContent] = React.useState("");
  const [type, setType] = React.useState<EssayType>("Personal Statement");
  const [limitRaw, setLimitRaw] = React.useState("650");
  const limit = /^\d{2,4}$/.test(limitRaw.trim()) ? Number(limitRaw) : null;
  const words = countWords(content);
  const [promptKey, setPromptKey] = React.useState("");
  const [source, setSource] = React.useState<Source>("COMMON_APP");
  const groups = PLATFORM_GROUPS.filter((g) => g.id === source);
  const colleges = source === "COLLEGES" ? COLLEGE_SUPPLEMENTS : [];
  const picked = promptKey ? findLibraryPrompt(promptKey) : undefined;

  function pickPrompt(key: string) {
    setPromptKey(key);
    const p = key ? findLibraryPrompt(key) : undefined;
    if (!p) return;
    setType(p.essayType);
    setLimitRaw(p.wordLimit ? String(p.wordLimit) : "");
  }

  return (
    <div className="space-y-8 pb-6">
      <ToolHero
        signedIn={isSignedIn}
        title="Essay grader"
        lede="Paste a draft. Get a score out of 100 in six parts and one question to improve each."
        facts={["Common App, UC and college prompts", "Never rewrites your words", "Stays in your browser"]}
        aside={
          <Button asChild variant="secondary" className="min-h-11 px-4">
            <Link href={isSignedIn ? "/essays" : "/sign-in?next=%2Fessays"}>
              Write in Caliber
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <Card className="gap-4 p-6">
          <div className="space-y-3">
            <div className="flex items-baseline justify-between gap-3">
              <Label htmlFor="grader-prompt">Prompt</Label>
              <span className="text-caption text-muted-foreground">Optional</span>
            </div>
            <div role="group" aria-label="Application" className="flex gap-1 overflow-x-auto rounded-[12px] bg-subtle p-1">
              {SOURCES.map((o) => {
                const on = source === o.value;
                return (
                  <button
                    key={o.value}
                    type="button"
                    aria-pressed={on}
                    onClick={() => {
                      setSource(o.value);
                      setPromptKey("");
                    }}
                    className={cn(
                      "h-9 shrink-0 cursor-pointer rounded-[9px] px-3.5 text-label font-medium whitespace-nowrap text-ink-2 outline-2 outline-offset-1 outline-transparent transition-colors duration-150 hover:text-ink focus-visible:outline-ring",
                      on && "bg-white text-ink shadow-[0_0_0_1px_var(--border),var(--sh-xs)]",
                    )}
                  >
                    {o.text}
                  </button>
                );
              })}
            </div>
            <NativeSelect id="grader-prompt" value={promptKey} onChange={(e) => pickPrompt(e.target.value)}>
              <option value="">{source === "COLLEGES" ? "Choose a college prompt" : `Choose a ${SOURCES.find((o) => o.value === source)?.text} prompt`}</option>
              {groups.map((g) =>
                g.prompts.map((p) => (
                  <option key={p.key} value={p.key}>
                    {p.title}
                  </option>
                )),
              )}
              {colleges.map((c) => (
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
              <div className="rounded-[14px] bg-subtle p-4">
                {picked.group.kind === "platform" ? (
                  <PlatformLogo id={picked.group.id} size="sm" />
                ) : (
                  <div className="text-label font-semibold text-ink">{picked.group.name}</div>
                )}
                <p className="mt-2 text-sm leading-relaxed text-ink-2" data-testid="grader-prompt-text">
                  {picked.prompt}
                </p>
                {picked.group.kind === "platform" ? <p className="mt-3 text-caption text-muted-foreground">{PLATFORM_NOT_AFFILIATED}</p> : null}
              </div>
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
              placeholder="Paste your draft. Scoring starts at 40 words."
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
          <p className="border-t pt-4 text-caption text-muted-foreground">
            Feedback only. Caliber never writes or rewrites your essay.
          </p>
        </Card>

        <RubricCard
          content={content}
          wordLimit={limit}
          essayType={type}
          onTypeChange={setType}
          defaultOpen
          idPrefix="grader"
          className="lg:sticky lg:top-28"
        />
      </div>
    </div>
  );
}
