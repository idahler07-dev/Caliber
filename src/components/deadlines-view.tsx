"use client";

import Link from "next/link";
import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Label, NativeSelect } from "@/components/ui/controls";
import { CollegeLogo } from "@/components/ui/data";
import { PageHeader } from "@/components/ui/layout";
import { Sheet } from "@/components/ui/overlays";
import { TaskArt } from "@/components/ui/task-art";
import { cn } from "@/lib/utils";

type College = { id: string; name: string };

export type DeadlineItemProp = {
  id: string;
  title: string;
  custom: boolean;
  completed: boolean;
  college: (College & { slug: string }) | null;
  dueAt: string;
  past: boolean;
  days: number;
  date: string;
  time: string;
  localDate: string;
  localTime: string;
  group: string;
  display: string;
};

function relative(d: DeadlineItemProp) {
  if (d.completed) return "Done";
  if (d.past) return d.days === 0 ? "Earlier today" : `${-d.days} day${d.days === -1 ? "" : "s"} ago`;
  return d.days === 0 ? "Due today" : d.days === 1 ? "Tomorrow" : `In ${d.days} days`;
}

function calendar(items: DeadlineItemProp[]) {
  const utc = (date: string) => date.replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  const stamp = utc(new Date().toISOString());
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Caliber//Deadlines//EN"];
  for (const d of items) {
    const title = d.title.replace(/\\/g, "\\\\").replace(/\r\n?|\n/g, "\\n").replace(/[,;]/g, "\\$&");
    lines.push("BEGIN:VEVENT", `UID:${d.id}@caliber`, `DTSTAMP:${stamp}`,
      `DTSTART:${utc(d.dueAt)}`, `SUMMARY:${title}`, "END:VEVENT");
  }
  lines.push("END:VCALENDAR", "");
  // Fold on code point boundaries, including the continuation space in the 75-byte limit.
  const encoder = new TextEncoder();
  const text = lines.map(line => {
    let bytes = 0, result = "";
    for (const ch of line) {
      const size = encoder.encode(ch).length;
      if (bytes + size > 75) { result += "\r\n "; bytes = 1; }
      result += ch;
      bytes += size;
    }
    return result;
  }).join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text], { type: "text/calendar;charset=utf-8" }));
  link.download = "caliber-deadlines.ics";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function Timeline({ items, today, open }: {
  items: DeadlineItemProp[]; today: string; open: (id: string) => void;
}) {
  // Calendar days are already local. Use UTC only to advance dates without a DST shift.
  const month = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });
  const start = Date.parse(today);
  const weeks = Array.from({ length: 16 }, (_, i) => ({
    label: month.format(start + i * 7 * 86400000),
    events: items.filter(d => Math.floor(d.days / 7) === i),
  }));
  return (
    <section aria-label="Next 16 weeks" className="overflow-x-auto overscroll-x-contain border-t border-line-subtle">
      <div className="flex h-24 w-[200%] px-3 sm:w-full sm:px-5">
        {weeks.map(({ label, events }, i) => (
          <div key={i} className="relative flex-1">
            {label !== weeks[i - 1]?.label && (
              <span className="absolute top-3 text-xs font-medium text-ink-2">{label}</span>
            )}
            <div aria-hidden className="absolute inset-x-0 top-14 h-px bg-line-strong" />
            <div aria-hidden className="absolute top-[52px] h-[9px] w-px bg-line-strong" />
            {events.length >= 3 ? (
              <button onClick={() => open(events[0].id)}
                aria-label={`${events.length} deadlines starting ${events[0].localDate}`}
                className="absolute top-10 left-1/2 size-8 -translate-x-1/2 rounded-full bg-ink text-xs font-semibold text-surface">
                {events.length}
              </button>
            ) : events.map((d, index) => (
              <button key={d.id} onClick={() => open(d.id)}
                aria-label={`Go to ${d.title}, ${d.localDate}`}
                style={{ left: `${(d.days % 7 + .5) * 100 / 7}%` }}
                className={cn("absolute grid size-7 -translate-x-1/2 place-items-center rounded-full motion-safe:hover:scale-110",
                  events.length === 1 ? "top-[42px]" : index ? "top-[56px]" : "top-[28px]")}>
                <span className={cn("size-3 rounded-full ring-2 ring-surface", d.custom ? "bg-brand" : "bg-ink")} />
              </button>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

async function request(method: string, body: unknown) {
  try {
    const res = await fetch("/api/deadlines", {
      method, headers: { "content-type": "application/json" }, body: JSON.stringify(body),
    });
    if (res.ok) return true;
    const problem = await res.json().catch(() => null);
    if (res.status === 400 && problem?.error === "validation_error") {
      toast.error("That date or time isn’t valid in your time zone (it may fall in a DST jump).");
      return false;
    }
  } catch { /* Keep the form open on network failure. */ }
  toast.error("Could not save your changes. Try again.");
  return false;
}

function DeadlineForm({ item, colleges, zone, close }: {
  item: DeadlineItemProp | null;
  colleges: College[];
  zone: string;
  close: () => void;
}) {
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);
  const [timed, setTimed] = React.useState(!!item && item.time !== "23:59");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setBusy(true);
    const ok = await request(item ? "PATCH" : "POST", {
      id: item?.id, title: data.get("title"), date: data.get("date"),
      time: data.get("time") || "23:59", collegeId: data.get("collegeId") || null,
    });
    setBusy(false);
    if (ok) { router.refresh(); close(); }
  }
  return (
    <form onSubmit={submit} className="grid min-w-0 gap-4">
      <div className="space-y-1">
        <Label htmlFor="dl-title">What</Label>
        <Input id="dl-title" name="title" autoFocus required maxLength={120} pattern=".*\S.*"
          defaultValue={item?.title} placeholder="Send my transcript" />
      </div>
      <div className="min-w-0 space-y-1">
        <Label htmlFor="dl-date">Date</Label>
        <Input id="dl-date" name="date" type="date" defaultValue={item?.date} required />
      </div>
      <label className="flex min-h-10 items-center gap-2 text-sm">
        <input type="checkbox" checked={timed} onChange={e => setTimed(e.target.checked)} className="size-5 accent-ink" />
        Add a time
      </label>
      {timed && <div className="min-w-0 space-y-1">
        <Label htmlFor="dl-time">Time ({zone})</Label>
        <Input id="dl-time" name="time" type="time" defaultValue={item?.time || "23:59"} required />
      </div>}
      <div className="min-w-0 space-y-1">
        <Label htmlFor="dl-college">College (optional)</Label>
        <NativeSelect id="dl-college" name="collegeId" defaultValue={item?.college?.id || ""}>
          <option value="">No college</option>
          {item?.college && !colleges.some(c => c.id === item.college?.id) &&
            <option value={item.college.id}>{item.college.name}</option>}
          {colleges.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </NativeSelect>
      </div>
      <Button type="submit" loading={busy} disabled={busy}>{item ? "Save" : "Add"}</Button>
    </form>
  );
}

export function DeadlinesView({ items: serverItems, suggested, colleges, zone, today }: {
  items: DeadlineItemProp[];
  suggested: { id: string; title: string; slug: string; date: string }[];
  colleges: College[];
  zone: string;
  today: string;
}) {
  const router = useRouter();
  const [editor, setEditor] = React.useState<DeadlineItemProp | "new" | null>(null);
  const [expanded, setExpanded] = React.useState<string | null>(null);
  const [filter, setFilter] = React.useState("All");
  const [busy, setBusy] = React.useState(false);
  // Undo creates a new ID. Never expose the deleted row while a refresh is in flight.
  const [removed, setRemoved] = React.useState<string[]>([]);
  const items = serverItems.filter(d => !removed.includes(d.id));
  const active = items.filter(d => !d.completed && !d.past);
  const past = items.filter(d => d.completed || d.past);
  const overdue = past.filter(d => !d.completed).length;
  const next = active[0];
  const empty = !items.length && !suggested.length;
  const current = items.length >= 8 ? filter : "All";
  const matches = (d: DeadlineItemProp) => current === "All" || d.custom === (current === "Mine");
  const groups = new Map<string, DeadlineItemProp[]>();
  for (const d of active.filter(matches)) {
    if (!groups.has(d.group)) groups.set(d.group, []);
    groups.get(d.group)!.push(d);
  }

  async function toggle(d: DeadlineItemProp) {
    setBusy(true);
    if (await request("PATCH", { id: d.id, completed: !d.completed })) router.refresh();
    setBusy(false);
  }

  async function remove(d: DeadlineItemProp) {
    setBusy(true);
    const ok = await request("DELETE", { id: d.id });
    setBusy(false);
    if (!ok) return;
    setRemoved(ids => [...ids, d.id]);
    setExpanded(null);
    router.refresh();
    let undoing = false;
    toast("Deadline deleted", {
      duration: 8000,
      action: {
        label: "Undo",
        onClick: async () => {
          if (undoing) return;
          undoing = true;
          const restored = await request("POST", {
            title: d.title, date: d.date, time: d.time, collegeId: d.college?.id ?? null,
            completed: d.completed,
          });
          if (restored) router.refresh();
          else undoing = false;
        },
      },
    });
  }

  function jump(id: string) {
    setFilter("All");
    setExpanded(id);
    requestAnimationFrame(() => {
      const el = document.getElementById(`deadline-${id}`);
      el?.focus({ preventScroll: true });
      el?.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    });
  }

  function rows(deadlines: DeadlineItemProp[]) {
    return (
      <ul className="divide-y divide-line-subtle">
        {deadlines.map(d => {
          const open = expanded === d.id;
          const [month, day] = d.localDate.split(" ");
          return (
            <li key={d.id} className={cn("px-2 sm:px-4", open && "bg-surface-2")}>
              <div className="flex items-center gap-1 sm:gap-3">
                <label className="grid h-11 w-8 shrink-0 cursor-pointer place-items-center">
                  <input type="checkbox" aria-label={`Mark ${d.title} done`} checked={d.completed}
                    disabled={busy} onChange={() => toggle(d)} className="size-[18px] accent-ink" />
                </label>
                <button id={`deadline-${d.id}`} aria-expanded={open}
                  onClick={() => setExpanded(open ? null : d.id)}
                  className="flex min-h-16 min-w-0 flex-1 items-center gap-2 rounded-lg py-2 text-left sm:gap-4">
                  <time dateTime={d.dueAt} className="grid w-10 shrink-0 place-items-center rounded-[10px] border border-line bg-surface py-1">
                    <span className="text-[11px] font-medium text-ink-2">{month}</span>
                    <span className="text-lg leading-5 font-semibold tabular-nums">{day}</span>
                  </time>
                  <span className="min-w-0 flex-1 text-sm sm:text-[15px]">
                    <span className="block font-medium [overflow-wrap:anywhere]">{d.title}</span>
                    <span className="block text-xs text-ink-2">{d.localTime} your time
                      <span className="inline-block sm:hidden"> · {relative(d)}</span>
                    </span>
                  </span>
                  {d.college ? <CollegeLogo name={d.college.name} slug={d.college.slug} size={28} />
                    : <span className="text-xs text-ink-muted">Yours</span>}
                  <span className="hidden w-24 text-right text-sm text-ink-2 sm:block">{relative(d)}</span>
                  <span className="hidden w-12 text-right text-xs font-medium text-ink-2 md:block">{open ? "Less" : "More"}</span>
                </button>
              </div>
              {open && <div className="flex flex-wrap items-center gap-2 px-2 pb-3 text-sm sm:pl-11">
                <p className="mr-auto w-full text-ink-2 sm:w-auto">{d.display}</p>
                {d.college && <Button variant="secondary" size="sm" className="h-auto min-h-8 max-w-full whitespace-normal" asChild>
                  <Link href={`/colleges/${d.college.slug}`}>{d.custom ? d.college.name : "Open college"}</Link>
                </Button>}
                {d.custom && <>
                  <Button variant="secondary" size="sm" onClick={() => setEditor(d)}>Edit</Button>
                  <Button variant="danger" size="sm" disabled={busy} onClick={() => remove(d)}>Delete</Button>
                </>}
              </div>}
            </li>
          );
        })}
      </ul>
    );
  }

  const prefix = next?.college ? next.college.name + " — " : "";
  const round = next && !next.custom && prefix && next.title.startsWith(prefix) ? next.title.slice(prefix.length) : "";
  const title = round ? next.college?.name : next?.title;
  return (
    <div className="mx-auto max-w-[1040px] space-y-5">
      <div className="max-md:[&>div>div:first-child]:flex-row max-md:[&>div>div:first-child]:items-center max-md:[&>div>div:first-child]:gap-1">
        <PageHeader title="Deadlines" aside={!empty &&
          <Button variant="secondary" className="max-sm:px-3" onClick={() => setEditor("new")}>Add deadline</Button>} />
      </div>

      {(next || empty) && <section className="overflow-hidden rounded-[20px] border border-line bg-surface">
        <div className="relative isolate bg-linear-to-br from-surface via-surface to-brand-tint p-4 sm:p-6">
          <TaskArt name="dates" className="pointer-events-none absolute right-0 bottom-0 -z-10 w-[48%] max-w-[300px] sm:w-[38%]" />
          {next ? <>
            <div className="sm:max-w-[62%]">
              <p className="text-sm font-medium text-ink-2">Next · {relative(next)}</p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">{next.localDate} · {next.localTime}</h2>
              <p className="text-xs text-ink-2">Your time ({zone})</p>
              <p className="mt-4 font-semibold [overflow-wrap:anywhere] sm:text-lg">{title}</p>
              {round && <p className="text-sm text-ink-2">{round}</p>}
            </div>
            <Button className="mt-5" disabled={busy} onClick={() => toggle(next)}>Mark done</Button>
          </> : <>
            <h2 className="text-2xl font-semibold tracking-tight">No deadlines yet</h2>
            <p className="mt-2 text-sm text-ink-2 sm:max-w-[55%]">Choose a round and its date shows up here.</p>
            <div className="mt-5 flex flex-col items-start gap-2 sm:flex-row">
              <Button asChild><Link href="/colleges/list">Open my list</Link></Button>
              <Button variant="secondary" className="max-sm:px-3" onClick={() => setEditor("new")}>Add a deadline</Button>
            </div>
          </>}
        </div>
        {next && <Timeline items={active} today={today} open={jump} />}
      </section>}

      {!!suggested.length && <section className="overflow-hidden rounded-[20px] border border-line">
        <div className="flex items-end justify-between bg-linear-to-br from-surface to-brand-tint">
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
      </section>}

      {items.length >= 8 && <div className="flex gap-1">
        {["All", "Colleges", "Mine"].map(label => <Button key={label} size="sm"
          aria-pressed={current === label} variant={current === label ? "default" : "secondary"}
          onClick={() => setFilter(label)}>{label}</Button>)}
      </div>}
      {current !== "All" && !items.some(matches) && <p className="text-sm text-ink-2">No deadlines in this filter.</p>}
      {Array.from(groups, ([group, deadlines]) => (
        <section key={group}>
          <h2 className="mb-2 text-lg font-semibold">{group}</h2>
          <div className="overflow-hidden rounded-2xl border border-line bg-surface">{rows(deadlines)}</div>
        </section>
      ))}
      {past.some(matches) && <details className="overflow-hidden rounded-2xl border border-line bg-surface">
        <summary className="cursor-pointer p-4 text-sm font-medium">Done and past
          {overdue > 0 && current === "All" && <span className="text-ink-2"> · {overdue} overdue</span>}
        </summary>
        {rows(past.filter(matches))}
      </details>}
      {!!active.length && <Button variant="ghost" onClick={() => calendar(active)}>Add to my calendar</Button>}
      <Sheet title={editor === "new" ? "Add deadline" : "Edit deadline"} open={!!editor}
        onOpenChange={open => { if (!open) setEditor(null); }}>
        {editor && <DeadlineForm item={editor === "new" ? null : editor} zone={zone} colleges={colleges} close={() => setEditor(null)} />}
      </Sheet>
    </div>
  );
}
