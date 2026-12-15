"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Globe, Info } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Badge, Card, FieldError, Input, Label, Overline } from "@/components/ui/controls";
import { CardTitle } from "@/components/ui/data";
import { PageHeader } from "@/components/ui/layout";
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
  unclear: { variant: "muted", text: "Close to the minimum" },
  none: { variant: "muted", text: "No minimum for this test" },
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
    <div className="space-y-8 py-6">
      <PageHeader
        kicker="Free admissions tool"
        title="English test score converter"
        lede="See how a TOEFL iBT, IELTS or Duolingo English Test score compares across tests and the CEFR."
        aside={
          <Button asChild className="min-h-11 px-4">
            <Link href={isSignedIn ? "/profile" : "/sign-in?next=%2Fprofile"}>
              Save to my profile
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-stretch">
        <Card className="gap-5 p-6">
          <div className="space-y-2.5">
            <Label id="english-test-label">1. Choose your test</Label>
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
              placeholder={`e.g. ${meta.example}`}
              aria-invalid={invalid || undefined}
              aria-describedby="english-score-help"
              className="max-w-xs tabular-nums"
            />
            <p id="english-score-help" className="text-xs text-muted-foreground">
              From {meta.min} to {meta.max}, in steps of {meta.step}.
            </p>
            <FieldError msg={invalid ? `Enter a ${meta.short} score from ${meta.min} to ${meta.max}, in steps of ${meta.step}.` : undefined} />
          </div>

          <div className="flex items-start gap-2 rounded-xl bg-subtle p-3.5 text-xs leading-relaxed text-ink-2">
            <Info className="mt-0.5 size-4 shrink-0 text-cal" aria-hidden="true" />
            <p>
              TOEFL iBT tests taken from January 21, 2026 report a 1 to 6 band. Colleges may still list minimums on the
              old 0 to 120 scale, so both are shown. These comparisons come from each test maker and are a guide, not an
              official equivalence.
            </p>
          </div>
          <p className="-mt-2 text-caption text-muted-foreground" data-testid="org-not-affiliated">
            {orgNotAffiliated(TEST_ORGS)}
          </p>
        </Card>

        <Card className="gap-4 p-6" aria-live="polite" data-testid="english-result">
          <div className="flex items-center gap-3">
            <div className="grid size-11 place-items-center rounded-xl bg-subtle text-ink">
              <Globe className="size-5 text-cal" aria-hidden="true" />
            </div>
            <div>
              <Overline className="mb-0.5">CEFR level</Overline>
              <div className="text-xs text-muted-foreground">{result ? result.cefr.source : "Common European scale"}</div>
            </div>
          </div>
          <div className="text-4xl font-semibold tracking-[-0.03em] text-ink tabular-nums" data-testid="english-cefr">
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
            <p className="text-xs text-ink-2">Enter a score on the left to compare it.</p>
          )}
        </Card>
      </div>

      <Card className="gap-4 p-6">
        <CardTitle icon={Globe} title="Published minimums at colleges in Caliber" />
        <p className="text-sm text-ink-2">
          {result
            ? `Your ${meta.short} ${raw.trim()} against each college's own minimum for that test.`
            : "Each college's minimum for each test."}
        </p>
        {withMins.length === 0 ? (
          <p className="text-sm text-muted-foreground">{en.brand.notVerified}</p>
        ) : (
          <ul className="divide-y">
            {withMins.map((c) => {
              const status = result ? STATUS[checkMinimum(test, result.score, c)] : null;
              return (
                <li key={c.slug} className="flex flex-col gap-1.5 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 space-y-0.5">
                    <Link href={`/colleges/${c.slug}`} className="text-sm font-semibold text-ink underline-offset-4 hover:underline">
                      {c.name}
                    </Link>
                    <div className="text-xs text-muted-foreground tabular-nums">
                      IELTS {c.ielts != null ? fmtIelts(c.ielts) : en.brand.notVerified} · TOEFL {c.toefl ?? en.brand.notVerified} · Duolingo{" "}
                      {c.det ?? en.brand.notVerified}
                      {c.waiver ? " · Waiver possible" : ""}
                    </div>
                  </div>
                  {status ? <Badge variant={status.variant}>{status.text}</Badge> : null}
                </li>
              );
            })}
          </ul>
        )}
        <p className="border-t pt-3 text-xs text-muted-foreground">
          Minimums change. Confirm each one on the college&apos;s own admissions page. Meeting a minimum doesn&apos;t
          make a score competitive. {en.brand.nonAdmissionDisclaimer}
        </p>
      </Card>
    </div>
  );
}
