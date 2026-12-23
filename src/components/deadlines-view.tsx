"use client";

import Link from "next/link";
import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Trash } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Card, Input, Label } from "@/components/ui/controls";
import { cn } from "@/lib/utils";

export type DeadlineItemProp = {
  id: string;
  title: string;
  category: string;
  completed: boolean;
  month: string;
  day: string;
  display: string;
  sourceDisplay: string | null;
  days: number;
  level: "normal" | "amber" | "red";
  slug: string | null;
};

function daysText(days: number, completed: boolean) {
  if (completed) return "Done";
  if (days < 0) return `${-days} day${days === -1 ? "" : "s"} ago`;
  if (days === 0) return "Due today";
  if (days === 1) return "Tomorrow";
  if (days <= 14) return `in ${days} days`;
  return `${days} days left`;
}

async function call(method: string, body: unknown) {
  const res = await fetch("/api/deadlines", {
    method,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  return res.ok;
}

export function DeadlinesView({ items }: { items: DeadlineItemProp[] }) {
  const router = useRouter();
  const [title, setTitle] = React.useState("");
  const [date, setDate] = React.useState("");
  const [time, setTime] = React.useState("23:59");
  const [busy, setBusy] = React.useState(false);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const ok = await call("POST", { title, date, time });
    setBusy(false);
    if (!ok) {
      toast.error("Could not add that deadline.");
      return;
    }
    setTitle("");
    setDate("");
    router.refresh();
  }

  async function toggle(id: string, completed: boolean) {
    if (!(await call("PATCH", { id, completed }))) {
      toast.error("Could not update.");
      return;
    }
    router.refresh();
  }

  async function remove(id: string) {
    if (!(await call("DELETE", { id }))) {
      toast.error("Could not delete.");
      return;
    }
    router.refresh();
  }

  const complete = items.filter((item) => item.completed).length;
  return (
    <div className="space-y-5">
      {items.length > 0 && (
        <div className="flex items-center gap-4">
          <h2 className="text-base font-semibold tracking-tight">Schedule</h2>
          <div aria-hidden="true" className="h-1.5 flex-1 overflow-hidden rounded-full bg-track">
            <div className="h-full rounded-full bg-brand motion-safe:transition-[width]" style={{ width: `${100 * complete / items.length}%` }} />
          </div>
          <span className="text-[13px] text-ink-2 tabular-nums" aria-live="polite">{complete} of {items.length} done</span>
        </div>
      )}
      <Card className="px-4 py-0 md:py-0">
        <details open={items.length === 0}>
          <summary className="cursor-pointer py-3 text-sm font-semibold text-ink marker:text-brand">Add deadline</summary>
          <form onSubmit={add} className="grid gap-3 pb-4 lg:grid-cols-[1fr_auto_auto_auto] lg:items-end">
            <div className="space-y-1">
              <Label htmlFor="dl-title">Add your own deadline</Label>
              <Input
                id="dl-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={120}
                required
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="dl-date">Date</Label>
              <Input
                id="dl-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="dl-time">Time</Label>
              <Input
                id="dl-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                required
              />
            </div>
            <Button type="submit" disabled={busy} aria-busy={busy}>
              Add
            </Button>
          </form>
        </details>
      </Card>

      {items.length === 0 ? (
        <p className="text-sm text-ink-2">
          Nothing tracked yet. Choose an application round on{" "}
          <Link href="/colleges/list" className="font-semibold underline">
            My list
          </Link>{" "}
          or add your own above.
        </p>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
          {items.map((d) => {
            const soon = !d.completed && d.days <= 3;
            return (
              <li key={d.id}>
                <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-3 py-4 sm:grid-cols-[auto_minmax(0,1fr)_auto_auto] sm:gap-x-5 sm:px-5">
                  <div aria-hidden="true" className="col-start-1 row-span-2 row-start-1 flex w-11 flex-col items-center rounded-xl border border-line bg-paper py-1.5 sm:row-span-1 sm:w-13">
                    <span className={cn("text-[11px] font-semibold tracking-wider uppercase", d.completed ? "text-ink-muted" : "text-brand-deep")}>{d.month}</span>
                    <span className="text-xl leading-6 font-semibold tabular-nums">{d.day}</span>
                  </div>
                  <div className="col-start-3 row-span-2 row-start-1 flex flex-col items-center sm:col-start-4 sm:row-span-1 sm:flex-row">
                    <label className="grid size-11 cursor-pointer place-items-center">
                      <input
                        type="checkbox"
                        className="size-5 cursor-pointer accent-ink"
                        checked={d.completed}
                        onChange={(e) => toggle(d.id, e.target.checked)}
                        aria-label={`Mark ${d.title} done`}
                      />
                    </label>
                    {d.category === "custom" ? (
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Delete ${d.title}`}
                        onClick={() => remove(d.id)}
                      >
                        <Trash className="size-4" aria-hidden="true" />
                      </Button>
                    ) : null}
                  </div>
                  <div className="col-start-2 row-start-1 min-w-0 [overflow-wrap:anywhere]">
                    <span
                      className={cn(
                        "block text-[15px] font-semibold",
                        d.completed
                          ? "text-ink-2 line-through decoration-ink-2"
                          : "text-ink",
                      )}
                    >
                      {d.slug ? (
                        <Link href={`/colleges/${d.slug}`} className="hover:underline">
                          {d.title}
                        </Link>
                      ) : (
                        d.title
                      )}
                    </span>
                    <span
                      className={cn(
                        "mt-1 block text-[13px] text-muted-foreground tabular-nums",
                        d.completed && "line-through decoration-ink-2",
                      )}
                    >
                      {d.display} your time
                    </span>
                    {d.sourceDisplay && (
                      <span className="mt-0.5 block text-xs text-ink-muted tabular-nums">
                        {d.category === "custom" ? "Original" : "College"} · {d.sourceDisplay}
                      </span>
                    )}
                  </div>
                  <span
                    className={cn(
                      "col-start-2 inline-flex items-center gap-1.5 text-[13px] font-medium tabular-nums sm:col-start-3 sm:row-start-1 sm:text-sm",
                      d.completed
                        ? "text-muted-foreground"
                        : soon
                          ? "text-bad-dark"
                          : d.level === "amber"
                            ? "text-warn-ink"
                            : "text-ink-2",
                    )}
                  >
                    {soon ? (
                      <span aria-hidden="true" className="size-2 rounded-full bg-bad-dot" />
                    ) : null}
                    {daysText(d.days, d.completed)}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <p className="text-xs text-ink-2">
        Always confirm the exact deadline and time zone on the college&apos;s own site.
        Reminders are emailed 14, 3 and 1 days before.
      </p>
    </div>
  );
}
