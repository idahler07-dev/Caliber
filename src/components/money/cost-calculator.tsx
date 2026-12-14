"use client";

import * as React from "react";
import { Card, Input, Label } from "@/components/ui/controls";
import { AidOutcomes } from "./aid-outcomes";
import { estimateYearlyGap, formatUsd, fourYear } from "@/lib/money";

export type MoneyRow = {
  id: string;
  name: string;
  policy: string;
  givesIntlAid: boolean;
  meetsFullNeedIntl: boolean;
  costOfAttendance: number | null;
  avgIntlAwardUsd: number | null;
  isfaa: boolean;
  css: boolean;
  netPriceCalcUrl: string | null;
};

const POLICY: Record<string, string> = {
  NEED_BLIND: "Need-blind for international students",
  NEED_AWARE: "Need-aware for international students",
  LIMITED: "Limited aid for international students",
  NONE: "No aid for international students",
  UNKNOWN: "Aid policy not confirmed yet",
};

export function CostCalculator({ rows }: { rows: MoneyRow[] }) {
  const [budget, setBudget] = React.useState("");
  const b = Number(budget.replace(/[^0-9]/g, "")) || 0;
  return (
    <div className="space-y-6">
      <Card className="gap-2">
        <Label htmlFor="budget">What can your family pay per year (USD)?</Label>
        <Input
          id="budget"
          inputMode="numeric"
          value={budget}
          onChange={(e) => setBudget(e.target.value.slice(0, 9))}
          placeholder="20000"
        />
        <p className="text-xs text-muted-foreground">
          This number stays in your browser. Caliber does not save it and parents never see it.
        </p>
      </Card>
      <ul className="space-y-3" data-testid="money-rows">
        {rows.map((r) => {
          const est = estimateYearlyGap(
            { costOfAttendance: r.costOfAttendance, avgIntlAwardUsd: r.avgIntlAwardUsd, givesIntlAid: r.givesIntlAid },
            b,
          );
          return (
            <li key={r.id}>
              <Card className="gap-1">
                <p className="font-semibold">{r.name}</p>
                <p className="text-sm text-muted-foreground">
                  {POLICY[r.policy] ?? POLICY.UNKNOWN}
                  {r.meetsFullNeedIntl ? " · meets full need" : ""}
                  {r.isfaa ? " · ISFAA accepted" : ""}
                  {r.css ? " · CSS Profile required" : ""}
                </p>
                <p className="text-sm">
                  {r.costOfAttendance != null
                    ? `Cost of attendance about ${formatUsd(r.costOfAttendance)} a year.`
                    : "Cost not available yet."}
                </p>
                {budget && est.gap != null ? (
                  <p className="text-sm font-medium" data-testid="gap">
                    {est.gap === 0
                      ? "Within your budget"
                      : `Possible gap: about ${formatUsd(est.gap)} a year (${formatUsd(fourYear(est.gap))} over 4 years)`}
                    {est.basis === "with-aid"
                      ? ", using the average international award"
                      : est.basis === "no-aid"
                        ? ", with no aid counted"
                        : ""}
                    .
                  </p>
                ) : null}
                <AidOutcomes collegeId={r.id} />
                {r.netPriceCalcUrl ? (
                  <a className="text-sm underline" href={r.netPriceCalcUrl} target="_blank" rel="noopener noreferrer">
                    Official net price calculator
                  </a>
                ) : null}
              </Card>
            </li>
          );
        })}
      </ul>
      <p className="text-xs text-muted-foreground">
        Estimates only. An average award is not your award. Check each college&apos;s financial aid page before you decide.
      </p>
    </div>
  );
}
