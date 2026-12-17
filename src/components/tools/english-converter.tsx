"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Badge, Card, FieldError, Input, Label } from "@/components/ui/controls";
import { CollegeLogo } from "@/components/ui/data";
import { ToolHero } from "@/components/tools/tool-hero";
import {
  ENGLISH_TESTS,
  checkMinimum,
  convertEnglishScore,
  type EnglishTest,
} from "@/lib/admissions/english-converter";
import { en } from "@/messages/en";
import type { EnglishMinimumRow } from "@/server/tools";
import { ChoiceButton } from "./choice-button";
import { OrgLogo } from "@/components/ui/org-logo";
import { orgNotAffiliated, type OrgId } from "@/lib/org-logos";

const STATUS = {
  meets: { variant: "ok", text: "Meets the minimum" },
  below: { variant: "warn", text: "Below the minimum" },
  unclear: { variant: "muted", text: "Right at the minimum" },
  none: { variant: "muted", text: "No minimum set" },
} as const;

/** The test maker whose logo sits beside each test. */
const TEST_ORG: Record<EnglishTest, OrgId> = {
  TOEFL_BAND: "toefl",
  TOEFL_LEGACY: "toefl",
  IELTS: "ielts",
  DET: "duolingo-english-test",
};
const TEST_ORGS: OrgId[] = ["toefl", "ielts", "duolingo-english-test"];

const fmtIelts = (n: number) => (Number.isInteger(n) ? n.toFixed(1) : String(n));

export function EnglishConverter({ colleges, isSignedIn }: { colleges: EnglishMinimumRow[]; isSignedIn: boolean }) {
  const [test, setTest] = React.useState<EnglishTest>("IELTS");
  const [raw, setRaw] = React.useState("7");
  const meta = ENGLISH_TESTS.find((t) => t.id === test) ?? ENGLISH_TESTS[0];
  const score = raw.trim() === "" ? NaN : Number(raw);
  const result = Number.isFinite(score) ? convertEnglishScore(test, score) : null;
  const invalid = raw.trim() !== "" && !result;
  const withMins = colleges.filter((c) => c.ielts != null || c.toefl != null || c.det != null);

  return (
    <div className="space-y-8 pb-6">
      <ToolHero
        signedIn={isSignedIn}
        title="English score converter"
        lede="Compare a TOEFL, IELTS or Duolingo English Test score across all three, and see your CEFR level."
        facts={["TOEFL, IELTS and Duolingo", "CEFR level", "College minimums"]}
        aside={
          <Button asChild variant="secondary" className="min-h-11 px-4">
            <Link href={isSignedIn ? "/profile" : "/sign-in?next=%2Fprofile"}>
              Save my score
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <Card className="gap-5 p-6">
          <div className="space-y-2.5">
            <Label id="english-test-label">1. Your test</Label>
            <div role="group" aria-labelledby="english-test-label" className="grid gap-2 sm:grid-cols-2">
              {ENGLISH_TESTS.map((t) => (
                <ChoiceButton
                  key={t.id}
                  selected={test === t.id}
                  onClick={() => {
                    setTest(t.id);
                    setRaw(t.example);
                  }}
                  className="flex flex-col items-start gap-1.5 py-2.5"
                >
                  <OrgLogo id={TEST_ORG[t.id]} size="xs" decorative />
                  <span>{t.label}</span>
                </ChoiceButton>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="english-score">2. Enter your overall score</Label>
            <Input
              id="english-score"
              inputMode="decimal"
              value={raw}
              onChange={(e) => setRaw(e.target.value)}
              placeholder={`For example ${meta.example}`}
              aria-invalid={invalid || undefined}
              aria-describedby="english-score-help"
              className="max-w-xs tabular-nums"
            />
            <p id="english-score-help" className="text-label text-muted-foreground">
              From {meta.min} to {meta.max}, in steps of {meta.step}.
            </p>
            <FieldError msg={invalid ? `Enter a ${meta.short} score from ${meta.min} to ${meta.max}, in steps of ${meta.step}.` : undefined} />
          </div>

          <p className="border-t pt-4 text-caption text-muted-foreground" data-testid="org-not-affiliated">
            {orgNotAffiliated(TEST_ORGS)}
          </p>
        </Card>

        <Card className="gap-4 p-6" aria-live="polite" data-testid="english-result">
          <div className="text-label font-medium text-muted-foreground">Your CEFR level</div>
          <div className="text-[48px] leading-[52px] font-semibold tracking-[-0.03em] text-ink tabular-nums" data-testid="english-cefr">
            {result ? result.cefr.value : "—"}
          </div>
          {result ? (
            <dl className="divide-y">
              {result.equivalents.map((e) => (
                <div key={e.test} className="flex items-baseline justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
                  <dt className="min-w-0">
                    <span className="flex items-center gap-2 text-sm text-ink-2">
                      {e.test in TEST_ORG ? <OrgLogo id={TEST_ORG[e.test as EnglishTest]} size="xs" decorative /> : null}
                      {e.label}
                    </span>
                    <span className="block text-caption text-muted-foreground">{e.source}</span>
                  </dt>
                  <dd className="shrink-0 text-right text-sm font-semibold text-ink tabular-nums">{e.value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="text-sm text-ink-2">Enter your score to compare it.</p>
          )}
          <p className="border-t pt-3 text-caption text-muted-foreground">
            TOEFL tests from January 21, 2026 report a 1 to 6 band, so both TOEFL scales are shown. Each test maker publishes these comparisons.
          </p>
        </Card>
      </div>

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
                <li key={c.slug} className="flex flex-col gap-1.5 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-3">
                  <CollegeLogo name={c.name} size={40} />
                  <div className="min-w-0 space-y-0.5">
                    <Link href={`/colleges/${c.slug}`} className="text-sm font-semibold text-ink underline-offset-4 hover:underline">
                      {c.name}
                    </Link>
                    <div className="text-label text-muted-foreground tabular-nums">
                      IELTS {c.ielts != null ? fmtIelts(c.ielts) : en.brand.notVerified} · TOEFL {c.toefl ?? en.brand.notVerified} · Duolingo{" "}
                      {c.det ?? en.brand.notVerified}
                      {c.waiver ? " · Waiver possible" : ""}
                    </div>
                  </div>
                  </div>
                  {status ? <Badge variant={status.variant}>{status.text}</Badge> : null}
                </li>
              );
            })}
          </ul>
        )}
        <p className="border-t pt-3 text-caption text-muted-foreground">Minimums change, so confirm each one on the college&apos;s admissions page.</p>
      </Card>
    </div>
  );
}
