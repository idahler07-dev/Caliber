"use client";

import Link from "next/link";
import * as React from "react";
import { AlertTriangle, ArrowDown, ArrowUp, Info, Trash2 } from "@/components/ui/icons";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/controls";
import {
  AffordabilityBadge,
  CategoryTag,
  type AffordabilityRiskKind,
  type FitCategoryKind,
} from "@/components/ui/states";
import { CollegeLogoPlaceholder } from "@/components/colleges/college-logo-placeholder";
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
};

export type ListItemProp = {
  collegeId: string;
  slug: string;
  name: string;
  location: string;
  category: FitCategoryKind;
  affordabilityRisk: AffordabilityRiskKind;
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

  const counts = { REACH: 0, MATCH: 0, SAFETY: 0 };
  for (const i of items) counts[i.category] += 1;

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

  return (
    <div className="space-y-6">
      <Card className="flex flex-wrap items-center gap-x-6 gap-y-2 p-4">
        <span className="text-sm font-semibold text-ink">{items.length} colleges</span>
        <span className="text-sm text-ink-2">
          {counts.REACH} Reach · {counts.MATCH} Match · {counts.SAFETY} Safety
        </span>
        {counts.SAFETY === 0 || counts.MATCH === 0 ? (
          <span className="text-sm text-warn">
            A balanced list has at least one Match and one Safety.
          </span>
        ) : null}
      </Card>

      {conflicts.length > 0 ? (
        <div className="space-y-2" role="status">
          {conflicts.map((c) => (
            <div
              key={c.code}
              className={
                c.severity === "error"
                  ? "flex gap-3 rounded-xl bg-bad-bg p-4 text-sm text-bad-dark"
                  : c.severity === "warning"
                    ? "flex gap-3 rounded-xl bg-warn-bg p-4 text-sm text-warn"
                    : "flex gap-3 rounded-xl bg-muted p-4 text-sm text-ink-2"
              }
            >
              {c.severity === "info" ? (
                <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              ) : (
                <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              )}
              <span>{c.message}</span>
            </div>
          ))}
        </div>
      ) : null}

      <ul className="space-y-3">
        {items.map((item, index) => (
          <li key={item.collegeId}>
            <Card className="space-y-3 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <CollegeLogoPlaceholder name={item.name} size="sm" className="mt-0.5" />
                  <div className="min-w-0">
                    <Link
                      href={`/colleges/${item.slug}`}
                      className="text-base font-semibold text-ink hover:underline"
                    >
                      {item.name}
                    </Link>
                    <p className="text-sm text-ink-2">{item.location}</p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <CategoryTag category={item.category} />
                  <AffordabilityBadge risk={item.affordabilityRisk} />
                </div>
              </div>
              {item.reason ? <p className="text-sm text-ink-2">{item.reason}</p> : null}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="flex min-w-0 flex-1 flex-col gap-1 text-xs font-semibold text-ink-2">
                  Application round
                  <select
                    className="h-11 w-full rounded-lg border border-border bg-white px-3 text-sm font-normal text-ink"
                    value={item.roundId ?? ""}
                    onChange={(e) => chooseRound(item.collegeId, e.target.value)}
                  >
                    <option value="">Not chosen yet</option>
                    {item.rounds.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                        {r.isBinding ? " (binding)" : ""} — {r.display}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Move ${item.name} up`}
                    disabled={index === 0}
                    onClick={() => move(index, -1)}
                  >
                    <ArrowUp className="size-4" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Move ${item.name} down`}
                    disabled={index === items.length - 1}
                    onClick={() => move(index, 1)}
                  >
                    <ArrowDown className="size-4" aria-hidden="true" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove ${item.name}`}
                    onClick={() => remove(item.collegeId)}
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
            </Card>
          </li>
        ))}
      </ul>
      <p className="text-xs text-ink-2">
        Fit is how well a college matches you, not your chance of getting in. Round rules
        are general; confirm each college&apos;s own policy.
      </p>
    </div>
  );
}
