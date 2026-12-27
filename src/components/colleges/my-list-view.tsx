"use client";

import Link from "next/link";
import Image from "next/image";
import * as React from "react";
import { DropdownMenu, Popover } from "radix-ui";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/controls";
import { CollegeLogo } from "@/components/ui/data";
import {
  AffordabilityBadge,
  type AffordabilityRiskKind,
  type FitCategoryKind,
} from "@/components/ui/states";
import { FitPrompt } from "@/components/colleges/fit-prompt";
import { checkRoundConflicts, type RoundType } from "@/lib/admissions/round-conflicts";

export type ListRoundProp = {
  id: string;
  name: string;
  roundType: RoundType;
  isBinding: boolean;
  isRestrictive: boolean;
  display: string;
  passed: boolean;
};

export type ListItemProp = {
  collegeId: string;
  slug: string;
  cost: number | null;
  applicationId?: string;
  name: string;
  location: string;
  category: FitCategoryKind | null;
  prompt: string | null;
  affordabilityRisk: AffordabilityRiskKind | null;
  reason: string | null;
  roundId: string | null;
  rounds: ListRoundProp[];
};

const groups = [
  ["REACH", "Reach", "bg-bad-dot"],
  ["MATCH", "Match", "bg-warn-dot"],
  ["SAFETY", "Safety", "bg-ok-dot"],
] as const;

const menuItem =
  "flex min-h-11 items-center rounded-lg px-3 text-sm font-medium outline-none hover:bg-surface-2 focus:bg-surface-2 data-[disabled]:pointer-events-none data-[disabled]:text-ink-muted";

function compare(items: ListItemProp[]) {
  return (
    "/colleges/compare?c=" +
    items
      .slice(0, 4)
      .map((i) => i.slug)
      .join(",")
  );
}

function Balance({ items }: { items: ListItemProp[] }) {
  const parts = groups.map(([kind, label, color]) => ({
    kind,
    label,
    color,
    count: items.filter((i) => i.category === kind).length,
  }));
  const missing = [parts[2], parts[1]].find((p) => !p.count);
  const unknown = items.filter((i) => !i.category).length;
  return (
    <aside
      aria-label="List balance"
      className="rounded-2xl border border-line p-4 xl:sticky xl:top-6 xl:col-start-2 xl:row-start-1"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold tracking-tight">
          {items.length} {items.length === 1 ? "college" : "colleges"}
        </h2>
        {missing ? (
          <Link
            href={`/colleges/explore?fit=${missing.kind}`}
            className="text-sm font-medium underline underline-offset-4"
          >
            Add 1 {missing.label.toLowerCase()}
          </Link>
        ) : (
          <span className="text-sm text-ink-2">Good balance</span>
        )}
      </div>
      <div aria-hidden className="my-3 flex h-2 gap-0.5 overflow-hidden rounded-full bg-track">
        {parts.map((p) =>
          p.count ? <span key={p.kind} className={p.color} style={{ flex: p.count }} /> : null,
        )}
        {unknown > 0 && <span style={{ flex: unknown }} />}
      </div>
      <div className="flex justify-between gap-1 text-[13px] text-ink-2">
        {parts.map((p) => (
          <span key={p.kind} className="flex items-center gap-1">
            <span aria-hidden className={cn("size-2 rounded-full", p.color)} />
            {p.label} <strong className="text-ink">{p.count}</strong>
          </span>
        ))}
      </div>
      {unknown > 0 && <p className="mt-2 text-sm text-ink-muted">{unknown} awaiting fit</p>}
    </aside>
  );
}

function FitDetail({ item, color }: { item: ListItemProp; color: string }) {
  return (
    <Popover.Root>
      <Popover.Trigger
        aria-label={`Why this fit for ${item.name}`}
        className="relative flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full hover:bg-surface-2"
      >
        <span className={cn("size-2.5 rounded-full", color)} />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          aria-label="Why this fit"
          sideOffset={5}
          collisionPadding={12}
          className="z-50 w-72 max-w-[calc(100vw-32px)] space-y-2 rounded-2xl border border-line bg-surface p-4 text-sm text-ink-2 shadow-lg"
        >
          <strong className="text-ink">{item.name}</strong>
          {item.reason && <p>{item.reason}</p>}
          {item.prompt && <FitPrompt prompt={item.prompt} />}
          {item.affordabilityRisk && (
            <div>
              <AffordabilityBadge risk={item.affordabilityRisk} />
            </div>
          )}
          <p>Fit helps compare schools. It doesn’t predict admission.</p>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

async function api(method: "PATCH" | "DELETE", body: unknown) {
  return fetch("/api/colleges/list", {
    method,
    keepalive: true,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  }).then(
    (r) => r.ok,
    () => false,
  );
}

export function MyListView({ initialItems }: { initialItems: ListItemProp[] }) {
  const router = useRouter();
  const [all, setAll] = React.useState(initialItems);
  const [hidden, setHidden] = React.useState<string[]>([]);
  const [busy, setBusy] = React.useState(false);
  const [drag, setDrag] = React.useState<ListItemProp | null>(null);
  const pending = React.useRef(new Map<string, () => void>());
  const items = all.filter((i) => !hidden.includes(i.collegeId));

  // Hold the original entry (including any past round) during Undo.
  // Flush queued removals on both client navigation and page exit.
  React.useEffect(() => {
    const queue = pending.current;
    function flush() {
      queue.forEach((commit) => commit());
    }
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, []);

  function remove({ collegeId, name }: ListItemProp) {
    setHidden((ids) => [...ids, collegeId]);
    const restore = () => setHidden((ids) => ids.filter((id) => id !== collegeId));
    const timer = window.setTimeout(commit, 5000);
    const id = toast(`Removed ${name}`, {
      duration: 5000,
      action: {
        label: "Undo",
        onClick: () => {
          if (!pending.current.delete(collegeId)) return;
          window.clearTimeout(timer);
          restore();
        },
      },
    });
    function commit() {
      if (!pending.current.delete(collegeId)) return;
      window.clearTimeout(timer);
      toast.dismiss(id);
      void api("DELETE", { collegeId }).then((ok) => {
        if (ok) setAll((rows) => rows.filter((i) => i.collegeId !== collegeId));
        else toast.error("Could not remove that college.");
        restore();
      });
    }
    pending.current.set(collegeId, commit);
  }

  async function save(next: ListItemProp[], body: unknown, error: string) {
    setBusy(true);
    setAll(next);
    if (!(await api("PATCH", body))) {
      setAll((rows) => all.filter((i) => rows.some((row) => row.collegeId === i.collegeId)));
      toast.error(error);
    }
    setBusy(false);
  }

  function move(item: ListItemProp, target: ListItemProp) {
    if (busy || item === target || item.category !== target.category) return;
    const group = items.filter((i) => i.category === item.category);
    const dest = group.indexOf(target);
    group.splice(group.indexOf(item), 1);
    group.splice(dest, 0, item);
    let n = 0;
    const next = all.map((i) =>
      i.category === item.category && !hidden.includes(i.collegeId) ? group[n++] : i,
    );
    void save(next, { order: next.map((i) => i.collegeId) }, "Could not reorder. Try again.");
  }

  async function start(item: ListItemProp) {
    setBusy(true);
    try {
      const result = await fetch("/api/applications", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ collegeId: item.collegeId }),
      });
      if (!result.ok) throw new Error();
      router.push("/applications#app-" + (await result.json()).id);
    } catch {
      toast.error("Could not start that application.");
    } finally {
      setBusy(false);
    }
  }

  const conflicts = checkRoundConflicts(
    items.flatMap((i) => {
      const r = i.rounds.find((r) => r.id === i.roundId);
      return r
        ? [
            {
              collegeId: i.collegeId,
              collegeName: i.name,
              roundType: r.roundType,
              isRestrictive: r.isRestrictive,
            },
          ]
        : [];
    }),
  );

  if (!items.length)
    return (
      <>
        <h1 className="mb-6 text-[28px] leading-9 font-semibold tracking-tight md:text-[32px]">My college list</h1>
        <div className="grid items-stretch gap-5 lg:grid-cols-[1.25fr_1fr]">
          <section className="flex flex-col-reverse justify-end gap-3 rounded-[20px] bg-linear-to-br from-[#fff9f2] to-[#ffe3c7] p-5 sm:flex-row sm:items-center sm:justify-between sm:gap-1 lg:flex-col-reverse lg:items-start lg:justify-center lg:p-7">
            <div>
              <h2 className="text-[22px] font-semibold leading-tight tracking-tight">Start your college list</h2>
              <p className="mt-2 max-w-[36ch] text-[15px] leading-6 text-ink-2">
                Save colleges to compare costs, check your fit and track deadlines.
              </p>
              <Button asChild className="mt-4 min-h-11">
                <Link href="/colleges/explore">Explore colleges</Link>
              </Button>
            </div>
            <Image src="/review-art/campus.svg" width={400} height={240} alt="" className="w-36 self-center sm:w-[38%] lg:w-44 lg:self-end" />
          </section>
          <section className="rounded-[20px] border border-line p-5 sm:p-6">
            <h2 className="text-lg font-semibold tracking-tight">How to balance your list</h2>
            <dl className="mt-2 divide-y divide-line-subtle">
              {[
                ["Safety", "Your academic profile is strong for this college."],
                ["Match", "Your profile is close to the typical student’s."],
                ["Reach", "Admission is highly competitive for your profile."],
              ].map(([label, explanation]) => (
                <div key={label} className="grid grid-cols-[4rem_1fr] gap-3 py-3 text-sm leading-5">
                  <dt className="font-semibold">{label}</dt>
                  <dd className="text-ink-2">{explanation}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-1 text-[13px] text-ink-muted">These estimates can’t guarantee admission or aid.</p>
          </section>
        </div>
      </>
    );

  return (
    <div className="space-y-6 text-ink">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[28px] leading-9 font-semibold tracking-tight md:text-[32px]">My college list</h1>
        <div className="flex flex-wrap items-center gap-2">
          {items.length >= 2 && (
            <Button asChild variant="secondary" className="px-4">
              <Link href={compare(items)}>Compare</Link>
            </Button>
          )}
          <Button asChild variant={items.length >= 3 ? "secondary" : "default"} className="px-4">
            <Link href="/colleges/explore">Explore colleges</Link>
          </Button>
        </div>
      </header>
      {conflicts.length > 0 && (
        <ul role="status" className="space-y-2">
          {conflicts.map((c) => (
            <li
              key={c.code}
              className={cn(
                "rounded-xl border border-line p-3 text-sm",
                c.severity === "error" ? "text-bad-dark" : "text-ink-2",
              )}
            >
              {c.message}
            </li>
          ))}
        </ul>
      )}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_260px]">
        <Balance items={items} />
        <section
          aria-label="Colleges on your list"
          className="@container min-w-0 space-y-6 xl:col-start-1 xl:row-start-1"
        >
          {[...groups, [null, "Awaiting fit", "bg-ink-muted"] as const].map(([kind, label, color]) => {
            const rows = items.filter((i) => i.category === kind);
            if (!kind && !rows.length) return null;
            return (
              <section key={label}>
                <h2 className="mb-2 flex items-center gap-2 text-lg font-semibold tracking-tight">
                  <span aria-hidden className={cn("size-2.5 rounded-full", color)} />
                  {label} <span className="text-base font-medium text-ink-muted">{rows.length}</span>
                </h2>
                {!rows.length ? (
                  <Link
                    href={`/colleges/explore?fit=${kind}`}
                    className="flex h-[72px] items-center justify-center rounded-xl border border-dashed border-line-strong text-sm font-medium hover:bg-surface-2"
                  >
                    Add a {label.toLowerCase()}
                  </Link>
                ) : (
                  <ul className="divide-y divide-line border-y border-line">
                    {rows.map((item, index) => {
                      const round = item.rounds.find((r) => r.id === item.roundId);
                      const deadline = round ?? item.rounds.find((r) => !r.passed);
                      return (
                        <li
                          key={item.collegeId}
                          id={`college-${item.slug}`}
                          className={cn(
                            "group grid min-h-[72px] scroll-mt-24 grid-cols-[minmax(0,1fr)_44px] items-center gap-y-2 py-3 @[680px]:grid-cols-[minmax(0,1fr)_180px_84px_44px] @[680px]:gap-x-2",
                            drag === item && "opacity-50",
                            drag && drag.category === kind && "hover:bg-surface-2",
                          )}
                          onDragOver={(e) => {
                            if (drag && drag.category === kind) e.preventDefault();
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            if (drag) move(drag, item);
                            setDrag(null);
                          }}
                        >
                          <div className="flex min-w-0 items-center">
                            {rows.length > 1 && (
                              <span
                                draggable={!busy}
                                aria-hidden
                                title="Drag to reorder"
                                onDragStart={(e) => {
                                  e.dataTransfer.setData("text/plain", item.slug);
                                  setDrag(item);
                                }}
                                onDragEnd={() => setDrag(null)}
                                className="hidden h-10 w-5 shrink-0 cursor-grab items-center opacity-0 group-hover:opacity-100 @[680px]:flex"
                              >
                                <svg width="12" height="20" viewBox="0 0 12 20" fill="currentColor">
                                  {[3, 9].flatMap((x) =>
                                    [4, 10, 16].map((y) => <circle key={x + y * 10} cx={x} cy={y} r="1.5" />),
                                  )}
                                </svg>
                              </span>
                            )}
                            <CollegeLogo slug={item.slug} name={item.name} size={40} />
                            <div className="ml-3 min-w-0 flex-1">
                              <Link
                                href={`/colleges/${item.slug}`}
                                className="text-[15px] leading-5 font-semibold hover:underline"
                              >
                                {item.name}
                              </Link>
                              <p className="text-[13px] leading-5 text-ink-muted">{item.location}</p>
                              {item.prompt && <FitPrompt prompt={item.prompt} />}
                            </div>
                            <FitDetail item={item} color={color} />
                          </div>
                          <div className="col-span-2 min-w-0 @[680px]:col-span-1">
                            {item.rounds.length ? (
                              <NativeSelect
                                aria-label={`Application round for ${item.name}`}
                                className="rounded-xl text-sm"
                                value={item.roundId ?? ""}
                                disabled={busy}
                                onChange={(e) => {
                                  const roundId = e.target.value || null;
                                  void save(
                                    all.map((i) => (i === item ? { ...i, roundId } : i)),
                                    { collegeId: item.collegeId, roundId },
                                    "Could not save the round.",
                                  );
                                }}
                              >
                                <option value="">Choose round</option>
                                {item.rounds.map((r) => (
                                  <option
                                    key={r.id}
                                    value={r.id}
                                    disabled={r.passed && r.id !== item.roundId}
                                  >
                                    {r.name}
                                    {r.isBinding ? " (binding)" : ""}
                                    {r.passed ? " (passed)" : ""} · {r.display}
                                  </option>
                                ))}
                              </NativeSelect>
                            ) : (
                              <span className="text-sm text-ink-muted">No published rounds</span>
                            )}
                            {round?.isBinding && (
                              <p className="mt-1 text-[13px] text-ink-2">Binding. You must go if accepted.</p>
                            )}
                          </div>
                          <div className="col-span-2 flex flex-wrap justify-between gap-x-2 text-[13px] text-ink-2 @[680px]:col-span-1 @[680px]:flex-col @[680px]:text-right">
                            {deadline && (
                              <span title={deadline.display}>
                                {deadline.passed ? "Passed" : !round ? "Next " : "Due "}
                                {!deadline.passed && deadline.display.split(",")[0]}
                              </span>
                            )}
                            <span className="font-medium tabular-nums">
                              {item.cost == null
                                ? "Cost unknown"
                                : "$" + item.cost.toLocaleString("en-US") + "/yr"}
                            </span>
                          </div>
                          <DropdownMenu.Root>
                            <DropdownMenu.Trigger
                              disabled={busy}
                              aria-label={`More for ${item.name}`}
                              className="col-start-2 row-start-1 grid size-11 place-items-center rounded-full hover:bg-surface-2 @[680px]:col-start-4"
                            >
                              <svg aria-hidden width="20" height="6" fill="currentColor">
                                {[3, 10, 17].map((x) => (
                                  <circle key={x} cx={x} cy="3" r="1.75" />
                                ))}
                              </svg>
                            </DropdownMenu.Trigger>
                            <DropdownMenu.Portal>
                              <DropdownMenu.Content
                                align="end"
                                collisionPadding={12}
                                className="z-50 w-52 rounded-2xl border border-line bg-surface p-1.5 shadow-lg"
                              >
                                <DropdownMenu.Item
                                  className={menuItem}
                                  disabled={!index}
                                  onSelect={() => move(item, rows[index - 1])}
                                >
                                  Move up
                                </DropdownMenu.Item>
                                <DropdownMenu.Item
                                  className={menuItem}
                                  disabled={index === rows.length - 1}
                                  onSelect={() => move(item, rows[index + 1])}
                                >
                                  Move down
                                </DropdownMenu.Item>
                                {item.applicationId ? (
                                  <DropdownMenu.Item className={menuItem} asChild>
                                    <Link href={`/applications#app-${item.applicationId}`}>
                                      Open application
                                    </Link>
                                  </DropdownMenu.Item>
                                ) : (
                                  <DropdownMenu.Item className={menuItem} onSelect={() => start(item)}>
                                    Start application
                                  </DropdownMenu.Item>
                                )}
                                <DropdownMenu.Item className={menuItem} asChild>
                                  <Link href={compare([item, ...items.filter((i) => i !== item)])}>
                                    Compare
                                  </Link>
                                </DropdownMenu.Item>
                                <DropdownMenu.Item
                                  className={cn(menuItem, "text-bad-dark")}
                                  onSelect={() => remove(item)}
                                >
                                  Remove
                                </DropdownMenu.Item>
                              </DropdownMenu.Content>
                            </DropdownMenu.Portal>
                          </DropdownMenu.Root>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            );
          })}
          <p className="text-[13px] text-ink-muted">
            Yearly estimates use published costs minus the average international award where available. Your
            aid may differ.
          </p>
        </section>
      </div>
    </div>
  );
}
