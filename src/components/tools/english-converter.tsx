"use client";

import styles from "./english-converter.module.css";
import * as React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/controls";
import { CollegeLogo } from "@/components/ui/data";
import { CheckCircle, Info, Minus, Plus } from "@/components/ui/icons";
import { Tooltip } from "@/components/ui/overlays";
import { ConverterArt } from "./converter-art";
import {
  ENGLISH_TESTS,
  checkMinimum,
  convertEnglishScore,
  type EnglishTest,
} from "@/lib/admissions/english-converter";
import { useUrlState } from "@/lib/use-url-state";
import type { EnglishMinimumRow } from "@/server/tools";

const FAMILIES = [
  { id: "IELTS", label: "IELTS", minimum: "ielts" },
  { id: "TOEFL", label: "TOEFL", minimum: "toefl" },
  { id: "DET", label: "Duolingo", minimum: "det" },
] as const;

const stepButton = "grid size-11 shrink-0 place-items-center rounded-full bg-surface-2 transition-colors enabled:hover:bg-brand-tint enabled:hover:text-brand-deep disabled:opacity-40";

const STATUS = { meets: "Meets minimum", below: "Below minimum", unclear: "Check range", none: "No minimum" };

function Segmented<T extends string>({ label, value, options, onChange }: {
  label: string;
  value: T;
  options: readonly { id: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="relative flex rounded-2xl bg-surface-2 p-1">
      <div aria-hidden="true" className="pointer-events-none absolute inset-1">
        <div
          className="h-full rounded-[12px] bg-surface shadow-sm ring-1 ring-line motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out"
          style={{
            width: 100 / options.length + "%",
            transform: `translateX(${options.findIndex((o) => o.id === value) * 100}%)`,
          }}
        />
      </div>
      {options.map((o) => (
        <label key={o.id} className="relative min-w-0 flex-1">
          <input
            type="radio"
            name={label}
            value={o.id}
            checked={value === o.id}
            onChange={() => onChange(o.id)}
            className="peer absolute inset-0 size-full cursor-pointer opacity-0"
          />
          <span className="flex h-11 items-center justify-center rounded-lg text-[13px] font-medium text-ink-2 transition-colors peer-checked:text-ink peer-hover:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-ink sm:text-sm">
            {o.label}
          </span>
        </label>
      ))}
    </div>
  );
}

type ProfileTest = { type: string; score: string | null; date: string | null };

function ScoreActions({ test, score, isSignedIn, initialTest }: {
  test: EnglishTest;
  score: number | null;
  isSignedIn: boolean;
  initialTest: ProfileTest | null;
}) {
  const [stored, setStored] = React.useState(initialTest);
  const [needsSignIn, setNeedsSignIn] = React.useState(!isSignedIn);
  const [status, setStatus] = React.useState<"idle" | "pending" | "error">("idle");
  const type = test === "DET" ? "DUOLINGO" : test === "IELTS" ? test : "TOEFL";
  // Both scales share one free-text profile field. Keep low totals distinct from bands.
  const value = String(score) + (test === "TOEFL_BAND" ? " (band)" : test === "TOEFL_LEGACY" ? " (total)" : "");
  const saved = stored?.type === type && stored.score === value;
  const next = "/tools/english-converter?" + new URLSearchParams({ test, score: String(score) });

  async function save() {
    if (score === null || needsSignIn || saved || status === "pending") return;
    if (stored && (stored.type !== "NONE" || stored.score || stored.date)) {
      const old = [stored.type, stored.score].filter(Boolean).join(" ");
      const date = stored.date ? " This will clear the previous test date (" + stored.date + ")." : "";
      if (!window.confirm("Replace " + old + " with " + type + " " + value + " in your profile?" + date)) return;
    }
    setStatus("pending");
    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: "academics", englishTestType: type, englishTestScore: value,
          ...(stored?.date && { englishTestDate: null }),
        }),
      });
      if (response.status === 401) {
        setNeedsSignIn(true);
      } else {
        if (!response.ok || !(await response.json()).ok) throw new Error();
        setStored({ type, score: value, date: null });
      }
      setStatus("idle");
    } catch {
      setStatus("error");
    }
  }

  return (
    <>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        {needsSignIn && score !== null ? (
          <Button asChild size="lg"><Link href={"/sign-in?next=" + encodeURIComponent(next)}>Save my score</Link></Button>
        ) : (
          <Button size="lg" onClick={save} disabled={score === null || status === "pending" || saved}>
            {saved ? "Score saved" : status === "pending" ? "Saving…" : "Save my score"}
          </Button>
        )}
        <Button asChild size="lg" variant="secondary"><Link href="/colleges/explore">Explore colleges</Link></Button>
      </div>
      <div role="status">
        {saved && <span className="sr-only">Score saved to your profile.</span>}
        {needsSignIn && isSignedIn && <p className="mt-2 text-body-sm">Sign in again to save your score.</p>}
        {status === "error" && <p className="mt-2 text-body-sm text-bad-ink">Couldn’t save your score. Please try again.</p>}
      </div>
    </>
  );
}

export function EnglishConverter({ colleges, isSignedIn, initialTest }: {
  colleges: EnglishMinimumRow[];
  isSignedIn: boolean;
  initialTest: ProfileTest | null;
}) {
  const [url, setUrl] = useUrlState({ test: "IELTS", score: "7" }, { test: (v) => ENGLISH_TESTS.some((t) => t.id === v) });
  const meta = ENGLISH_TESTS.find((t) => t.id === url.test) ?? ENGLISH_TESTS[0];
  const test = meta.id;
  const family = FAMILIES.find((f) => f.id === test) ?? FAMILIES[1];
  const raw = url.score.trim();
  const drafts = React.useRef<Partial<Record<EnglishTest, string>>>({});
  const toeflScale = React.useRef<EnglishTest>("TOEFL_LEGACY");
  const numeric = raw.replace(",", ".");
  const result = /^\d+(?:\.\d*)?$/.test(numeric) ? convertEnglishScore(test, Number(numeric)) : null;
  const invalid = Boolean(raw && !result);
  const equivalent = (id: EnglishTest) => result?.equivalents.find((e) => e.test === id)?.value ?? "—";
  const sources = Array.from(new Set(result?.equivalents.map((e) => e.source)));
  const minimums = colleges.filter((c) => Number.isFinite(c[family.minimum])).map((c) => ({
    ...c, status: result ? checkMinimum(test, result.score, c) : null,
  }));
  const meets = minimums.filter((c) => c.status === "meets").length;

  function choose(next: EnglishTest) {
    drafts.current[test] = url.score;
    if (family.id === "TOEFL") toeflScale.current = test;
    setUrl({ test: next, score: drafts.current[next] ?? ENGLISH_TESTS.find((t) => t.id === next)?.example ?? "" });
  }

  function adjust(direction: number) {
    if (!result) return;
    const score = Math.min(meta.max, Math.max(meta.min, result.score + direction * meta.step));
    setUrl({ score: String(score) });
  }

  return (
    <div className="mx-auto max-w-[1040px] space-y-9 pt-8 pb-6 md:pt-12">
      <section>
        <h1 className="mb-6 text-[clamp(28px,8.6vw,40px)] leading-[1.2] font-semibold tracking-[-.035em] text-ink">
          English converter
        </h1>
        <div className="grid overflow-hidden rounded-[20px] border border-line bg-surface shadow-sm md:grid-cols-2">
          <div className="flex min-w-0 flex-col justify-center gap-5 p-5 lg:p-8">
            <div className="space-y-2">
              <Segmented label="Test" value={family.id} options={FAMILIES}
                onChange={(id) => choose(id === "TOEFL" ? toeflScale.current : id)} />
              {family.id === "TOEFL" && (
                <Segmented<EnglishTest> label="TOEFL scale" value={test} onChange={choose} options={[
                  { id: "TOEFL_LEGACY", label: "Total (0–120)" },
                  { id: "TOEFL_BAND", label: "Band (1–6)" },
                ]} />
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="english-score">Overall score</Label>
              <div className="flex items-center gap-2 rounded-2xl border border-line p-2 focus-within:border-ink">
                <button
                  type="button"
                  aria-label="Decrease score"
                  disabled={!result || result.score <= meta.min}
                  onClick={() => adjust(-1)}
                  className={stepButton}
                >
                  <Minus aria-hidden="true" className="size-5" />
                </button>
                <input
                  id="english-score"
                  inputMode="decimal"
                  value={url.score}
                  maxLength={40}
                  onKeyDown={(event) => {
                    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
                      event.preventDefault();
                      adjust(event.key === "ArrowUp" ? 1 : -1);
                    }
                  }}
                  onChange={(e) => setUrl({ score: e.target.value })}
                  placeholder={meta.example}
                  aria-invalid={invalid || undefined}
                  aria-describedby="english-help"
                  className={`${styles.score} h-12 min-w-0 flex-1 text-center font-semibold tracking-tight tabular-nums focus:outline-none`}
                />
                <button
                  type="button"
                  aria-label="Increase score"
                  disabled={!result || result.score >= meta.max}
                  onClick={() => adjust(1)}
                  className={stepButton}
                >
                  <Plus aria-hidden="true" className="size-5" />
                </button>
              </div>
              <div id="english-help" className="text-center text-caption text-ink-muted">
                {invalid ? (
                  <p role="alert" className="text-bad-ink">
                    Enter {test === "IELTS" ? "an" : "a"} {meta.short} score from {meta.min} to {meta.max}, in steps of {meta.step}.
                  </p>
                ) : family.id === "TOEFL" && result ? (
                  test === "TOEFL_BAND" ? "TOEFL iBT total · " + equivalent("TOEFL_LEGACY") : "TOEFL iBT band · " + equivalent("TOEFL_BAND")
                ) : (
                  <p>{meta.label} · {meta.min}–{meta.max}</p>
                )}
              </div>
            </div>
          </div>

          <div data-testid="english-result" className="relative min-w-0 overflow-hidden bg-surface-2 p-5 lg:p-8">
            <div className="flex min-h-11 items-center">
              <h2 className="text-base font-semibold tracking-tight sm:text-lg"><span className="max-[360px]:hidden">Comparable scores</span><span className="min-[361px]:hidden">Results</span></h2>
              {result && (
                <Tooltip content={sources.join(". ")}>
                  <button type="button" aria-label="Comparison sources" className="grid size-11 shrink-0 place-items-center text-ink-muted hover:text-ink">
                    <Info aria-hidden="true" className="size-4" />
                  </button>
                </Tooltip>
              )}
              <div className="flex-1" />
              <ConverterArt name="english" active={Boolean(result)} />
            </div>
            <div role="status" aria-atomic="true">
              <dl className="mt-2 divide-y divide-line">
                {FAMILIES.filter((f) => f.id !== family.id).map(({ id, label }) => (
                  <div key={id} className="flex min-h-[72px] items-center justify-between gap-3 py-2">
                    <dt className="text-base font-medium text-ink">
                      {id === "TOEFL" ? "TOEFL iBT" : label}
                      <span className="block text-caption font-normal text-ink-muted">
                        {id === "TOEFL" ? "Total · 0–120" : id === "IELTS" ? "Academic · 0–9" : "English Test · 10–160"}
                      </span>
                    </dt>
                    <dd className="text-right tabular-nums">
                      <span className="text-[21px] leading-8 max-[360px]:text-[18px] font-semibold tracking-tight sm:text-[28px]">
                        {equivalent(id === "TOEFL" ? "TOEFL_LEGACY" : id)}
                      </span>
                      {id === "TOEFL" && result && <span className="block text-caption text-ink-2">Band {equivalent("TOEFL_BAND")}</span>}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="border-t border-line pt-3 text-pretty text-body-sm text-ink-2">
                {!result ? "Enter a valid score to compare." : minimums.length === 0 ? "No published minimums available for this test." : (
                  <>Meets the minimum at <strong className="whitespace-nowrap">{meets} of {minimums.length}</strong> {minimums.length === 1 ? "college" : "colleges"}.</>
                )}
              </p>
            </div>
          </div>
        </div>
        <ScoreActions test={test} score={result?.score ?? null} isSignedIn={isSignedIn} initialTest={initialTest} />
      </section>

      {minimums.length > 0 && (
        <section>
          <h2 className="mb-3 text-title font-semibold tracking-tight">College minimums</h2>
          <div className="divide-y divide-line-subtle rounded-2xl border border-line bg-surface">
            {minimums.slice(0, 3).map((c) => (
              <Link key={c.slug} href={"/colleges/" + c.slug}
                className="flex min-h-14 items-center gap-2 px-3 py-2 first:rounded-t-2xl last:rounded-b-2xl hover:bg-surface-2 sm:gap-3 sm:px-5">
                <CollegeLogo name={c.name} size={32} />
                <div className="min-w-0 flex-1 text-body-sm font-medium">
                  {c.name}
                  {c.waiver && <div className="text-caption font-normal text-ink-muted">Waiver possible</div>}
                </div>
                <div className="shrink-0 text-right sm:flex sm:items-center sm:gap-6">
                  <span className="text-body-sm font-medium tabular-nums">
                    {family.label} {family.id === "TOEFL" && "total "}{family.id === "IELTS" ? c.ielts?.toFixed(1) : c[family.minimum]}
                  </span>
                  {c.status && <span className={`flex items-center justify-end gap-1 text-caption sm:w-32 ${c.status === "meets" ? "text-ok-ink" : "text-ink-2"}`}>
                    {c.status === "meets" && <CheckCircle aria-hidden="true" className="size-4" />}
                    {STATUS[c.status]}
                  </span>}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="mb-3 text-title font-semibold tracking-tight">More free tools</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {([
            { href: "/tools/gpa-converter", icon: "gpa", title: "GPA converter" },
            { href: "/tools/round-checker", icon: "rounds", title: "Round checker" },
            { href: "/tools/essay-grader", icon: "essay", title: "Essay grader" },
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
