"use client";

import * as React from "react";
import { Input, Label, NativeSelect, Textarea } from "@/components/ui/controls";
import Link from "next/link";
import { Gauge } from "@/components/home/gauge";
import { ToolIcon } from "@/components/icons/CaliberIcons";
import { Button } from "@/components/ui/button";
import { essayBand } from "@/lib/tone";
import { ESSAY_TYPES, gradeEssayRubric, type EssayType } from "@/lib/essays/feedback";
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
const SAMPLE = `My grandmother counts every receipt twice. When I was nine I thought she did not trust the shopkeepers at our neighborhood market. Last winter, helping her sort a shoebox of them, I asked why.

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
  const limit = custom
    ? /^\d{2,4}$/.test(limitRaw.trim()) && Number(limitRaw) > 0
      ? Number(limitRaw)
      : null
    : preset;
  const over = limit != null && words > limit;

  function pickPrompt(key: string) {
    setPromptKey(key);
    const p = key ? findLibraryPrompt(key) : undefined;
    if (!p) return;
    setType(p.essayType);
  }

  function loadSample() {
    if (!content.trim() || window.confirm("Replace your draft with the sample? Download your draft first to keep a copy.")) {
      setContent(SAMPLE);
    }
  }

  function downloadDraft() {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([content], { type: "text/plain;charset=utf-8" }));
    link.download = "essay-draft.txt";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  const result = React.useMemo(() => gradeEssayRubric(content, type, limit), [content, type, limit]);
  const priorityDims = React.useMemo(() => {
    const remaining = new Set(result.priorities);
    const matched: { name: string; tip: string }[] = [];
    for (const d of result.dimensions) {
      if (remaining.has(d.tip)) {
        matched.push({ name: d.name, tip: d.tip });
        remaining.delete(d.tip);
      }
    }
    return matched;
  }, [result.dimensions, result.priorities]);
  const priorityNames = React.useMemo(() => new Set(priorityDims.map((p) => p.name)), [priorityDims]);
  const ready = words >= 40;

  return (
    <div className="mx-auto max-w-[1040px] space-y-9 pt-8 pb-6 md:pt-12">
      <section>
        <h1 className="mb-6 text-[clamp(28px,8.6vw,40px)] leading-[1.2] font-semibold tracking-[-.035em] text-ink">
          Essay grader
        </h1>
        <div className="grid grid-cols-[minmax(0,1fr)] overflow-clip rounded-[20px] border border-line bg-surface lg:grid-cols-[minmax(0,1.16fr)_minmax(0,1fr)]">
          <div className="space-y-3 p-4 sm:p-6">
            <div className="grid gap-3 sm:grid-cols-[1fr_1fr_1.2fr] [&>div]:min-w-0 [&_select]:truncate [&_select]:sm:text-sm">
              <div className="space-y-1.5">
                <Label htmlFor="grader-app">Application</Label>
                <NativeSelect
                  id="grader-app"
                  value={source}
                  onChange={(e) => {
                    setSource(e.target.value as Source);
                    setPromptKey("");
                    setType("Personal Statement");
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
              <div className="flex items-center justify-between gap-3">
                <Label htmlFor="grader-text">Draft</Label>
                <Button type="button" onClick={loadSample} className="h-10 px-3" variant="ghost">
                  Load sample
                </Button>
              </div>
              <div className="overflow-hidden rounded-[12px] shadow-[0_0_0_1px_var(--border)] focus-within:shadow-[0_0_0_1.5px_var(--ink)]">
                <Textarea
                  id="grader-text"
                  value={content}
                  maxLength={20000}
                  spellCheck={false}
                  autoComplete="off"
                  onChange={(e) => setContent(e.target.value)}
                  className="min-h-[300px] resize-y rounded-none border-0 text-base leading-relaxed shadow-none focus-visible:shadow-none focus-visible:outline-none"
                  placeholder="Paste your draft"
                />
                <div className="flex items-center justify-end border-t bg-subtle px-3 py-2">
                  <p
                    className={cn("text-label font-semibold tabular-nums", over ? "text-bad-ink" : "text-ink-2")}
                    data-testid="grader-words"
                    aria-live="polite"
                  >
                    {over && "Over limit · "}{words}
                    {limit ? ` / ${limit}` : ""} words
                    <span className="font-normal text-ink-2"> · {words ? Math.max(1, Math.round(words / 200)) : 0} min read</span>
                  </p>
                </div>
              </div>
            </div>
            <p className="text-label text-ink-2">Your draft stays in this tab. Download a copy before leaving.</p>
          </div>

          <div className="bg-surface-2 p-5 sm:p-7" data-testid="rubric">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-body-sm font-medium text-ink-2">Essay score</h2>
                <p aria-live="polite" aria-atomic="true" className="mt-1 whitespace-nowrap tabular-nums">
                  <span className="text-[clamp(32px,8vw,48px)] leading-none font-semibold tracking-[-.04em]" data-testid="rubric-total">
                    {ready ? result.total : "—"}
                  </span>
                  <span className="text-sm text-ink-2"> / 100</span>
                </p>
                {ready && <p data-testid="rubric-band" className="mt-1 text-sm font-medium">{essayBand(result.total)}</p>}
              </div>
              {/* Match the editor's dial, mapping the rubric to its full sweep. */}
              <div className="w-[46%] max-w-44 motion-safe:[&_svg>g]:transition-transform motion-safe:[&_svg>g]:duration-500">
                <Gauge value={400 + (ready ? result.total * 12 : 0)} />
              </div>
            </div>
            {!ready && (
              <p className="mt-4 text-body-sm text-ink-2" data-testid="rubric-empty">
                {words ? `${words} / 40 words to see your score` : "Paste a draft to see your score. Start with at least 40 words."}
              </p>
            )}
            <details open className="mt-4 border-t border-line">
              <summary className="cursor-pointer py-3 text-body-sm font-semibold">Score breakdown</summary>
              <ul className="space-y-3" data-testid="rubric-parts">
                {result.dimensions.map(({ name, score, max, tip }) => (
                  <li key={name} className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2 text-body-sm">
                      <span className="font-medium">{name}</span>
                      <span className="text-ink-2 tabular-nums">{ready ? score : "—"} / {max}</span>
                    </div>
                    <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-line">
                      <div
                        className="h-full rounded-full bg-brand motion-safe:transition-[width] motion-safe:duration-300"
                        style={{ width: ready ? `${100 * score / max}%` : "0%" }}
                      />
                    </div>
                    {ready && !priorityNames.has(name) && <p className="text-label leading-5 text-ink-2">{tip}</p>}
                  </li>
                ))}
              </ul>
            </details>
            {ready && priorityDims.length > 0 && (
              <div className="mt-5 border-t border-line pt-4">
                <h3 className="text-body-sm font-semibold">Work on next</h3>
                <ol className="mt-2 list-decimal space-y-2 pl-5 text-body-sm text-ink-2">
                  {priorityDims.map(({ name, tip }) => <li key={name}>{tip}</li>)}
                </ol>
              </div>
            )}
          </div>
        </div>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <Button size="lg" onClick={downloadDraft} disabled={!words} className="disabled:text-ink-2 transition-transform! motion-reduce:transition-none!">Download draft</Button>
          <Button asChild size="lg" variant="secondary">
            <Link href={isSignedIn ? "/essays" : "/sign-in?next=%2Fessays"} target="_blank" rel="noopener noreferrer">
              {isSignedIn ? "Open essays" : "Sign in to open essays"}
            </Link>
          </Button>
        </div>
      </section>
      <section>
        <h2 className="mb-3 text-title font-semibold tracking-tight">More free tools</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {([
            { href: "/tools/gpa-converter", icon: "gpa", title: "GPA converter" },
            { href: "/tools/english-converter", icon: "english", title: "English converter" },
            { href: "/tools/round-checker", icon: "rounds", title: "Round checker" },
            { href: "/free-sat-test", icon: "sat-check", title: "SAT check" },
          ] as const).map(({ href, icon, title }) => (
            <Link key={href} href={href} className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-3 text-body-sm font-medium hover:bg-surface-2 lg:flex-row lg:items-center">
              <ToolIcon name={icon} size="sm" />
              {title}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
