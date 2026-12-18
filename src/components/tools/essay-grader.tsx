"use client";

import * as React from "react";
import Link from "next/link";
import { DropdownMenu } from "radix-ui";
import { ArrowRight, Check, ChevronDown } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Card, Input, Label, NativeSelect, Textarea } from "@/components/ui/controls";
import { ToolHero } from "@/components/tools/tool-hero";
import { RubricCard } from "@/components/essays/rubric-card";
import type { EssayType } from "@/lib/essays/feedback";
import { countWords } from "@/lib/essays/text";
import { COLLEGE_SUPPLEMENTS, PLATFORM_GROUPS, findLibraryPrompt, type PlatformId } from "@/lib/essays/library";
import { PlatformLogo } from "@/components/essays/platform-logo";
import { cn } from "@/lib/utils";

type Source = PlatformId | "COLLEGES";

const SHORT: Partial<Record<PlatformId, string>> = { COALITION: "Coalition", UC: "UC" };
const SOURCES: { value: Source; text: string }[] = [
  ...PLATFORM_GROUPS.map((g) => ({ value: g.id as Source, text: SHORT[g.id] ?? g.name })),
  { value: "COLLEGES", text: "Supplements" },
];

/* The logo of an application, fitted inside a fixed box so every logo sits the same. */
function SourceMark({ value, big }: { value: Source; big?: boolean }) {
  if (value === "COLLEGES") {
    return <span className={cn("font-semibold tracking-[-0.01em] text-ink", big ? "text-title" : "text-body")}>Supplements</span>;
  }
  return (
    <span className={cn("flex items-center", big ? "h-10 w-40" : "h-7 w-28")}>
      <PlatformLogo id={value} decorative className="h-full max-h-full w-auto max-w-full object-contain object-left" />
    </span>
  );
}

/*
 * Which application the prompt comes from (Lumisource-style): the chosen one
 * as one large card with its logo; tapping it opens the list to switch.
 */
function SourcePicker({ value, onChange }: { value: Source; onChange: (v: Source) => void }) {
  const current = SOURCES.find((o) => o.value === value)!;
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        aria-label={`Application: ${current.text}`}
        className="group flex min-h-[76px] w-full cursor-pointer items-center justify-between gap-4 rounded-[18px] bg-white px-5 py-4 text-left shadow-[0_0_0_1px_var(--border),var(--sh-xs)] outline-2 outline-offset-2 outline-transparent transition-shadow duration-200 hover:shadow-[0_0_0_1px_rgba(23,23,23,.2),var(--sh-sm)] focus-visible:outline-ring data-[state=open]:shadow-[0_0_0_1.5px_var(--violet)]"
      >
        <SourceMark value={value} big />
        <span className="flex shrink-0 items-center gap-1 text-label font-semibold text-muted-foreground group-hover:text-ink">
          Change
          <ChevronDown className="size-4 transition-transform duration-200 group-data-[state=open]:rotate-180" aria-hidden="true" />
        </span>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={8}
          className="z-50 w-[var(--radix-dropdown-menu-trigger-width)] rounded-[18px] bg-white p-2 shadow-[0_0_0_1px_var(--border),var(--sh-lg)] data-[state=open]:animate-[tip-in_.15s_var(--eo)]"
        >
          <DropdownMenu.RadioGroup value={value} onValueChange={(v) => onChange(v as Source)}>
            {SOURCES.map((o) => (
              <DropdownMenu.RadioItem
                key={o.value}
                value={o.value}
                className="flex min-h-14 cursor-pointer items-center justify-between gap-3 rounded-[12px] px-3 py-2 outline-none data-highlighted:bg-subtle"
              >
                <SourceMark value={o.value} />
                {o.value !== "COLLEGES" ? <span className="sr-only">{o.text}</span> : null}
                <DropdownMenu.ItemIndicator>
                  <Check className="size-4 text-violet-text" bold aria-hidden="true" />
                </DropdownMenu.ItemIndicator>
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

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
        lede="Paste a draft. Get a score out of 100."
        facts={["Official prompts", "Stays in your browser"]}
        aside={
          <Button asChild variant="secondary" className="min-h-11 px-4">
            <Link href={isSignedIn ? "/essays" : "/sign-in?next=%2Fessays"}>
              Write in Caliber
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        }
      />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <Card className="gap-4 p-6">
          <div className="space-y-3">
            <Label htmlFor="grader-prompt">Prompt</Label>
            <SourcePicker
              value={source}
              onChange={(v) => {
                setSource(v);
                setPromptKey("");
              }}
            />
            <NativeSelect id="grader-prompt" value={promptKey} onChange={(e) => pickPrompt(e.target.value)}>
              <option value="">Any prompt</option>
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
                  <PlatformLogo id={picked.group.id} size="md" />
                ) : (
                  <div className="text-label font-semibold text-ink">{picked.group.name}</div>
                )}
                <p className="mt-2 text-sm leading-relaxed text-ink-2" data-testid="grader-prompt-text">
                  {picked.prompt}
                </p>
              </div>
            ) : null}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="grader-text">Draft</Label>
            <Textarea
              id="grader-text"
              value={content}
              maxLength={20000}
              spellCheck
              onChange={(e) => setContent(e.target.value)}
              className="min-h-[320px] resize-y text-base leading-relaxed"
              placeholder="Paste your draft"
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
