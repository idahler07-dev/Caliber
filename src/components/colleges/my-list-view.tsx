"use client";

import Link from "next/link";
import * as React from "react";
import { AlertTriangle, ArrowDown, ArrowUp, Info, Trash } from "@/components/ui/icons";
import { FeaturePrompt } from "@/components/ui/feature-prompt";
import { Tile } from "@/components/ui/bento";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/controls";
import { CollegeLogo } from "@/components/ui/data";
import {
  AffordabilityBadge,
  CategoryTag,
  type AffordabilityRiskKind,
  type FitCategoryKind,
} from "@/components/ui/states";
import { FitPrompt } from "@/components/colleges/fit-prompt";
import {
  checkRoundConflicts,
  type RoundType,
} from "@/lib/admissions/round-conflicts";

export type ListRoundProp = {
  id: string;
  name: string;
  roundType: RoundType;
  isBinding: boolean;
  isRestrictive: boolean;
  display: string;
  passed: boolean;
};

export type ListItemProp = {
  collegeId: string;
  slug: string;
  name: string;
  location: string;
  category: FitCategoryKind | null;
  prompt: string | null;
  affordabilityRisk: AffordabilityRiskKind | null;
  reason: string | null;
  roundId: string | null;
  rounds: ListRoundProp[];
};

async function api(method: string, body: unknown) {
  const res = await fetch("/api/colleges/list", {
    method,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  return res.ok;
}

export function MyListView({ initialItems }: { initialItems: ListItemProp[] }) {
  const [items, setItems] = React.useState(initialItems);
  const [picked, setPicked] = React.useState<string[]>([]);

  /* Compare opens the ticked colleges, or the first ones on the list when none are ticked. */
  const ticked = items.filter((i) => picked.includes(i.slug)).map((i) => i.slug);
  const compareHref = ticked.length > 1 ? `/colleges/compare?c=${ticked.join(",")}` : "/colleges/compare";

  const counts = { REACH: 0, MATCH: 0, SAFETY: 0 };
  for (const i of items) if (i.category) counts[i.category] += 1;
  const judged = counts.REACH + counts.MATCH + counts.SAFETY;

  const chosen = items.flatMap((i) => {
    const round = i.rounds.find((r) => r.id === i.roundId);
    return round
      ? [
          {
            collegeId: i.collegeId,
            collegeName: i.name,
            roundType: round.roundType,
            isRestrictive: round.isRestrictive,
          },
        ]
      : [];
  });
  const conflicts = checkRoundConflicts(chosen);

  async function move(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const prev = items;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    setItems(next);
    if (!(await api("PATCH", { order: next.map((i) => i.collegeId) }))) {
      setItems(prev);
      toast.error("Could not reorder. Try again.");
    }
  }

  async function remove(collegeId: string) {
    const prev = items;
    setItems(items.filter((i) => i.collegeId !== collegeId));
    if (!(await api("DELETE", { collegeId }))) {
      setItems(prev);
      toast.error("Could not remove that college.");
    }
  }

  async function chooseRound(collegeId: string, value: string) {
    const roundId = value || null;
    const prev = items;
    setItems(items.map((i) => (i.collegeId === collegeId ? { ...i, roundId } : i)));
    if (!(await api("PATCH", { collegeId, roundId }))) {
      setItems(prev);
      toast.error("Could not save the round.");
    }
  }

  if (!items.length) {
    return <FeaturePrompt art="saved" title="Build your college list" body="Bookmark a college to compare costs, financial aid and deadlines here." href="/colleges/explore" label="Browse colleges" />;
  }

  const share = (n: number) => (judged ? (n / judged) * 100 : 0);
  const KINDS = [
    /* The same red, yellow and green dots as the Reach, Match and Safety tags on each row. */
    ["REACH", "Reach", "bg-bad-dot"],
    ["MATCH", "Match", "bg-warn-dot"],
    ["SAFETY", "Safety", "bg-ok-dot"],
  ] as const;

  return (
    <div className="flex flex-col gap-4">
      {/* balance: Reach, Match and Safety as one true-scale bar, the counts under it */}
      <Tile title={`Your list · ${items.length} ${items.length === 1 ? "college" : "colleges"}`} art="list">
        <div role="img" aria-label={`Reach ${counts.REACH}, match ${counts.MATCH}, safety ${counts.SAFETY}`} className="flex h-3 gap-[2px] overflow-hidden rounded-full bg-track">
          {KINDS.map(([k, , c]) => (counts[k] > 0 ? <span key={k} className={cn("h-full", c)} style={{ width: `${share(counts[k])}%` }} /> : null))}
        </div>
        <div className="grid grid-cols-3 divide-x divide-line [&>*+*]:pl-4">
          {KINDS.map(([k, label, c]) => (
            <div key={k} className="flex flex-col gap-0.5">
              <span className="flex items-center gap-2 text-sm text-ink-2">
                <span aria-hidden="true" className={cn("size-2 rounded-full", c)} />
                {label}
              </span>
              <span className="text-[22px] font-medium tracking-[-.02em] text-ink tabular-nums">{counts[k]}</span>
            </div>
          ))}
        </div>
        {judged > 0 && judged === items.length && (counts.SAFETY === 0 || counts.MATCH === 0) ? (
          <p className="flex items-center gap-2 border-t pt-3 text-[13px] text-ink-2">
            <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-warn-dot" />A balanced list has at least one Match and one Safety.
          </p>
        ) : null}
      </Tile>

      {conflicts.length > 0 ? (
        <ul className="flex flex-col gap-2" role="status">
          {conflicts.map((c) => (
            <li key={c.code} className={cn("flex gap-3 rounded-[14px] bg-white p-4 text-sm shadow-[0_0_0_1px_var(--border)]", c.severity === "error" ? "text-bad-dark" : c.severity === "warning" ? "text-ink" : "text-ink-2")}>
              {c.severity === "info" ? <Info className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" /> : <AlertTriangle className={cn("mt-0.5 size-4 shrink-0", c.severity === "error" ? "text-bad" : "text-warn")} aria-hidden="true" />}
              <span>{c.message}</span>
            </li>
          ))}
        </ul>
      ) : null}

      {items.length > 1 ? (
        <div className="flex items-center justify-between gap-3">
          <p className="text-[14px] leading-5 text-ink-2">{ticked.length === 1 ? "Pick one more to compare" : "Pick up to 4 to compare"}</p>
          <Button asChild variant="secondary">
            <Link href={compareHref}>{ticked.length > 1 ? `Compare ${ticked.length}` : "Compare"}</Link>
          </Button>
        </div>
      ) : null}

      {/* the colleges as rows: name, fit, round, order */}
      <section aria-label="Colleges on your list" className="overflow-hidden rounded-[16px] border border-line bg-white">
        <ul className="divide-y">
          {items.map((item, index) => (
            <li key={item.collegeId} id={`college-${item.slug}`} className="scroll-mt-24 grid items-center gap-x-5 gap-y-3 px-5 py-4 max-sm:px-4 xl:grid-cols-[minmax(0,1fr)_260px_auto]">
              <div className="flex min-w-0 items-start gap-3.5">
                {items.length > 1 ? (
                  <label className="-mx-3 grid size-11 shrink-0 cursor-pointer place-items-center">
                    <input
                      type="checkbox"
                      aria-label={`Compare ${item.name}`}
                      checked={picked.includes(item.slug)}
                      disabled={ticked.length >= 4 && !picked.includes(item.slug)}
                      onChange={(e) => setPicked(e.target.checked ? [...picked, item.slug] : picked.filter((s) => s !== item.slug))}
                      className="size-5 cursor-pointer accent-[var(--brand-deep)] disabled:cursor-not-allowed"
                    />
                  </label>
                ) : null}
                <CollegeLogo name={item.name} size={44} />
                <div className="min-w-0 flex-1">
                  <Link href={`/colleges/${item.slug}`} className="text-[15px] leading-5 font-semibold text-ink no-underline underline-offset-4 hover:underline">
                    {item.name}
                  </Link>
                  <p className="truncate text-[13px] leading-5 text-muted-foreground">{item.location}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                    {item.category ? <CategoryTag category={item.category} /> : <FitPrompt prompt={item.prompt!} />}
                    {item.affordabilityRisk ? <AffordabilityBadge risk={item.affordabilityRisk} /> : null}
                  </div>
                  {item.reason ? <p className="mt-2 text-[13px] leading-5 text-ink-2">{item.reason}</p> : null}
                </div>
              </div>
              <div className="flex min-w-0 items-center gap-2 xl:contents">
                <label className="min-w-0 flex-1 sm:max-w-[420px]">
                  <span className="sr-only">Application round</span>
                  <NativeSelect value={item.roundId ?? ""} onChange={(e) => chooseRound(item.collegeId, e.target.value)}>
                    <option value="">Choose a round</option>
                    {item.rounds.map((r) => (
                      <option key={r.id} value={r.id} disabled={r.passed && r.id !== item.roundId}>
                        {r.name}
                        {r.isBinding ? " (binding)" : ""}
                        {r.passed ? " (passed)" : ""} · {r.display}
                      </option>
                    ))}
                  </NativeSelect>
                </label>
                <div className="flex shrink-0 items-center max-xl:ml-auto">
                  <Button variant="ghost" size="icon" aria-label={`Move ${item.name} up`} disabled={index === 0} onClick={() => move(index, -1)}>
                    <ArrowUp className="size-4" aria-hidden="true" />
                  </Button>
                  <Button variant="ghost" size="icon" aria-label={`Move ${item.name} down`} disabled={index === items.length - 1} onClick={() => move(index, 1)}>
                    <ArrowDown className="size-4" aria-hidden="true" />
                  </Button>
                  <Button variant="ghost" size="icon" aria-label={`Remove ${item.name}`} onClick={() => remove(item.collegeId)}>
                    <Trash className="size-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <p className="text-[13px] text-muted-foreground">Fit is how well a college matches you, not your chance of getting in. Round rules are general, so check each college&apos;s own policy.</p>
    </div>
  );
}
