"use client";

import * as React from "react";
import Link from "next/link";
import { DropdownMenu, Popover } from "radix-ui";
import type { FitCategory, IntlAidPolicy, TestPolicy } from "@/generated/prisma/client";
import { Button } from "@/components/ui/button";
import { CollegeLogo } from "@/components/ui/data";
import { Check, ChevronDown, Close, Compass, Info } from "@/components/ui/icons";
import { Sheet } from "@/components/ui/overlays";
import { SelectSheet, SELECT_TRIGGER } from "@/components/ui/SelectSheet";
import { CategoryTag, EmptyState } from "@/components/ui/states";
import { FitPrompt } from "@/components/colleges/fit-prompt";
import { formatAdmitRate } from "@/lib/college-format";
import { normalizeAdmitRate } from "@/lib/fit";
import { parseUsd } from "@/lib/budget";
import { cn } from "@/lib/utils";
import { QuickListToggle } from "./quick-list-toggle";

export type ExploreCollegeRow = {
  id: string;
  slug: string;
  name: string;
  city: string;
  state: string;
  undergradCount: number | null;
  cost: number | null;
  fitScore: number | null;
  admitRate: number | null;
  openAdmission?: boolean | null;
  sat25: number | null;
  testPolicy: TestPolicy;
  popularMajors: string[];
  aidPolicy: IntlAidPolicy;
  meetsFullNeedIntl: boolean;
  meritAidIntl: boolean;
  isfaaAccepted: boolean;
  fitCategory: FitCategory | null;
  fitPrompt: string | null;
};

type AidKey = "needBlind" | "fullNeed" | "isfaa" | "merit";
type TestKey = "optional" | "required" | "blind";
type SortKey = "best" | "admit" | "net" | "name";

const AID: Record<AidKey, string> = { needBlind: "Need-blind", fullNeed: "Meets full need", isfaa: "Accepts ISFAA", merit: "Merit aid" };
const FIT: Record<FitCategory, string> = { REACH: "Reach", MATCH: "Match", SAFETY: "Safety" };
const TEST: Record<TestKey, string> = { optional: "Test-optional", required: "SAT required", blind: "Test-blind" };
const SORT: Record<SortKey, string> = { best: "Best fit", admit: "Admit rate", net: "Cost", name: "Name" };

const AID_KEYS = new Set<AidKey>(Object.keys(AID) as AidKey[]);
const FIT_KEYS = new Set<FitCategory>(Object.keys(FIT) as FitCategory[]);
const TEST_KEYS = new Set<TestKey>(Object.keys(TEST) as TestKey[]);
const SORT_KEYS = new Set<SortKey>(Object.keys(SORT) as SortKey[]);

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

function testKey(p: TestPolicy): TestKey {
  if (p === "TEST_BLIND") return "blind";
  if (p === "TEST_OPTIONAL") return "optional";
  return "required";
}

function readFiltersFromUrl(isSignedIn: boolean) {
  const sp = new URLSearchParams(window.location.search);
  const parseSet = <T extends string>(raw: string | null, allowed: Set<T>): Set<T> => {
    const out = new Set<T>();
    if (!raw) return out;
    for (const part of raw.split(",")) {
      const k = part.trim() as T;
      if (allowed.has(k)) out.add(k);
    }
    return out;
  };
  const rawSort = (sp.get("sort") ?? "best") as SortKey;
  const rawState = sp.get("state")?.trim().toUpperCase() || "ALL";
  return {
    cost: parseUsd(sp.get("cost") ?? ""),
    search: sp.get("q") ?? "",
    aid: parseSet(sp.get("aid"), AID_KEYS),
    fit: isSignedIn ? parseSet(sp.get("fit"), FIT_KEYS) : new Set<FitCategory>(),
    tests: parseSet(sp.get("test"), TEST_KEYS),
    state: rawState,
    sort: SORT_KEYS.has(rawSort) ? rawSort : "best",
  };
}

export function ExploreView({
  colleges,
  isSignedIn,
  initialListIds = [],
  budget = null,
}: {
  colleges: ExploreCollegeRow[];
  isSignedIn: boolean;
  initialListIds?: string[];
  budget?: number | null;
}) {
  const onList = React.useMemo(() => new Set(initialListIds), [initialListIds]);
  const [cost, setCost] = React.useState<number | null>(null);
  const hasScores = React.useMemo(() => colleges.some((c) => c.fitScore != null), [colleges]);
  const filterTrigger = React.useRef<HTMLButtonElement>(null);
  const [search, setSearch] = React.useState("");
  const [aid, setAid] = React.useState<Set<AidKey>>(new Set());
  const [fit, setFit] = React.useState<Set<FitCategory>>(new Set());
  const [tests, setTests] = React.useState<Set<TestKey>>(new Set());
  const [state, setState] = React.useState<string>("ALL");
  const [sort, setSort] = React.useState<SortKey>("best");
  const [visibleCount, setVisibleCount] = React.useState(12);
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [urlReady, setUrlReady] = React.useState(false);

  const states = React.useMemo(() => [...new Set(colleges.map((c) => c.state))].sort(), [colleges]);

  // Hydrate filters from URL once mounted and keep in sync on browser Back/Forward.
  React.useEffect(() => {
    const apply = () => {
      const f = readFiltersFromUrl(isSignedIn);
      setSearch(f.search);
      setCost(f.cost);
      setAid(f.aid);
      setFit(f.fit);
      setTests(f.tests);
      setState(f.state === "ALL" || states.includes(f.state) ? f.state : "ALL");
      setSort(f.sort);
    };
    apply();
    setUrlReady(true);
    window.addEventListener("popstate", apply);
    return () => window.removeEventListener("popstate", apply);
  }, [isSignedIn, states]);

  // Sync filter changes back to URL without triggering a server re-fetch.
  React.useEffect(() => {
    if (!urlReady) return;
    const sp = new URLSearchParams();
    if (cost != null) sp.set("cost", String(cost));
    if (search.trim()) sp.set("q", search.trim());
    if (aid.size) sp.set("aid", [...aid].sort().join(","));
    if (isSignedIn && fit.size) sp.set("fit", [...fit].sort().join(","));
    if (tests.size) sp.set("test", [...tests].sort().join(","));
    if (state !== "ALL") sp.set("state", state);
    if (sort !== "best") sp.set("sort", sort);
    const qs = sp.toString();
    const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`;
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (nextUrl !== currentUrl) {
      window.history.replaceState(null, "", nextUrl);
    }
  }, [urlReady, search, aid, fit, tests, state, sort, isSignedIn, cost]);

  const ordered = React.useMemo(() => {
    const weight = (c: ExploreCollegeRow) =>
      (c.aidPolicy !== "UNKNOWN" ? 4 : 0) + (c.meetsFullNeedIntl ? 2 : 0) + (c.sat25 !== null ? 1 : 0) + (c.admitRate !== null ? 1 : 0);
    const best = (a: ExploreCollegeRow, b: ExploreCollegeRow) => (b.fitScore ?? -1) - (a.fitScore ?? -1) || weight(b) - weight(a) || (b.undergradCount ?? 0) - (a.undergradCount ?? 0) || a.name.localeCompare(b.name);
    const rows = [...colleges];
    if (sort === "name") return rows.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "admit") {
      const sortRate = (c: ExploreCollegeRow) => (c.openAdmission === true ? 1 : c.admitRate != null ? normalizeAdmitRate(c.admitRate) ?? 2 : 2);
      return rows.sort((a, b) => sortRate(a) - sortRate(b) || best(a, b));
    }
    if (sort === "net") return rows.sort((a, b) => (a.cost ?? Infinity) - (b.cost ?? Infinity) || best(a, b));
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
      if (cost != null && (c.cost == null || c.cost > cost)) return false;
      if (tests.size && (c.testPolicy === "UNKNOWN" || !tests.has(testKey(c.testPolicy)))) return false;
      if (state !== "ALL" && c.state !== state) return false;
      return true;
    });
  }, [ordered, search, aid, fit, tests, state, cost]);

  React.useEffect(() => setVisibleCount(12), [search, aid, fit, tests, state, sort, cost]);
  const visible = filtered.slice(0, visibleCount);
  const chips: { key: string; label: string; clear: () => void }[] = [
    ...[...aid].map((k) => ({ key: `aid-${k}`, label: AID[k], clear: () => setAid(toggled(aid, k)) })),
    ...[...fit].map((k) => ({ key: `fit-${k}`, label: FIT[k], clear: () => setFit(toggled(fit, k)) })),
    ...(cost != null ? [{ key: "cost", label: "Up to " + usd(cost) + " a year", clear: () => setCost(null) }] : []),
    ...[...tests].map((k) => ({ key: `test-${k}`, label: TEST[k], clear: () => setTests(toggled(tests, k)) })),
    ...(state !== "ALL" ? [{ key: "state", label: state, clear: () => setState("ALL") }] : []),
  ];
  const resetFilters = () => {
    setSearch("");
    setCost(null);
    setAid(new Set());
    setFit(new Set());
    setTests(new Set());
    setState("ALL");
  };

  const stateOptions = [{ value: "ALL", label: "All states" }, ...states.map((s) => ({ value: s, label: s }))];
  const sortOptions = (Object.keys(SORT) as SortKey[]).map((key) => ({
    value: key,
    label: key === "best" && !hasScores ? "Featured" : SORT[key],
  }));
  const counts = (
    <span role="status" className="num text-[13px] whitespace-nowrap text-ink-muted">
      {filtered.length.toLocaleString("en-US")} {filtered.length === 1 ? "college" : "colleges"}
    </span>
  );
  const costField = <CostField budget={budget} cost={cost} onChange={setCost} />;
  const closeSheet = (open: boolean) => {
    setSheetOpen(open);
    if (!open) requestAnimationFrame(() => filterTrigger.current?.focus());
  };
  const columns = isSignedIn
    ? "@[740px]:grid-cols-[minmax(0,1fr)_152px_112px_120px_40px]"
    : "@[740px]:grid-cols-[minmax(0,1fr)_152px_128px]";
  const hint = search.trim() && !ordered.some((c) => [c.name, c.city, c.state, ...c.popularMajors].join(" ").toLowerCase().includes(search.trim().toLowerCase()))
    ? "Try a shorter college name or a different city."
    : cost != null ? "Try raising the yearly cost limit."
    : state !== "ALL" ? "Try searching across all states."
    : aid.size ? "Try removing the " + AID[[...aid][0]] + " filter."
    : fit.size ? "Try including more fit categories."
    : "Try including more testing policies.";

  return (
    <div className="@container mx-auto max-w-[1040px]">
      <header className="flex flex-wrap items-center justify-between gap-3 pt-5 pb-5 md:pt-10 md:pb-7">
        <h1 className="text-[28px] leading-9 font-semibold tracking-[-0.025em] text-ink md:text-[32px] md:leading-10">Explore colleges</h1>
        {!isSignedIn ? <Button asChild><Link href="/sign-in?next=%2Fcolleges%2Fexplore">Sign in to see your fit</Link></Button> : null}
      </header>
      <div className="flex items-center gap-5">
        <SearchBox value={search} onChange={setSearch} />
        <div className="hidden md:block">{counts}</div>
      </div>
      <div className="flex flex-wrap items-center gap-2 py-3">
        <button ref={filterTrigger} type="button" aria-haspopup="dialog" aria-expanded={sheetOpen} onClick={() => setSheetOpen(true)}
          className="press flex h-11 cursor-pointer items-center gap-2 rounded-full border border-line bg-surface px-4 text-sm font-medium md:hidden">
          Filters{chips.length ? <span className="num">{chips.length}</span> : null}
        </button>
        <div className="hidden md:contents">
          {isSignedIn && <FilterMenu label="Fit" options={FIT} value={fit} onChange={setFit} />}
          <FilterMenu label="Aid" options={AID} value={aid} onChange={setAid} />
          <Popover.Root>
            <Popover.Trigger className={cn(chipClass, cost != null && "bg-surface-2")}>Cost <ChevronDown aria-hidden className="size-3.5 text-ink-muted" /></Popover.Trigger>
            <Popover.Portal>
              <Popover.Content aria-label="Cost" align="start" sideOffset={6} collisionPadding={12}
                className="z-50 w-64 rounded-xl border border-line bg-surface p-4 shadow-[var(--sh-lg)]">
                {costField}
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>
          <FilterMenu label="Testing" options={TEST} value={tests} onChange={setTests} />
          <SelectSheet label="State" value={state} options={stateOptions} onChange={setState} searchable searchPlaceholder="Search states"
            className={cn(chipClass, state !== "ALL" && "bg-surface-2")} triggerView={state === "ALL" ? "State" : state} />
        </div>
        <div className="ml-auto">
          <SelectSheet label="Sort" value={sort} options={sortOptions} onChange={setSort} align="end"
            className="w-auto rounded-full bg-transparent px-2 text-sm shadow-none hover:bg-surface-2 hover:shadow-none md:h-9" />
        </div>
      </div>
      {chips.length ? (
        <div className="hidden flex-wrap items-center gap-2 pb-3 md:flex">
          {chips.map((c) => <ActiveChip key={c.key} label={c.label} onClear={c.clear} />)}
          <button type="button" onClick={resetFilters} className="h-9 cursor-pointer px-2 text-sm font-medium text-ink-muted hover:text-ink">Clear all</button>
        </div>
      ) : null}
      <Sheet
        open={sheetOpen}
        onOpenChange={closeSheet}
        title="Filters"
        footer={
          <>
            <Button variant="secondary" onClick={resetFilters}>Clear</Button>
            <Button onClick={() => closeSheet(false)} className="num px-3">Show {filtered.length.toLocaleString("en-US")} {filtered.length === 1 ? "college" : "colleges"}</Button>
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
          {costField}
          <SheetGroup title="Testing">
            {(Object.keys(TEST) as TestKey[]).map((k) => <RailChip key={k} on={tests.has(k)} onClick={() => setTests(toggled(tests, k))}>{TEST[k]}</RailChip>)}
          </SheetGroup>
          <div>
            <h3 className="mb-2 text-[13px] font-semibold text-ink-2">State</h3>
            <SelectSheet label="State" value={state} options={stateOptions} onChange={setState} searchable searchPlaceholder="Search states" />
          </div>
        </div>
      </Sheet>

      {filtered.length === 0 ? (
        <EmptyState
          art="search"
          title="No colleges match"
          description={hint}
          action={<Button type="button" variant="secondary" onClick={resetFilters}>Clear filters</Button>}
        />
      ) : (
        <section aria-label="Colleges">
          <div className="flex min-h-11 items-center justify-between gap-2 border-b border-line @[740px]:hidden">
            <div className="md:hidden">{counts}</div>
            <CostInfo />
          </div>
          <div className={cn("sticky top-[var(--toolbar-top,3.5rem)] z-10 hidden min-h-11 items-center gap-4 border-b border-line bg-[var(--toolbar-bg,var(--surface))] text-[13px] text-ink-muted @[740px]:grid", columns)}>
            <span>College</span>
            <CostInfo />
            <span>Admit rate</span>
            {isSignedIn && <span>Fit</span>}
          </div>
          <ul>
            {visible.map((c) => {
              const admit = formatAdmitRate(c.admitRate, c.openAdmission);
              const fitLabel = c.fitCategory ? <CategoryTag category={c.fitCategory} className="bg-transparent px-0 text-[13px] font-medium shadow-none" />
                : c.fitPrompt ? <FitPrompt prompt={c.fitPrompt} className={c.fitPrompt.startsWith("Add ") ? "relative z-[1] inline-flex min-h-11 items-center" : undefined} /> : null;
              return (
                <li key={c.id} className={cn("relative grid min-h-20 items-center gap-2 border-b border-line-subtle py-3 transition-colors hover:bg-surface-2 focus-within:bg-surface-2 motion-reduce:transition-none @[740px]:gap-4",
                  isSignedIn ? "grid-cols-[minmax(0,1fr)_44px]" : "grid-cols-1", columns)}>
                  <div className="flex min-w-0 items-start gap-3 @[740px]:items-center @[740px]:gap-4">
                    <CollegeLogo name={c.name} slug={c.slug} size={48} />
                    <div className="min-w-0">
                      <Link href={`/colleges/${c.slug}`} className="block text-base leading-6 font-semibold tracking-[-0.01em] text-ink no-underline after:absolute after:inset-0 [overflow-wrap:anywhere]">
                        {c.name}
                      </Link>
                      <p className="text-[13px] leading-[18px] text-ink-muted">{c.city}, {c.state}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 text-[13px] @[740px]:hidden">
                        <span className="num font-medium">{c.cost == null ? <Missing /> : usd(c.cost) + " a year"}</span>
                        {isSignedIn ? fitLabel : admit && <span className="text-ink-muted">{c.openAdmission ? admit : admit + " admitted"}</span>}
                      </div>
                    </div>
                  </div>
                  <div className="num hidden text-base font-semibold @[740px]:block">
                    {c.cost == null ? <Missing /> : <>{usd(c.cost)}<span className="block text-[13px] leading-[18px] font-normal text-ink-muted">a year</span></>}
                  </div>
                  <div className="num hidden text-sm font-medium @[740px]:block">{admit ?? <Missing />}</div>
                  {isSignedIn && (
                    <>
                      <div className="hidden @[740px]:block">{fitLabel}</div>
                      <QuickListToggle collegeId={c.id} collegeName={c.name} initiallyAdded={onList.has(c.id)} className="relative z-[1] size-11 rounded-full @[740px]:size-10" />
                    </>
                  )}
                </li>
              );
            })}
          </ul>
          {visible.length < filtered.length && (
            <div className="flex justify-center py-6">
              <Button variant="secondary" onClick={() => setVisibleCount((n) => n + 12)}>Show {Math.min(12, filtered.length - visible.length)} more</Button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

function Missing() {
  return <span className="text-[13px] font-normal text-ink-muted">Not published</span>;
}

function CostInfo() {
  return (
    <Popover.Root>
      <Popover.Trigger className="flex min-h-11 w-fit cursor-pointer items-center gap-1 text-[13px] text-ink-muted hover:text-ink" aria-label="How estimated yearly cost works">
        Est. yearly cost <Info className="size-4" aria-hidden />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content aria-label="Estimated yearly cost" collisionPadding={12} sideOffset={4}
          className="z-50 max-w-[min(320px,calc(100vw-24px))] rounded-xl border border-line bg-surface p-4 text-sm leading-5 text-ink-2 shadow-[var(--sh-lg)]">
          We subtract the average international award from the out-of-state cost of attendance when the college reports eligible aid. Otherwise we show the full estimated cost. Your award may differ.
          <p className="mt-2 text-[13px] text-ink-muted">From College Scorecard, Common Data Sets and college aid pages.</p>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

function CostField({ budget, cost, onChange }: { budget: number | null; cost: number | null; onChange: (value: number | null) => void }) {
  const [draft, setDraft] = React.useState(cost == null ? "" : String(cost));
  const [lastCost, setLastCost] = React.useState(cost);

  if (cost !== lastCost) {
    setLastCost(cost);
    const currentParsed = draft.trim() ? parseUsd(draft.trim()) : null;
    if (cost !== currentParsed || cost === null) {
      setDraft(cost == null ? "" : String(cost));
    }
  }

  const trimmed = draft.trim();
  const parsed = trimmed ? parseUsd(trimmed) : null;
  const invalid = Boolean(trimmed && parsed === null);

  function applyValue(next: number | null) {
    setDraft(next == null ? "" : String(next));
    onChange(next);
  }

  return (
    <div>
      <label className="block text-sm font-medium text-ink">
        Maximum yearly cost
        <span className="mt-2 flex h-11 items-center gap-2 rounded-xl border border-line px-3 focus-within:border-ink">
          $
          <input
            inputMode="numeric"
            aria-label="Maximum yearly cost"
            aria-invalid={invalid}
            className="min-w-0 flex-1 text-base outline-none"
            placeholder="Any amount"
            value={draft}
            onChange={(e) => {
              const value = e.currentTarget.value;
              setDraft(value);
              if (!value.trim()) {
                onChange(null);
                return;
              }
              const next = parseUsd(value);
              if (next != null) {
                onChange(next);
              }
            }}
            onBlur={() => {
              if (trimmed && parsed != null) {
                setDraft(String(parsed));
              }
            }}
          />
        </span>
      </label>
      {invalid && <p className="mt-1 text-xs text-ink-2">Enter a dollar amount (e.g. 20,000).</p>}
      <div className="flex flex-wrap justify-between gap-x-3 text-[13px] font-medium">
        {budget != null && <button type="button" className="min-h-11 cursor-pointer hover:underline" onClick={() => applyValue(budget)}>My budget · {usd(budget)}</button>}
        {(cost != null || trimmed) && <button type="button" className="min-h-11 cursor-pointer text-ink-muted hover:underline" onClick={() => applyValue(null)}>Clear cost</button>}
      </div>
    </div>
  );
}

const chipClass = cn(SELECT_TRIGGER, "h-9 w-auto gap-1.5 rounded-full px-3 text-sm");

function toggled<T>(set: Set<T>, k: T): Set<T> {
  const next = new Set(set);
  if (next.has(k)) next.delete(k);
  else next.add(k);
  return next;
}

function SearchBox({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const input = React.useRef<HTMLInputElement>(null);
  return (
    <div className="flex h-12 min-w-0 flex-1 items-center gap-3 rounded-xl border border-line bg-surface pl-3 focus-within:border-ink focus-within:ring-1 focus-within:ring-ink">
      <Compass className="size-5 shrink-0 text-ink-muted" aria-hidden />
      <input
        id="explore-search" ref={input}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="College, city or major"
        aria-label="Search colleges or majors, cities or states"
        className="h-full min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-ink-muted"
      />
      {value && <button type="button" aria-label="Clear search" onClick={() => { onChange(""); input.current?.focus(); }}
        className="grid size-11 shrink-0 cursor-pointer place-items-center text-ink-muted hover:text-ink"><Close aria-hidden className="size-4" /></button>}
    </div>
  );
}
function FilterMenu<K extends string>({ label, options, value, onChange }: { label: string; options: Record<K, string>; value: Set<K>; onChange: (v: Set<K>) => void }) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger className={cn(chipClass, "group", value.size > 0 && "bg-surface-2")}>
        {label}
        {value.size ? <span className="num grid size-5 place-items-center rounded-full bg-ink text-xs font-semibold text-white">{value.size}</span> : null}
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
    <span className="inline-flex h-9 items-center gap-1 rounded-full bg-surface-2 pr-1 pl-3 text-[13px] font-medium text-ink">
      {label}
      <button type="button" onClick={onClear} aria-label={`Remove ${label}`} className="grid size-8 cursor-pointer place-items-center rounded-[4px] text-ink-muted hover:bg-soft hover:text-ink">
        <Close className="size-4" aria-hidden="true" />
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
        "press inline-flex h-11 shrink-0 cursor-pointer items-center rounded-full px-3 text-sm font-medium whitespace-nowrap",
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
