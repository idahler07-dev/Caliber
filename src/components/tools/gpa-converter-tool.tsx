"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Calculator, Info } from "@/components/ui/icons";
import type { GradeScale } from "@/generated/prisma/client";
import { Button } from "@/components/ui/button";
import { Badge, Card, FieldError, Input, Label, Overline } from "@/components/ui/controls";
import { PageHeader } from "@/components/ui/layout";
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
    placeholder: "e.g. 92",
    helper: "Enter your percentage average from 0 to 100.",
    defaultSample: "92",
  },
  {
    id: "GPA_5",
    label: "5.0 scale",
    placeholder: "e.g. 4.6",
    helper: "Enter your average from 0.0 to 5.0.",
    defaultSample: "4.6",
  },
  {
    id: "IB_45",
    label: "IB Diploma (/45)",
    placeholder: "e.g. 39",
    helper: "Enter predicted or final total IB points from 0 to 45.",
    defaultSample: "39",
  },
  {
    id: "A_LEVELS",
    label: "UK A-Levels",
    placeholder: "e.g. A*AA",
    helper: "Enter subject grades such as A*AA, AAB, or BBB.",
    defaultSample: "A*AA",
  },
  {
    id: "GPA_4",
    label: "4.0 scale",
    placeholder: "e.g. 3.85",
    helper: "Enter unweighted or weighted GPA up to 4.3 (capped at 4.00 US).",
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
    if (converted === null) return withGpa.slice(0, 8);
    return [...withGpa]
      .sort((a, b) => {
        const diffA = Math.abs((a.gpaAvg ?? 0) - converted);
        const diffB = Math.abs((b.gpaAvg ?? 0) - converted);
        return diffA - diffB;
      })
      .slice(0, 8);
  }, [colleges, converted]);

  return (
    <div className="space-y-8 py-6">
      <PageHeader
        kicker="Free tool"
        title="International GPA to US 4.0 converter"
        lede="Your percentage, 5.0, IB or A-Level grades on the US 4.0 scale, next to US colleges."
        aside={
          <Button asChild variant="secondary" className="min-h-11 px-4">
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
            <Label>1. Choose your school&apos;s grading scale</Label>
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
                      "min-h-11 cursor-pointer rounded-[12px] bg-white px-3 text-sm font-medium whitespace-nowrap text-ink outline-none transition-[box-shadow] duration-150 focus-visible:shadow-[0_0_0_2px_var(--ink),0_0_0_5px_rgba(23,23,23,.08)]",
                      selected ? "font-semibold shadow-[0_0_0_1.5px_var(--ink)]" : "shadow-[0_0_0_1px_var(--border)] hover:shadow-[0_0_0_1px_rgba(23,23,23,.28)]",
                    )}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="gpa-raw-input">2. Enter your average or grades</Label>
            <Input
              id="gpa-raw-input"
              value={rawValue}
              onChange={(e) => setRawValue(e.target.value)}
              placeholder={activeScale.placeholder}
              aria-invalid={invalidInput || undefined}
              className="max-w-xs"
            />
            <p className="text-xs text-muted-foreground">{activeScale.helper}</p>
            <FieldError
              msg={
                invalidInput
                  ? `Enter a valid ${activeScale.label.toLowerCase()} value (${activeScale.placeholder}).`
                  : undefined
              }
            />
          </div>

          <div className="flex items-start gap-2 rounded-xl bg-subtle p-3.5 text-xs leading-relaxed text-ink-2">
            <Info className="mt-0.5 size-4 shrink-0 text-cal" aria-hidden="true" />
            <p>
              Colleges read your transcript in your country&apos;s own scale. This is an estimate to compare with.
            </p>
          </div>
        </Card>

        <CalPeek size={52}>
        <Card className="h-full gap-4 p-6">
          <div className="flex items-center gap-3">
            <div className="grid size-11 place-items-center rounded-xl bg-subtle text-ink">
              <Calculator className="size-5 text-cal" aria-hidden="true" />
            </div>
            <div>
              <Overline className="mb-0.5">Estimated US equivalent</Overline>
              <div className="text-xs text-muted-foreground">
                Normalized 4.00 scale
              </div>
            </div>
          </div>

          <div className="text-4xl font-semibold tracking-[-0.03em] text-ink tabular-nums">
            {converted !== null ? `${converted.toFixed(2)} / 4.00` : "—"}
          </div>

          <p className="text-xs leading-relaxed text-ink-2">
            {converted !== null
              ? converted >= 3.85
                ? "Competitive across highly selective US universities alongside strong coursework."
                : converted >= 3.5
                  ? "Solid foundation across selective and match US colleges."
                  : "Focus on Match and Safety colleges where your coursework and aid profile shine."
              : "Enter a score on the left to calculate an estimated 4.00 GPA."}
          </p>

          <Button asChild variant="secondary" className="min-h-11 w-full">
            <Link href={isSignedIn ? "/profile" : "/sign-in?next=%2Fprofile"}>
              Save GPA &amp; get 9 college matches
            </Link>
          </Button>
        </Card>
        </CalPeek>
      </div>

      {/* College GPA comparison */}
      <Card className="gap-4 p-6">
        <div>
          <Overline className="mb-1">College context</Overline>
          <h2 className="text-body font-semibold tracking-[-.01em] text-ink">
            Colleges near your GPA
          </h2>
          <p className="text-sm text-ink-2">
            {converted !== null
              ? `Closest matches around ${converted.toFixed(2)} on a 4.00 scale.`
              : "Sample colleges from Caliber's international-aid dataset."}
          </p>
        </div>

        <div className="divide-y">
          {comparedColleges.map((c) => {
            const diff =
              converted !== null && c.gpaAvg !== null
                ? converted - c.gpaAvg
                : null;
            return (
              <div
                key={c.id}
                className="flex flex-col gap-2 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <CollegeLogo name={c.name} size={36} />
                  <div className="min-w-0 space-y-0.5">
                  <Link
                    href={`/colleges/${c.slug}`}
                    className="text-sm font-semibold text-ink underline-offset-4 hover:underline"
                  >
                    {c.name}
                  </Link>
                  <div className="text-xs text-muted-foreground tabular-nums">
                    {c.city}, {c.state} · Avg GPA{" "}
                    {c.gpaAvg !== null ? c.gpaAvg.toFixed(2) : en.brand.notVerified}{" "}
                    · Admit{" "}
                    {c.admitRate !== null
                      ? `${Math.round(c.admitRate * 100)}%`
                      : en.brand.notVerified}
                  </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {diff !== null ? (
                    <Badge
                      variant={
                        diff >= 0.05 ? "ok" : diff >= -0.15 ? "muted" : "warn"
                      }
                    >
                      {diff >= 0.05
                        ? "Above college avg"
                        : diff >= -0.15
                          ? "Near college avg"
                          : "Below college avg"}
                    </Badge>
                  ) : null}
                  {c.meetsFullNeedIntl ? (
                    <Badge variant="ok">Meets full intl need</Badge>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>

        <p className="border-t pt-3 text-xs text-muted-foreground">
         
        </p>
      </Card>
    </div>
  );
}
