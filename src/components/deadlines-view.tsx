"use client";

import { TaskArt } from "@/components/ui/task-art";
import Link from "next/link";
import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Trash } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Card, Input, Label } from "@/components/ui/controls";
import { EmptyState } from "@/components/ui/states";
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

export function DeadlinesView({ items, suggested }: {
  items: DeadlineItemProp[];
  suggested: { id: string; title: string; slug: string; date: string }[];
}) {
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

  const next = items.find(item => !item.completed && item.days >= 0);
  return (
    <div className="space-y-6">
      {suggested.length > 0 ? (
        <section className="overflow-hidden rounded-[20px] border border-line">
          <div className="flex items-end justify-between bg-[#fff7ef]">
            <h2 className="p-5 text-lg font-semibold">Upcoming rounds from your list</h2>
            <TaskArt name="dates" className="w-[42%] max-w-[215px] shrink-0" />
          </div>
          <ul className="divide-y divide-line-subtle">
            {suggested.map(d => <li key={d.id}>
              <Link href={`/colleges/${d.slug}`} className="block p-4 no-underline hover:bg-surface-2">
                <p className="font-medium">{d.title}</p>
                <p className="text-sm text-ink-2">{d.date}</p>
              </Link>
            </li>)}
          </ul>
        </section>
      ) : next && (
        <section className="flex items-end justify-between overflow-hidden rounded-[20px] bg-[#fff7ef]">
          <div className="min-w-0 p-5">
            <p className="text-sm text-ink-2">Next deadline</p>
            <h2 className="my-1 text-lg font-semibold break-words">{next.title}</h2>
            <p className="text-sm">{daysText(next.days, false)}</p>
          </div>
          <TaskArt name="dates" className="w-[42%] max-w-[240px] shrink-0" />
        </section>
      )}
      <Card className="p-5">
        <form onSubmit={add} className="grid gap-3 sm:grid-cols-[1fr_auto_auto_auto] sm:items-end">
          <div className="space-y-1">
            <Label htmlFor="dl-title">Add your own deadline</Label>
            <Input
              id="dl-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={120}
              placeholder="Send my transcript"
              required
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="dl-date">Date</Label>
            <Input
              id="dl-date"
              type="date"
              value={date}
              className={cn(!date && "text-muted-foreground")}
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
      </Card>

      {items.length === 0 && suggested.length === 0 ? (
        <EmptyState
          art={<TaskArt name="dates" className="w-full max-w-[260px]" />}
          title="Nothing tracked yet"
          description="Pick an application round for a college on My list, or add your own deadline above."
          action={
            <Button asChild variant="secondary">
              <Link href="/colleges/list">Open My list</Link>
            </Button>
          }
        />
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
          {items.map((d) => {
            const passed = d.days < 0 && !d.completed;
            const soon = !d.completed && d.days >= 0 && d.days <= 3;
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
                        d.completed || passed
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
                        (d.completed || passed) && "line-through decoration-ink-2",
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
