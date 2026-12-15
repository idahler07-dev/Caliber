"use client";

import * as React from "react";
import Link from "next/link";
import { Compass, RotateCcw, Search } from "@/components/ui/icons";
import type {
  AffordabilityRisk,
  FitCategory,
  IntlAidPolicy,
  TestPolicy,
} from "@/generated/prisma/client";
import { Button } from "@/components/ui/button";
import { Badge, Card, Chip, Input, Label } from "@/components/ui/controls";
import { CollegeLogo } from "@/components/ui/data";
import { PageHeader } from "@/components/ui/layout";
import {
  AffordabilityBadge,
  CategoryTag,
  EmptyState,
} from "@/components/ui/states";
import { en } from "@/messages/en";

function formatAdmitOneIn(rate: number | null): string {
  if (rate == null || rate <= 0) return en.brand.notVerified;
  const frac = rate > 1 ? rate / 100 : rate;
  if (frac <= 0) return en.brand.notVerified;
  if (frac >= 0.67) return `${Math.round(frac * 100)}%`;
  const denom = Math.max(1, Math.round(1 / frac));
  return `1 in ${denom}`;
}

export type ExploreCollegeRow = {
  id: string;
  slug: string;
  name: string;
  city: string;
  state: string;
  control: string;
  undergradCount: number | null;
  admitRate: number | null;
  sat25: number | null;
  sat75: number | null;
  costOfAttendance: number | null;
  testPolicy: TestPolicy;
  popularMajors: string[];
  aidPolicy: IntlAidPolicy;
  meetsFullNeedIntl: boolean;
  meritAidIntl: boolean;
  isfaaAccepted: boolean;
  cssFeeWaiverAvailable: boolean;
  fitCategory: FitCategory | null;
  affordabilityRisk: AffordabilityRisk | null;
};

function formatAidPolicy(policy: IntlAidPolicy, meetsFull: boolean): string {
  if (policy === "NEED_BLIND" && meetsFull) return "Need-blind · Full need";
  if (policy === "NEED_BLIND") return "Need-blind";
  if (policy === "NEED_AWARE" && meetsFull) return "Need-aware · Full need";
  if (policy === "NEED_AWARE") return "Need-aware";
  if (policy === "LIMITED") return "Limited intl aid";
  if (policy === "NONE") return "No intl need aid";
  return en.brand.notVerified;
}

export function ExploreView({
  colleges,
  isSignedIn,
}: {
  colleges: ExploreCollegeRow[];
  isSignedIn: boolean;
}) {
  const [search, setSearch] = React.useState("");
  const [needBlind, setNeedBlind] = React.useState(false);
  const [meetsFullNeed, setMeetsFullNeed] = React.useState(false);
  const [acceptsIsfaa, setAcceptsIsfaa] = React.useState(false);
  const [meritAid, setMeritAid] = React.useState(false);
  const [testOptional, setTestOptional] = React.useState(false);
  const [visibleCount, setVisibleCount] = React.useState(50);

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return colleges.filter((c) => {
      if (q) {
        const haystack = [c.name, c.city, c.state, ...c.popularMajors]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (needBlind && c.aidPolicy !== "NEED_BLIND") return false;
      if (meetsFullNeed && !c.meetsFullNeedIntl) return false;
      if (acceptsIsfaa && !c.isfaaAccepted) return false;
      if (meritAid && !c.meritAidIntl) return false;
      if (
        testOptional &&
        c.testPolicy !== "TEST_OPTIONAL" &&
        c.testPolicy !== "TEST_BLIND"
      ) {
        return false;
      }
      return true;
    });
  }, [
    colleges,
    search,
    needBlind,
    meetsFullNeed,
    acceptsIsfaa,
    meritAid,
    testOptional,
  ]);

  React.useEffect(() => {
    setVisibleCount(50);
  }, [search, needBlind, meetsFullNeed, acceptsIsfaa, meritAid, testOptional]);

  const visibleColleges = React.useMemo(
    () => filtered.slice(0, visibleCount),
    [filtered, visibleCount],
  );

  const resetFilters = () => {
    setSearch("");
    setNeedBlind(false);
    setMeetsFullNeed(false);
    setAcceptsIsfaa(false);
    setMeritAid(false);
    setTestOptional(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        kicker="Colleges"
        title="Explore US colleges"
        lede="Verified international aid policies, ISFAA and CSS waivers, and SAT ranges."
        aside={
          !isSignedIn ? (
            <Button asChild>
              <Link href="/sign-in?next=%2Fcolleges%2Fexplore">
                Sign in to see your fit
              </Link>
            </Button>
          ) : null
        }
      />

      <Card className="gap-4 p-5">
        <div className="space-y-2">
          <Label htmlFor="explore-search">Search colleges or majors</Label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="explore-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search colleges, states, or majors..."
              className="pl-9"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Chip pressed={needBlind} onPressedChange={setNeedBlind}>
            Need-blind
          </Chip>
          <Chip pressed={meetsFullNeed} onPressedChange={setMeetsFullNeed}>
            Meets full need
          </Chip>
          <Chip pressed={acceptsIsfaa} onPressedChange={setAcceptsIsfaa}>
            Accepts ISFAA
          </Chip>
          <Chip pressed={meritAid} onPressedChange={setMeritAid}>
            Merit aid
          </Chip>
          <Chip pressed={testOptional} onPressedChange={setTestOptional}>
            Test-optional / blind
          </Chip>
        </div>

        <div className="text-xs font-medium text-muted-foreground">
          Showing {filtered.length} of {colleges.length} colleges
        </div>
      </Card>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Compass className="size-5" aria-hidden="true" />}
          title="No colleges match those filters"
          description="Try clearing one of your aid filters or broadening your search."
          action={
            <Button type="button" variant="secondary" onClick={resetFilters}>
              <RotateCcw className="size-4" aria-hidden="true" />
              Reset filters
            </Button>
          }
        />
      ) : (
        <>
          {/* Desktop table (>=768px) */}
          <div className="hidden overflow-x-auto rounded-[20px] bg-white shadow-[0_0_0_1px_var(--border)] md:block">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b bg-subtle text-label font-medium text-muted-foreground">
                  <th className="px-4 py-3 font-medium">College</th>
                  <th className="px-4 py-3 font-medium">Admit</th>
                  <th className="px-4 py-3 font-medium">SAT mid-50%</th>
                  <th className="px-4 py-3 font-medium">Cost / yr</th>
                  <th className="px-4 py-3 font-medium">Intl aid</th>
                  {isSignedIn ? <th className="px-4 py-3 font-medium">Your fit</th> : null}
                </tr>
              </thead>
              <tbody className="divide-y">
                {visibleColleges.map((c) => (
                  <tr key={c.id} className="transition-colors hover:bg-subtle">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <CollegeLogo name={c.name} size={36} />
                        <div className="min-w-0">
                          <Link
                            href={`/colleges/${c.slug}`}
                            className="font-semibold text-ink underline-offset-4 hover:underline"
                          >
                            {c.name}
                          </Link>
                          <div className="text-xs text-muted-foreground">
                            {c.city}, {c.state} · {c.control === "PRIVATE" ? "Private" : "Public"}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-medium whitespace-nowrap text-ink tabular-nums">
                      {formatAdmitOneIn(c.admitRate)}
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-ink tabular-nums">
                      {c.sat25 !== null && c.sat75 !== null ? (
                        `${c.sat25}–${c.sat75}`
                      ) : (
                        <span className="text-muted-foreground">
                          {c.testPolicy === "TEST_BLIND"
                            ? "Test-blind"
                            : en.brand.notVerified}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-medium whitespace-nowrap text-ink tabular-nums">
                      {c.costOfAttendance !== null
                        ? `$${c.costOfAttendance.toLocaleString("en-US")}`
                        : en.brand.notVerified}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <Badge variant={c.meetsFullNeedIntl ? "ok" : "muted"}>
                          {formatAidPolicy(c.aidPolicy, c.meetsFullNeedIntl)}
                        </Badge>
                        {c.isfaaAccepted ? (
                          <span className="text-label text-muted-foreground">· ISFAA</span>
                        ) : null}
                      </div>
                    </td>
                    {isSignedIn ? (
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap gap-x-2.5 gap-y-1">
                          {c.fitCategory ? (
                            <CategoryTag category={c.fitCategory} />
                          ) : null}
                          {c.affordabilityRisk ? (
                            <AffordabilityBadge risk={c.affordabilityRisk} />
                          ) : null}
                        </div>
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Phone cards (<768px) */}
          <div className="grid gap-3 md:hidden">
            {visibleColleges.map((c) => (
              <Card key={c.id} className="gap-3 p-4">
                <div className="flex items-start gap-3">
                  <CollegeLogo name={c.name} size={40} className="mt-0.5" />
                  <div className="min-w-0 space-y-0.5">
                    <Link
                      href={`/colleges/${c.slug}`}
                      className="inline-flex min-h-11 items-center text-base font-semibold text-ink underline-offset-4 hover:underline"
                    >
                      {c.name}
                    </Link>
                    <div className="text-xs text-muted-foreground">
                      {c.city}, {c.state} · {c.control === "PRIVATE" ? "Private" : "Public"}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  {c.fitCategory ? <CategoryTag category={c.fitCategory} /> : null}
                  {c.affordabilityRisk ? (
                    <AffordabilityBadge risk={c.affordabilityRisk} />
                  ) : null}
                  <Badge variant={c.meetsFullNeedIntl ? "ok" : "muted"}>
                    {formatAidPolicy(c.aidPolicy, c.meetsFullNeedIntl)}
                  </Badge>
                  {c.isfaaAccepted ? (
                    <span className="text-label text-muted-foreground">· ISFAA</span>
                  ) : null}
                </div>

                <div className="grid grid-cols-3 gap-2 border-t pt-3 text-xs tabular-nums">
                  <div>
                    <div className="text-muted-foreground">Admit</div>
                    <div className="font-semibold text-ink">
                      {formatAdmitOneIn(c.admitRate)}
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">SAT 50%</div>
                    <div className="font-semibold text-ink">
                      {c.sat25 !== null && c.sat75 !== null
                        ? `${c.sat25}–${c.sat75}`
                        : c.testPolicy === "TEST_BLIND"
                          ? "Test-blind"
                          : en.brand.notVerified}
                    </div>
                  </div>
                  <div>
                    <div className="text-muted-foreground">Cost / yr</div>
                    <div className="font-semibold text-ink">
                      {c.costOfAttendance !== null
                        ? `$${c.costOfAttendance.toLocaleString("en-US")}`
                        : en.brand.notVerified}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {visibleColleges.length < filtered.length ? (
            <div className="flex flex-col items-center gap-2 pt-2">
              <p className="text-xs text-muted-foreground">
                Showing {visibleColleges.length} of {filtered.length} colleges
              </p>
              <Button
                variant="secondary"
                onClick={() => setVisibleCount((prev) => prev + 50)}
              >
                Show 50 more
              </Button>
            </div>
          ) : null}
        </>
      )}

      <p className="text-xs text-muted-foreground">
        Sources: US College Scorecard, Common Data Sets, and each college&apos;s published admissions/financial aid pages.{" "}
        {en.brand.nonAdmissionDisclaimer}
      </p>
    </div>
  );
}
