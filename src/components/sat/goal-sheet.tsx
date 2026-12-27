"use client";
import { useState, useSyncExternalStore, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/controls";
import { Sheet } from "@/components/ui/overlays";

const subscribeHydration = () => () => {};

export function GoalSheet({ date, today, target }: { date: string; today: string; target: number | null }) {
  const router = useRouter();
  const hydrated = useSyncExternalStore(subscribeHydration, () => true, () => false);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setFailed(false);
    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: "academics",
          satTestDate: fields.get("date") || null,
          satTargetScore: fields.get("score") ? Number(fields.get("score")) : null,
        }),
      });
      if (!response.ok || !(await response.json()).ok) throw new Error("save");
      setOpen(false);
      router.refresh();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Button
        className="mt-1 -ml-3 px-3"
        variant="ghost"
        aria-haspopup="dialog"
        disabled={!hydrated}
        onClick={() => {
          setFailed(false);
          setOpen(true);
        }}
      >
        {(date && date >= today) || target ? "Change" : "Set date"}
      </Button>
      <Sheet
        open={open}
        onOpenChange={(value) => {
          if (!busy) setOpen(value);
        }}
        title="SAT goal"
      >
        <form className="grid gap-5" onSubmit={save}>
          <div className="grid gap-2">
            <Label htmlFor="sat-goal-date">Test date</Label>
            <Input id="sat-goal-date" type="date" name="date" min={today} defaultValue={date >= today ? date : ""} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="sat-goal-score">Target score</Label>
            <Input
              id="sat-goal-score"
              type="number"
              inputMode="numeric"
              name="score"
              min={400}
              max={1600}
              step={10}
              defaultValue={target ?? ""}
              placeholder="400 to 1600"
            />
          </div>
          {failed && <p role="alert">Couldn’t save your goal. Try again.</p>}
          <Button type="submit" disabled={busy}>
            {busy ? "Saving…" : "Save goal"}
          </Button>
        </form>
      </Sheet>
    </>
  );
}
