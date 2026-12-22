"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, FieldError, Input, Label } from "@/components/ui/controls";

type Row = { id: string; score: number; ebrw: number | null; math: number | null; takenAt: string | null };

export function ScoreImport({ scores }: { scores: Row[] }) {
  const router = useRouter();
  const [rows, setRows] = React.useState<Row[]>(scores);
  const [ebrw, setEbrw] = React.useState("");
  const [math, setMath] = React.useState("");
  const [date, setDate] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  const [touched, setTouched] = React.useState([false, false]);
  const [confirmation, setConfirmation] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const panel = React.useRef<HTMLDetailsElement>(null);
  const valid = (v: string) => /^(?:[2-7]\d0|800)$/.test(v);
  const ready = valid(ebrw) && valid(math);
  const now = new Date();
  const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

  React.useEffect(() => {
    function reveal() {
      if (location.hash === "#scores" && panel.current) {
        panel.current.open = true;
        panel.current.scrollIntoView({ block: "start" });
      }
    }
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, []);

  async function submit(action: () => Promise<void>) {
    if (busy) return;
    setConfirmation("");
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch {
      setError("Couldn’t update scores. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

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
      setConfirmation(`${created.score} saved for ${dStr}. Profile best: ${Math.max(created.score, ...rows.map(row => row.score))}.`);
      setTouched([false, false]);
      setRows((prev) => [
        { id: created.id!, score: created.score!, ebrw: eNum, math: mNum, takenAt: `${dStr}T00:00:00.000Z` },
        ...prev.filter((row) => row.id !== created.id),
      ]);
    }
    setEbrw(""); setMath(""); setDate("");
    router.refresh();
  }
  async function remove(id: string) {
    const result = await fetch("/api/scores", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ id }) });
    if (!result.ok) return setError("Couldn’t remove that score. Try again.");
    setRows((prev) => prev.filter((row) => row.id !== id));
    router.refresh();
  }
  return (
    <details id="scores" ref={panel} className="group scroll-mt-20 rounded-2xl border bg-surface">
      <summary className="cursor-pointer p-5 font-semibold">
        Official SAT® scores
        <span className="mt-1 block text-sm font-normal text-ink-2 group-open:hidden">
          {rows.length ? `Best total · ${Math.max(...rows.map((r) => r.score))} / 1600` : "Add a test result"}
        </span>
      </summary>
      <Card className="mx-auto max-w-2xl gap-4 border-0 pt-0 md:pt-0" data-testid="score-import">
        <form className="grid grid-cols-2 gap-3" onSubmit={(e) => { e.preventDefault(); void submit(add); }}>
          <div className="col-span-2 grid min-w-0 gap-2">
            <Label htmlFor="s-date">Test date</Label>
            <Input required id="s-date" type="date" max={today} value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          {(["Reading and Writing", "Math"] as const).map((name, i) => (
            <div key={name} className="flex min-w-0 flex-col justify-end gap-2">
              <Label htmlFor={i ? "s-math" : "s-ebrw"}>{name}</Label>
              <Input required id={i ? "s-math" : "s-ebrw"} inputMode="numeric" maxLength={3} placeholder="—"
                aria-describedby={touched[i] && !valid(i ? math : ebrw) ? "invalid-score-" + i : "score-guide"}
                aria-invalid={touched[i] && !valid(i ? math : ebrw)}
                onBlur={() => setTouched(prev => prev.map((seen, j) => seen || j === i))} className="h-14 text-center text-xl font-semibold tabular-nums md:text-xl"
                value={i ? math : ebrw} onChange={(e) => (i ? setMath : setEbrw)(e.target.value)} />
            </div>
          ))}
          {touched.map((seen, i) => seen && !valid(i ? math : ebrw) && <p key={i} id={"invalid-score-" + i} role="alert" className="col-span-2 text-sm text-bad-ink">{i ? "Math" : "Reading and Writing"} needs a score from 200 to 800 ending in 0.</p>)}
          <p id="score-guide" className="col-span-2 text-sm text-ink-2">Enter 200–800 per section in steps of 10.</p>
          <div className="col-span-2 flex flex-wrap items-center justify-between gap-x-2 rounded-2xl bg-surface-2 px-4 py-4">
            <h2 className="text-sm font-semibold">Combined score</h2>
            <div className="flex items-baseline gap-1.5">
              <output aria-label="Combined score" className="text-3xl font-semibold tracking-tight tabular-nums">{ready ? Number(ebrw) + Number(math) : "—"}</output>
              <span className="text-sm text-ink-2"> / 1600</span>
            </div>
          </div>
          <Button className="col-span-2 disabled:bg-ink-2 disabled:text-white" type="submit" disabled={busy || !ready || !date}>Add score</Button>
        </form>
        {confirmation && <p role="status" className="text-sm font-medium text-ok-ink">{confirmation}</p>}
        <FieldError msg={error ?? undefined} />
      <ul className="flex flex-col divide-y border-t empty:hidden" data-testid="score-list">
        {rows.map((s) => (
          <li key={s.id} className="flex items-center gap-4 py-3 last:pb-0">
            <span className="w-14 shrink-0 text-[17px] font-medium tracking-[-.01em] text-ink tabular-nums">{s.score}</span>
            <span className="min-w-0 flex-1 text-[13px] text-muted-foreground tabular-nums">
              Reading and Writing {s.ebrw} · Math {s.math}
              {s.takenAt ? ` · ${new Date(s.takenAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })}` : ""}
            </span>
            <Button variant="ghost" size="sm" disabled={busy} onClick={() => void submit(() => remove(s.id))}>Remove</Button>
          </li>
        ))}
      </ul>
      </Card>
    </details>
  );
}
