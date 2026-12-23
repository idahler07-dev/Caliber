"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, CheckCircle, Plus, Trash } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Badge, Card, Checkbox, Input, Label, NativeSelect } from "@/components/ui/controls";
import { ToolHero } from "@/components/tools/tool-hero";
import { checkRoundConflicts, type RoundType } from "@/lib/admissions/round-conflicts";
import { listRowMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";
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

const SEVERITY = {
  error: { variant: "bad", word: "Conflict" },
  warning: { variant: "warn", word: "Check" },
  info: { variant: "muted", word: "Note" },
} as const;

/* Restrictive early plans, from each college's own admissions page, for colleges whose rounds are not in our data yet. */
const KNOWN_RESTRICTIVE: Record<string, RoundType> = {
  "Harvard University": "REA",
  "Stanford University": "REA",
  "University of Notre Dame": "REA",
  "Georgetown University": "REA",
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
  const clear = () => {
    next.current += 1;
    setRows([{ key: next.current, name: "", round: "RD", restrictive: false }]);
  };

  const conflicts = React.useMemo(
    () =>
      checkRoundConflicts(
        rows.map((r, i) => ({
          collegeId: String(r.key),
          collegeName: r.name.trim() || `College ${i + 1}`,
          roundType: r.round,
          isRestrictive: r.restrictive,
        })),
      ),
    [rows],
  );
  const errors = conflicts.filter((c) => c.severity === "error").length;
  const named = rows.filter((r) => r.name.trim()).length;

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
    update(key, { name });
  }

  return (
    <div className="mx-auto max-w-[880px] space-y-8 pb-6">
      <ToolHero
        signedIn={isSignedIn}
        title="Round checker"
        lede="Which early plans can go together."
      />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[minmax(0,1fr)_320px] md:items-start">
        <Card className="gap-4 p-4 sm:p-6">
          {named > 0 && (
            <a className="flex min-h-11 items-center justify-between gap-2 border-b pb-3 text-sm text-ink no-underline md:hidden" href="#round-result">
              <strong>{errors === 0 ? "No conflicts" : `${errors} conflict${errors === 1 ? "" : "s"}`}</strong>
              <span className="underline underline-offset-4">See details</span>
            </a>
          )}
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-title font-semibold tracking-[-.01em] text-ink">Your plan</h2>
            <span className="flex items-center gap-3">
              <span className="num text-[13px] text-muted-foreground">{rows.length} of {MAX_ROWS}</span>
              <button type="button" onClick={clear} className="hitbox-44 relative text-[13px] font-medium text-ink-2 underline underline-offset-4 hover:text-ink">
                Clear
              </button>
            </span>
          </div>
          <datalist id="college-names">
            {Array.from(new Set([...Object.keys(KNOWN_RESTRICTIVE), ...colleges.map((c) => c.name)])).map((n) => (
              <option key={n} value={n} />
            ))}
          </datalist>
          <ul>
            <AnimatePresence initial={false}>
              {rows.map((r, i) => (
                <motion.li
                  key={r.key}
                  layout
                  variants={listRowMotion}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  className="-mx-1 overflow-hidden border-b px-1 py-3 first:pt-1 last:border-b-0"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor={`college-${r.key}`}>College {i + 1}</Label>
                    <button
                      type="button"
                      className="-my-2 -mr-2 grid size-10 cursor-pointer place-items-center rounded-[10px] text-muted-foreground outline-2 outline-offset-2 outline-transparent transition-colors duration-150 hover:bg-soft hover:text-ink focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40"
                      aria-label={`Remove college ${i + 1}`}
                      disabled={rows.length <= 1}
                      onClick={() => setRows((rs) => rs.filter((x) => x.key !== r.key))}
                    >
                      <Trash className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                  <div className="mt-1.5 grid grid-cols-[minmax(0,1fr)_6.5rem] gap-2 max-sm:grid-cols-[minmax(0,1fr)]">
                    <Input
                      id={`college-${r.key}`}
                      list="college-names"
                      value={r.name}
                      maxLength={80}
                      placeholder="Search colleges"
                      autoComplete="off"
                      onChange={(e) => setName(r.key, e.target.value)}
                    />
                    <NativeSelect
                      id={`round-${r.key}`}
                      aria-label={`Round for college ${i + 1}`}
                      value={r.round}
                      onChange={(e) => update(r.key, { round: e.target.value as RoundType, restrictive: false })}
                      className="max-sm:h-11"
                    >
                      {ROUNDS.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.label}
                        </option>
                      ))}
                    </NativeSelect>
                  </div>
                  {r.round === "EA" ? (
                    <div className="mt-1 flex min-h-11 items-center gap-2">
                      <Checkbox
                        id={`restrictive-${r.key}`}
                        checked={r.restrictive}
                        onCheckedChange={(v) => update(r.key, { restrictive: v === true })}
                      />
                      <Label htmlFor={`restrictive-${r.key}`} className="font-medium text-ink-2">
                        Restrictive
                      </Label>
                    </div>
                  ) : null}
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          <Button
            variant="secondary"
            className="min-h-11 self-start"
            disabled={rows.length >= MAX_ROWS}
            onClick={() => setRows((rs) => [...rs, { key: next.current++, name: "", round: "RD", restrictive: false }])}
          >
            <Plus className="size-4" aria-hidden="true" />
            Add a college
          </Button>
        </Card>

        <Card id="round-result" className="scroll-mt-24 gap-4 p-6 md:sticky md:top-28" aria-live="polite" data-testid="round-result">
          {named === 0 ? (
            <p className="text-sm text-muted-foreground">Add a college to check your plan.</p>
          ) : (
            <>
          <div>
            <div className="text-label font-medium text-muted-foreground">Result</div>
            <div className="mt-1 flex items-center gap-3 text-[32px] leading-10 font-semibold tracking-[-0.03em] text-ink tabular-nums">
              <span aria-hidden="true" className={cn("size-2.5 rounded-full", errors ? "bg-bad-dot" : "bg-ok-dot")} />
              {errors === 0 ? "No conflicts" : `${errors} conflict${errors === 1 ? "" : "s"}`}
            </div>
          </div>
          {conflicts.length === 0 ? (
            <p className="flex items-start gap-2 text-sm text-ink-2">
              <CheckCircle className="mt-0.5 size-4 shrink-0 text-ok-dot" aria-hidden="true" />
              These rounds can go together.
            </p>
          ) : (
            <ul className="space-y-3">
              {conflicts.map((c) => (
                <li key={c.code} className="space-y-1 border-t pt-3 first:border-t-0 first:pt-0">
                  <Badge variant={SEVERITY[c.severity].variant}>{SEVERITY[c.severity].word}</Badge>
                  <p className="text-sm text-ink-2">{c.message}</p>
                </li>
              ))}
            </ul>
          )}
            </>
          )}
          <Link
            href={isSignedIn ? "/applications" : "/sign-in?next=%2Fapplications"}
            className="group flex min-h-12 items-center justify-between gap-3 rounded-[14px] bg-ink px-4 text-body font-semibold text-white outline-2 outline-offset-2 outline-transparent active:scale-[0.98] focus-visible:outline-ring"
          >
            Track these {rows.length} deadlines
            <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
          <p className="text-caption text-muted-foreground">Each college&apos;s own rules come first.</p>
        </Card>
      </div>

    </div>
  );
}
