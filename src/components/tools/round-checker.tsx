"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, CalendarClock, CheckCircle, Plus, Trash } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Badge, Card, Checkbox, Input, Label, NativeSelect, Overline } from "@/components/ui/controls";
import { CardTitle } from "@/components/ui/data";
import { PageHeader } from "@/components/ui/layout";
import { checkRoundConflicts, type RoundType } from "@/lib/admissions/round-conflicts";
import { en } from "@/messages/en";

const ROUNDS: { id: RoundType; label: string }[] = [
  { id: "ED", label: "Early Decision (ED)" },
  { id: "ED2", label: "Early Decision II (ED2)" },
  { id: "EA", label: "Early Action (EA)" },
  { id: "REA", label: "Restrictive Early Action (REA)" },
  { id: "SCEA", label: "Single-Choice Early Action (SCEA)" },
  { id: "RD", label: "Regular Decision (RD)" },
  { id: "ROLLING", label: "Rolling" },
  { id: "PRIORITY", label: "Priority" },
];

const SEVERITY = {
  error: { variant: "bad", word: "Conflict" },
  warning: { variant: "warn", word: "Check" },
  info: { variant: "muted", word: "Good to know" },
} as const;

type Row = { key: number; name: string; round: RoundType; restrictive: boolean };
const MAX_ROWS = 12;
const EASE = [0.16, 1, 0.3, 1] as const;

export function RoundChecker({ isSignedIn }: { isSignedIn: boolean }) {
  const next = React.useRef(4);
  const [rows, setRows] = React.useState<Row[]>([
    { key: 1, name: "", round: "ED", restrictive: false },
    { key: 2, name: "", round: "EA", restrictive: false },
    { key: 3, name: "", round: "RD", restrictive: false },
  ]);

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

  const update = (key: number, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));

  return (
    <div className="space-y-8 py-6">
      <PageHeader
        kicker="Free admissions tool"
        title="Early round conflict checker"
        lede="List where you plan to apply and in which round. See which early plans can't go together."
        aside={
          <Button asChild className="min-h-11 px-4">
            <Link href={isSignedIn ? "/applications" : "/sign-in?next=%2Fapplications"}>
              Track my rounds
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <Card className="gap-4 p-6">
          <CardTitle icon={CalendarClock} title="Your plan" aside={<span className="text-label text-muted-foreground tabular-nums">{rows.length} of {MAX_ROWS}</span>} />
          <ul className="space-y-4">
            <AnimatePresence initial={false}>
              {rows.map((r, i) => (
                <motion.li
                  key={r.key}
                  layout
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2, ease: EASE }}
                  className="grid gap-2 border-b pb-4 last:border-b-0 last:pb-0 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end"
                >
                  <div className="space-y-1.5">
                    <Label htmlFor={`college-${r.key}`}>College {i + 1}</Label>
                    <Input
                      id={`college-${r.key}`}
                      value={r.name}
                      maxLength={80}
                      placeholder="College name"
                      onChange={(e) => update(r.key, { name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor={`round-${r.key}`}>Round</Label>
                    <NativeSelect
                      id={`round-${r.key}`}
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
                  <Button
                    variant="ghost"
                    className="size-11 justify-self-end p-0"
                    aria-label={`Remove college ${i + 1}`}
                    disabled={rows.length <= 1}
                    onClick={() => setRows((rs) => rs.filter((x) => x.key !== r.key))}
                  >
                    <Trash className="size-4" aria-hidden="true" />
                  </Button>
                  {r.round === "EA" ? (
                    <div className="flex min-h-11 items-center gap-2 sm:col-span-3">
                      <Checkbox
                        id={`restrictive-${r.key}`}
                        checked={r.restrictive}
                        onCheckedChange={(v) => update(r.key, { restrictive: v === true })}
                      />
                      <Label htmlFor={`restrictive-${r.key}`} className="font-medium text-ink-2">
                        This college says its Early Action limits other early applications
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

        <Card className="gap-4 p-6" aria-live="polite" data-testid="round-result">
          <div>
            <Overline className="mb-0.5">Result</Overline>
            <div className="text-2xl font-semibold tracking-[-0.02em] text-ink tabular-nums">
              {errors === 0 ? "No conflicts" : `${errors} conflict${errors === 1 ? "" : "s"}`}
            </div>
          </div>
          {conflicts.length === 0 ? (
            <p className="flex items-start gap-2 text-sm text-ink-2">
              <CheckCircle className="mt-0.5 size-4 shrink-0 text-ok-dot" aria-hidden="true" />
              These rounds can go together under the usual rules.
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
          <p className="border-t pt-3 text-xs text-muted-foreground">
            General rules only. Each college&apos;s own early policy is the final word, so check it before you apply.{" "}
            {en.brand.nonAdmissionDisclaimer}
          </p>
        </Card>
      </div>
    </div>
  );
}
