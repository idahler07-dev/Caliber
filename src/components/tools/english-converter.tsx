"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "@/components/ui/icons";
import { Badge, Card, FieldError, Input, Label } from "@/components/ui/controls";
import { Pane, ToolHero, Workbench } from "@/components/tools/tool-hero";
import { Button } from "@/components/ui/button";
import { TextLink } from "@/components/ui/text-link";
import {
  ENGLISH_TESTS,
  checkMinimum,
  convertEnglishScore,
  type EnglishTest,
} from "@/lib/admissions/english-converter";
import { en } from "@/messages/en";
import type { EnglishMinimumRow } from "@/server/tools";
import { PickMenu } from "./pick-menu";
import { CollegeLogo } from "@/components/ui/data";
import { OrgLogo } from "@/components/ui/org-logo";
import type { OrgId } from "@/lib/org-logos";

const STATUS = {
  meets: { variant: "ok", text: "Meets minimum" },
  below: { variant: "warn", text: "Below minimum" },
  unclear: { variant: "muted", text: "At minimum" },
  none: { variant: "muted", text: "No minimum" },
} as const;

/** Each test shows its maker's logo alone; the name stays for screen readers. TOEFL has two scales, so those two carry a short word. */
const TEST_ORG: Record<EnglishTest, OrgId> = {
  TOEFL_BAND: "toefl",
  TOEFL_LEGACY: "toefl",
  IELTS: "ielts",
  DET: "duolingo-english-test",
};
const TEST_NOTE: Partial<Record<EnglishTest, string>> = { TOEFL_BAND: "Band score", TOEFL_LEGACY: "Total score" };

/** Data rows read like a timetable: plain UI text, no wordmarks. */
const TEST_TEXT: Record<EnglishTest, string> = {
  TOEFL_BAND: "TOEFL iBT · Band score",
  TOEFL_LEGACY: "TOEFL iBT · Total score",
  IELTS: "IELTS Academic",
  DET: "Duolingo English Test",
};

const SAVE_NAME: Record<EnglishTest, string> = { TOEFL_BAND: "TOEFL", TOEFL_LEGACY: "TOEFL", IELTS: "IELTS", DET: "Duolingo" };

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
    <div className="pb-6">
      <ToolHero
        signedIn={isSignedIn}
        title="English converter"
        lede="TOEFL, IELTS and Duolingo, side by side."
      />

      <Workbench>
        <Pane span={5} sticky>
          <Card className="gap-5 p-5 sm:p-6">
            <div className="space-y-2">
              <Label>Test</Label>
              <PickMenu
                label="Test"
                value={test}
                onChange={(v) => {
                  setTest(v);
                  setRaw(String(ENGLISH_TESTS.find((t) => t.id === v)?.example ?? ""));
                }}
                options={ENGLISH_TESTS.map((t) => ({
                  value: t.id,
                  text: t.label,
                  view: <TestName id={t.id} />,
                }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="english-score">Overall score</Label>
              <Input
                id="english-score"
                inputMode="decimal"
                value={raw}
                onChange={(e) => setRaw(e.target.value)}
                placeholder={String(meta.example)}
                aria-invalid={invalid || undefined}
                className="min-h-14 text-body font-semibold tabular-nums"
              />
              <FieldError msg={invalid ? `Enter a ${meta.short} score from ${meta.min} to ${meta.max}, in steps of ${meta.step}.` : undefined} />
            </div>
          </Card>
        </Pane>

        <Pane span={7}>
          <Card className="gap-4 p-5 sm:p-6" aria-live="polite" data-testid="english-result">
            <h2 className="text-title font-semibold tracking-[-.01em] text-ink">Equals</h2>
            {result ? (
              <dl className="divide-y">
                {result.equivalents.filter((e) => e.test !== "CEFR").map((e) => (
                  <div key={e.test} className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-4 py-3 first:pt-0 last:pb-0">
                    <dt className="min-w-0 truncate text-sm text-ink-2" title={e.source}>
                      {e.test in TEST_TEXT ? TEST_TEXT[e.test as EnglishTest] : e.label}
                    </dt>
                    <dd className="text-right text-[17px] leading-6 font-semibold text-ink tabular-nums">{e.value}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="text-sm text-muted-foreground">Enter a score to see what it equals.</p>
            )}
            {result ? (
              <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-caption text-muted-foreground">From each test maker&apos;s published tables.</p>
                <Button asChild size="lg" className="max-sm:w-full">
                  <Link href={isSignedIn ? "/profile" : "/sign-in?next=%2Fprofile"}>
                    Save {SAVE_NAME[test]} {raw.trim()}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            ) : null}
          </Card>

          <Card className="gap-4 p-5 sm:p-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-title font-semibold tracking-[-.01em] text-ink">College minimums</h2>
                <p className="text-sm text-ink-2">
                  {result ? `Your ${meta.short} ${raw.trim()} against each college's own minimum.` : "The lowest score each college accepts."}
                </p>
              </div>
              <TextLink href="/colleges/explore">Explore all colleges</TextLink>
            </div>
            {withMins.length === 0 ? (
              <p className="text-sm text-muted-foreground">{en.brand.notVerified}</p>
            ) : (
              <ul className="divide-y">
                {withMins.slice(0, 3).map((c) => {
                  const status = result ? STATUS[checkMinimum(test, result.score, c)] : null;
                  return (
                    <li key={c.slug} className="flex items-start gap-3 py-3.5 first:pt-0 last:pb-0">
                      <CollegeLogo name={c.name} size={40} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                          <Link href={`/colleges/${c.slug}`} className="text-sm font-semibold text-ink underline-offset-4 hover:underline">
                            {c.name}
                          </Link>
                          {status ? <Badge variant={status.variant}>{status.text}</Badge> : null}
                        </div>
                        <div className="mt-0.5 text-label text-muted-foreground tabular-nums">
                          IELTS {c.ielts != null ? fmtIelts(c.ielts) : en.brand.notVerified} · TOEFL {c.toefl ?? en.brand.notVerified} · Duolingo{" "}
                          {c.det ?? en.brand.notVerified}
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
        </Pane>
      </Workbench>
    </div>
  );
}

/* In the picker: the test maker's wordmark in one fixed 24px-high slot, so every logo sits on the same line, plus the scale as text. */
function TestName({ id }: { id: EnglishTest }) {
  return (
    <span className="flex items-center gap-3">
      <span className="flex h-6 w-[88px] items-center">
        <OrgLogo id={TEST_ORG[id]} size="sm" decorative className="max-h-6 max-w-full object-left" />
      </span>
      {TEST_NOTE[id] ? <span className="text-label font-medium text-muted-foreground">{TEST_NOTE[id]}</span> : null}
    </span>
  );
}
