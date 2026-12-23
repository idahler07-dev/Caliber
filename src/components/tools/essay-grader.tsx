"use client";

import * as React from "react";
import { Card, Input, Label, NativeSelect, Textarea } from "@/components/ui/controls";
import { ToolHero } from "@/components/tools/tool-hero";
import { RubricCard } from "@/components/essays/rubric-card";
import { ESSAY_TYPES, type EssayType } from "@/lib/essays/feedback";
import { countWords } from "@/lib/essays/text";
import { COLLEGE_SUPPLEMENTS, PLATFORM_GROUPS, findLibraryPrompt, type PlatformId } from "@/lib/essays/library";
import { cn } from "@/lib/utils";

type Source = PlatformId | "COLLEGES";

const SHORT: Partial<Record<PlatformId, string>> = { COALITION: "Coalition", UC: "UC" };
const SOURCES: { value: Source; text: string }[] = [
  ...PLATFORM_GROUPS.map((g) => ({ value: g.id as Source, text: SHORT[g.id] ?? g.name })),
  { value: "COLLEGES", text: "Supplements" },
];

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
        lede="Rubric scoring and focused questions, without rewriting your voice."
      />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,62fr)_minmax(0,38fr)] lg:items-start">
        <Card className="gap-4 p-6">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="grader-app">Application</Label>
              <NativeSelect
                id="grader-app"
                value={source}
                onChange={(e) => {
                  setSource(e.target.value as Source);
                  setPromptKey("");
                }}
              >
                {SOURCES.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.text}
                  </option>
                ))}
              </NativeSelect>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="grader-prompt">Prompt</Label>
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
          </div>
          {picked ? (
            <p className="rounded-[8px] bg-subtle px-3.5 py-3 text-sm leading-relaxed text-ink-2" data-testid="grader-prompt-text">
              {picked.prompt}
            </p>
          ) : null}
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
                  className="hitbox-44 relative rounded-full border border-line px-2.5 py-0.5 text-[12px] font-medium text-ink-2 hover:border-line-strong hover:text-ink"
                >
                  Load sample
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
                className="min-h-[160px] max-sm:field-sizing-content sm:min-h-[300px] resize-y rounded-none border-0 text-base leading-relaxed shadow-none focus-visible:shadow-none focus-visible:outline-none"
                placeholder="Paste your draft"
              />
              <div className="flex items-center justify-end border-t bg-subtle px-3 py-2">
                <p
                  className={cn("text-label font-semibold tabular-nums", over ? "text-accent-brand-hover" : "text-ink-2")}
                  data-testid="grader-words"
                  aria-live="polite"
                >
                  {words}
                  {limit ? ` / ${limit}` : ""} words
                  <span className="font-normal text-muted-foreground"> · {words ? Math.max(1, Math.round(words / 200)) : 0} min read</span>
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
