import re
p='src/components/colleges/explore-view.tsx'
s=open(p).read()
a=s.index('type AidKey'); b=s.index('/* Estimated yearly net')
top='''"use client";

/*
 * Explore: a catalogue. The search box leads, with the page's one picture, then hairline rows with
 * three aligned facts: what you'd pay, the admit rate and your fit. One markup for laptop and phone.
 */
import * as React from "react";
import Link from "next/link";
import { DropdownMenu } from "radix-ui";
import type { AffordabilityRisk, FitCategory, IntlAidPolicy, TestPolicy } from "@/generated/prisma/client";
import { Button } from "@/components/ui/button";
import { CollegeLogo } from "@/components/ui/data";
import { Check, ChevronDown, Close, Info, SearchLine as Search, Sliders } from "@/components/ui/icons";
import { Illustration } from "@/components/ui/illustration";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/kit";
import { Sheet } from "@/components/ui/overlays";
import { SelectSheet } from "@/components/ui/SelectSheet";
import { CategoryTag, EmptyState } from "@/components/ui/states";
import { formatAdmitRate } from "@/lib/college-format";
import { cn } from "@/lib/utils";
import { QuickListToggle } from "./quick-list-toggle";

'''
row=s[s.index('export type ExploreCollegeRow'):a]
mid='''type AidKey = "needBlind" | "fullNeed" | "isfaa" | "merit";
type TestKey = "optional" | "required" | "blind";
type SortKey = "best" | "admit" | "net" | "name";

const PAGE = 12;
const AID: Record<AidKey, string> = { needBlind: "Need-blind", fullNeed: "Meets full need", isfaa: "Accepts ISFAA", merit: "Merit aid" };
const FIT: Record<FitCategory, string> = { REACH: "Reach", MATCH: "Match", SAFETY: "Safety" };
const TEST: Record<TestKey, string> = { optional: "Test-optional", required: "SAT required", blind: "Test-blind" };
const SORT: Record<SortKey, string> = { best: "Best fit", admit: "Admit rate", net: "Cost", name: "Name" };
const SORT_OPTIONS = (Object.keys(SORT) as SortKey[]).map((k) => ({ value: k, label: SORT[k] }));

const n0 = (n: number) => n.toLocaleString("en-US");
const usdShort = (n: number) => (n >= 1000 ? `$${Math.round(n / 1000)}k` : `$${n}`);

'''
fn=s[b:s.index('export function ExploreView')]
comp='''export function ExploreView({
  colleges,
  isSignedIn,
  initialListIds = [],
  initialFit = [],
  budget = null,
}: {
  colleges: ExploreCollegeRow[];
  isSignedIn: boolean;
  initialListIds?: string[];
  /** From ?fit=, so My list can send a student straight to safeties. */
  initialFit?: FitCategory[];
  /** What the family can pay a year, from Profile or Money. Offered as a cost filter. */
  budget?: number | null;
}) {
  const onList = React.useMemo(() => new Set(initialListIds), [initialListIds]);
  const [search, setSearch] = React.useState("");
  const [aid, setAid] = React.useState<Set<AidKey>>(new Set());
  const [fit, setFit] = React.useState<Set<FitCategory>>(new Set(initialFit));
  const [tests, setTests] = React.useState<Set<TestKey>>(new Set());
  const [cost, setCost] = React.useState<string>("ANY");
  const [state, setState] = React.useState<string>("ALL");
  const [sort, setSort] = React.useState<SortKey>("best");
  const [visibleCount, setVisibleCount] = React.useState(PAGE);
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

  /* Every filter that is on, as one test each, so the empty state can name the one worth removing. */
  const active = React.useMemo(() => {
    const list: { key: string; label: string; test: (c: ExploreCollegeRow) => boolean; clear: () => void }[] = [];
    const q = search.trim().toLowerCase();
    if (q) list.push({ key: "search", label: `“${search.trim()}”`, test: (c) => [c.name, c.city, c.state, ...c.popularMajors].join(" ").toLowerCase().includes(q), clear: () => setSearch("") });
    if (fit.size) list.push({ key: "fit", label: [...fit].map((k) => FIT[k]).join(", "), test: (c) => c.fitCategory != null && fit.has(c.fitCategory), clear: () => setFit(new Set()) });
    for (const k of aid) list.push({ key: `aid-${k}`, label: AID[k], test: (c) => ({ needBlind: c.aidPolicy === "NEED_BLIND", fullNeed: c.meetsFullNeedIntl, isfaa: c.isfaaAccepted, merit: c.meritAidIntl })[k], clear: () => setAid((s) => toggled(s, k)) });
    if (cost !== "ANY") list.push({ key: "cost", label: costLabel(cost), test: (c) => { const n = estNet(c); return n != null && n <= Number(cost); }, clear: () => setCost("ANY") });
    if (tests.size) list.push({ key: "test", label: [...tests].map((k) => TEST[k]).join(", "), test: (c) => tests.has(testKey(c.testPolicy)), clear: () => setTests(new Set()) });
    if (state !== "ALL") list.push({ key: "state", label: state, test: (c) => c.state === state, clear: () => setState("ALL") });
    return list;
  }, [search, fit, aid, cost, tests, state]);

  const filtered = React.useMemo(() => ordered.filter((c) => active.every((f) => f.test(c))), [ordered, active]);
  React.useEffect(() => setVisibleCount(PAGE), [active, sort]);
  const visible = filtered.slice(0, visibleCount);

  /* With no match: the single filter whose removal brings back the most colleges. */
  const worst = React.useMemo(() => {
    if (filtered.length || active.length < 2) return null;
    const best = active
      .map((f) => ({ f, n: ordered.filter((c) => active.every((g) => g === f || g.test(c))).length }))
      .sort((a, b) => b.n - a.n)[0];
    return best && best.n > 0 ? best : null;
  }, [filtered, active, ordered]);

  const resetFilters = () => {
    setSearch("");
    setAid(new Set());
    setFit(new Set());
    setTests(new Set());
    setCost("ANY");
    setState("ALL");
  };

  const filterCount = active.filter((f) => f.key !== "search").length;
  const stateOptions = [{ value: "ALL", label: "All states" }, ...states.map((s) => ({ value: s, label: s }))];
  const costOptions = [
    { value: "ANY", label: "Any cost" },
    ...(budget ? [{ value: String(budget), label: `My budget, $${n0(budget)}` }] : []),
    ...[10000, 20000, 30000, 50000].filter((n) => n !== budget).map((n) => ({ value: String(n), label: costLabel(String(n)) })),
  ];
  const count = (
    <span className="text-small whitespace-nowrap text-ink-muted" role="status">
      <span className="num font-semibold text-ink">{n0(filtered.length)}</span> {filtered.length === 1 ? "college" : "colleges"}
    </span>
  );

  return (
    <div className="mx-auto max-w-[1040px] pb-14">
      <header className="mt-2 grid grid-cols-[minmax(0,1fr)_40%] items-center gap-x-4 gap-y-4 rounded-lg bg-surface-2 p-5 md:mt-4 md:grid-cols-[minmax(0,1fr)_36%] md:gap-x-10 md:py-6 md:pr-8 md:pl-8">
        <div className="min-w-0 self-end max-md:self-center">
          <h1 className="text-page text-balance text-ink">Explore US colleges</h1>
          <p className="mt-1.5 text-body text-ink-2 max-md:hidden">Your chances and your real cost, side by side.</p>
        </div>
        <Illustration name="campus" className="max-h-44 md:row-span-2" />
        <SearchBox value={search} onChange={setSearch} className="self-start max-md:col-span-2" />
      </header>

      {/* Filters */}
      <div className="sticky top-14 z-20 -mx-1 mt-3 bg-[var(--toolbar-bg,var(--surface))] px-1 py-2 max-md:border-b max-md:border-line md:top-[var(--toolbar-top,3.5rem)] md:mt-4">
        <div className="hidden flex-wrap items-center gap-2 md:flex">
          {isSignedIn ? <FilterMenu label="Fit" options={FIT} value={fit} onChange={setFit} /> : null}
          <FilterMenu label="Aid" options={AID} value={aid} onChange={setAid} />
          <SelectSheet hideLabel label="Cost" value={cost} options={costOptions} onChange={setCost} className={chip(cost !== "ANY")} triggerView={cost === "ANY" ? "Cost" : costLabel(cost)} />
          <FilterMenu label="Testing" options={TEST} value={tests} onChange={setTests} />
          <SelectSheet hideLabel label="State" value={state} options={stateOptions} onChange={setState} searchable searchPlaceholder="Search states" className={chip(state !== "ALL")} triggerView={state === "ALL" ? "State" : state} />
          {active.length ? (
            <button type="button" onClick={resetFilters} className="h-9 cursor-pointer rounded-full px-3 text-ui text-ink-2 hover:bg-surface-2 hover:text-ink">
              Clear all
            </button>
          ) : null}
          <div className="ml-auto flex items-center gap-1">
            {count}
            <SelectSheet hideLabel label="Sort" value={sort} options={SORT_OPTIONS} onChange={setSort} align="end" className="h-9 w-auto rounded-full bg-transparent px-3 text-ui shadow-none! hover:bg-surface-2" triggerView={SORT[sort]} />
          </div>
        </div>
        <div className="flex items-center gap-2 md:hidden">
          <button type="button" onClick={() => setSheetOpen(true)} className={cn(chip(filterCount > 0), "press inline-flex cursor-pointer items-center gap-2 px-4")}>
            <Sliders className="size-4" aria-hidden="true" />
            Filters{filterCount ? <span className="num">{filterCount}</span> : null}
          </button>
          <SelectSheet hideLabel label="Sort" value={sort} options={SORT_OPTIONS} onChange={setSort} className={chip(false)} triggerView={SORT[sort]} />
          <span className="ml-auto">{count}</span>
        </div>
      </div>

      <Sheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        title="Filters"
        footer={
          <>
            <Button variant="secondary" onClick={resetFilters}>Clear all</Button>
            <Button onClick={() => setSheetOpen(false)} className="num">Show {n0(filtered.length)} {filtered.length === 1 ? "college" : "colleges"}</Button>
          </>
        }
      >
        <div className="flex flex-col gap-6">
          {isSignedIn ? (
            <SheetGroup title="Fit">
              {(Object.keys(FIT) as FitCategory[]).map((k) => <RailChip key={k} on={fit.has(k)} onClick={() => setFit(toggled(fit, k))}>{FIT[k]}</RailChip>)}
            </SheetGroup>
          ) : null}
          <SheetGroup title="Aid">
            {(Object.keys(AID) as AidKey[]).map((k) => <RailChip key={k} on={aid.has(k)} onClick={() => setAid(toggled(aid, k))}>{AID[k]}</RailChip>)}
          </SheetGroup>
          <SheetGroup title="Cost a year">
            {costOptions.slice(1).map((o) => <RailChip key={o.value} on={cost === o.value} onClick={() => setCost(cost === o.value ? "ANY" : o.value)}>{o.label}</RailChip>)}
          </SheetGroup>
          <SheetGroup title="Testing">
            {(Object.keys(TEST) as TestKey[]).map((k) => <RailChip key={k} on={tests.has(k)} onClick={() => setTests(toggled(tests, k))}>{TEST[k]}</RailChip>)}
          </SheetGroup>
          <SelectSheet label="State" value={state} options={stateOptions} onChange={setState} searchable searchPlaceholder="Search states" />
        </div>
      </Sheet>

      {filtered.length === 0 ? (
        <EmptyState
          className="mt-6"
          art="search"
          title="No colleges match"
          description={worst ? `Without ${worst.f.label} there ${worst.n === 1 ? "is 1 college" : `are ${n0(worst.n)}`}.` : "Try a shorter search or fewer filters."}
          action={
            <div className="flex flex-wrap gap-2">
              {worst ? <Button type="button" variant="secondary" onClick={worst.f.clear}>Remove {worst.f.label}</Button> : null}
              <Button type="button" variant={worst ? "ghost" : "secondary"} onClick={resetFilters}>Clear filters</Button>
            </div>
          }
        />
      ) : (
        <section aria-label="Colleges" className="@container">
          <div className={cn("hidden h-10 items-center gap-x-6 border-b border-line text-small text-ink-muted @[640px]:grid", cols(isSignedIn))}>
            <span>College</span>
            <span className="flex items-center justify-end gap-1">
              You&apos;d pay
              <Popover>
                <PopoverTrigger aria-label="Where You'd pay comes from" className="hitbox-44 grid size-5 cursor-pointer place-items-center rounded-full text-ink-muted hover:text-ink">
                  <Info className="size-4" aria-hidden="true" />
                </PopoverTrigger>
                <PopoverContent align="end" className="w-72 text-small text-ink-2">
                  <p className="text-ui text-ink">Where this comes from</p>
                  <p className="mt-1">The full yearly cost minus the average award to international students, where the college gives one. From College Scorecard, Common Data Sets and college websites.</p>
                </PopoverContent>
              </Popover>
            </span>
            <span className="text-right">Admit rate</span>
            {isSignedIn ? <><span>Fit</span><span /></> : null}
          </div>
          <ul className="divide-y divide-line-subtle border-b border-line-subtle">
            {visible.map((c) => {
              const net = estNet(c);
              const admit = formatAdmitRate(c.admitRate);
              return (
                <li
                  key={c.id}
                  className={cn(
                    "group relative grid min-h-20 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 py-3 @[640px]:gap-x-6",
                    "before:absolute before:inset-y-1 before:-inset-x-3 before:rounded-md before:bg-surface-2 before:opacity-0 before:transition-opacity before:duration-(--dur-fast) hover:before:opacity-60 max-md:before:hidden",
                    cols(isSignedIn, true),
                  )}
                >
                  <div className="relative flex min-w-0 items-center gap-4 max-md:gap-3">
                    <CollegeLogo name={c.name} slug={c.slug} size={48} />
                    <div className="min-w-0">
                      <Link href={`/colleges/${c.slug}`} className="text-card text-ink no-underline after:absolute after:-inset-y-3 after:right-0 after:left-0 @[640px]:after:right-[-100cqw]">
                        {c.name}
                      </Link>
                      <p className="text-small text-ink-muted">
                        {c.city}, {c.state}
                        {c.meetsFullNeedIntl ? <span className="hidden @[640px]:inline"> · Meets full need</span> : null}
                      </p>
                      <p className="mt-1 flex flex-wrap items-center gap-x-3 text-small text-ink-2 @[640px]:hidden">
                        <span>{net != null ? <><span className="num font-semibold text-ink">{usdShort(net)}</span> a year</> : "Cost not published"}</span>
                        {c.fitCategory ? <CategoryTag category={c.fitCategory} /> : admit ? <span className="num">{admit} admitted</span> : null}
                      </p>
                    </div>
                  </div>
                  <div className="relative hidden text-right @[640px]:block">
                    {net != null ? <><span className="num block text-card text-ink">{usdShort(net)}</span><span className="block text-small text-ink-muted">a year</span></> : <span className="text-small text-ink-muted">Not published</span>}
                  </div>
                  <div className="num relative hidden text-right text-card text-ink @[640px]:block">{admit ?? <span className="text-small font-normal text-ink-muted">Not published</span>}</div>
                  {isSignedIn ? (
                    <>
                      <div className="relative hidden @[640px]:block">{c.fitCategory ? <CategoryTag category={c.fitCategory} /> : null}</div>
                      <QuickListToggle collegeId={c.id} collegeName={c.name} initiallyAdded={onList.has(c.id)} />
                    </>
                  ) : null}
                </li>
              );
            })}
          </ul>
          {visible.length < filtered.length ? (
            <div className="flex justify-center pt-6">
              <Button variant="secondary" onClick={() => setVisibleCount((n) => n + PAGE)}>
                Show {Math.min(PAGE, filtered.length - visible.length)} more
              </Button>
            </div>
          ) : null}
        </section>
      )}

      {!isSignedIn ? (
        <p className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-3 text-body text-ink-2">
          See which ones fit you.
          <Button asChild>
            <Link href="/sign-in?next=%2Fcolleges%2Fexplore">Start free</Link>
          </Button>
        </p>
      ) : null}
    </div>
  );
}

function costLabel(v: string) {
  return `Up to $${n0(Number(v))}`;
}

function cols(signedIn: boolean, row = false) {
  if (signedIn) return cn(row && "@[640px]:grid-cols-[minmax(0,1fr)_104px_84px_80px_44px]", !row && "grid-cols-[minmax(0,1fr)_104px_84px_80px_44px]");
  return cn(row && "@[640px]:grid-cols-[minmax(0,1fr)_104px_84px]", !row && "grid-cols-[minmax(0,1fr)_104px_84px]");
}

/* Filter chip box, shared by the menus and the selects in the filter row. */
function chip(on: boolean) {
  return cn(
    "h-11 w-auto rounded-full border px-4 text-ui shadow-none! transition-colors duration-(--dur-fast) md:h-9 md:px-3.5",
    on ? "border-line-strong bg-surface-2 text-ink" : "border-line bg-surface text-ink-2 hover:bg-surface-2",
  );
}

'''
rest='''function toggled<T>(set: Set<T>, k: T): Set<T> {
  const next = new Set(set);
  if (next.has(k)) next.delete(k);
  else next.add(k);
  return next;
}

function SearchBox({ value, onChange, className }: { value: string; onChange: (v: string) => void; className?: string }) {
  const ref = React.useRef<HTMLInputElement>(null);
  return (
    <div className={cn("relative flex h-12 items-center", className)}>
      <Search className="pointer-events-none absolute left-4 size-5 text-ink-2" aria-hidden="true" />
      <input
        ref={ref}
        id="explore-search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="College, city or major"
        aria-label="Search colleges or majors, cities or states"
        className="size-full rounded-full border border-line bg-surface pr-12 pl-12 text-field text-ink outline-none placeholder:text-ink-muted focus:border-ink"
      />
      {value ? (
        <button type="button" aria-label="Clear search" onClick={() => { onChange(""); ref.current?.focus(); }} className="absolute right-1 grid size-10 cursor-pointer place-items-center rounded-full text-ink-2 hover:bg-surface-2">
          <Close className="size-4" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}

function FilterMenu<K extends string>({ label, options, value, onChange }: { label: string; options: Record<K, string>; value: Set<K>; onChange: (v: Set<K>) => void }) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger className={cn("press group inline-flex cursor-pointer items-center gap-2", chip(value.size > 0))}>
        <span className="max-w-56 truncate">{value.size ? [...value].map((k) => options[k]).join(", ") : label}</span>
        <ChevronDown className="size-4 text-ink-muted transition-transform group-data-[state=open]:rotate-180" aria-hidden="true" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={6}
          collisionPadding={12}
          className="z-50 min-w-[200px] origin-[var(--radix-dropdown-menu-content-transform-origin)] rounded-md border border-line bg-surface p-1 shadow-[var(--sh-lg)] data-[state=open]:animate-[menu-in_140ms_cubic-bezier(0.16,1,0.3,1)]"
        >
          {(Object.keys(options) as K[]).map((k) => (
            <DropdownMenu.CheckboxItem
              key={k}
              checked={value.has(k)}
              onSelect={(e) => e.preventDefault()}
              onCheckedChange={() => onChange(toggled(value, k))}
              className="flex h-11 cursor-pointer items-center gap-3 rounded-sm px-3 text-ui text-ink outline-none data-highlighted:bg-surface-2"
            >
              <span className={cn("grid size-5 place-items-center rounded-[5px] border", value.has(k) ? "border-action bg-action" : "border-line-strong")}>
                <DropdownMenu.ItemIndicator>
                  <Check className="size-3.5 text-on-action" aria-hidden="true" />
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

function RailChip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        "press inline-flex h-11 shrink-0 cursor-pointer items-center rounded-full border px-4 text-ui whitespace-nowrap",
        on ? "border-action bg-action text-on-action" : "border-line bg-surface text-ink-2",
      )}
    >
      {children}
    </button>
  );
}

function SheetGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="mb-2 text-ui text-ink">{title}</h3>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}
'''
open(p,'w').write(top+row+mid+fn+comp+rest)

p='src/components/colleges/quick-list-toggle.tsx'
s=open(p).read()
s=s.replace('import { Check, Plus } from "@/components/ui/icons";\n','import { Button } from "@/components/ui/button";\nimport { Check, Plus } from "@/components/ui/icons";\nimport { Dialog } from "@/components/ui/overlays";\nimport Link from "next/link";\n')
s=s.replace('/** compact: a 32x32 + / tick toggle for college rows (Dec 19). wide: the labelled button. */','/** compact: a round + / tick toggle for college rows. wide: the labelled button. */')
s=s.replace('  const [pending, setPending] = React.useState(false);\n','  const [pending, setPending] = React.useState(false);\n  const [full, setFull] = React.useState<number | null>(null);\n',1)
x=s.index('          toast.error(`Free plans save'); y=s.index('        } else {',x)
s=s[:x]+'          setFull(data.limit ?? 8);\n'+s[y:]
s=s.replace('  }, [collegeName, del, post, router]);\n\n  if (variant','''  }, [collegeName, del, post, router]);

  const limit = (
    <Dialog
      open={full != null}
      onOpenChange={(o) => !o && setFull(null)}
      title="Your list is full"
      description={`The free plan holds ${full ?? 8} colleges.`}
      footer={
        <>
          <Button asChild variant="secondary"><Link href="/colleges/list">Edit my list</Link></Button>
          <Button asChild><Link href="/settings/plan">See plans</Link></Button>
        </>
      }
    />
  );

  if (variant''')
s=s.replace('''    return (
      <button
        type="button"
        aria-pressed''','''    return (
      <>
      <button
        type="button"
        aria-pressed''')
s=s.replace('title={added ? "On your list. Tap to remove." : "Add to your list"}','title={added ? "On your list" : "Add to list"}')
s=s.replace('"press hitbox-44 grid size-8 shrink-0 cursor-pointer place-items-center rounded-[8px] transition-colors duration-150 disabled:cursor-progress"','"press relative grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border transition-colors duration-(--dur-fast) disabled:cursor-progress md:size-10"')
s=s.replace('''            ? "bg-ink text-white hover:bg-ink-hover"
            : "bg-white text-ink shadow-[inset_0_0_0_1px_var(--border-default)] hover:bg-subtle hover:shadow-[inset_0_0_0_1px_var(--border-strong)]"''','''            ? "border-action bg-action text-on-action hover:bg-action-hover"
            : "border-line bg-surface text-ink hover:border-line-strong hover:bg-surface-2"''')
s=s.replace('''size-4" aria-hidden="true" />}
      </button>
    );''','''size-4" aria-hidden="true" />}
      </button>
      {limit}
      </>
    );''')
s=s.replace('''  return (
    <AddRemoveButton''','''  return (
    <>
    <AddRemoveButton''')
s=s.replace('''      className={className}
    />
  );
}''','''      className={className}
    />
    {limit}
    </>
  );
}''')
open(p,'w').write(s)

p='src/app/colleges/explore/page.tsx'
s=open(p).read()
s=s.replace('export default async function ExploreCollegesPage() {\n','''export default async function ExploreCollegesPage({ searchParams }: { searchParams: Promise<{ fit?: string }> }) {
  const wanted = (await searchParams).fit?.toUpperCase();
  const initialFit = wanted === "REACH" || wanted === "MATCH" || wanted === "SAFETY" ? [wanted as FitCategory] : [];
''')
s=s.replace('import { prisma }','import type { FitCategory } from "@/generated/prisma/client";\nimport { prisma }',1)
s=s.replace('isSignedIn initialListIds={initialListIds}','isSignedIn initialListIds={initialListIds} initialFit={initialFit} budget={user.profile?.budgetUsd ?? null}')
open(p,'w').write(s)
