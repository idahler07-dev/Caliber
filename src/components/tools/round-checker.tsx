"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Close, Info } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Checkbox, Input, Label, NativeSelect } from "@/components/ui/controls";
import { Tooltip } from "@/components/ui/overlays";
import { ToolIcon } from "@/components/icons/CaliberIcons";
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
    setRows((prev) => [...(clear ? [] : prev), { key, name: "", round: "RD", restrictive: false }]);
  }

  function removeCollege(index: number) {
    setRows((prev) => {
      if (prev.length <= 1) return prev;
      focusKey.current = (prev[index + 1] ?? prev[index - 1])?.key ?? null;
      return prev.filter((_, i) => i !== index);
    });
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

  const status = !named ? "empty" : errors ? "conflict" : warnings ? "review" : "clear";
  const options = React.useMemo(() => Array.from(new Set([...Object.keys(KNOWN_RESTRICTIVE), ...known.keys()]))
    .map((name) => <option key={name} value={name} />), [known]);

  const update = (key: number, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));

  /* Picking a known college sets its early round, and whether it limits other early plans. */
  function setName(key: number, name: string) {
    const fixed = KNOWN_RESTRICTIVE[name];
    const c = known.get(name);
    if (fixed) return update(key, { name, round: fixed, restrictive: true });
    if (c) {
      const early = EARLY.find((r) => c.rounds.includes(r));
      if (early) return update(key, { name, round: early, restrictive: c.restrictive && (early === "EA" || early === "REA" || early === "SCEA") });
    }
    setRows((rs) =>
      rs.map((r) => {
        if (r.key !== key) return r;
        const wasFixed = r.name in KNOWN_RESTRICTIVE;
        const prevKnown = known.get(r.name);
        const wasKnownRestrictive = Boolean(wasFixed || prevKnown?.restrictive);
        return wasKnownRestrictive
          ? { ...r, name, round: "RD", restrictive: false }
          : { ...r, name };
      }),
    );
  }

  return (
    <div className="mx-auto max-w-[1040px] space-y-9 pt-8 pb-6 md:pt-12">
      <section>
        <h1 className="mb-6 text-[clamp(28px,8.6vw,40px)] leading-[1.2] font-semibold tracking-[-.035em] text-ink">
          Round checker
        </h1>
        <div className="grid grid-cols-[minmax(0,1fr)] overflow-clip rounded-[20px] border border-line bg-surface md:grid-cols-2">
          <div className="min-w-0 p-4 sm:p-5 lg:p-8">
            <div className="flex min-h-11 items-center gap-3">
              <h2 className="flex-1 text-lg font-semibold tracking-tight">Your plan</h2>
              <span className="text-caption text-ink-muted tabular-nums">{rows.length} of {MAX_ROWS}</span>
              <button type="button" onClick={() => addCollege(true)} className="min-h-11 min-w-11 text-body-sm font-medium underline underline-offset-4">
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
                    className="grid grid-cols-[minmax(0,1fr)_44px] items-center gap-x-1 gap-y-1.5 py-3 sm:grid-cols-[minmax(0,1fr)_104px_44px] sm:gap-x-2"
                  >
                    <Input
                      aria-label={`College ${i + 1}`}
                      id={`college-${r.key}`}
                      list="college-names"
                      value={r.name}
                      maxLength={160}
                      placeholder="Search colleges"
                      autoComplete="off"
                      className="md:h-11"
                      onChange={(e) => setName(r.key, e.target.value)}
                    />
                    <NativeSelect
                      aria-label={`Round for college ${i + 1}`}
                      value={r.round}
                      onChange={(e) => update(r.key, { round: e.target.value as RoundType, restrictive: false })}
                      wrapperClassName="max-sm:col-span-2 max-sm:col-start-1 max-sm:row-start-2 max-sm:w-[104px]"
                      className="md:h-11"
                    >
                      {ROUNDS.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
                    </NativeSelect>
                    <button
                      type="button"
                      className="grid size-11 place-items-center rounded-full text-ink-2 hover:bg-surface-2 disabled:opacity-40"
                      aria-label={`Remove college ${i + 1}`}
                      disabled={rows.length <= 1}
                      onClick={() => removeCollege(i)}
                    >
                      <Close className="size-5" aria-hidden="true" />
                    </button>
                    {r.round === "EA" && (
                      <div className="col-span-full flex items-center gap-2 max-sm:row-start-2 max-sm:ml-[116px]">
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
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            <Button variant="secondary" className="min-h-11 max-sm:w-full" disabled={rows.length >= MAX_ROWS} onClick={() => addCollege()}>
              Add a college
            </Button>
          </div>
          <div className="min-w-0 bg-surface-2">
            <div className="relative overflow-hidden p-5 md:sticky md:top-24 lg:p-8">
              <RoundPaths status={status} />
              <div className="flex min-h-11 items-center gap-1">
                <h2 className="text-label font-medium text-ink-2">Plan check</h2>
                <Tooltip content="This checks general round rules. Confirm any exceptions with each college’s admissions office.">
                  <button type="button" aria-label="About round rules" className="grid size-11 place-items-center text-ink-muted">
                    <Info aria-hidden="true" className="size-4" />
                  </button>
                </Tooltip>
              </div>
              <div id="round-result" data-testid="round-result" role="status" aria-atomic="true" className="[overflow-wrap:anywhere]">
                <p className="text-[26px] leading-tight font-semibold tracking-tight lg:text-[32px]">
                  {status === "empty" ? "Add a college" : errors ? `${errors} conflict${errors === 1 ? "" : "s"}` : warnings ? "Check policies" : "No conflicts"}
                </p>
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
            <Link key={href} href={href} className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-3 text-body-sm font-medium hover:bg-surface-2 lg:flex-row lg:items-center">
              <ToolIcon name={icon} size="sm" />
              {title}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function RoundPaths({ status }: { status: "clear" | "review" | "conflict" | "empty" }) {
  const id = React.useId();
  const color = { clear: "var(--ok)", review: "var(--warn)", conflict: "var(--bad)", empty: "var(--line-strong)" }[status];
  return (
    <svg aria-hidden="true" viewBox="0 0 168 100" className="pointer-events-none absolute -top-1 -right-1 w-[35%] max-w-44">
      <defs>
        <linearGradient id={id} x1="0" x2="1">
          <stop stopColor="var(--brand)" stopOpacity="0" />
          <stop offset=".58" stopColor="var(--brand)" />
          <stop offset="1" stopColor="var(--brand-deep)" />
        </linearGradient>
        <linearGradient id={id + "-rim"} x2="0" y2="1">
          <stop stopColor="var(--surface)" />
          <stop offset="1" stopColor="var(--line)" />
        </linearGradient>
      </defs>
      <g fill="none" strokeLinecap="round">
        <path d="M4 19h44c27 0 19 31 46 31h78M4 81h44c27 0 19-31 46-31M4 50h90" stroke={`url(#${id})`} strokeWidth="6" />
        <path d="M4 18h44c27 0 19 31 46 31h78M4 80h44c27 0 19-31 46-31M4 49h90" stroke="var(--surface)" opacity=".4" strokeWidth="1.5" />
        {[19, 50, 81].map((y) => <circle key={y} cx="45" cy={y} r="6" fill="var(--surface)" stroke="var(--brand)" strokeWidth="3" />)}
        <circle cx="116" cy="54" r="28" fill="var(--ink)" opacity=".09" />
        <circle cx="116" cy="50" r="28" fill={`url(#${id}-rim)`} stroke="var(--surface)" strokeWidth="2" />
        <circle cx="116" cy="50" r="22" fill={color} className="motion-safe:transition-[fill]" />
        <path d="M99 43a19 19 0 0 1 34 0" stroke="var(--surface)" strokeWidth="2" opacity=".23" />
        <path
          d={{ clear: "M106 50l7 7 14-15", review: "M116 40v12m0 8v.1", conflict: "M108 42l16 16m0-16-16 16", empty: "M108 50h16" }[status]}
          stroke="var(--surface)" strokeWidth="5" strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}
