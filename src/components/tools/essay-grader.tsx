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
import { PLATFORM_NOT_AFFILIATED, PlatformLogo, PlatformLogoChoice } from "@/components/essays/platform-logo";

type Source = PlatformId | "COLLEGES";

export function EssayGrader({ isSignedIn }: { isSignedIn: boolean }) {
  const [content, setContent] = React.useState("");
  const [type, setType] = React.useState<EssayType>("Personal Statement");
  const [limitRaw, setLimitRaw] = React.useState("650");
  const limit = /^\d{2,4}$/.test(limitRaw.trim()) ? Number(limitRaw) : null;
  const words = countWords(content);
  const [promptKey, setPromptKey] = React.useState("");
  const [source, setSource] = React.useState<Source | null>(null);
  const groups = source && source !== "COLLEGES" ? PLATFORM_GROUPS.filter((g) => g.id === source) : source ? [] : PLATFORM_GROUPS;
  const colleges = source === null || source === "COLLEGES" ? COLLEGE_SUPPLEMENTS : [];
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
        lede="Paste a draft and get a score out of 100 in six parts, with a question for each part to work on."
        facts={["Score out of 100", "Common App and college prompts", "Your draft stays in this browser"]}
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
          <div className="space-y-1.5">
            <PlatformLogoChoice<Source>
              label="Where the prompt is from"
              value={source}
              onChange={(v) => {
                setSource(v);
                setPromptKey("");
              }}
              options={[
                ...PLATFORM_GROUPS.map((g) => ({ value: g.id as Source, platform: g.id, text: g.name })),
                { value: "COLLEGES" as Source, text: "College supplements" },
              ]}
            />
            <Label htmlFor="grader-prompt" className="pt-1">Prompt</Label>
            <NativeSelect id="grader-prompt" value={promptKey} onChange={(e) => pickPrompt(e.target.value)}>
              <option value="">Pick a prompt (optional)</option>
              {groups.map((g) => (
                <optgroup key={g.id} label={g.name}>
                  {g.prompts.map((p) => (
                    <option key={p.key} value={p.key}>
                      {p.title}
                    </option>
                  ))}
                </optgroup>
              ))}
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
              <div className="flex items-start gap-3 rounded-xl bg-subtle p-3.5">
                {picked.group.kind === "platform" ? <PlatformLogo id={picked.group.id} size="sm" className="mt-0.5" /> : null}
                <p className="text-sm text-ink-2" data-testid="grader-prompt-text">
                  {picked.group.kind === "college" ? <span className="font-medium text-ink">{picked.group.name}: </span> : null}
                  {picked.prompt}
                </p>
              </div>
            ) : null}
            <p className="text-caption text-muted-foreground">{PLATFORM_NOT_AFFILIATED}</p>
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
              placeholder="Paste your draft here. 40 words or more gives a score."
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
            Feedback only. Caliber never writes or rewrites your essay, and your draft stays in this browser.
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
