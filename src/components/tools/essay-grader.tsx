"use client";

import * as React from "react";
import { DropdownMenu } from "radix-ui";
import { ArrowRight, Check, ChevronDown } from "@/components/ui/icons";
import { Card, Input, Label, NativeSelect, Textarea } from "@/components/ui/controls";
import { Pane, ToolHero, Workbench } from "@/components/tools/tool-hero";
import { Button } from "@/components/ui/button";
import { TextAction } from "@/components/ui/text-link";
import { CaliberIcon } from "@/components/icons/CaliberIcons";
import { RubricCard } from "@/components/essays/rubric-card";
import { ESSAY_TYPES, type EssayType } from "@/lib/essays/feedback";
import { countWords } from "@/lib/essays/text";
import { COLLEGE_SUPPLEMENTS, PLATFORM_GROUPS, findLibraryPrompt, type PlatformId } from "@/lib/essays/library";
import { PlatformLogo } from "@/components/essays/platform-logo";
import { cn } from "@/lib/utils";

type Source = PlatformId | "COLLEGES";

/* Plain names under each logo, so the rows line up like a list and never rely on a wordmark alone. */
const NAME: Record<Source, string> = {
  COMMON_APP: "Common App",
  COALITION: "Coalition for College",
  UC: "UC Personal Insight",
  APPLYTEXAS: "ApplyTexas",
  COLLEGES: "College supplements",
};
const SOURCES: { value: Source; text: string }[] = [
  ...PLATFORM_GROUPS.map((g) => ({ value: g.id as Source, text: NAME[g.id as Source] ?? g.name })),
  { value: "COLLEGES", text: NAME.COLLEGES },
];

/*
 * One row of the application picker: the logo in a fixed 24px-high slot (so a
 * tall seal and a wide wordmark sit at the same optical size), then the name
 * in UI text. Supplements have no logo, so they get the Caliber college icon.
 */
function SourceMark({ value }: { value: Source }) {
  return (
    <span className="flex min-w-0 items-center gap-3">
      <span className="flex h-6 w-[72px] shrink-0 items-center">
        {value === "COLLEGES" ? (
          <CaliberIcon name="college" size={22} />
        ) : (
          <PlatformLogo id={value} decorative className="h-auto max-h-6 w-auto max-w-full object-contain object-left" />
        )}
      </span>
      <span className="truncate text-body font-semibold text-ink">{NAME[value]}</span>
    </span>
  );
}

/*
 * Which application the prompt comes from: the chosen one as one card;
 * tapping it opens the list to switch.
 */
function SourcePicker({ value, onChange }: { value: Source; onChange: (v: Source) => void }) {
  const current = SOURCES.find((o) => o.value === value)!;
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        aria-label={`Application: ${current.text}`}
        className="group flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 rounded-[14px] bg-white px-4 py-3 text-left shadow-[0_0_0_1px_var(--border)] outline-2 outline-offset-2 outline-transparent transition-shadow duration-150 hover:shadow-[0_0_0_1px_var(--input)] focus-visible:outline-ring data-[state=open]:shadow-[0_0_0_1.5px_var(--brand),0_0_0_4px_rgba(217,88,38,.16)]"
      >
        <SourceMark value={value} />
        <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-data-[state=open]:rotate-180" aria-hidden="true" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={6}
          className="z-50 w-[var(--radix-dropdown-menu-trigger-width)] rounded-[16px] bg-white p-1.5 shadow-[0_0_0_1px_var(--border),var(--sh-lg)] data-[state=open]:animate-[tip-in_.15s_var(--eo)]"
        >
          <DropdownMenu.RadioGroup value={value} onValueChange={(v) => onChange(v as Source)}>
            {SOURCES.map((o) => (
              <DropdownMenu.RadioItem
                key={o.value}
                value={o.value}
                className="flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-[10px] px-3 py-2 outline-none data-highlighted:bg-subtle"
              >
                <SourceMark value={o.value} />
                <DropdownMenu.ItemIndicator>
                  <Check className="size-4 text-brand" aria-hidden="true" />
                </DropdownMenu.ItemIndicator>
              </DropdownMenu.RadioItem>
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
  const [graded, setGraded] = React.useState(0);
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

  const left = limit ? limit - words : null;

  return (
    <div className="pb-6">
      <ToolHero
        signedIn={isSignedIn}
        title="Essay grader"
        lede="Paste a draft. Get a score out of 100."
      />

      <Workbench>
        <Pane span={7}>
        <Card className="gap-5 p-5 sm:p-6">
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
              <p className="rounded-[12px] bg-subtle px-4 py-3 text-sm leading-relaxed text-ink-2 shadow-[inset_0_0_0_1px_var(--border)]" data-testid="grader-prompt-text">
                {picked.prompt}
              </p>
            ) : null}
          </div>
          <div className={cn("grid gap-3", custom && "sm:grid-cols-[minmax(0,1fr)_7rem]")}>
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
                  className="tabular-nums"
                />
              </div>
            ) : null}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="grader-text">Draft</Label>
            <div className="overflow-hidden rounded-[12px] bg-white shadow-[0_0_0_1px_var(--input)] transition-shadow duration-150 focus-within:shadow-[0_0_0_1.5px_var(--brand),0_0_0_4px_rgba(217,88,38,.16)]">
              <Textarea
                id="grader-text"
                value={content}
                maxLength={20000}
                spellCheck
                onChange={(e) => setContent(e.target.value)}
                className="min-h-[340px] resize-none rounded-none border-0 px-4 py-3.5 text-base leading-relaxed shadow-none focus-visible:shadow-none focus-visible:outline-none"
                placeholder="Paste your draft"
              />
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t bg-subtle px-3 py-2.5 sm:px-4">
                <p
                  className={cn("text-label font-semibold tabular-nums", over ? "text-bad-dark" : "text-ink-2")}
                  data-testid="grader-words"
                  aria-live="polite"
                >
                  {words}
                  {limit ? ` / ${limit}` : ""} words
                  {left != null && words > 0 ? <span className="font-medium text-muted-foreground"> · {left >= 0 ? `${left} left` : `${-left} over`}</span> : null}
                </p>
                <div className="flex items-center gap-4">
                  {content ? null : <TextAction onClick={() => setContent(SAMPLE)}>Try a sample</TextAction>}
                  <Button
                    size="sm"
                    disabled={words < 40}
                    onClick={() => {
                      setGraded((n) => n + 1);
                      document.getElementById("grader-score")?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                  >
                    Grade draft
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Card>
        </Pane>

        <Pane span={5} sticky id="grader-score" className="scroll-mt-24">
          <RubricCard
            content={content}
            wordLimit={limit}
            essayType={type}
            onTypeChange={setType}
            hideType
            openSignal={graded}
            cta={{ href: isSignedIn ? "/essays" : "/sign-in?next=%2Fessays", label: "Save this draft" }}
            defaultOpen
            idPrefix="grader"
          />
        </Pane>
      </Workbench>
    </div>
  );
}
