"use client";

import Link from "next/link";
import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Trash2 } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Card, Input, Label } from "@/components/ui/controls";

export type DeadlineItemProp = {
  id: string;
  title: string;
  category: string;
  completed: boolean;
  display: string;
  days: number;
  level: "normal" | "amber" | "red";
  slug: string | null;
};

const LEVEL_CLASS = {
  normal: "text-ink-2",
  amber: "text-warn",
  red: "text-bad-dark",
} as const;

function daysText(days: number, completed: boolean) {
  if (completed) return "Done";
  if (days < 0) return `${-days} day${days === -1 ? "" : "s"} ago`;
  if (days === 0) return "Due today";
  return `${days} day${days === 1 ? "" : "s"} left`;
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

  return (
    <div className="space-y-6">
      <Card className="p-4">
        <form onSubmit={add} className="grid gap-3 sm:grid-cols-[1fr_auto_auto_auto] sm:items-end">
          <div className="space-y-1">
            <Label htmlFor="dl-title">Add your own deadline</Label>
            <Input
              id="dl-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Ask teacher for recommendation"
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
        <ul className="space-y-3">
          {items.map((d) => (
            <li key={d.id}>
              <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
                <label className="flex min-w-0 flex-1 items-start gap-3">
                  <input
                    type="checkbox"
                    className="mt-1 size-5"
                    checked={d.completed}
                    onChange={(e) => toggle(d.id, e.target.checked)}
                    aria-label={`Mark ${d.title} done`}
                  />
                  <span className="min-w-0">
                    <span
                      className={
                        d.completed
                          ? "block text-sm font-semibold text-ink-2 line-through"
                          : "block text-sm font-semibold text-ink"
                      }
                    >
                      {d.slug ? (
                        <Link href={`/colleges/${d.slug}`} className="hover:underline">
                          {d.title}
                        </Link>
                      ) : (
                        d.title
                      )}
                    </span>
                    <span className="block text-xs text-ink-2">{d.display}</span>
                  </span>
                </label>
                <span
                  className={`text-sm font-semibold ${d.completed ? "text-ink-2" : LEVEL_CLASS[d.level]}`}
                >
                  {daysText(d.days, d.completed)}
                </span>
                {d.category === "custom" ? (
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Delete ${d.title}`}
                    onClick={() => remove(d.id)}
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </Button>
                ) : null}
              </Card>
            </li>
          ))}
        </ul>
      )}
      <p className="text-xs text-ink-2">
        Always confirm the exact deadline and time zone on the college&apos;s own site.
        Reminders are emailed 14, 3 and 1 days before.
      </p>
    </div>
  );
}
