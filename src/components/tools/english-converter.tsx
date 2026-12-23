"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "@/components/ui/icons";
import { Badge, Card, FieldError, Input, Label } from "@/components/ui/controls";
import { ToolPanel } from "@/components/tools/tool-panel";
import { ToolHero } from "@/components/tools/tool-hero";
import {
  ENGLISH_TESTS,
  checkMinimum,
  convertEnglishScore,
  type EnglishTest,
} from "@/lib/admissions/english-converter";
import { en } from "@/messages/en";
import type { EnglishMinimumRow } from "@/server/tools";
import { useUrlState } from "@/lib/use-url-state";
import { CollegeLogo } from "@/components/ui/data";
import { cn } from "@/lib/utils";

const STATUS = {
  meets: { variant: "ok", text: "Meets minimum" },
  below: { variant: "warn", text: "Below minimum" },
  unclear: { variant: "muted", text: "At minimum" },
  none: { variant: "muted", text: "No minimum" },
} as const;

/*
 * Plain monochrome labels with each scale's range (overhaul pass 3.3): no maker logos or colours.
 * Three families in a segmented toggle; TOEFL has two scales, picked under it.
 */
const SCALE_LABEL: Record<EnglishTest, string> = {
  IELTS: "IELTS Academic (0–9)",
  TOEFL_LEGACY: "TOEFL iBT Total (0–120)",
  TOEFL_BAND: "TOEFL iBT Band (1–6)",
  DET: "Duolingo (10–160)",
};
type Family = "IELTS" | "TOEFL" | "DET";
const FAMILY: { id: Family; label: string }[] = [
  { id: "IELTS", label: "IELTS" },
  { id: "TOEFL", label: "TOEFL" },
  { id: "DET", label: "Duolingo" },
];
const familyOf = (t: EnglishTest): Family => (t === "IELTS" ? "IELTS" : t === "DET" ? "DET" : "TOEFL");

function Segmented<T extends string>({ label, value, options, onChange, small }: { label: string; value: T; options: { id: T; label: string }[]; onChange: (v: T) => void; small?: boolean }) {
  return (
    <div role="radiogroup" aria-label={label} className={cn("inline-flex w-full rounded-[10px] bg-subtle p-1", small && "w-auto")}>
      {options.map((o) => {
        const on = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.id)}
            className={cn(
              "flex-1 rounded-[8px] px-1.5 sm:px-3 font-medium whitespace-nowrap transition-colors",
              small ? "h-10 text-[13px]" : "h-10 text-sm",
              on ? "bg-surface text-ink shadow-[0_0_0_1px_var(--border-default)]" : "text-ink-2 hover:text-ink",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

const SAVE_NAME: Record<EnglishTest, string> = { TOEFL_BAND: "TOEFL", TOEFL_LEGACY: "TOEFL", IELTS: "IELTS", DET: "Duolingo" };

const fmtIelts = (n: number) => (Number.isInteger(n) ? n.toFixed(1) : String(n));

export function EnglishConverter({ colleges, isSignedIn }: { colleges: EnglishMinimumRow[]; isSignedIn: boolean }) {
  const [url, setUrl] = useUrlState({ test: "IELTS", score: "7" }, { test: (v) => ENGLISH_TESTS.some((t) => t.id === v) });
  const test = url.test as EnglishTest;
  const raw = url.score;
  const setRaw = (score: string) => setUrl({ score });
  const meta = ENGLISH_TESTS.find((t) => t.id === test) ?? ENGLISH_TESTS[0];
  const score = raw.trim() === "" ? NaN : Number(raw);
  const result = Number.isFinite(score) ? convertEnglishScore(test, score) : null;
  const invalid = raw.trim() !== "" && !result;
  const withMins = colleges.filter((c) => c.ielts != null || c.toefl != null || c.det != null);

  return (
    <div className="mx-auto max-w-[960px] space-y-6 pb-6">
      <ToolHero
        signedIn={isSignedIn}
        title="English converter"
        lede="Compare IELTS, TOEFL and Duolingo scores with college requirements."
      />

      <ToolPanel>
        <Card className="gap-5 p-6">
          <div className="space-y-2">
            <h2 className="mb-4 text-title font-semibold tracking-tight">Your test</h2>
            <Segmented
              label="Test"
              value={familyOf(test)}
              options={FAMILY}
              onChange={(f) => {
                const next: EnglishTest = f === "IELTS" ? "IELTS" : f === "DET" ? "DET" : "TOEFL_LEGACY";
                setUrl({ test: next, score: String(ENGLISH_TESTS.find((t) => t.id === next)?.example ?? "") });
              }}
            />
            {familyOf(test) === "TOEFL" ? (
              <Segmented
                small
                label="TOEFL scale"
                value={test}
                options={[
                  { id: "TOEFL_LEGACY", label: "Total (0–120)" },
                  { id: "TOEFL_BAND", label: "Band (1–6)" },
                ]}
                onChange={(v) => setUrl({ test: v, score: String(ENGLISH_TESTS.find((t) => t.id === v)?.example ?? "") })}
              />
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="english-score">Overall score <span className="font-normal text-muted-foreground">· {SCALE_LABEL[test]}</span></Label>
            <Input
              id="english-score"
              inputMode="decimal"
              value={raw}
              onChange={(e) => setRaw(e.target.value)}
              placeholder={String(meta.example)}
              aria-invalid={invalid || undefined}
              className="num h-12 text-base md:h-12"
            />
            <FieldError msg={invalid ? `Enter a ${meta.short} score from ${meta.min} to ${meta.max}, in steps of ${meta.step}.` : undefined} />
          </div>

        </Card>

        <Card className="gap-4 p-6" aria-live="polite" data-testid="english-result">
          <h2 className="text-title font-semibold tracking-[-.01em] text-ink">Estimated equivalents</h2>
          {result ? (
            <dl className="divide-y">
              {result.equivalents.filter((e) => e.test !== "CEFR").map((e) => (
                <div key={e.test} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
                  <dt className="min-w-0 text-sm text-ink-2" title={e.source}>
                    {e.test in SCALE_LABEL ? SCALE_LABEL[e.test as EnglishTest] : e.label}
                  </dt>
                  <dd className="shrink-0 text-right text-lg font-semibold tracking-tight text-ink tabular-nums">{e.value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="text-sm text-muted-foreground">Enter a valid score to see equivalents.</p>
          )}
          {result ? (
            <Link
              href={isSignedIn ? "/profile" : "/sign-in?next=%2Fprofile"}
              className="group mt-1 flex min-h-12 items-center justify-between gap-3 rounded-full bg-ink px-5 hover:bg-ink/90 text-body font-semibold text-white outline-2 outline-offset-2 outline-transparent active:scale-[0.98] focus-visible:outline-ring"
            >
              Save {SAVE_NAME[test]} {raw.trim()}
              <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          ) : null}
        </Card>
      </ToolPanel>

      <Card className="gap-4 p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-title font-semibold tracking-[-.01em] text-ink">College minimums</h2>
            <p className="text-sm text-ink-2">
              {result ? `Your ${meta.short} ${raw.trim()} against each college's own minimum.` : "The lowest score each college accepts."}
            </p>
          </div>
          <Link href="/colleges/explore" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-ink underline-offset-4 hover:underline">
            Explore all colleges
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        {withMins.length === 0 ? (
          <p className="text-sm text-muted-foreground">{en.brand.notVerified}</p>
        ) : (
          <ul className="divide-y">
            {withMins.slice(0, 3).map((c) => {
              const status = result ? STATUS[checkMinimum(test, result.score, c)] : null;
              return (
                <li key={c.slug} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                  <CollegeLogo name={c.name} size={36} />
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <Link href={`/colleges/${c.slug}`} className="text-sm font-semibold text-ink underline-offset-4 hover:underline">
                        {c.name}
                      </Link>
                      {status ? <Badge variant={status.variant} className="shrink-0">{status.text}</Badge> : null}
                    </div>
                    <div className="num text-[13px] text-muted-foreground">
                      IELTS {c.ielts != null ? fmtIelts(c.ielts) : "—"} · TOEFL {c.toefl ?? "—"} · Duolingo {c.det ?? "—"}
                      {c.waiver ? " · Waiver possible" : ""}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <p className="border-t pt-3 text-caption text-muted-foreground">Confirm on each college&apos;s site.</p>
      </Card>
    </div>
  );
}
