"use client";

import * as React from "react";
import { CollegeLogo } from "@/components/ui/data";
import Link from "next/link";
import { ArrowRight } from "@/components/ui/icons";
import type { GradeScale } from "@/generated/prisma/client";
import { Button } from "@/components/ui/button";
import { Badge, Card, FieldError, Input, Label } from "@/components/ui/controls";
import { ToolPanel } from "@/components/tools/tool-panel";
import { ToolHero } from "@/components/tools/tool-hero";
import { PickMenu } from "@/components/tools/pick-menu";
import { useUrlState } from "@/lib/use-url-state";
import { normalizeGpaTo4 } from "@/lib/admissions/gpa";
import { en } from "@/messages/en";

export type ToolCollegeRow = {
  id: string;
  slug: string;
  name: string;
  shortName: string | null;
  city: string;
  state: string;
  admitRate: number | null;
  sat25: number | null;
  sat75: number | null;
  gpaAvg: number | null;
  costOfAttendance: number | null;
  testPolicy: "REQUIRED" | "TEST_OPTIONAL" | "TEST_BLIND" | "UNKNOWN";
  meetsFullNeedIntl: boolean;
  isfaaAccepted: boolean;
};

type ScaleOption = {
  id: Exclude<GradeScale, "OTHER">;
  label: string;
  suffix: string;
  placeholder: string;
  helper: string;
  defaultSample: string;
};

/* Short labels, in the order most applicants abroad use them. */
const SCALE_OPTIONS: ScaleOption[] = [
  { id: "IB_45", label: "IB", suffix: "/ 45", placeholder: "39", helper: "Your IB total, out of 45.", defaultSample: "39" },
  { id: "A_LEVELS", label: "A-level", suffix: "", placeholder: "A*AA", helper: "Your A-level grades together, like A*AA.", defaultSample: "A*AA" },
  { id: "PERCENT_100", label: "100%", suffix: "%", placeholder: "92", helper: "Your average, from 0 to 100.", defaultSample: "92" },
  { id: "GPA_4", label: "4.0", suffix: "/ 4.0", placeholder: "3.85", helper: "Your GPA, up to 4.3.", defaultSample: "3.85" },
  { id: "GPA_5", label: "5.0", suffix: "/ 5.0", placeholder: "4.6", helper: "Your average, from 0 to 5.", defaultSample: "4.6" },
];

export function GpaConverterTool({
  colleges,
  isSignedIn,
}: {
  colleges: ToolCollegeRow[];
  isSignedIn: boolean;
}) {
  const [url, setUrl] = useUrlState({ scale: "IB_45", grade: "39" }, { scale: (v) => SCALE_OPTIONS.some((o) => o.id === v) });
  const scale = url.scale as Exclude<GradeScale, "OTHER">;
  const rawValue = url.grade;
  const setRawValue = (grade: string) => setUrl({ grade });

  const activeScale =
    SCALE_OPTIONS.find((opt) => opt.id === scale) ?? SCALE_OPTIONS[0];
  const converted = normalizeGpaTo4(scale, rawValue);
  const invalidInput = rawValue.trim().length > 0 && converted === null;

  const comparedColleges = React.useMemo(() => {
    const withGpa = colleges.filter((c) => c.gpaAvg !== null);
    if (converted === null) return withGpa.slice(0, 3);
    return [...withGpa]
      .sort((a, b) => {
        const diffA = Math.abs((a.gpaAvg ?? 0) - converted);
        const diffB = Math.abs((b.gpaAvg ?? 0) - converted);
        return diffA - diffB;
      })
      .slice(0, 3);
  }, [colleges, converted]);

  return (
    <div className="mx-auto max-w-[960px] space-y-6 pb-6">
      <ToolHero
        signedIn={isSignedIn}
        title="GPA converter"
        lede="Your grades on the US 4.0 scale."
        facts={["IB, A-level, 100%, 4.0, 5.0", "Colleges near your GPA"]}
      />

      <ToolPanel>
        <Card className="@container gap-4 p-5">
          <h2 className="text-title font-semibold tracking-tight">Your grades</h2>
          <div className="grid gap-3 @min-[265px]:grid-cols-[minmax(110px,1fr)_minmax(140px,1.2fr)]">
            <div className="space-y-2">
              <Label id="gpa-scale-label">Scale</Label>
              <PickMenu
                label="Scale"
                value={scale}
                onChange={(v) => {
                  setUrl({ scale: v, grade: SCALE_OPTIONS.find((o) => o.id === v)?.defaultSample ?? "" });
                }}
                options={SCALE_OPTIONS.map((o) => ({ value: o.id, view: o.label, text: o.label }))}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="gpa-raw-input">Grade</Label>
              <div className="relative">
                <Input
                  id="gpa-raw-input"
                  value={rawValue}
                  onChange={(e) => setRawValue(e.target.value)}
                  placeholder={activeScale.placeholder}
                  aria-invalid={invalidInput || undefined}
                  inputMode={scale === "A_LEVELS" ? "text" : "decimal"}
                  className={`h-12 text-body font-semibold tabular-nums md:h-12 ${activeScale.suffix ? "pr-16" : ""}`}
                />
                {activeScale.suffix ? (
                  <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-body text-muted-foreground">
                    {activeScale.suffix}
                  </span>
                ) : null}
              </div>
            </div>
          </div>
          {!invalidInput && <p className="text-sm text-ink-muted">{activeScale.helper}</p>}
          {invalidInput && <FieldError msg={`That isn't a grade on this scale. ${activeScale.helper}`} />}
        </Card>

        <Card className="gap-4 p-6" data-testid="gpa-result">
          <div className="text-label font-medium text-muted-foreground">Your US GPA</div>
          <div className="tabular-nums" aria-live="polite">
            <span className="num text-[clamp(48px,7vw,64px)] leading-none font-semibold tracking-[-0.03em] text-ink">{converted !== null ? converted.toFixed(2) : "—"}</span>
            {converted !== null ? <span className="text-lead text-muted-foreground"> / 4.0</span> : null}
          </div>
          {converted !== null && (
            <div aria-hidden="true" className="mx-1 mt-1">
              <div className="relative h-1 rounded-full bg-ink/15">
                <div className="absolute inset-y-0 left-0 rounded-full bg-ink motion-safe:transition-[width]" style={{ width: `${Math.min(100, converted * 25)}%` }}>
                  <span className="absolute top-1/2 right-0 size-3.5 translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-brand bg-surface" />
                </div>
              </div>
              <div className="mt-2 flex justify-between text-xs text-ink-muted tabular-nums">
                {[0, 1, 2, 3, 4].map(n => <span key={n}>{n}</span>)}
              </div>
            </div>
          )}
          <p className="text-sm text-ink-2">
            {converted !== null
              ? converted >= 3.85
                ? "In the range of the most selective US colleges."
                : converted >= 3.5
                  ? "In range for many selective US colleges."
                  : converted >= 3.0
                    ? "In range for many US colleges."
                    : "Below the range most US colleges publish. Check each college's own scale."
              : "Enter your grades to see your US GPA."}
          </p>
          <Button asChild className="min-h-11 w-full">
            <Link href={isSignedIn ? "/profile" : "/sign-in?next=%2Fprofile"}>
              Save my GPA
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
          <p className="border-t pt-3 text-caption text-muted-foreground">An estimate. Colleges read your own scale.</p>
        </Card>
      </ToolPanel>

      {/* Three colleges near this GPA (hidden when there are none to show, never an empty card) */}
      {comparedColleges.length > 0 ? (
      <Card className="gap-4 p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-title font-semibold tracking-[-.01em] text-ink">Colleges near your GPA</h2>
            <p className="text-sm text-ink-2">
              {converted !== null ? `Average GPA closest to your ${converted.toFixed(2)}.` : "Enter your grades to compare."}
            </p>
          </div>
          <Link href="/colleges/explore" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-ink underline-offset-4 hover:underline">
            Explore all colleges
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="divide-y">
          {comparedColleges.map((c) => {
            const diff = converted !== null && c.gpaAvg !== null ? converted - c.gpaAvg : null;
            return (
              <div key={c.id} className="flex flex-col gap-2 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                  <CollegeLogo name={c.name} size={36} />
                  <div className="min-w-0 space-y-0.5">
                    <Link href={`/colleges/${c.slug}`} className="text-sm font-semibold text-ink underline-offset-4 hover:underline">
                      {c.name}
                    </Link>
                    <div className="text-label text-muted-foreground tabular-nums">
                      {c.city}, {c.state} · Average GPA {c.gpaAvg !== null ? c.gpaAvg.toFixed(2) : en.brand.notVerified} · Admits{" "}
                      {c.admitRate !== null ? `${Math.round(c.admitRate * 100)}%` : en.brand.notVerified}
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {diff !== null ? (
                    <Badge variant={diff >= 0.05 ? "ok" : diff >= -0.15 ? "muted" : "warn"}>
                      {diff >= 0.05 ? "Above its average" : diff >= -0.15 ? "Near its average" : "Below its average"}
                    </Badge>
                  ) : null}
                  {c.meetsFullNeedIntl ? <Badge variant="ok">Full need met</Badge> : null}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
      ) : null}
    </div>
  );
}
