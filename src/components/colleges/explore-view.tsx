"use client";

/*
 * Explore US colleges (Dec 19 overhaul, Pass 2).
 *
 * Laptop: a sticky 48px toolbar under the context header: search (280px),
 *   Aid / Fit / Testing / State menus, Sort on the right and the live count
 *   with inline facts (no tall stat cards). Active filters show as removable
 *   chips in a 32px row only when there are some. The list is a CSS grid
 *   table: College, Fit, Admit, Intl aid, Est. net, List, with a sticky
 *   36px stone header and right-aligned numbers.
 * Phone: a sticky 44px search and one scrolling chip rail with a pinned
 *   Filters button; the full filter set opens in a bottom sheet with a sticky
 *   "Show N colleges". Rows never truncate: the full name wraps to two
 *   lines, facts on line two, muted badges on line three.
 */
import * as React from "react";
import Link from "next/link";
import { DropdownMenu } from "radix-ui";
import type { AffordabilityRisk, FitCategory, IntlAidPolicy, TestPolicy } from "@/generated/prisma/client";
import { Button } from "@/components/ui/button";
import { CollegeLogo } from "@/components/ui/data";
import { Check, ChevronDown, Close, RotateCcw, SearchLine as Search, Sliders } from "@/components/ui/icons";
import { Sheet } from "@/components/ui/overlays";
import { SelectSheet, SELECT_TRIGGER, usePhone } from "@/components/ui/SelectSheet";
import { CategoryTag, EmptyState } from "@/components/ui/states";
import { formatAdmitRate } from "@/lib/college-format";
import { cn } from "@/lib/utils";
import { en } from "@/messages/en";
import { QuickListToggle } from "./quick-list-toggle";

export type ExploreCollegeRow = {
  id: string;
  slug: string;
  name: string;
  city: string;
  state: string;
  control: string;
  undergradCount: number | null;
  satAverage?: number | null;
  tuitionOutOfState?: number | null;
  medianEarnings10yr?: number | null;
  /** Testing policy from Caliber's checked list for 2026-27; null when unchecked. */
  testPolicy2027?: "REQUIRED" | "TEST_OPTIONAL" | "TEST_BLIND" | null;
  admitRate: number | null;
  sat25: number | null;
  sat75: number | null;
  costOfAttendance: number | null;
  avgIntlAwardUsd?: number | null;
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

type AidKey = "needBlind" | "fullNeed" | "isfaa" | "merit";
type TestKey = "optional" | "required" | "blind";
type SortKey = "best" | "admit" | "net" | "name";

const AID: Record<AidKey, string> = { needBlind: "Need-blind", fullNeed: "Meets full need", isfaa: "Accepts ISFAA", merit: "Merit aid" };
const FIT: Record<FitCategory, string> = { REACH: "Reach", MATCH: "Match", SAFETY: "Safety" };
const TEST: Record<TestKey, string> = { optional: "Test-optional", required: "SAT required", blind: "Test-blind" };
const SORT: Record<SortKey, string> = { best: "Best fit", admit: "Admit rate", net: "Est. net cost", name: "Name" };

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

function aidPolicyShort(policy: IntlAidPolicy): string | null {
  if (policy === "NEED_BLIND") return "Need-blind";
  if (policy === "NEED_AWARE") return "Need-aware";
  if (policy === "LIMITED") return "Limited";
  if (policy === "NONE") return "No need aid";
  return null;
}

/* Estimated yearly net for an international student: cost minus the average international award, where one is given. */
function estNet(c: ExploreCollegeRow): number | null {
  if (c.costOfAttendance == null) return null;
  const gives = c.aidPolicy === "NEED_BLIND" || c.aidPolicy === "NEED_AWARE" || c.aidPolicy === "LIMITED";
  const award = gives && c.avgIntlAwardUsd ? Math.min(c.costOfAttendance, c.avgIntlAwardUsd) : 0;
  return Math.max(0, c.costOfAttendance - award);
}

function testKey(p: TestPolicy): TestKey {
  if (p === "TEST_BLIND") return "blind";
  if (p === "TEST_OPTIONAL") return "optional";
  return "required";
}

export function ExploreView({
  colleges,
  isSignedIn,
  initialListIds = [],
}: {
  colleges: ExploreCollegeRow[];
  isSignedIn: boolean;
  initialListIds?: string[];
}) {
  const onList = React.useMemo(() => new Set(initialListIds), [initialListIds]);
  const phone = usePhone();
  const [search, setSearch] = React.useState("");
  const [aid, setAid] = React.useState<Set<AidKey>>(new Set());
  const [fit, setFit] = React.useState<Set<FitCategory>>(new Set());
  const [tests, setTests] = React.useState<Set<TestKey>>(new Set());
  const [state, setState] = React.useState<string>("ALL");
  const [sort, setSort] = React.useState<SortKey>("best");
  const [visibleCount, setVisibleCount] = React.useState(12);
  const [sheetOpen, setSheetOpen] = React.useState(false);

  const states = React.useMemo(() => [...new Set(colleges.map((c) => c.state))].sort(), [colleges]);

  const ordered = React.useMemo(() => {
    const weight = (c: ExploreCollegeRow) =>
      (c.aidPolicy !== "UNKNOWN" ? 4 : 0) + (c.meetsFullNeedIntl ? 2 : 0) + (c.sat25 !== null ? 1 : 0) + (c.admitRate !== null ? 1 : 0);
    const best = (a: ExploreCollegeRow, b: ExploreCollegeRow) => weight(b) - weight(a) || (b.undergradCount ?? 0) - (a.undergradCount ?? 0) || a.name.localeCompare(b.name);
    const rows = [...colleges];
    if (sort === "name") return rows.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "admit") return rows.sort((a, b) => (a.admitRate ?? 2) - (b.admitRate ?? 2) || best(a, b));
    if (sort === "net") return rows.sort((a, b) => (estNet(a) ?? Infinity) - (estNet(b) ?? Infinity) || best(a, b));
    return rows.sort(best);
  }, [colleges, sort]);

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return ordered.filter((c) => {
      if (q && ![c.name, c.city, c.state, ...c.popularMajors].join(" ").toLowerCase().includes(q)) return false;
      if (aid.has("needBlind") && c.aidPolicy !== "NEED_BLIND") return false;
      if (aid.has("fullNeed") && !c.meetsFullNeedIntl) return false;
      if (aid.has("isfaa") && !c.isfaaAccepted) return false;
      if (aid.has("merit") && !c.meritAidIntl) return false;
      if (fit.size && (!c.fitCategory || !fit.has(c.fitCategory))) return false;
      if (tests.size && !tests.has(testKey(c.testPolicy))) return false;
      if (state !== "ALL" && c.state !== state) return false;
      return true;
    });
  }, [ordered, search, aid, fit, tests, state]);

  React.useEffect(() => setVisibleCount(12), [search, aid, fit, tests, state, sort]);
  const visible = filtered.slice(0, visibleCount);
  const fullNeed = filtered.filter((c) => c.meetsFullNeedIntl).length;
  const isfaa = filtered.filter((c) => c.isfaaAccepted).length;

  const chips: { key: string; label: string; clear: () => void }[] = [
    ...[...aid].map((k) => ({ key: `aid-${k}`, label: AID[k], clear: () => setAid(toggled(aid, k)) })),
    ...[...fit].map((k) => ({ key: `fit-${k}`, label: FIT[k], clear: () => setFit(toggled(fit, k)) })),
    ...[...tests].map((k) => ({ key: `test-${k}`, label: TEST[k], clear: () => setTests(toggled(tests, k)) })),
    ...(state !== "ALL" ? [{ key: "state", label: state, clear: () => setState("ALL") }] : []),
  ];
  const resetFilters = () => {
    setSearch("");
    setAid(new Set());
    setFit(new Set());
    setTests(new Set());
    setState("ALL");
  };

  const stateOptions = [{ value: "ALL", label: "All states" }, ...states.map((s) => ({ value: s, label: s }))];
  const counts = (
    <span className="num text-[13px] whitespace-nowrap text-muted-foreground">
      <span className="font-semibold text-ink">{filtered.length.toLocaleString("en-US")}</span> colleges
      <span className="max-2xl:hidden"> · {fullNeed.toLocaleString("en-US")} meet full need · {isfaa.toLocaleString("en-US")} accept ISFAA</span>
    </span>
  );

  return (
    <div className="pb-14">
      <header className="flex flex-wrap items-end justify-between gap-4 pt-6 pb-4 md:pt-8">
        <div>
          <h1 className="text-[32px] leading-10 font-semibold tracking-[-0.025em] text-balance text-ink max-md:text-[28px] max-md:leading-9">Explore US colleges</h1>
          <p className="t-body mt-1 text-ink-2">Aid, admit rates and costs for every US college.</p>
        </div>
        {!isSignedIn ? (
          <Button asChild>
            <Link href="/sign-in?next=%2Fcolleges%2Fexplore">Sign in to see your fit</Link>
          </Button>
        ) : null}
      </header>

      {/* Laptop toolbar */}
      <div className="sticky top-[var(--toolbar-top,3.5rem)] z-20 -mx-1 hidden bg-[var(--toolbar-bg,var(--surface))] px-1 md:block">
        <div className="flex h-12 items-center gap-2 border-b border-line">
          {!phone ? <SearchBox value={search} onChange={setSearch} className="w-[280px]" /> : <span className="w-[280px]" />}
          <FilterMenu label="Aid" options={AID} value={aid} onChange={setAid} />
          {isSignedIn ? <FilterMenu label="Fit" options={FIT} value={fit} onChange={setFit} /> : null}
          <FilterMenu label="Testing" options={TEST} value={tests} onChange={setTests} />
          <div className="w-[132px]">
            <SelectSheet label="State" value={state} options={stateOptions} onChange={setState} searchable searchPlaceholder="Search states" className={cn("h-10", state !== "ALL" && "shadow-[inset_0_0_0_1.5px_var(--ink)]")} triggerView={state === "ALL" ? "State" : state} />
          </div>
          <div className="ml-auto flex items-center gap-3">
            {counts}
            <div className="w-[168px]">
              <SelectSheet label="Sort" value={sort} options={(Object.keys(SORT) as SortKey[]).map((k) => ({ value: k, label: SORT[k] }))} onChange={setSort} align="end" className="h-10" triggerView={<span><span className="text-muted-foreground">Sort: </span>{SORT[sort]}</span>} />
            </div>
          </div>
        </div>
        {chips.length ? (
          <div className="flex h-10 items-center gap-1.5 py-1">
            {chips.map((c) => (
              <ActiveChip key={c.key} label={c.label} onClear={c.clear} />
            ))}
            <button type="button" onClick={resetFilters} className="ml-1 cursor-pointer text-[13px] font-medium text-muted-foreground hover:text-ink">
              Clear all
            </button>
          </div>
        ) : null}
      </div>

      {/* Phone toolbar */}
      <div className="sticky top-14 z-20 -mx-5 border-b border-line bg-[var(--toolbar-bg,var(--surface))] px-5 pt-1 pb-2 md:hidden">
        {/* one search input on the page: the laptop toolbar owns it until the phone layout mounts */}
        {phone ? <SearchBox value={search} onChange={setSearch} className="h-11 w-full" /> : <div className="h-11" />}
        <div className="mt-2 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className="press flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-ink px-3 text-[13px] font-semibold text-white"
          >
            <Sliders className="size-3.5" aria-hidden="true" />
            Filters{chips.length ? <span className="num">· {chips.length}</span> : null}
          </button>
          <div className="no-scrollbar flex min-w-0 flex-1 gap-1.5 overflow-x-auto">
            {(Object.keys(AID) as AidKey[]).map((k) => (
              <RailChip key={k} on={aid.has(k)} onClick={() => setAid(toggled(aid, k))}>{AID[k]}</RailChip>
            ))}
            {(Object.keys(TEST) as TestKey[]).slice(0, 1).map((k) => (
              <RailChip key={k} on={tests.has(k)} onClick={() => setTests(toggled(tests, k))}>{TEST[k]}</RailChip>
            ))}
          </div>
        </div>
      </div>

      <Sheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        title="Filters"
        footer={
          <>
            <Button variant="secondary" onClick={resetFilters}>Clear</Button>
            <Button onClick={() => setSheetOpen(false)} className="num">Show {filtered.length.toLocaleString("en-US")} colleges</Button>
          </>
        }
      >
        <div className="flex flex-col gap-6">
          <SheetGroup title="Aid">
            {(Object.keys(AID) as AidKey[]).map((k) => <RailChip key={k} on={aid.has(k)} onClick={() => setAid(toggled(aid, k))}>{AID[k]}</RailChip>)}
          </SheetGroup>
          {isSignedIn ? (
            <SheetGroup title="Fit">
              {(Object.keys(FIT) as FitCategory[]).map((k) => <RailChip key={k} on={fit.has(k)} onClick={() => setFit(toggled(fit, k))}>{FIT[k]}</RailChip>)}
            </SheetGroup>
          ) : null}
          <SheetGroup title="Testing">
            {(Object.keys(TEST) as TestKey[]).map((k) => <RailChip key={k} on={tests.has(k)} onClick={() => setTests(toggled(tests, k))}>{TEST[k]}</RailChip>)}
          </SheetGroup>
          <div>
            <h3 className="mb-2 text-[13px] font-semibold text-ink-2">State</h3>
            <SelectSheet label="State" value={state} options={stateOptions} onChange={setState} searchable searchPlaceholder="Search states" />
          </div>
          <div>
            <h3 className="mb-2 text-[13px] font-semibold text-ink-2">Sort</h3>
            <SelectSheet label="Sort" value={sort} options={(Object.keys(SORT) as SortKey[]).map((k) => ({ value: k, label: SORT[k] }))} onChange={setSort} />
          </div>
        </div>
      </Sheet>

      <div className="pt-3 md:pt-4">
        <div className="mb-2 md:hidden">{counts}</div>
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
          <section aria-label="Colleges" className="md:rounded-[12px] md:border md:border-line md:bg-white">
            {/* Laptop: a CSS grid table with a sticky stone header */}
            <div role="table" aria-label="Colleges" className="hidden md:block">
              <div
                role="row"
                className={cn(
                  "sticky top-[calc(var(--toolbar-top,3.5rem)+44px)] z-10 grid h-9 items-center gap-4 rounded-t-[12px] border-b border-line bg-tile px-4 text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase",
                  isSignedIn ? "grid-cols-[minmax(0,1fr)_88px_64px_128px_104px_40px]" : "grid-cols-[minmax(0,1fr)_64px_128px_104px]",
                )}
              >
                <span role="columnheader">College</span>
                {isSignedIn ? <span role="columnheader">Fit</span> : null}
                <span role="columnheader" className="text-right">Admit</span>
                <span role="columnheader">Intl aid</span>
                <span role="columnheader" className="text-right">Est. net</span>
                {isSignedIn ? <span role="columnheader" className="sr-only">List</span> : null}
              </div>
              {visible.map((c) => {
                const net = estNet(c);
                return (
                  <div
                    key={c.id}
                    role="row"
                    className={cn(
                      "grid min-h-[60px] items-center gap-4 border-b border-line-subtle px-4 py-2.5 transition-colors duration-150 last:border-b-0 hover:bg-subtle",
                      isSignedIn ? "grid-cols-[minmax(0,1fr)_88px_64px_128px_104px_40px]" : "grid-cols-[minmax(0,1fr)_64px_128px_104px]",
                    )}
                  >
                    <div role="cell" className="flex min-w-0 items-center gap-3">
                      <CollegeLogo name={c.name} slug={c.slug} size={36} />
                      <div className="min-w-0">
                        <Link href={`/colleges/${c.slug}`} className="t-row block text-ink no-underline underline-offset-4 hover:underline">
                          {c.name}
                        </Link>
                        <div className="text-[13px] text-muted-foreground">
                          {c.city}, {c.state} · {c.control === "PRIVATE" ? "Private" : "Public"}
                        </div>
                      </div>
                    </div>
                    {isSignedIn ? <div role="cell">{c.fitCategory ? <CategoryTag category={c.fitCategory} /> : <span className="text-dis">—</span>}</div> : null}
                    <div role="cell" className="num text-right text-sm font-medium text-ink">{formatAdmitRate(c.admitRate) ?? <span className="text-dis">—</span>}</div>
                    <div role="cell" className="text-[13px] leading-tight">
                      <span className={c.meetsFullNeedIntl ? "font-medium text-ink" : "text-ink-2"}>{aidPolicyShort(c.aidPolicy) ?? <span className="text-muted-foreground">{en.brand.notVerified}</span>}</span>
                      {c.meetsFullNeedIntl ? <span className="block text-muted-foreground">Full need</span> : null}
                    </div>
                    <div role="cell" className="num text-right text-sm font-medium text-ink">{net != null ? usd(net) : <span className="text-dis">—</span>}</div>
                    {isSignedIn ? (
                      <div role="cell" className="flex justify-end">
                        <QuickListToggle collegeId={c.id} collegeName={c.name} initiallyAdded={onList.has(c.id)} />
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>

            {/* Phone: full-width white rows on hairlines, names never cut */}
            <ul className="-mx-5 border-y border-line bg-surface md:hidden">
              {visible.map((c) => {
                const facts = [`${c.city}, ${c.state}`, formatAdmitRate(c.admitRate) ? `${formatAdmitRate(c.admitRate)} admit` : null, c.costOfAttendance != null ? `${usd(c.costOfAttendance)} COA` : null].filter(Boolean);
                const badges = [c.fitCategory ? FIT[c.fitCategory] : null, c.aidPolicy === "NEED_BLIND" ? "Need-blind" : null, c.meetsFullNeedIntl ? "Full need" : null, c.isfaaAccepted ? "ISFAA" : null].filter(Boolean) as string[];
                return (
                  <li key={c.id} className="border-b border-line-subtle px-4 py-3 last:border-b-0">
                    <div className="flex items-start gap-3">
                      <CollegeLogo name={c.name} slug={c.slug} size={36} />
                      <Link href={`/colleges/${c.slug}`} className="t-row min-w-0 flex-1 pt-0.5 text-ink no-underline active:opacity-70">
                        {c.name}
                      </Link>
                      {isSignedIn ? <QuickListToggle collegeId={c.id} collegeName={c.name} initiallyAdded={onList.has(c.id)} /> : null}
                    </div>
                    <p className="num mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-ink-2">{facts.map(f => <span key={f}>{f}</span>)}</p>
                    {badges.length ? (
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {badges.map((b) => (
                          <span key={b} className="inline-flex h-6 items-center rounded-[6px] bg-tile px-2 text-xs font-medium text-ink-2">{b}</span>
                        ))}
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>

            <div className="flex flex-wrap items-center justify-between gap-3 px-0 py-3 text-[13px] text-muted-foreground md:border-t md:border-line md:px-4">
              <span className="num">
                Showing {visible.length.toLocaleString("en-US")} of {filtered.length.toLocaleString("en-US")}
              </span>
              {visible.length < filtered.length ? (
                <Button variant="secondary" size="sm" onClick={() => setVisibleCount((n) => n + 12)}>
                  Show {Math.min(12, filtered.length - visible.length)} more
                </Button>
              ) : null}
            </div>
          </section>
        )}
      </div>

      <p className="pt-3 text-xs text-muted-foreground">
        Sources: US College Scorecard, Common Data Sets and each college&apos;s own admissions and aid pages. Est. net is the cost of attendance minus the average international award, where one is offered.
      </p>
    </div>
  );
}

function toggled<T>(set: Set<T>, k: T): Set<T> {
  const next = new Set(set);
  if (next.has(k)) next.delete(k);
  else next.add(k);
  return next;
}

function SearchBox({ value, onChange, className }: { value: string; onChange: (v: string) => void; className?: string }) {
  return (
    <label className={cn("relative flex h-10 items-center", className)}>
      <span className="sr-only">Search colleges or majors</span>
      <Search className="pointer-events-none absolute left-2.5 size-4 text-ink-muted" aria-hidden="true" />
      <input
        id="explore-search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search colleges, states, majors"
        aria-label="Search colleges or majors, cities or states"
        className="size-full rounded-[8px] bg-white pr-2.5 pl-8 text-base text-ink shadow-[inset_0_0_0_1px_var(--border-default)] outline-none placeholder:text-ink-muted focus:shadow-[inset_0_0_0_1.5px_var(--ink)] md:text-sm"
      />
    </label>
  );
}

function FilterMenu<K extends string>({ label, options, value, onChange }: { label: string; options: Record<K, string>; value: Set<K>; onChange: (v: Set<K>) => void }) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger className={cn(SELECT_TRIGGER, "h-10 w-auto gap-1.5 px-2.5 text-[13px]", value.size > 0 && "shadow-[inset_0_0_0_1.5px_var(--ink)]")}>
        {label}
        {value.size ? <span className="num grid size-[18px] place-items-center rounded-full bg-ink text-[11px] font-semibold text-white">{value.size}</span> : null}
        <ChevronDown className="size-3.5 text-ink-muted transition-transform group-data-[state=open]:rotate-180" aria-hidden="true" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={6}
          collisionPadding={12}
          className="z-50 min-w-[200px] origin-[var(--radix-dropdown-menu-content-transform-origin)] rounded-[12px] border border-line bg-white p-1 shadow-[var(--sh-lg)] data-[state=open]:animate-[menu-in_140ms_cubic-bezier(0.16,1,0.3,1)]"
        >
          {(Object.keys(options) as K[]).map((k) => (
            <DropdownMenu.CheckboxItem
              key={k}
              checked={value.has(k)}
              onSelect={(e) => e.preventDefault()}
              onCheckedChange={() => onChange(toggled(value, k))}
              className="flex h-11 cursor-pointer items-center gap-2.5 rounded-[8px] px-3 text-sm text-ink outline-none data-highlighted:bg-subtle"
            >
              <span className={cn("grid size-4 place-items-center rounded-[4px] shadow-[inset_0_0_0_1.5px_var(--border-strong)]", value.has(k) && "bg-ink shadow-none")}>
                <DropdownMenu.ItemIndicator>
                  <Check className="size-3 text-white" aria-hidden="true" />
                </DropdownMenu.ItemIndicator>
              </span>
              {options[k]}
            </DropdownMenu.CheckboxItem>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

function ActiveChip({ label, onClear }: { label: string; onClear: () => void }) {
  return (
    <span className="inline-flex h-6 items-center gap-1 rounded-[6px] bg-tile pr-1 pl-2 text-xs font-medium text-ink">
      {label}
      <button type="button" onClick={onClear} aria-label={`Remove ${label}`} className="hitbox-44 grid size-4 cursor-pointer place-items-center rounded-[4px] text-ink-muted hover:bg-soft hover:text-ink">
        <Close className="size-3" aria-hidden="true" />
      </button>
    </span>
  );
}

function RailChip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        "press inline-flex h-10 shrink-0 cursor-pointer items-center rounded-full px-3 text-[13px] font-medium whitespace-nowrap",
        on ? "bg-ink text-white" : "bg-white text-ink-2 shadow-[inset_0_0_0_1px_var(--border-default)]",
      )}
    >
      {children}
    </button>
  );
}

function SheetGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-2 text-[13px] font-semibold text-ink-2">{title}</h3>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </div>
  );
}
