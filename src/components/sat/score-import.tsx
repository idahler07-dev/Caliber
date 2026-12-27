"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FieldError, Input, Label } from "@/components/ui/controls";
import Link from "next/link";
import { Sheet, Dialog } from "@/components/ui/overlays";

type Row = { id: string; score: number; ebrw: number | null; math: number | null; takenAt: string | null };

// Existing profile links and saved bookmarks still use the overview fragment.
export function ScoreLink() {
  const router = useRouter();
  React.useEffect(() => {
    const reveal = () => {
      if (location.hash === "#scores") router.replace("/sat/progress#scores");
    };
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, [router]);
  return (
    <Link
      className="inline-flex min-h-11 items-center text-sm font-medium no-underline hover:underline"
      href="/sat/progress#scores"
    >
      Add an official score
    </Link>
  );
}

export function ScoreImport({ scores, today: serverToday }: { scores: Row[]; today?: string }) {
  const router = useRouter();
  const [rows, setRows] = React.useState<Row[]>(scores);
  const [ebrw, setEbrw] = React.useState("");
  const [math, setMath] = React.useState("");
  const [date, setDate] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [clientToday, setClientToday] = React.useState<string | undefined>(serverToday);

  const [busy, setBusy] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const [deleting, setDeleting] = React.useState<Row | null>(null);
  function toggle(value: boolean) {
    if (busy) return;
    setError(null);
    setOpen(value);
    if (!value && location.hash === "#scores")
      history.replaceState(null, "", location.pathname + location.search);
  }
  const valid = (v: string) => /^(?:[2-7]\d0|800)$/.test(v);
  const ready = valid(ebrw) && valid(math);
  const today = serverToday ?? clientToday;

  React.useEffect(() => {
    if (serverToday) return;
    const now = new Date();
    setClientToday(new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10));
  }, [serverToday]);

  React.useEffect(() => {
    function reveal() {
      if (location.hash === "#scores") setOpen(true);
    }
    reveal();
    window.addEventListener("hashchange", reveal);
    return () => window.removeEventListener("hashchange", reveal);
  }, []);

  async function submit(action: () => Promise<void>) {
    if (busy) return;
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
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ebrw: eNum, math: mNum, takenAt: dStr }),
    });
    if (!r.ok)
      return setError(
        r.status === 403
          ? "You have reached the score limit."
          : "Check the scores (200 to 800, ending in 0) and the date.",
      );
    const created = (await r.json().catch(() => null)) as { id?: string; score?: number } | null;
    if (created?.id && typeof created.score === "number") {
      setRows((prev) => [
        { id: created.id!, score: created.score!, ebrw: eNum, math: mNum, takenAt: `${dStr}T00:00:00.000Z` },
        ...prev.filter((row) => row.id !== created.id),
      ]);
    }
    setOpen(false);
    if (location.hash === "#scores") history.replaceState(null, "", location.pathname + location.search);
    setEbrw("");
    setMath("");
    setDate("");
    router.refresh();
  }
  async function remove(id: string) {
    const result = await fetch("/api/scores", {
      method: "DELETE",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (!result.ok) return setError("Couldn’t remove that score. Try again.");
    setDeleting(null);
    setRows((prev) => prev.filter((row) => row.id !== id));
    router.refresh();
  }
  return (
    <section
      id="scores"
      className="scroll-mt-20 rounded-[20px] border border-line bg-surface px-4 py-4 sm:px-6"
      aria-labelledby="official-scores"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="official-scores" className="text-xl font-semibold tracking-tight">
          Official scores
        </h2>
        <Button className="min-h-11" variant="secondary" onClick={() => toggle(true)}>
          Add an official score
        </Button>
      </div>
      <Sheet open={open} onOpenChange={toggle} title="Add an official score">
        <div data-testid="score-import" className="grid gap-4">
          <div className="rounded-2xl bg-surface-2 px-5 py-3">
            <h3 className="text-sm font-semibold">Combined score</h3>
            <output className="text-3xl font-semibold tabular-nums">
              {ready ? Number(ebrw) + Number(math) : "—"}
            </output>
            <span className="text-sm text-ink-2"> / 1600</span>
          </div>
          <form
            className="grid grid-cols-2 gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              void submit(add);
            }}
          >
            <div className="col-span-2 grid min-w-0 gap-2">
              <Label htmlFor="s-date">Test date</Label>
              <Input
                required
                id="s-date"
                type="date"
                max={today}
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            {(["Reading and Writing", "Math"] as const).map((name, i) => (
              <div key={name} className="flex min-w-0 flex-col justify-end gap-2">
                <Label htmlFor={i ? "s-math" : "s-ebrw"}>{name}</Label>
                <Input
                  required
                  id={i ? "s-math" : "s-ebrw"}
                  inputMode="numeric"
                  maxLength={3}
                  placeholder="—"
                  aria-describedby="score-guide"
                  className="h-14 text-center text-xl font-semibold tabular-nums md:text-xl"
                  value={i ? math : ebrw}
                  onChange={(e) => (i ? setMath : setEbrw)(e.target.value)}
                />
              </div>
            ))}
            <p id="score-guide" className="col-span-2 text-sm text-ink-2">
              Enter 200–800 per section in steps of 10. Your highest total updates your profile.
            </p>
            <Button
              className="col-span-2 disabled:bg-ink-2 disabled:text-white"
              type="submit"
              disabled={busy || !ready || !date}
            >
              Add score
            </Button>
          </form>
          <FieldError msg={error ?? undefined} />
        </div>
      </Sheet>
      <ul className="mt-3 divide-y border-t empty:hidden" data-testid="score-list">
        {rows.map((s) => (
          <li key={s.id} className="flex flex-wrap items-center gap-x-3 py-2 text-sm tabular-nums last:pb-0">
            <span className="w-28 text-ink-2">
              {s.takenAt
                ? new Date(s.takenAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                    timeZone: "UTC",
                  })
                : "No date"}
            </span>
            <strong className="text-lg">{s.score}</strong>
            <span className="max-sm:order-last max-sm:w-full text-ink-2">
              Reading and Writing {s.ebrw ?? "—"} · Math {s.math ?? "—"}
            </span>
            <Button
              aria-label={`Remove ${s.score} score ${s.takenAt?.slice(0, 10) ?? ""}`}
              className="ml-auto min-h-11 px-1"
              variant="ghost"
              size="sm"
              disabled={busy}
              onClick={() => setDeleting(s)}
            >
              Remove
            </Button>
          </li>
        ))}
      </ul>
      <Dialog
        open={!!deleting}
        onOpenChange={() => {
          if (!busy) {
            setDeleting(null);
            setError(null);
          }
        }}
        title={`Remove the ${deleting?.score} score?`}
        description="This will update the highest score on your profile."
        footer={
          <>
            <Button
              variant="secondary"
              disabled={busy}
              onClick={() => {
                setDeleting(null);
                setError(null);
              }}
            >
              Cancel
            </Button>
            <Button disabled={busy} onClick={() => deleting && void submit(() => remove(deleting.id))}>
              Remove score
            </Button>
          </>
        }
      >
        <FieldError msg={error ?? undefined} />
      </Dialog>
    </section>
  );
}
