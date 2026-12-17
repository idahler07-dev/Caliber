"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "@/components/ui/icons";
import type { GradeScale } from "@/generated/prisma/client";
import { Button } from "@/components/ui/button";
import { Badge, Card, FieldError, Input, Label } from "@/components/ui/controls";
import { ToolHero } from "@/components/tools/tool-hero";
import { CollegeLogo } from "@/components/ui/data";
import { CalPeek } from "@/components/ui/cal-peek";
import { normalizeGpaTo4 } from "@/lib/admissions/gpa";
import { cn } from "@/lib/utils";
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
  placeholder: string;
  helper: string;
  defaultSample: string;
};

const SCALE_OPTIONS: ScaleOption[] = [
  {
    id: "PERCENT_100",
    label: "100% scale",
    placeholder: "For example 92",
    helper: "Your average as a percentage, from 0 to 100.",
    defaultSample: "92",
  },
  {
    id: "GPA_5",
    label: "5.0 scale",
    placeholder: "For example 4.6",
    helper: "Your average on a 5-point scale, from 0 to 5.",
    defaultSample: "4.6",
  },
  {
    id: "IB_45",
    label: "IB Diploma",
    placeholder: "For example 39",
    helper: "Your predicted or final IB total, out of 45.",
    defaultSample: "39",
  },
  {
    id: "A_LEVELS",
    label: "UK A-Levels",
    placeholder: "For example A*AA",
    helper: "Your A-Level grades together, like A*AA or AAB.",
    defaultSample: "A*AA",
  },
  {
    id: "GPA_4",
    label: "4.0 scale",
    placeholder: "For example 3.85",
    helper: "Your GPA up to 4.3. Anything above 4.0 counts as 4.0.",
    defaultSample: "3.85",
  },
];

export function GpaConverterTool({
  colleges,
  isSignedIn,
}: {
  colleges: ToolCollegeRow[];
  isSignedIn: boolean;
}) {
  const [scale, setScale] = React.useState<Exclude<GradeScale, "OTHER">>("PERCENT_100");
  const [rawValue, setRawValue] = React.useState("92");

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
    <div className="space-y-8 pb-6">
      <ToolHero
        signedIn={isSignedIn}
        title="GPA converter"
        lede="See your school's grades on the US 4.0 scale, next to real US colleges."
        facts={["Percent, 5.0, IB and A-Level", "US 4.0 result", "Colleges near your GPA"]}
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <Card className="gap-6 p-6">
          <div className="space-y-2.5">
            <Label>1. Your school&apos;s grading scale</Label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {SCALE_OPTIONS.map((opt) => {
                const selected = scale === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setScale(opt.id);
                      setRawValue(opt.defaultSample);
                    }}
                    aria-pressed={selected}
                    className={cn(
                      "min-h-11 cursor-pointer rounded-[12px] px-3 text-sm font-medium whitespace-nowrap text-ink outline-none transition-[box-shadow,background-color] duration-150 focus-visible:shadow-[0_0_0_2px_var(--ink),0_0_0_5px_rgba(23,23,23,.08)]",
                      selected ? "bg-sky-bg font-semibold text-sky-text shadow-[0_0_0_1.5px_var(--sky)]" : "bg-white shadow-[0_0_0_1px_var(--border)] hover:shadow-[0_0_0_1px_rgba(23,23,23,.28)]",
                    )}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="gpa-raw-input">2. Your average or grades</Label>
            <Input
              id="gpa-raw-input"
              value={rawValue}
              onChange={(e) => setRawValue(e.target.value)}
              placeholder={activeScale.placeholder}
              aria-invalid={invalidInput || undefined}
              className="max-w-xs"
            />
            {invalidInput ? (
              <FieldError msg={`That isn't a grade on this scale. ${activeScale.helper}`} />
            ) : (
              <p className="text-label text-muted-foreground">{activeScale.helper}</p>
            )}
          </div>
        </Card>

        <CalPeek size={52} className="lg:sticky lg:top-28">
        <Card className="gap-4 p-6" data-testid="gpa-result">
          <div className="text-label font-medium text-muted-foreground">Your US GPA</div>
          <div className="tabular-nums">
            <span className="text-[48px] leading-[52px] font-semibold tracking-[-0.03em] text-ink">{converted !== null ? converted.toFixed(2) : "—"}</span>
            {converted !== null ? <span className="text-lead text-muted-foreground"> / 4.0</span> : null}
          </div>
          <p className="text-sm text-ink-2">
            {converted !== null
              ? converted >= 3.85
                ? "In the range of the most selective US colleges."
                : converted >= 3.5
                  ? "In range for many selective US colleges."
                  : "In range for many US colleges. Aim for those where you sit near their average."
              : "Enter your grades to see your US GPA."}
          </p>
          <Button asChild className="min-h-11 w-full">
            <Link href={isSignedIn ? "/profile" : "/sign-in?next=%2Fprofile"}>
              Save my GPA
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
          <p className="border-t pt-3 text-caption text-muted-foreground">Colleges read your grades on your own country&apos;s scale. Use this to compare.</p>
        </Card>
        </CalPeek>
      </div>

      {/* Three colleges near this GPA */}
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
                  <CollegeLogo name={c.name} size={40} />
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
    </div>
  );
}
