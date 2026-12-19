"use client";

import * as React from "react";
import { DropdownMenu } from "radix-ui";
import { Check, ChevronDown } from "@/components/ui/icons";
import { Card, Input, Label, NativeSelect, Textarea } from "@/components/ui/controls";
import { ToolHero } from "@/components/tools/tool-hero";
import { RubricCard } from "@/components/essays/rubric-card";
import { ESSAY_TYPES, type EssayType } from "@/lib/essays/feedback";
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
        <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180" aria-hidden="true" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={8}
          className="z-50 w-[var(--radix-dropdown-menu-trigger-width)] rounded-[18px] bg-white p-2 shadow-[0_0_0_1px_var(--border),var(--sh-lg)] origin-[var(--radix-dropdown-menu-content-transform-origin)] data-[state=open]:animate-[menu-in_140ms_cubic-bezier(0.16,1,0.3,1)]"
        >
          <DropdownMenu.RadioGroup value={value} onValueChange={(v) => onChange(v as Source)}>
            {SOURCES.map((o, i) => (
              <React.Fragment key={o.value}>
              {i > 0 ? <DropdownMenu.Separator className="mx-3 h-px bg-border" /> : null}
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
              </React.Fragment>
            ))}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

/* A short sample so a visitor on a phone can see the score without pasting a draft. Written for Caliber. */
const SAMPLE = `My grandmother counts every receipt twice. When I was nine I thought she did not trust the shopkeepers in our Tashkent bazaar. Last winter, helping her sort a shoebox of them, I asked why.

"The first count is for the money," she said. "The second is for remembering what we needed."

She showed me a receipt from 1998 for flour, oil and one pencil. The pencil was for my mother's school exam. That year, she said, they had bought nothing else they did not need.

I started keeping my own receipts after that, not for money but as a record of choices. A month of them told me more about myself than any journal: I spent on books I never finished and on bus rides to the observatory club I almost quit.

The observatory club is where the second count began to matter. We had one old telescope and twelve students. I made a sign-up sheet and, like my grandmother, I counted twice: once for fairness, once to notice who never signed up. Three younger students had stopped coming because the evening slots clashed with their family work. I moved one session to Saturday mornings. Two of them came back.

I used to think careful people were cautious people. Now I think care is a way of paying attention to what others need before they say it. I want to study engineering because good systems do the second count for everyone.`;

export function EssayGrader({ isSignedIn }: { isSignedIn: boolean }) {
  const [content, setContent] = React.useState("");
  const [type, setType] = React.useState<EssayType>("Personal Statement");
  const [limitRaw, setLimitRaw] = React.useState("");
  const words = countWords(content);
  const [promptKey, setPromptKey] = React.useState("");
  const [source, setSource] = React.useState<Source>("COMMON_APP");
  const groups = PLATFORM_GROUPS.filter((g) => g.id === source);
  const colleges = source === "COLLEGES" ? COLLEGE_SUPPLEMENTS : [];
  const picked = promptKey ? findLibraryPrompt(promptKey) : undefined;
  /* Official prompts carry their own limit; only a custom prompt asks for one. */
  const preset = picked ? picked.wordLimit : (groups[0]?.prompts[0]?.wordLimit ?? null);
  const custom = preset == null;
  const limit = custom ? (/^\d{2,4}$/.test(limitRaw.trim()) ? Number(limitRaw) : null) : preset;
  const over = limit != null && words > limit;

  function pickPrompt(key: string) {
    setPromptKey(key);
    const p = key ? findLibraryPrompt(key) : undefined;
    if (!p) return;
    setType(p.essayType);
  }

  return (
    <div className="space-y-8 pb-6">
      <ToolHero
        signedIn={isSignedIn}
        title="Essay grader"
        lede="Paste a draft. Get a score out of 100."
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
            <Label htmlFor="grader-type">Essay type</Label>
            <NativeSelect id="grader-type" value={type} onChange={(e) => setType(e.target.value as EssayType)}>
              {ESSAY_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </NativeSelect>
          </div>
          {custom ? (
            <div className="space-y-1.5">
              <Label htmlFor="grader-limit">Word limit</Label>
              <Input
                id="grader-limit"
                inputMode="numeric"
                value={limitRaw}
                maxLength={4}
                placeholder="—"
                onChange={(e) => setLimitRaw(e.target.value)}
                className="w-28 tabular-nums"
              />
            </div>
          ) : null}
          <div className="space-y-1.5">
            <div className="flex items-end justify-between gap-3">
              <Label htmlFor="grader-text">Draft</Label>
              {content ? null : (
                <button
                  type="button"
                  onClick={() => setContent(SAMPLE)}
                  className="-my-2 inline-flex min-h-11 cursor-pointer items-center text-label font-semibold text-violet-text underline-offset-4 hover:underline"
                >
                  Try a sample
                </button>
              )}
            </div>
            <div className="overflow-hidden rounded-[12px] shadow-[0_0_0_1px_var(--border)] focus-within:shadow-[0_0_0_1.5px_var(--ink)]">
              <Textarea
                id="grader-text"
                value={content}
                maxLength={20000}
                spellCheck
                onChange={(e) => setContent(e.target.value)}
                className="min-h-[300px] resize-y rounded-none border-0 text-base leading-relaxed shadow-none focus-visible:shadow-none focus-visible:outline-none"
                placeholder="Paste your draft"
              />
              <div className="flex items-center justify-end border-t bg-subtle px-3 py-2">
                <p
                  className={cn("text-label font-semibold tabular-nums", over ? "text-bad-dark" : "text-ink-2")}
                  data-testid="grader-words"
                  aria-live="polite"
                >
                  {words}
                  {limit ? ` / ${limit}` : ""} words
                </p>
              </div>
            </div>
          </div>
        </Card>

        <RubricCard
          content={content}
          wordLimit={limit}
          essayType={type}
          onTypeChange={setType}
          hideType
          cta={{ href: isSignedIn ? "/essays" : "/sign-in?next=%2Fessays", label: "Save this draft" }}
          defaultOpen
          idPrefix="grader"
          className="lg:sticky lg:top-28"
        />
      </div>
    </div>
  );
}
