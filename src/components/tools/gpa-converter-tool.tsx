"use client";

import * as React from "react";
import { CollegeLogo } from "@/components/ui/data";
import Link from "next/link";
import { ArrowRight } from "@/components/ui/icons";
import type { GradeScale } from "@/generated/prisma/client";
import { Button } from "@/components/ui/button";
import { Badge, Card, FieldError, Input, Label } from "@/components/ui/controls";
import { Pane, ToolHero, Workbench } from "@/components/tools/tool-hero";
import { TextLink } from "@/components/ui/text-link";
import { PickMenu } from "@/components/tools/pick-menu";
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
  const [scale, setScale] = React.useState<Exclude<GradeScale, "OTHER">>("IB_45");
  const [rawValue, setRawValue] = React.useState("39");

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
    <div className="pb-6">
      <ToolHero
        signedIn={isSignedIn}
        title="GPA converter"
        lede="Your grades on the US 4.0 scale."
      />

      <Workbench>
        <Pane span={5} sticky>
          <Card className="gap-5 p-5 sm:p-6">
            <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-3">
              <div className="space-y-2">
                <Label id="gpa-scale-label">Scale</Label>
                <PickMenu
                  label="Scale"
                  value={scale}
                  onChange={(v) => {
                    setScale(v);
                    setRawValue(SCALE_OPTIONS.find((o) => o.id === v)?.defaultSample ?? "");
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
                    className="min-h-14 pr-16 text-body font-semibold tabular-nums"
                  />
                  {activeScale.suffix ? (
                    <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-body text-muted-foreground">
                      {activeScale.suffix}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
            {invalidInput ? <FieldError msg={`That isn't a grade on this scale. ${activeScale.helper}`} /> : <p className="-mt-2 text-label text-muted-foreground">{activeScale.helper}</p>}
            {scale === "IB_45" ? (
              <p className="border-t pt-4 text-caption leading-5 text-muted-foreground">
                The IB publishes no GPA table. Caliber reads a 7 as an A and a 6 as an A-, and matches totals to the IB scores US colleges admit, so 39 reads as about 3.9.
              </p>
            ) : null}
          </Card>
        </Pane>

        <Pane span={7}>
          <Card className="gap-4 p-5 sm:p-6" data-testid="gpa-result">
            <div className="text-label font-medium text-muted-foreground">Your US GPA</div>
            <div className="tabular-nums">
              <span className="text-[52px] leading-[56px] font-semibold tracking-[-0.035em] text-ink">{converted !== null ? converted.toFixed(2) : "—"}</span>
              {converted !== null ? <span className="text-lead text-muted-foreground"> / 4.0</span> : null}
            </div>
            <p className="text-body text-ink-2">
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
            <div className="flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-caption text-muted-foreground">An estimate. Colleges read your own scale.</p>
              <Button asChild size="lg" className="max-sm:w-full">
                <Link href={isSignedIn ? "/profile" : "/sign-in?next=%2Fprofile"}>
                  Save my GPA
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </Card>

          {/* Three colleges near this GPA */}
          <Card className="gap-4 p-5 sm:p-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-title font-semibold tracking-[-.01em] text-ink">Colleges near your GPA</h2>
                <p className="text-sm text-ink-2">
                  {converted !== null ? `Average GPA closest to your ${converted.toFixed(2)}.` : "Enter your grades to compare."}
                </p>
              </div>
              <TextLink href="/colleges/explore">Explore all colleges</TextLink>
            </div>

            <ul className="divide-y">
              {comparedColleges.map((c) => {
                const diff = converted !== null && c.gpaAvg !== null ? converted - c.gpaAvg : null;
                return (
                  <li key={c.id} className="flex items-start gap-3 py-3.5 first:pt-0 last:pb-0">
                    <CollegeLogo name={c.name} size={40} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                        <Link href={`/colleges/${c.slug}`} className="text-sm font-semibold text-ink underline-offset-4 hover:underline">
                          {c.name}
                        </Link>
                        {diff !== null ? (
                          <Badge variant={diff >= 0.05 ? "ok" : diff >= -0.15 ? "muted" : "warn"}>
                            {diff >= 0.05 ? "Above its average" : diff >= -0.15 ? "Near its average" : "Below its average"}
                          </Badge>
                        ) : null}
                      </div>
                      <div className="mt-0.5 text-label text-muted-foreground tabular-nums">
                        {c.city}, {c.state} · Average GPA {c.gpaAvg !== null ? c.gpaAvg.toFixed(2) : en.brand.notVerified} · Admits{" "}
                        {c.admitRate !== null ? `${Math.round(c.admitRate * 100)}%` : en.brand.notVerified}
                        {c.meetsFullNeedIntl ? " · Full need met" : ""}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Card>
        </Pane>
      </Workbench>
    </div>
  );
}
