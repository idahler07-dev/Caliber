"use client";

import * as React from "react";
import { Input, Label, NativeSelect, Textarea } from "@/components/ui/controls";
import { ArrowDown, ChevronDown, FileText } from "@/components/ui/icons";
import Link from "next/link";
import { ConverterArt } from "./converter-art";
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
  const limit = custom ? (/^\d{2,4}$/.test(limitRaw.trim()) ? Number(limitRaw) : null) : preset;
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
  const ready = words >= 40;

  return (
    <div className="mx-auto max-w-[1040px] space-y-9 pt-8 pb-6 md:pt-12">
      <section>
        <h1 className="mb-6 text-[clamp(28px,8.6vw,40px)] leading-[1.2] font-semibold tracking-[-.035em] text-ink">
          Essay grader
        </h1>
        <div className="grid grid-cols-[minmax(0,1fr)] overflow-clip rounded-[20px] border border-line bg-surface shadow-sm lg:grid-cols-[minmax(0,1.16fr)_minmax(0,1fr)]">
          <div className="flex min-w-0 flex-col gap-3 p-4 sm:p-6 lg:p-7">
            <div className="grid grid-cols-2 gap-3 max-[479px]:grid-cols-1 sm:grid-cols-[1fr_1.2fr_1fr] [&>div]:min-w-0 [&_select]:truncate [&_select]:sm:text-sm">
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
                <Label htmlFor="grader-type">Essay type</Label>
                <NativeSelect id="grader-type" value={type} onChange={(e) => setType(e.target.value as EssayType)}>
                  {ESSAY_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </NativeSelect>
              </div>
              <div className="col-span-full space-y-1.5 sm:col-span-1">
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
            <div className="flex flex-1 flex-col gap-1.5">
              <div className="flex items-center justify-between gap-3">
                <Label htmlFor="grader-text">Draft</Label>
                <Button type="button" onClick={loadSample} className="h-10 px-3" variant="ghost">
                  <FileText aria-hidden="true" className="size-4" /> Load sample
                </Button>
              </div>
              <div className="flex flex-1 flex-col overflow-hidden rounded-[16px] shadow-[0_0_0_1px_var(--border)] focus-within:shadow-[0_0_0_1.5px_var(--ink)]">
                <Textarea
                  id="grader-text"
                  value={content}
                  maxLength={20000}
                  spellCheck={false}
                  autoComplete="off"
                  onChange={(e) => setContent(e.target.value)}
                  className="min-h-[300px] field-sizing-fixed max-h-none flex-1 resize-y p-4 rounded-none border-0 text-base leading-relaxed shadow-none focus-visible:shadow-none focus-visible:outline-none"
                  placeholder="Paste your draft"
                />
                <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-2 border-t border-line bg-subtle px-3">
                  <p
                    className={cn("text-label font-semibold tabular-nums", over ? "text-bad-ink" : "text-ink-2")}
                    data-testid="grader-words"
                    aria-live="polite"
                  >
                    {over && "Over limit · "}{words}
                    {limit ? ` / ${limit}` : ""} words
                    <span className="hidden font-normal text-ink-2 sm:inline">{words > 0 && ` · ${Math.max(1, Math.round(words / 200))} min read`}</span>
                  </p>
                  {ready && (
                    <a href="#essay-score" className="flex min-h-11 items-center gap-1 text-body-sm font-semibold text-brand-deep lg:hidden">
                      Score {result.total} <ArrowDown aria-hidden="true" className="size-4" />
                    </a>
                  )}
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              <Button size="lg" onClick={downloadDraft} disabled={!words} className="disabled:text-ink-2 transition-transform! motion-reduce:transition-none!">
                <ArrowDown aria-hidden="true" className="size-4" /> Download draft
              </Button>
              <Button asChild size="lg" variant="secondary">
                <Link href={isSignedIn ? "/essays" : "/sign-in?next=%2Fessays"} target="_blank" rel="noopener noreferrer">
                  {isSignedIn ? "Open essays" : "Sign in to open essays"}
                </Link>
              </Button>
            </div>
            <p className="text-caption text-ink-muted">Drafts aren’t saved automatically.</p>
          </div>

          <div id="essay-score" tabIndex={-1} className="min-w-0 scroll-mt-20 bg-surface-2 p-5 sm:p-7" data-testid="rubric">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold tracking-tight">Essay score</h2>
                <p aria-live="polite" aria-atomic="true" className="mt-2 whitespace-nowrap tabular-nums">
                  <span className="text-[clamp(36px,9vw,56px)] leading-none font-semibold tracking-[-.04em]" data-testid="rubric-total">
                    {ready ? result.total : "—"}
                  </span>
                  <span className="text-sm text-ink-2"> / 100</span>
                </p>
                {ready && <p data-testid="rubric-band" className="mt-2 w-fit rounded-full bg-surface px-3 py-1 text-caption font-semibold shadow-xs">{essayBand(result.total)}</p>}
              </div>
              <EssayDial score={ready ? result.total : null} />
            </div>
            {!ready && (
              <p className="mt-4 text-body-sm text-ink-2" data-testid="rubric-empty">
                {words ? `${words} / 40 words to see your score` : "Paste at least 40 words to see your score."}
              </p>
            )}
            {!ready && (
              <div className="mt-5 border-t border-line pt-4">
                <h3 className="text-body-sm font-semibold">How the 100 points add up</h3>
                <ul className="mt-3 space-y-2.5">
                  {result.dimensions.map(({ name, max }) => (
                    <li key={name} className="flex items-center gap-2 text-body-sm">
                      <CriterionMark name={name} />
                      <span className="min-w-0 flex-1 font-medium">{name}</span>
                      <span aria-hidden="true" className="w-[22%] rounded-full bg-line">
                        <span className="block h-1.5 rounded-full bg-ink-2" style={{ width: 100 * max / 20 + "%" }} />
                      </span>
                      <span className="w-6 text-right tabular-nums text-ink-2">{max}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {ready && result.priorities.length > 0 && (
              <div className="mt-5 rounded-2xl bg-surface p-4 shadow-xs">
                <h3 className="text-body-sm font-semibold">Work on next</h3>
                <ol className="mt-3 space-y-2 text-body-sm text-ink-2">
                  {result.priorities.map((tip, index) => (
                    <li key={tip} className="flex items-start gap-2.5">
                      <span aria-hidden="true" className="grid size-5 shrink-0 place-items-center rounded-full bg-brand-tint text-caption font-semibold text-brand-deep">{index + 1}</span>
                      {tip}
                    </li>
                  ))}
                </ol>
              </div>
            )}
            {ready && (
              <details open className="group mt-3">
                <summary className="flex cursor-pointer list-none items-center justify-between py-3 text-body-sm font-semibold [&::-webkit-details-marker]:hidden">
                  Score breakdown
                  <ChevronDown aria-hidden="true" className="size-4 group-open:rotate-180 motion-safe:transition-transform" />
                </summary>
                <ul className="space-y-3" data-testid="rubric-parts">
                  {result.dimensions.map(({ name, score, max, tip }) => (
                    <li key={name} className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-body-sm">
                        <span className="flex items-center gap-2 font-medium"><CriterionMark name={name} />{name}</span>
                        <span className="text-ink-2 tabular-nums">{score} / {max}</span>
                      </div>
                      <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-line">
                        <div
                          className="h-full rounded-full bg-brand motion-safe:transition-[width] motion-safe:duration-300"
                          style={{ width: ready ? `${100 * score / max}%` : "0%" }}
                        />
                      </div>
                      {!result.priorities.includes(tip) && <p className="text-label leading-5 text-ink-2">{tip}</p>}
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </div>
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
            <Link key={href} href={href} className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-3 text-body-sm font-semibold tracking-tight transition-colors hover:bg-surface-2 lg:flex-row lg:items-center">
              <ConverterArt name={icon} small />
              {title}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function EssayDial({ score }: { score: number | null }) {
  const id = React.useId();
  const angle = (score ?? 0) * 1.6 - 80;
  return (
    <svg aria-hidden="true" viewBox="0 0 204 128" className="w-[45%] max-w-44 shrink-0">
      <defs>
        <linearGradient id={id} x2=".35" y2="1">
          <stop stopColor="#53504b" />
          <stop offset="1" stopColor="#242321" />
        </linearGradient>
        <linearGradient id={id + "-needle"} x2=".25" y2="1">
          <stop stopColor="#ff9840" />
          <stop offset="1" stopColor="var(--brand)" />
        </linearGradient>
        <path id={id + "-face"} d="M11 96a91 91 0 0 1 182 0q0 12-12 12H23Q11 108 11 96Z" />
      </defs>
      <ellipse cx="102" cy="118" rx="82" ry="6" fill="var(--ink)" opacity=".08" />
      <use href={`#${id}-face`} y="7" fill="var(--ink)" />
      <use href={`#${id}-face`} fill={`url(#${id})`} />
      {[-80, -60, -40, -20, 0, 20, 40, 60, 80].map(tick => (
        <path key={tick} transform={`rotate(${tick} 102 94)`} d="M102 19v10"
          stroke="white" strokeLinecap="round" strokeWidth="6" opacity={tick % 40 ? .45 : 1} />
      ))}
      <g className="motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out"
        style={{ transformOrigin: "102px 94px", transform: `rotate(${angle}deg)` }}>
        <path d="M93 94l6-52q3-8 6 0l6 52Z" fill={`url(#${id}-needle)`} />
      </g>
      <circle cx="102" cy="97" r="15" fill="var(--brand-deep)" />
      <circle cx="102" cy="94" r="15" fill={`url(#${id}-needle)`} />
      <circle cx="102" cy="94" r="6" fill="white" />
    </svg>
  );
}

const CRITERIA: Record<string, string> = {
  "Prompt fit": "M18 12a6 6 0 1 1-6-6m10 6a10 10 0 1 1-10-10m0 10L21 3m-4 0v4h4",
  "Specific detail": "M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0Zm-1 5 6 6M8 10h4m-2-2v4",
  Reflection: "M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9Zm1 4h4",
  Structure: "M3 5h18M3 12h11M3 19h15",
  Voice: "M3 10v4m5-9v14m4-17v20m4-15v10m5-7v4",
  "Length and polish": "M3 5h18M3 11h10M3 17h5m5 0 3 3 6-8",
};

function CriterionMark({ name }: { name: string }) {
  return (
    <span className="grid size-7 shrink-0 place-items-center rounded-[9px] bg-surface text-brand-deep shadow-xs">
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d={CRITERIA[name] ?? "M4 12h16"} />
      </svg>
    </span>
  );
}
