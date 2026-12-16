"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Plus, Search, Target, X } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Badge, Card, FieldError, Input, Label, Overline } from "@/components/ui/controls";
import { PageHeader } from "@/components/ui/layout";
import { CategoryTag } from "@/components/ui/states";
import { CollegeLogo } from "@/components/ui/data";
import { CalPeek } from "@/components/ui/cal-peek";
import type { ToolCollegeRow } from "@/components/tools/gpa-converter-tool";
import {
  computeSatTargetForCollege,
  computeStudyPace,
} from "@/lib/admissions/sat-target";
import { cn } from "@/lib/utils";
import { en } from "@/messages/en";

const WEEK_OPTIONS = [4, 8, 12, 16, 24] as const;

export function SatTargetTool({
  colleges,
  isSignedIn,
  initialSatScore,
}: {
  colleges: ToolCollegeRow[];
  isSignedIn: boolean;
  initialSatScore: number | null;
}) {
  const [selectedIds, setSelectedIds] = React.useState<string[]>(() => {
    const preferredGroups = [
      ["amherst-college", "sample-amherst"],
      ["university-of-rochester", "sample-rochester"],
      ["depauw-university", "sample-depauw"],
    ];
    const found = preferredGroups
      .map((group) =>
        group.map((slug) => colleges.find((c) => c.slug === slug)?.id).find(Boolean),
      )
      .filter((id): id is string => Boolean(id));
    if (found.length > 0) return found;
    return colleges.slice(0, 3).map((c) => c.id);
  });

  const [collegeSearch, setCollegeSearch] = React.useState("");
  const [currentSatRaw, setCurrentSatRaw] = React.useState(
    initialSatScore !== null ? String(initialSatScore) : "1320",
  );
  const [weeks, setWeeks] = React.useState<number>(12);

  const parsedSat = Number(currentSatRaw);
  const satValid =
    currentSatRaw.trim().length > 0 &&
    Number.isInteger(parsedSat) &&
    parsedSat >= 400 &&
    parsedSat <= 1600;
  const satInvalid = currentSatRaw.trim().length > 0 && !satValid;
  const effectiveSat = satValid ? parsedSat : null;

  const selectedColleges = React.useMemo(
    () =>
      selectedIds
        .map((id) => colleges.find((c) => c.id === id))
        .filter((c): c is ToolCollegeRow => Boolean(c)),
    [colleges, selectedIds],
  );

  const availableColleges = React.useMemo(() => {
    const q = collegeSearch.trim().toLowerCase();
    return colleges
      .filter((c) => !selectedIds.includes(c.id))
      .filter((c) => q.length > 0 && `${c.name} ${c.shortName ?? ""} ${c.city} ${c.state}`.toLowerCase().includes(q))
      .slice(0, 6);
  }, [colleges, selectedIds, collegeSearch]);

  const toggleAdd = (id: string) => {
    if (selectedIds.includes(id) || selectedIds.length >= 4) return;
    setSelectedIds((prev) => [...prev, id]);
    setCollegeSearch("");
  };

  const removeCollege = (id: string) => {
    setSelectedIds((prev) => prev.filter((item) => item !== id));
  };

  const assessments = React.useMemo(
    () =>
      selectedColleges.map((c) => ({
        college: c,
        result: computeSatTargetForCollege({
          college: {
            id: c.id,
            slug: c.slug,
            name: c.name,
            shortName: c.shortName,
            admitRate: c.admitRate,
            sat25: c.sat25,
            sat75: c.sat75,
            testPolicy: c.testPolicy,
          },
          currentSat: effectiveSat,
        }),
      })),
    [selectedColleges, effectiveSat],
  );

  const numericTargets = assessments
    .map((a) => a.result.recommendedTarget)
    .filter((n): n is number => n !== null);
  const overallTargetSat =
    numericTargets.length > 0 ? Math.max(...numericTargets) : null;

  const pace =
    overallTargetSat !== null && effectiveSat !== null
      ? computeStudyPace({
          currentSat: effectiveSat,
          targetSat: overallTargetSat,
          weeksUntilTest: weeks,
        })
      : null;

  return (
    <div className="space-y-8 py-6">
      <PageHeader
        kicker="Free tool"
        title="SAT target score calculator"
        lede="The SAT score each of your colleges asks for, and how much to study each week to get there."
        aside={
          <Button asChild variant="secondary" className="min-h-11 px-4">
            <Link href={isSignedIn ? "/sat" : "/sat-prep"}>
              Practice SAT free
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <div className="space-y-6">
          <Card className="gap-5 p-6">
            <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_auto]">
              <div className="space-y-2">
                <Label htmlFor="sat-current-input">Your current SAT (400–1600)</Label>
                <Input
                  id="sat-current-input"
                  inputMode="numeric"
                  value={currentSatRaw}
                  onChange={(e) => setCurrentSatRaw(e.target.value)}
                  placeholder="e.g. 1320"
                  aria-invalid={satInvalid || undefined}
                />
                <FieldError
                  msg={
                    satInvalid
                      ? "Enter a whole score between 400 and 1600."
                      : undefined
                  }
                />
              </div>

              <div className="space-y-2">
                <Label>Weeks until test day</Label>
                <div className="flex gap-1.5">
                  {WEEK_OPTIONS.map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setWeeks(w)}
                      aria-pressed={weeks === w}
                      className={cn(
                        "min-h-11 min-w-11 cursor-pointer rounded-[12px] bg-white px-3 text-sm font-medium text-ink tabular-nums outline-none transition-[box-shadow] duration-150 focus-visible:shadow-[0_0_0_2px_var(--ink),0_0_0_5px_rgba(23,23,23,.08)]",
                        weeks === w ? "font-semibold shadow-[0_0_0_1.5px_var(--ink)]" : "shadow-[0_0_0_1px_var(--border)] hover:shadow-[0_0_0_1px_rgba(23,23,23,.28)]",
                      )}
                    >
                      {w}w
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-3 border-t pt-4">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="sat-college-search">
                  Colleges to compare ({selectedColleges.length} of 4)
                </Label>
              </div>

              {selectedColleges.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {selectedColleges.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => removeCollege(c.id)}
                      aria-label={`Remove ${c.shortName || c.name}`}
                      className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-[12px] bg-white pr-3 pl-1.5 text-sm font-medium text-ink shadow-[0_0_0_1px_var(--border)] transition-[box-shadow] hover:shadow-[0_0_0_1px_rgba(23,23,23,.28)]"
                    >
                      <CollegeLogo name={c.name} size={28} />
                      <span>{c.shortName || c.name}</span>
                      <X className="size-3.5" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              ) : null}

              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="sat-college-search"
                  value={collegeSearch}
                  onChange={(e) => setCollegeSearch(e.target.value)}
                  placeholder="Search for a US college to add"
                  className="pl-9"
                  disabled={selectedIds.length >= 4}
                />
              </div>

              {selectedIds.length < 4 && collegeSearch.trim() ? (
                availableColleges.length > 0 ? (
                  <ul aria-label="Matching colleges" className="divide-y overflow-hidden rounded-[14px] shadow-[0_0_0_1px_var(--border)]">
                    {availableColleges.map((c) => (
                      <li key={c.id}>
                        <button
                          type="button"
                          onClick={() => toggleAdd(c.id)}
                          className="flex min-h-14 w-full cursor-pointer items-center gap-3 px-3 text-left outline-none hover:bg-subtle focus-visible:bg-subtle"
                        >
                          <CollegeLogo name={c.name} size={32} />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium text-ink">{c.name}</span>
                            <span className="block text-label text-muted-foreground">
                              {c.city}, {c.state}
                            </span>
                          </span>
                          <span className="inline-flex items-center gap-1 text-label font-semibold text-ink">
                            <Plus className="size-3.5" aria-hidden="true" />
                            Add
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground">No US college matches “{collegeSearch.trim()}”.</p>
                )
              ) : null}
            </div>
          </Card>

          {/* Per-college target breakdown */}
          <Card className="gap-4 p-6">
            <div>
              <Overline className="mb-1">Score-to-list impact</Overline>
              <h2 className="text-body font-semibold tracking-[-.01em] text-ink">
                Where your SAT places you
              </h2>
            </div>

            {assessments.length === 0 ? (
              <p className="text-sm text-ink-2">
                Select at least one college above to view SAT benchmarks and fit transitions.
              </p>
            ) : (
              <div className="divide-y">
                {assessments.map(({ college, result }) => {
                  const categoryUpper = result.currentCategory
                    ? (result.currentCategory.toUpperCase() as
                        | "REACH"
                        | "MATCH"
                        | "SAFETY")
                    : null;
                  return (
                    <div
                      key={college.id}
                      className="space-y-2 py-4 first:pt-0 last:pb-0"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <CollegeLogo name={college.name} size={32} />
                          <Link
                            href={`/colleges/${college.slug}`}
                            className="text-base font-semibold text-ink underline-offset-4 hover:underline"
                          >
                            {college.name}
                          </Link>
                          {categoryUpper ? (
                            <CategoryTag category={categoryUpper} />
                          ) : null}
                          <Badge variant="muted">
                            {college.testPolicy === "TEST_BLIND"
                              ? "Test-blind"
                              : college.sat25 !== null && college.sat75 !== null
                                ? `Mid-50%: ${college.sat25}–${college.sat75}`
                                : en.brand.notVerified}
                          </Badge>
                        </div>
                        {result.recommendedTarget !== null ? (
                          <span className="text-sm text-muted-foreground tabular-nums">
                            Aim for <span className="font-semibold text-ink">{result.recommendedTarget}</span>
                          </span>
                        ) : null}
                      </div>
                      <p className="text-sm text-ink-2 sm:pl-10">{result.impactNote}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>

        {/* Summary & study pace rail */}
        <CalPeek size={52} className="lg:sticky lg:top-28">
        <Card className="gap-4 p-6">
          <div className="flex items-center gap-3">
            <div className="grid size-11 place-items-center rounded-xl bg-tile text-ink-2">
              <Target className="size-5" aria-hidden="true" />
            </div>
            <div>
              <Overline className="mb-0.5">Recommended SAT target</Overline>
              <div className="text-xs text-muted-foreground">
                Top 75th-percentile benchmark across selected colleges
              </div>
            </div>
          </div>

          <div className="text-4xl font-semibold tracking-[-0.03em] text-ink tabular-nums">
            {overallTargetSat !== null ? overallTargetSat : "—"}
          </div>

          {pace ? (
            <div className="space-y-3 border-t pt-4">
              <div className="grid grid-cols-2 gap-3 rounded-xl bg-subtle p-3.5 text-center tabular-nums">
                <div>
                  <div className="text-xs font-medium text-muted-foreground">
                    Study / week
                  </div>
                  <div className="text-lg font-semibold text-ink">
                    {pace.hoursPerWeek} hrs
                  </div>
                </div>
                <div>
                  <div className="text-xs font-medium text-muted-foreground">
                    Practice / day
                  </div>
                  <div className="text-lg font-semibold text-ink">
                    {pace.questionsPerDay} q&apos;s
                  </div>
                </div>
              </div>
              <p className="text-xs leading-relaxed text-ink-2">{pace.summary}</p>
              <p className="text-xs text-muted-foreground">{pace.disclaimer}</p>
            </div>
          ) : (
            <p className="text-xs leading-relaxed text-ink-2">
              Enter your current SAT score and pick test-considering colleges to calculate a realistic study schedule.
            </p>
          )}

          <Button asChild variant="secondary" className="min-h-11 w-full">
            <Link href={isSignedIn ? "/profile" : "/sign-in?next=%2Fsat"}>
              Save SAT target to Caliber
            </Link>
          </Button>
        </Card>
        </CalPeek>
      </div>

    </div>
  );
}
