"use client";

import * as React from "react";
import { CollegeLogo } from "@/components/ui/data";
import Link from "next/link";
import { RotateCcw, Search } from "@/components/ui/icons";
import type {
  AffordabilityRisk,
  FitCategory,
  IntlAidPolicy,
  TestPolicy,
} from "@/generated/prisma/client";
import { Button } from "@/components/ui/button";
import { Chip, Input, Label } from "@/components/ui/controls";
import { PageHeader } from "@/components/ui/layout";
import {
  AffordabilityBadge,
  CategoryTag,
  EmptyState,
} from "@/components/ui/states";
import { en } from "@/messages/en";
import { QuickListToggle } from "./quick-list-toggle";
import { NOT_REPORTED, TEST_POLICY_LABEL } from "./college-facts";

function formatAdmitOneIn(rate: number | null): string {
  if (rate == null || rate <= 0) return en.brand.notVerified;
  const frac = rate > 1 ? rate / 100 : rate;
  if (frac <= 0) return en.brand.notVerified;
  // One format everywhere: a whole percent ("4%"), never a mix of "1 in 22" and "90%".
  const pct = Math.round(frac * 100);
  return pct < 1 ? "<1%" : `${pct}%`;
}

export type ExploreCollegeRow = {
  id: string;
  slug: string;
  name: string;
  city: string;
  state: string;
  control: string;
  undergradCount: number | null;
  satAverage: number | null;
  tuitionOutOfState: number | null;
  medianEarnings10yr: number | null;
  /** Testing policy from Caliber's checked list for 2026-27; null when unchecked. */
  testPolicy2027: "REQUIRED" | "TEST_OPTIONAL" | "TEST_BLIND" | null;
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

function NotReported() {
  return <span className="font-normal text-muted-foreground">{NOT_REPORTED}</span>;
}

const usd = (n: number) => "$" + n.toLocaleString("en-US");
const num = (n: number | null) => (n === null ? <NotReported /> : n.toLocaleString("en-US"));
const money = (n: number | null) => (n === null ? <NotReported /> : usd(n));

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
  initialListIds = [],
}: {
  colleges: ExploreCollegeRow[];
  isSignedIn: boolean;
  /** Colleges already on the signed-in student's list. */
  initialListIds?: string[];
}) {
  const onList = React.useMemo(() => new Set(initialListIds), [initialListIds]);
  const [search, setSearch] = React.useState("");
  const [needBlind, setNeedBlind] = React.useState(false);
  const [meetsFullNeed, setMeetsFullNeed] = React.useState(false);
  const [acceptsIsfaa, setAcceptsIsfaa] = React.useState(false);
  const [meritAid, setMeritAid] = React.useState(false);
  const [testOptional, setTestOptional] = React.useState(false);
  const [visibleCount, setVisibleCount] = React.useState(50);

  /* Colleges with the most verified facts first (aid policy, SAT range), then the larger ones, so the list
     never opens on obscure names that happen to start with A. */
  const ordered = React.useMemo(() => {
    const weight = (c: ExploreCollegeRow) =>
      (c.aidPolicy !== "UNKNOWN" ? 4 : 0) + (c.meetsFullNeedIntl ? 2 : 0) + (c.sat25 !== null ? 1 : 0) + (c.admitRate !== null ? 1 : 0);
    // seeded sample colleges stay out when the imported college of the same name is here
    const real = new Set(colleges.filter((c) => !c.slug.startsWith("sample-")).map((c) => c.name));
    return colleges.filter((c) => !c.slug.startsWith("sample-") || !real.has(c.name)).sort(
      (a, b) => weight(b) - weight(a) || (b.undergradCount ?? 0) - (a.undergradCount ?? 0) || a.name.localeCompare(b.name),
    );
  }, [colleges]);

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return ordered.filter((c) => {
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
    ordered,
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

  const fullNeed = filtered.filter((c) => c.meetsFullNeedIntl).length;
  const isfaa = filtered.filter((c) => c.isfaaAccepted).length;
  const anyFilter = Boolean(search || needBlind || meetsFullNeed || acceptsIsfaa || meritAid || testOptional);

  return (
    <div className="pb-14">
      <PageHeader
        kicker="Colleges"
        title="Explore US colleges"
        lede="Aid, SAT ranges and costs for international students."
        aside={
          !isSignedIn ? (
            <Button asChild>
              <Link href="/sign-in?next=%2Fcolleges%2Fexplore">Sign in to see your fit</Link>
            </Button>
          ) : null
        }
      />

      {/* summary strip: three figures on one hairline, no boxes */}
      <dl className="mt-6 grid grid-cols-3 border-y">
        {[
          ["Colleges", filtered.length.toLocaleString("en-US"), filtered.length === colleges.length ? "in Caliber" : `of ${colleges.length.toLocaleString("en-US")}`],
          ["Meet full need", fullNeed.toLocaleString("en-US"), "for students from abroad"],
          ["Accept ISFAA", isfaa.toLocaleString("en-US"), "the aid form"],
        ].map(([k, v, unit], i) => (
          <div key={k} className={i > 0 ? "border-l py-4 pl-4 sm:pl-6" : "py-4 pr-4"}>
            <dt className="text-label text-muted-foreground">{k}</dt>
            <dd className="mt-1 flex flex-wrap items-baseline gap-x-1.5">
              <span className="text-[28px] leading-9 font-semibold tracking-[-0.03em] text-ink tabular-nums">{v}</span>
              <span className="text-label text-muted-foreground max-sm:hidden">{unit}</span>
            </dd>
          </div>
        ))}
      </dl>

      {/* search, then the filters as one quiet row */}
      <div className="flex flex-col gap-3 pt-6">
        <Label htmlFor="explore-search" className="sr-only">
          Search colleges or majors
        </Label>
        <div className="relative max-w-[520px]">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input id="explore-search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search colleges, states or majors" className="pl-9" />
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filters">
          <Chip pressed={needBlind} onPressedChange={setNeedBlind}>Need-blind</Chip>
          <Chip pressed={meetsFullNeed} onPressedChange={setMeetsFullNeed}>Meets full need</Chip>
          <Chip pressed={acceptsIsfaa} onPressedChange={setAcceptsIsfaa}>Accepts ISFAA</Chip>
          <Chip pressed={meritAid} onPressedChange={setMeritAid}>Merit aid</Chip>
          <Chip pressed={testOptional} onPressedChange={setTestOptional}>Test-optional</Chip>
          {anyFilter && (
            <Button variant="ghost" size="sm" onClick={resetFilters}>
              <RotateCcw />
              Clear
            </Button>
          )}
        </div>
      </div>

      <div className="pt-4">
        {filtered.length === 0 ? (
          <EmptyState
            art="search"
            title="No colleges match those filters"
            description="Clear a filter or search for something broader."
            action={
              <Button type="button" variant="secondary" onClick={resetFilters}>
                <RotateCcw className="size-4" aria-hidden="true" />
                Clear filters
              </Button>
            }
          />
        ) : (
          <section aria-label="Colleges" className="overflow-hidden rounded-[20px] bg-white shadow-[0_0_0_1px_var(--border)]">
            {/* laptop: a hairline table */}
            <table className="hidden w-full border-collapse text-left text-sm md:table">
              <thead>
                <tr className="border-b text-[13px] text-muted-foreground">
                  <th className="px-5 py-3 font-medium">College</th>
                  <th className="px-4 py-3 text-right font-medium">Undergrads</th>
                  <th className="px-4 py-3 text-right font-medium">Admit</th>
                  <th className="px-4 py-3 text-right font-medium">SAT average</th>
                  <th className="px-4 py-3 text-right font-medium">Tuition</th>
                  <th className="px-4 py-3 text-right font-medium">Earnings at 10 yrs</th>
                  <th className="px-4 py-3 font-medium">Aid for internationals</th>
                  {isSignedIn ? <th className="px-4 py-3 font-medium">Your fit</th> : null}
                  {isSignedIn ? (
                    <th className="px-5 py-3 text-right font-medium">
                      <span className="sr-only">Your list</span>
                    </th>
                  ) : null}
                </tr>
              </thead>
              <tbody className="divide-y">
                {visibleColleges.map((c) => (
                  <tr key={c.id} className="transition-colors duration-150 hover:bg-subtle">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3.5">
                        <CollegeLogo name={c.name} slug={c.slug} size={44} />
                        <div className="min-w-0">
                          <Link href={`/colleges/${c.slug}`} className="font-medium text-ink no-underline underline-offset-4 hover:underline">
                            {c.name}
                          </Link>
                          <div className="text-[13px] text-muted-foreground">
                            {c.city}, {c.state} · {c.control === "PRIVATE" ? "Private" : "Public"}
                            {c.testPolicy2027 ? ` · ${TEST_POLICY_LABEL[c.testPolicy2027]}` : ""}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap text-ink tabular-nums">{num(c.undergradCount)}</td>
                    <td className="px-4 py-3 text-right font-medium whitespace-nowrap text-ink tabular-nums">{c.admitRate !== null ? formatAdmitOneIn(c.admitRate) : <NotReported />}</td>
                    <td className="px-4 py-3 text-right whitespace-nowrap text-ink tabular-nums">{c.satAverage !== null ? c.satAverage : c.testPolicy2027 === "TEST_BLIND" ? "Test-blind" : <NotReported />}</td>
                    <td className="px-4 py-3 text-right font-medium whitespace-nowrap text-ink tabular-nums">{money(c.tuitionOutOfState)}</td>
                    <td className="px-4 py-3 text-right whitespace-nowrap text-ink tabular-nums">{money(c.medianEarnings10yr)}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className={c.meetsFullNeedIntl ? "text-label font-medium text-ink" : "text-label text-muted-foreground"}>{formatAidPolicy(c.aidPolicy, c.meetsFullNeedIntl)}</span>
                        {c.isfaaAccepted ? <span className="text-[13px] text-muted-foreground">· ISFAA</span> : null}
                      </div>
                    </td>
                    {isSignedIn ? (
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-x-3 gap-y-1">
                          {c.fitCategory ? <CategoryTag category={c.fitCategory} /> : null}
                          {c.affordabilityRisk ? <AffordabilityBadge risk={c.affordabilityRisk} /> : null}
                        </div>
                      </td>
                    ) : null}
                    {isSignedIn ? (
                      <td className="px-5 py-3 text-right">
                        <QuickListToggle collegeId={c.id} collegeName={c.name} initiallyAdded={onList.has(c.id)} />
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>

            {/* phone: stacked rows */}
            <ul className="divide-y md:hidden">
              {visibleColleges.map((c) => (
                <li key={c.id} className="flex items-start gap-1 pr-3">
                  <Link href={`/colleges/${c.slug}`} className="flex min-w-0 flex-1 items-start gap-3 py-3.5 pl-4 text-ink no-underline active:bg-subtle">
                    <CollegeLogo name={c.name} slug={c.slug} size={44} className="mt-0.5" />
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="truncate text-sm font-medium text-ink">{c.name}</span>
                      <span className="truncate text-[13px] text-muted-foreground">
                        {c.city}, {c.state}
                        {c.admitRate !== null ? ` · ${formatAdmitOneIn(c.admitRate)} get in` : ""}
                        {c.tuitionOutOfState !== null ? ` · ${usd(c.tuitionOutOfState)} tuition` : ""}
                      </span>
                      <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        {c.fitCategory ? <CategoryTag category={c.fitCategory} /> : null}
                        <span className={c.meetsFullNeedIntl ? "text-label font-medium text-ink" : "text-label text-muted-foreground"}>{formatAidPolicy(c.aidPolicy, c.meetsFullNeedIntl)}</span>
                      </span>
                    </span>
                    {isSignedIn ? null : <span className="shrink-0 pt-0.5 text-[13px] text-ink tabular-nums">{c.satAverage !== null ? `SAT ${c.satAverage}` : ""}</span>}
                  </Link>
                  {isSignedIn ? (
                    <div className="shrink-0 pt-2.5">
                      <QuickListToggle collegeId={c.id} collegeName={c.name} initiallyAdded={onList.has(c.id)} />
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-3 text-[13px] text-muted-foreground tabular-nums">
              <span>
                Showing {visibleColleges.length.toLocaleString("en-US")} of {filtered.length.toLocaleString("en-US")} colleges
              </span>
              {visibleColleges.length < filtered.length ? (
                <Button variant="secondary" size="sm" onClick={() => setVisibleCount((prev) => prev + 50)}>
                  Show 50 more
                </Button>
              ) : null}
            </div>
          </section>
        )}
      </div>

      <p className="pt-4 text-[13px] text-muted-foreground">
        Sources: US College Scorecard, Common Data Sets and each college&apos;s own admissions and aid pages.
      </p>
    </div>
  );
}
