"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Plus, Search, X } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Badge, Card, FieldError, Input, Label } from "@/components/ui/controls";
import { ToolHero } from "@/components/tools/tool-hero";
import { CategoryTag } from "@/components/ui/states";
import { CollegeLogo } from "@/components/ui/data";
import { CalPeek } from "@/components/ui/cal-peek";
import type { ToolCollegeRow } from "@/components/tools/gpa-converter-tool";
import { computeSatTargetForCollege } from "@/lib/admissions/sat-target";
import { en } from "@/messages/en";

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
      ["grinnell-college", "university-of-rochester", "sample-rochester"],
      ["purdue-university-main-campus", "depauw-university", "sample-depauw"],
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

  return (
    <div className="space-y-8 pb-6">
      <ToolHero
        signedIn={isSignedIn}
        title="SAT target score"
        lede="Pick up to four colleges and see the SAT score each one looks for."
        facts={["Up to 4 colleges", "Each college's middle range", "One score that covers them all"]}
        aside={
          <Button asChild variant="secondary" className="min-h-11 px-4">
            <Link href={isSignedIn ? "/sat" : "/sat-prep"}>
              Practise for the SAT
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <div className="space-y-6">
          <Card className="gap-5 p-6">
            <div className="space-y-2 sm:max-w-xs">
              <Label htmlFor="sat-current-input">Your SAT score now</Label>
              <Input
                id="sat-current-input"
                inputMode="numeric"
                value={currentSatRaw}
                onChange={(e) => setCurrentSatRaw(e.target.value)}
                placeholder="For example 1320"
                aria-invalid={satInvalid || undefined}
              />
              <FieldError msg={satInvalid ? "That score isn't on the SAT scale. Enter a number from 400 to 1600." : undefined} />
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
                  placeholder={selectedIds.length >= 4 ? "Remove a college to add another" : "Search US colleges by name or city"}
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
                  <p className="text-sm text-muted-foreground">No college matches “{collegeSearch.trim()}”. Try its full name or its city.</p>
                )
              ) : null}
            </div>
          </Card>

          {/* Per-college target breakdown */}
          <Card className="gap-4 p-6">
            <div>
              <h2 className="text-title font-semibold tracking-[-.01em] text-ink">Where your score stands</h2>
            </div>

            {assessments.length === 0 ? (
              <p className="text-sm text-ink-2">Add a college above to see the score it looks for.</p>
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
                                ? `Middle range ${college.sat25}–${college.sat75}`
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

        {/* The result */}
        <CalPeek size={52} className="lg:sticky lg:top-28">
        <Card className="gap-4 p-6" data-testid="sat-target-result">
          <div className="text-label font-medium text-muted-foreground">Your SAT target</div>
          <div className="text-[48px] leading-[52px] font-semibold tracking-[-0.03em] text-ink tabular-nums">
            {overallTargetSat !== null ? overallTargetSat : "—"}
          </div>
          <p className="text-sm text-ink-2">
            {overallTargetSat === null
              ? "Add a college that looks at SAT scores to see your target."
              : effectiveSat !== null && overallTargetSat > effectiveSat
                ? `${overallTargetSat - effectiveSat} points above your ${effectiveSat}. This score puts you in the top quarter at every college you picked.`
                : "This score puts you in the top quarter at every college you picked, and you're already there."}
          </p>
          <div className="flex flex-col gap-2 border-t pt-4">
            <Button asChild className="min-h-11 w-full">
              <Link href={isSignedIn ? "/sat" : "/free-sat-test"}>
                {isSignedIn ? "Practise for this score" : "Check where you are now"}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="secondary" className="min-h-11 w-full">
              <Link href={isSignedIn ? "/profile" : "/sign-in?next=%2Fsat"}>Save my target</Link>
            </Button>
          </div>
        </Card>
        </CalPeek>
      </div>

    </div>
  );
}
