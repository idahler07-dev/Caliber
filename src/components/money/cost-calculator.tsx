"use client";

import * as React from "react";
import { Card, Input, Label } from "@/components/ui/controls";
import { StatTile } from "@/components/ui/data";
import { OrgLogo } from "@/components/ui/org-logo";
import { orgNotAffiliated } from "@/lib/org-logos";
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

  const fullNeedCount = rows.filter((r) => r.meetsFullNeedIntl).length;
  const estNets = rows
    .filter((r) => r.costOfAttendance != null)
    .map((r) => {
      const award = r.givesIntlAid && r.avgIntlAwardUsd != null ? Math.min(r.costOfAttendance!, r.avgIntlAwardUsd) : 0;
      return Math.max(0, r.costOfAttendance! - award);
    });
  const lowestNet = estNets.length > 0 ? Math.min(...estNets) : null;

  return (
    <div className="space-y-6">
      <Card className="gap-2 p-5">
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

      {rows.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <StatTile
            label="Lowest estimated cost / yr"
            value={lowestNet != null ? formatUsd(lowestNet) : "—"}
            line="After average international aid where offered"
          />
          <StatTile
            label="Meet full international need"
            value={`${fullNeedCount} of ${rows.length}`}
            line="Colleges on your list covering 100% of need"
          />
        </div>
      ) : null}

      <ul className="space-y-3" data-testid="money-rows">
        {rows.map((r) => {
          const est = estimateYearlyGap(
            { costOfAttendance: r.costOfAttendance, avgIntlAwardUsd: r.avgIntlAwardUsd, givesIntlAid: r.givesIntlAid },
            b,
          );
          const coa = r.costOfAttendance != null && r.costOfAttendance > 0 ? r.costOfAttendance : null;
          const award =
            coa && r.givesIntlAid && r.avgIntlAwardUsd != null && r.avgIntlAwardUsd > 0
              ? Math.min(coa, r.avgIntlAwardUsd)
              : 0;
          const youPay = coa != null ? Math.max(0, coa - award) : null;
          const aidPct = coa ? Math.round((award / coa) * 100) : 0;
          return (
            <li key={r.id}>
              <Card className="gap-2.5 p-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold text-ink">{r.name}</p>
                  {r.css ? <OrgLogo id="css-profile" size="xs" className="max-sm:hidden" /> : null}
                </div>
                <p className="text-sm text-muted-foreground">
                  {POLICY[r.policy] ?? POLICY.UNKNOWN}
                  {r.meetsFullNeedIntl ? " · meets full need" : ""}
                  {r.isfaa ? " · ISFAA accepted" : ""}
                  {r.css ? " · CSS Profile required" : ""}
                </p>
                <p className="text-sm text-ink-2 tabular-nums">
                  {r.costOfAttendance != null
                    ? `Cost of attendance about ${formatUsd(r.costOfAttendance)} a year.`
                    : "Cost not available yet."}
                </p>
                {coa && youPay != null ? (
                  <div className="space-y-1.5 pt-0.5">
                    <div
                      role="img"
                      aria-label={`Aid covers ${formatUsd(award)} (${aidPct}%), leaving about ${formatUsd(youPay)} a year.`}
                      className="flex h-2 w-full overflow-hidden rounded-full bg-track"
                    >
                      {aidPct > 0 ? <span className="bg-cal-strong" style={{ width: `${aidPct}%` }} /> : null}
                    </div>
                    <div className="flex flex-wrap justify-between gap-2 text-xs text-muted-foreground tabular-nums">
                      <span>Avg intl aid: {formatUsd(award)}</span>
                      <span>Est. you pay: {formatUsd(youPay)}/yr</span>
                    </div>
                  </div>
                ) : null}
                {budget && est.gap != null ? (
                  <p className="text-sm font-medium text-ink tabular-nums" data-testid="gap">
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
                  <a className="text-sm font-medium text-ink underline underline-offset-4" href={r.netPriceCalcUrl} target="_blank" rel="noopener noreferrer">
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
        {rows.some((r) => r.css) ? ` ${orgNotAffiliated(["css-profile"])}` : ""}
      </p>
    </div>
  );
}
