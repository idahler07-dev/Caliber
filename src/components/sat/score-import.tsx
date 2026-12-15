"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, FieldError, Input, Label } from "@/components/ui/controls";
import { CardTitle } from "@/components/ui/data";
import { Clipboard } from "@/components/ui/icons";
import { OrgLogo } from "@/components/ui/org-logo";
import { orgNotAffiliated } from "@/lib/org-logos";

type Row = { id: string; score: number; ebrw: number | null; math: number | null; takenAt: string | null };

export function ScoreImport({ scores }: { scores: Row[] }) {
  const router = useRouter();
  const [rows, setRows] = React.useState<Row[]>(scores);
  const [ebrw, setEbrw] = React.useState("");
  const [math, setMath] = React.useState("");
  const [date, setDate] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    setRows(scores);
  }, [scores]);

  async function add() {
    setError(null);
    const eNum = Number(ebrw);
    const mNum = Number(math);
    const dStr = date;
    const r = await fetch("/api/scores", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ ebrw: eNum, math: mNum, takenAt: dStr }),
    });
    if (!r.ok) return setError(r.status === 403 ? "You have reached the score limit." : "Check the scores (200 to 800, ending in 0) and the date.");
    const created = (await r.json().catch(() => null)) as { id?: string; score?: number } | null;
    if (created?.id && typeof created.score === "number") {
      setRows((prev) => [
        { id: created.id!, score: created.score!, ebrw: eNum, math: mNum, takenAt: `${dStr}T00:00:00.000Z` },
        ...prev.filter((row) => row.id !== created.id),
      ]);
    }
    setEbrw(""); setMath(""); setDate("");
    router.refresh();
  }
  async function remove(id: string) {
    setRows((prev) => prev.filter((row) => row.id !== id));
    await fetch("/api/scores", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ id }) });
    router.refresh();
  }
  return (
    <Card className="gap-4" data-testid="score-import">
      <CardTitle icon={Clipboard} title="Official SAT scores" />
      <div className="-mt-1 flex flex-col gap-2">
        <OrgLogo id="college-board" size="xs" />
        <p className="text-sm text-ink-2">From your College Board score report. They count toward your college fit.</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="flex flex-col gap-1.5"><Label htmlFor="s-ebrw">Reading and Writing</Label><Input id="s-ebrw" inputMode="numeric" value={ebrw} onChange={(e) => setEbrw(e.target.value)} placeholder="650" /></div>
        <div className="flex flex-col gap-1.5"><Label htmlFor="s-math">Math</Label><Input id="s-math" inputMode="numeric" value={math} onChange={(e) => setMath(e.target.value)} placeholder="700" /></div>
        <div className="flex flex-col gap-1.5"><Label htmlFor="s-date">Test date</Label><Input id="s-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
      </div>
      <p className="text-caption text-muted-foreground">{orgNotAffiliated(["college-board"])}</p>
      <div>
        <Button variant="secondary" onClick={add} disabled={!ebrw || !math || !date}>Add score</Button>
      </div>
      <FieldError msg={error ?? undefined} />
      <ul className="flex flex-col divide-y border-t empty:hidden" data-testid="score-list">
        {rows.map((s) => (
          <li key={s.id} className="flex items-center gap-4 py-3 last:pb-0">
            <span className="w-14 shrink-0 text-[17px] font-medium tracking-[-.01em] text-ink tabular-nums">{s.score}</span>
            <span className="min-w-0 flex-1 text-[13px] text-muted-foreground tabular-nums">
              Reading and Writing {s.ebrw} · Math {s.math}
              {s.takenAt ? ` · ${new Date(s.takenAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })}` : ""}
            </span>
            <Button variant="ghost" size="sm" onClick={() => void remove(s.id)}>Remove</Button>
          </li>
        ))}
      </ul>
    </Card>
  );
}
