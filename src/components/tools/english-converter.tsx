"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "@/components/ui/icons";
import { Badge, Card, FieldError, Input, Label } from "@/components/ui/controls";
import { ToolHero } from "@/components/tools/tool-hero";
import {
  ENGLISH_TESTS,
  checkMinimum,
  convertEnglishScore,
  type EnglishTest,
} from "@/lib/admissions/english-converter";
import { en } from "@/messages/en";
import type { EnglishMinimumRow } from "@/server/tools";
import { PickMenu } from "./pick-menu";
import { useUrlState } from "@/lib/use-url-state";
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
    <div className="mx-auto max-w-[840px] space-y-8 pb-6">
      <ToolHero
        signedIn={isSignedIn}
        title="English converter"
        lede="TOEFL, IELTS and Duolingo, side by side."
        facts={["TOEFL, IELTS and Duolingo", "College minimums"]}
      />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <Card className="gap-5 p-6">
          <div className="space-y-2">
            <Label>Test</Label>
            <PickMenu
              label="Test"
              value={test}
              onChange={(v) => {
                setUrl({ test: v, score: String(ENGLISH_TESTS.find((t) => t.id === v)?.example ?? "") });
              }}
              options={ENGLISH_TESTS.map((t) => ({
                value: t.id,
                text: t.label,
                view: (
                  <span className="flex items-center gap-3">
                    <OrgLogo id={TEST_ORG[t.id]} size="sm" decorative />
                    {TEST_NOTE[t.id] ? <span className="text-label font-medium text-muted-foreground">{TEST_NOTE[t.id]}</span> : null}
                  </span>
                ),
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
              className="max-w-xs tabular-nums"
            />
            <FieldError msg={invalid ? `Enter a ${meta.short} score from ${meta.min} to ${meta.max}, in steps of ${meta.step}.` : undefined} />
          </div>

        </Card>

        <Card className="gap-4 p-6" aria-live="polite" data-testid="english-result">
          <h2 className="text-title font-semibold tracking-[-.01em] text-ink">Equals</h2>
          {result ? (
            <dl className="divide-y">
              {result.equivalents.filter((e) => e.test !== "CEFR").map((e) => (
                <div key={e.test} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
                  <dt className="min-w-0">
                    <span className="flex items-center gap-2 text-sm text-muted-foreground" title={e.source}>
                      {e.test in TEST_ORG ? (
                        <>
                          <OrgLogo id={TEST_ORG[e.test as EnglishTest]} size="md" decorative />
                          <span className="sr-only">{e.label}</span>
                          {TEST_NOTE[e.test as EnglishTest] ? <span>{TEST_NOTE[e.test as EnglishTest]}</span> : null}
                        </>
                      ) : (
                        e.label
                      )}
                    </span>
                  </dt>
                  <dd className="shrink-0 text-right text-sm font-semibold text-ink tabular-nums">{e.value}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="text-sm text-muted-foreground">—</p>
          )}
          {result ? (
            <Link
              href={isSignedIn ? "/profile" : "/sign-in?next=%2Fprofile"}
              className="group mt-1 flex min-h-12 items-center justify-between gap-3 rounded-[14px] bg-ink px-4 text-body font-semibold text-white outline-2 outline-offset-2 outline-transparent active:scale-[0.98] focus-visible:outline-ring"
            >
              Save {SAVE_NAME[test]} {raw.trim()}
              <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          ) : null}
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
                  <CollegeLogo name={c.name} size={48} />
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
        <p className="border-t pt-3 text-caption text-muted-foreground">Confirm on each college&apos;s site.</p>
      </Card>
    </div>
  );
}
