"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Close, Info, Plus } from "@/components/ui/icons";
import { CollegeLogo } from "@/components/ui/data";
import { Button } from "@/components/ui/button";
import { Checkbox, Input, Label, NativeSelect } from "@/components/ui/controls";
import { Tooltip } from "@/components/ui/overlays";
import { ConverterArt } from "./converter-art";
import { checkRoundConflicts, type RoundType } from "@/lib/admissions/round-conflicts";
import { listRowMotion } from "@/lib/motion";
import type { CollegeRoundsRow } from "@/server/tools";

const ROUNDS: { id: RoundType; label: string }[] = [
  { id: "ED", label: "ED" },
  { id: "ED2", label: "ED2" },
  { id: "EA", label: "EA" },
  { id: "REA", label: "REA" },
  { id: "SCEA", label: "SCEA" },
  { id: "RD", label: "RD" },
  { id: "ROLLING", label: "Rolling" },
  { id: "PRIORITY", label: "Priority" },
];

/* Restrictive early plans, from each college's own admissions page, for colleges whose rounds are not in our data yet. */
const KNOWN_RESTRICTIVE: Record<string, RoundType> = {
  "Harvard University": "REA",
  "Stanford University": "REA",
  "University of Notre Dame": "REA",
  "Georgetown University": "EA",
  "Yale University": "SCEA",
  "Princeton University": "SCEA",
};

type Row = { key: number; name: string; round: RoundType; restrictive: boolean };
const MAX_ROWS = 12;
const EARLY: RoundType[] = ["REA", "SCEA", "ED", "EA", "ED2"];

export function RoundChecker({ isSignedIn, colleges = [] }: { isSignedIn: boolean; colleges?: CollegeRoundsRow[] }) {
  const known = React.useMemo(() => new Map(colleges.map((c) => [c.name, c])), [colleges]);
  const next = React.useRef(4);
  const [rows, setRows] = React.useState<Row[]>([
    // a realistic, clearable starting plan, so the result means something before any typing
    { key: 1, name: "Brown University", round: "ED", restrictive: false },
    { key: 2, name: "University of Chicago", round: "EA", restrictive: false },
    { key: 3, name: "Amherst College", round: "RD", restrictive: false },
  ]);
  const reduceMotion = useReducedMotion();
  const focusKey = React.useRef<number | null>(null);
  React.useEffect(() => {
    if (focusKey.current !== null) {
      document.getElementById(`college-${focusKey.current}`)?.focus();
      focusKey.current = null;
    }
  }, [rows]);

  function addCollege(clear = false) {
    const key = next.current++;
    focusKey.current = key;
    setRows([...(clear ? [] : rows), { key, name: "", round: "RD", restrictive: false }]);
  }

  function removeCollege(index: number) {
    focusKey.current = (rows[index + 1] ?? rows[index - 1]).key;
    setRows(rows.filter((_, i) => i !== index));
  }

  const conflicts = React.useMemo(
    () =>
      checkRoundConflicts(
        rows.filter((r) => r.name.trim()).map((r) => ({
          collegeId: String(r.key),
          collegeName: r.name.trim(),
          roundType: r.round,
          isRestrictive: r.restrictive,
        })),
      ),
    [rows],
  );
  const warnings = conflicts.some((c) => c.severity === "warning");
  const errors = conflicts.filter((c) => c.severity === "error").length;
  const named = rows.filter((r) => r.name.trim()).length;

  const status = named < 2 ? "empty" : errors ? "conflict" : warnings ? "review" : "clear";
  const options = React.useMemo(() => Array.from(new Set([...Object.keys(KNOWN_RESTRICTIVE), ...known.keys()]))
    .map((name) => <option key={name} value={name} />), [known]);

  const update = (key: number, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));

  /* Picking a known college sets its early round, and whether it limits other early plans. */
  function setName(row: Row, name: string) {
    const { key } = row;
    const fixed = Object.hasOwn(KNOWN_RESTRICTIVE, name) ? KNOWN_RESTRICTIVE[name] : undefined;
    const c = known.get(name);
    if (fixed) return update(key, { name, round: fixed, restrictive: true });
    if (c) {
      const early = EARLY.find((r) => c.rounds.includes(r));
      if (early) return update(key, { name, round: early, restrictive: c.restrictive && (early === "EA" || early === "REA" || early === "SCEA") });
    }
    // A replacement should not inherit a college's automatic early plan.
    if (Object.hasOwn(KNOWN_RESTRICTIVE, row.name) || known.has(row.name)) {
      return update(key, { name, round: "RD", restrictive: false });
    }
    update(key, { name });
  }

  return (
    <div className="mx-auto max-w-[1040px] space-y-9 pt-8 pb-6 md:pt-12">
      <section>
        <h1 className="mb-6 text-[clamp(28px,8.6vw,40px)] leading-[1.2] font-semibold tracking-[-.035em] text-ink">
          Round checker
        </h1>
        <div className="grid grid-cols-[minmax(0,1fr)] overflow-clip rounded-[20px] border border-line bg-surface shadow-sm lg:grid-cols-[1.1fr_1fr]">
          <div className="min-w-0 p-4 sm:p-5 lg:p-8">
            <div className="flex min-h-11 items-center gap-3">
              <h2 className="flex-1 text-lg font-semibold tracking-tight">Your plan</h2>
              <span className="text-caption text-ink-muted tabular-nums">{named} of {MAX_ROWS}</span>
              <button type="button" onClick={() => addCollege(true)} className="min-h-11 min-w-11 text-body-sm font-medium text-ink-muted hover:text-ink hover:underline">
                Clear
              </button>
            </div>
            <datalist id="college-names">{options}</datalist>
            <ul className="divide-y divide-line-subtle">
              <AnimatePresence initial={false}>
                {rows.map((r, i) => (
                  <motion.li
                    key={r.key}
                    layout={!reduceMotion}
                    variants={reduceMotion ? undefined : listRowMotion}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    className="grid grid-cols-[minmax(0,1fr)_44px] items-center gap-2 py-3 sm:grid-cols-[minmax(0,1fr)_108px_44px]"
                  >
                    <div className="relative min-w-0 max-[375px]:col-span-full">
                      {r.name.trim() && (
                        <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-2 -translate-y-1/2">
                          <CollegeLogo key={r.name} name={r.name.trim()} size={28} />
                        </span>
                      )}
                      <Input
                        aria-label={`College ${i + 1}`}
                        id={`college-${r.key}`}
                        list="college-names"
                        value={r.name}
                        maxLength={80}
                        placeholder="Search colleges"
                        autoComplete="off"
                        className={`rounded-[12px] md:h-11 ${r.name.trim() ? "pl-11" : ""}`}
                        onChange={(e) => setName(r, e.target.value)}
                      />
                    </div>
                    <div className="col-span-full flex flex-wrap items-center gap-x-3 max-[375px]:col-span-1 sm:contents">
                      <div className="relative min-w-[100px] flex-1">
                        <NativeSelect
                          aria-label={`Round for college ${i + 1}`}
                          value={r.round}
                          onChange={(e) => update(r.key, { round: e.target.value as RoundType, restrictive: false })}
                          className="rounded-[12px] md:h-11 sm:text-transparent sm:[&_option]:text-ink forced-colors:text-ink"
                        >
                          {ROUNDS.map((o) => <option key={o.id} value={o.id}>{ROUND_LABELS[o.id]}</option>)}
                        </NativeSelect>
                        <span aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 hidden -translate-y-1/2 text-sm font-semibold sm:block forced-colors:hidden">
                          {ROUNDS.find(option => option.id === r.round)?.label}
                        </span>
                      </div>
                      {r.round === "EA" && (
                        <div className="flex items-center gap-2 max-[375px]:w-full sm:col-span-full">
                          <Checkbox
                            className="size-5"
                            id={`restrictive-${r.key}`}
                            checked={r.restrictive}
                            onCheckedChange={(v) => update(r.key, { restrictive: v === true })}
                          />
                          <Label htmlFor={`restrictive-${r.key}`} className="flex min-h-11 items-center text-[13px] font-medium text-ink-2">
                            Restrictive
                          </Label>
                          <Tooltip content="Restrictive Early Action limits where else you can apply early.">
                            <button type="button" aria-label="About restrictive early action" className="-mx-2 grid size-11 shrink-0 place-items-center text-ink-muted">
                              <Info aria-hidden="true" className="size-4" />
                            </button>
                          </Tooltip>
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      className="grid size-11 place-items-center rounded-full text-ink-muted transition-colors hover:bg-surface-2 hover:text-ink disabled:opacity-40 col-start-2 row-start-1 max-[375px]:row-start-2 max-[375px]:self-start sm:col-start-3"
                      aria-label={`Remove college ${i + 1}`}
                      disabled={rows.length <= 1}
                      onClick={() => removeCollege(i)}
                    >
                      <Close className="size-5" aria-hidden="true" />
                    </button>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            <Button variant="secondary" className="min-h-11 max-sm:w-full" disabled={rows.length >= MAX_ROWS} onClick={() => addCollege()}>
              <Plus aria-hidden="true" className="size-4" />
              Add a college
            </Button>
          </div>
          <div className="min-w-0 bg-surface-2">
            <div className="relative overflow-hidden p-5 lg:sticky lg:top-24 lg:p-8">
              <div className="flex min-h-11 items-center gap-1">
                <h2 className="text-body-sm font-semibold text-ink-2">Plan check</h2>
                <Tooltip content="This checks general round rules. Confirm any exceptions with each college’s admissions office.">
                  <button type="button" aria-label="About round rules" className="grid size-11 place-items-center text-ink-muted">
                    <Info aria-hidden="true" className="size-4" />
                  </button>
                </Tooltip>
                <RoundCalendar status={status} />
              </div>
              <div id="round-result" data-testid="round-result" role="status" aria-atomic="true" className="[overflow-wrap:anywhere]">
                <p className="mb-5 min-h-10 pr-[30%] text-[clamp(21px,6vw,26px)] leading-tight font-semibold tracking-tight lg:text-[32px]">
                  {!named ? "Add a college" : named === 1 ? "One college" : errors ? `${errors} conflict${errors === 1 ? "" : "s"}` : warnings ? "Check policies" : "No conflicts"}
                </p>
                {named > 1 && <RoundMix rows={rows} />}
                {conflicts.length ? (
                  <ul className="mt-4 divide-y divide-line">
                    {[...conflicts.filter(c => c.severity === "error"), ...conflicts.filter(c => c.severity === "warning"), ...conflicts.filter(c => c.severity === "info")].map((c) => (
                      <li key={`${c.code}-${c.collegeIds.join(",")}`} className="space-y-1 py-3 first:pt-0 last:pb-0">
                        <p className={c.severity === "error" ? "text-bad-ink" : c.severity === "warning" ? "text-warn-ink" : "text-ink-2"}>
                          <strong className="text-body-sm font-semibold">{c.severity === "error" ? "Conflict" : c.severity === "warning" ? "Review" : "Binding offer"}</strong>
                        </p>
                        <p className="text-body-sm text-ink-2">{c.message}</p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-body-sm text-ink-2">
                    {named === 0 ? "Enter a college and choose a round to check your plan." : named === 1 ? "Add another college to compare rounds." : "These rounds work together."}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <Button asChild size="lg">
            <Link href={isSignedIn ? "/applications" : "/sign-in?next=%2Fapplications"}>
              {isSignedIn ? "Open applications" : "Sign in to plan"}
            </Link>
          </Button>
          <Button asChild size="lg" variant="secondary"><Link href="/colleges/explore">Explore colleges</Link></Button>
        </div>
      </section>
      <section>
        <h2 className="mb-3 text-title font-semibold tracking-tight">More free tools</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {([
            { href: "/tools/gpa-converter", icon: "gpa", title: "GPA converter" },
            { href: "/tools/english-converter", icon: "english", title: "English converter" },
            { href: "/tools/essay-grader", icon: "essay", title: "Essay grader" },
            { href: "/free-sat-test", icon: "sat-check", title: "SAT check" },
          ] as const).map(({ href, icon, title }) => (
            <Link key={href} href={href} className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-3 text-body-sm font-semibold tracking-tight transition-colors hover:bg-surface-2 lg:flex-row lg:items-center">
              <ConverterArt name={icon} small />
              {title}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function RoundCalendar({ status }: { status: "clear" | "review" | "conflict" | "empty" }) {
  const id = React.useId();
  const badge = { clear: "var(--ok-ink)", conflict: "var(--bad-ink)", review: "var(--brand-deep)", empty: "var(--ink-2)" };
  const marks = { clear: "M84 69l7 7 14-16", conflict: "M87 62l14 14m0-14L87 76", review: "M94 59v12m0 8v.1", empty: "M85 69h18" };
  return (
    <svg aria-hidden="true" viewBox="0 0 126 104" className="pointer-events-none absolute top-5 right-5 w-[25%] max-w-[102px] lg:top-8 lg:right-8">
      <defs>
        <linearGradient id={id} x2=".25" y2="1">
          <stop stopColor="#ff9840" />
          <stop offset="1" stopColor="var(--brand)" />
        </linearGradient>
      </defs>
      <ellipse cx="63" cy="96" rx="48" ry="5" fill="var(--ink)" opacity=".08" />
      <g transform="rotate(-7 55 49)">
        <rect x="10" y="19" width="86" height="70" rx="17" fill="var(--ink)" />
        <rect x="10" y="13" width="86" height="70" rx="17" fill="#373633" />
        <path d="M10 39V30q0-17 17-17h52q17 0 17 17v9Z" fill={`url(#${id})`} />
        <path d="M30 9v13M76 9v13" fill="none" stroke="#373633" strokeWidth="9" strokeLinecap="round" />
        {[32, 49, 66].map(x => <circle key={x} cx={x} cy="53" r="4.5" fill="white" />)}
        <path d="M32 68h17" stroke="white" strokeWidth="8" strokeLinecap="round" />
      </g>
      <circle cx="94" cy="72" r="25" fill="var(--ink)" />
      <circle cx="94" cy="69" r="25" fill={badge[status]} stroke="var(--surface-2)" strokeWidth="4" className="motion-safe:transition-colors" />
      <path d={marks[status]} fill="none" stroke="white" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const ROUND_LABELS: Record<string, string> = {
  ED: "Early Decision", ED2: "Early Decision II", EA: "Early Action",
  REA: "Restrictive Early Action", SCEA: "Single-choice Early Action",
  RD: "Regular Decision", PRIORITY: "Priority", ROLLING: "Rolling",
};

function RoundMix({ rows }: { rows: Row[] }) {
  const plan = rows.filter(row => row.name.trim());
  return (
    <dl className="mt-4 space-y-2.5 rounded-2xl bg-surface p-4 shadow-xs">
      {ROUNDS.map(({ id }) => {
        const count = plan.filter(row => row.round === id).length;
        if (!count) return null;
        const binding = id === "ED" || id === "ED2";
        return (
          <div key={id} className="flex items-center gap-2 text-body-sm">
            <dt className="min-w-0 flex-1 font-medium">{ROUND_LABELS[id]}</dt>
            <dd className="flex w-[36%] items-center gap-2 tabular-nums">
              <span aria-hidden="true" className="flex flex-1 gap-0.5">
                {plan.map(({ key }, index) => (
                  <span key={key} className={`h-3 flex-1 rounded-[3px] motion-safe:transition-colors ${index >= count ? "bg-surface-2" : binding ? "bg-brand" : "bg-ink-2"}`} />
                ))}
              </span>
              <span className="w-5 text-right font-semibold">{count}</span>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
