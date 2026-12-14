"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, Input, Label } from "@/components/ui/controls";

type Row = { id: string; score: number; ebrw: number | null; math: number | null; takenAt: string | null };

export function ScoreImport({ scores }: { scores: Row[] }) {
  const router = useRouter();
  const [ebrw, setEbrw] = React.useState("");
  const [math, setMath] = React.useState("");
  const [date, setDate] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  async function add() {
    setError(null);
    const r = await fetch("/api/scores", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ ebrw: Number(ebrw), math: Number(math), takenAt: date }),
    });
    if (!r.ok) return setError(r.status === 403 ? "You have reached the score limit." : "Check the scores (200 to 800, ending in 0) and the date.");
    setEbrw(""); setMath(""); setDate("");
    router.refresh();
  }
  async function remove(id: string) {
    await fetch("/api/scores", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ id }) });
    router.refresh();
  }
  return (
    <Card className="gap-3" data-testid="score-import">
      <h2 className="font-semibold">Official SAT scores</h2>
      <p className="text-sm text-muted-foreground">Copy the section scores from your College Board score report. They count toward your college fit.</p>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="space-y-1"><Label htmlFor="s-ebrw">Reading and Writing</Label><Input id="s-ebrw" inputMode="numeric" value={ebrw} onChange={(e) => setEbrw(e.target.value)} placeholder="650" /></div>
        <div className="space-y-1"><Label htmlFor="s-math">Math</Label><Input id="s-math" inputMode="numeric" value={math} onChange={(e) => setMath(e.target.value)} placeholder="700" /></div>
        <div className="space-y-1"><Label htmlFor="s-date">Test date</Label><Input id="s-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
      </div>
      <Button onClick={add} disabled={!ebrw || !math || !date}>Add score</Button>
      {error ? <p role="alert" className="text-sm text-bad">{error}</p> : null}
      <ul className="space-y-1" data-testid="score-list">
        {scores.map((s) => (
          <li key={s.id} className="flex items-center justify-between text-sm">
            <span>{s.score} ({s.ebrw} + {s.math}){s.takenAt ? ` · ${s.takenAt.slice(0, 10)}` : ""}</span>
            <Button variant="ghost" onClick={() => void remove(s.id)}>Remove</Button>
          </li>
        ))}
      </ul>
    </Card>
  );
}
