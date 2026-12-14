"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/controls";
import { formatUsd } from "@/lib/money";

type Summary = { count: number; shown: boolean; median: number | null; min: number | null; max: number | null };

export function AidOutcomes({ collegeId }: { collegeId: string }) {
  const [sum, setSum] = React.useState<Summary | null>(null);
  const [open, setOpen] = React.useState(false);
  const [year, setYear] = React.useState(String(new Date().getFullYear()));
  const [award, setAward] = React.useState("");
  const [done, setDone] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    void fetch(`/api/aid-outcomes?collegeId=${encodeURIComponent(collegeId)}`).then((r) => r.json()).then(setSum).catch(() => {});
  }, [collegeId, done]);

  async function share() {
    setError(null);
    const r = await fetch("/api/aid-outcomes", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ collegeId, cohortYear: Number(year), awardUsd: Number(award.replace(/[^0-9]/g, "")) }),
    });
    if (!r.ok) return setError("Could not share. Check the numbers.");
    setDone(true); setOpen(false);
  }
  return (
    <div className="space-y-1 text-sm" data-testid="aid-outcomes">
      {sum?.shown ? (
        <p>Students like you reported a typical yearly award of about {formatUsd(sum.median!)} ({formatUsd(sum.min!)} to {formatUsd(sum.max!)}, {sum.count} reports).</p>
      ) : (
        <p className="text-muted-foreground">Not enough reports yet to show real awards ({sum?.count ?? 0} of 5 needed).</p>
      )}
      {done ? <p>Thank you. Your report is anonymous.</p> : open ? (
        <div className="space-y-2 rounded-xl bg-subtle p-3">
          <p className="text-xs text-muted-foreground">Optional and anonymous. We do not save your name or account with this number, so it cannot be removed later.</p>
          <Label htmlFor={`yr-${collegeId}`}>Year you applied</Label>
          <Input id={`yr-${collegeId}`} inputMode="numeric" value={year} onChange={(e) => setYear(e.target.value)} />
          <Label htmlFor={`aw-${collegeId}`}>Yearly aid award offered (USD)</Label>
          <Input id={`aw-${collegeId}`} inputMode="numeric" value={award} onChange={(e) => setAward(e.target.value)} />
          <Button onClick={share} disabled={!award}>Share anonymously</Button>
          {error ? <p role="alert" className="text-bad">{error}</p> : null}
        </div>
      ) : <Button variant="ghost" onClick={() => setOpen(true)}>Share my award anonymously</Button>}
    </div>
  );
}
