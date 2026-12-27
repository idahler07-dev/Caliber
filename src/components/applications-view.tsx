"use client";

import Link from "next/link";
import * as React from "react";
import { useRouter } from "next/navigation";
import { DropdownMenu } from "radix-ui";
import { toast } from "sonner";
import { ChevronDown } from "@/components/ui/icons";
import type { AidFormStatus, DeadlineState } from "@/lib/admissions/tracker";
import { nextStatuses, statusLabel } from "@/lib/admissions/tracker";
import { cn } from "@/lib/utils";
import { EmptyState } from "@/components/ui/states";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/controls";
import { CollegeLogo } from "@/components/ui/data";
import { Dialog, Sheet } from "@/components/ui/overlays";

export type AppItemProp = {
  id: string;
  groupName: string;
  title: string;
  done: boolean;
  notes: string | null;
};

export type ApplicationProp = {
  id: string;
  collegeId: string;
  slug: string;
  name: string;
  status: string;
  deadlineDisplay: string | null;
  round: string | null;
  onList: boolean;
  roundId: string | null;
  rounds: { id: string; name: string; binding: boolean; passed: boolean; display: string }[];
  pickHref: string | null;
  roundsClosed: boolean;
  deadlineShort: string | null;
  daysLeft: number | null;
  passed?: boolean;
  deadlineState: DeadlineState;
  essays: { total: number; started: number };
  aidForms: AidFormStatus[];
  items: AppItemProp[];
};

export type StartableProp = { collegeId: string; name: string };

function FolderArt() {
  const id = React.useId();
  return (
    <svg aria-hidden="true" className="w-full max-w-[224px]" viewBox="0 0 240 142">
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="var(--brand)" />
          <stop offset="1" stopColor="var(--brand-deep)" />
        </linearGradient>
        <radialGradient id={id + "s"}>
          <stop stopColor="var(--ink)" stopOpacity=".18" />
          <stop offset="1" stopColor="var(--ink)" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="121" cy="122" rx="107" ry="11" fill={"url(#" + id + "s)"} />
      <path d="M56 121Q46 121 45 111L39 39Q38 29 48 29H87L102 43H185Q196 43 196 54V114Z" fill="var(--ink)" />
      <g transform="rotate(-7 118 84)">
        <rect x="65" y="18" width="103" height="83" rx="6" fill="var(--surface)" stroke="var(--line)" />
        <path d="M79 32h25" stroke="var(--brand)" strokeWidth="4" strokeLinecap="round" />
        <path d="M79 44h69M79 54h53" stroke="var(--line)" strokeWidth="3" strokeLinecap="round" />
      </g>
      <g transform="rotate(6 124 67)">
        <rect x="83" y="28" width="98" height="73" rx="6" fill="var(--surface)" stroke="var(--line)" />
        <path d="M96 41h34M96 51h56" stroke="var(--ink)" strokeWidth="3" strokeLinecap="round" />
        <path d="M151 28h15v20l-7-5-8 5Z" fill="var(--brand)" />
      </g>
      <path
        d="M46 111L58 70Q60 62 68 62H198Q208 62 205 72L193 114Q191 122 182 122H55Q43 122 46 111"
        fill={"url(#" + id + ")"}
      />
      <path d="M62 66Q65 64 70 64H199" stroke="white" strokeOpacity=".5" fill="none" />
      <path d="M56 119H182Q190 119 191 114" stroke="white" strokeOpacity=".22" fill="none" />
    </svg>
  );
}

function label(status: string) {
  return status === "REJECTED" ? "Not accepted" : statusLabel(status);
}
function submitted(app: ApplicationProp) {
  return !["PLANNING", "IN_PROGRESS"].includes(app.status);
}
function isAppPassed(app: ApplicationProp) {
  return Boolean(app.passed || (app.daysLeft != null && app.daysLeft < 0));
}
function due(app: ApplicationProp) {
  if (submitted(app)) return label(app.status);
  if (app.roundsClosed) return "Rounds closed";
  if (!app.rounds.length && !app.round) return "No published rounds";
  if (isAppPassed(app)) return "Deadline passed";
  if (app.daysLeft == null) return app.round ? "Updating…" : "No round yet";
  if (!app.daysLeft) return "Due today";
  return app.daysLeft === 1 ? "1 day left" : app.daysLeft + " days left";
}
const groups = ["Forms", "Essays", "Letters", "Scores", "Money"] as const;
function groupFor(item: AppItemProp) {
  if (item.groupName === "Tests") return "Scores";
  if (item.groupName === "Recommendations") return "Letters";
  if (item.groupName === "Financial aid" || item.title.startsWith("Pay the $")) return "Money";
  if (/essay/i.test(item.title)) return "Essays";
  return "Forms";
}
function taskName(title: string) {
  return title
    .replace(/^Complete the main application on /, "Complete ")
    .replace(" supplemental essay", " essay")
    .replace(/^Pay the (\$[\d,.]+) application fee/, "Pay $1")
    .replace("or request a fee waiver", "or ask for a waiver")
    .replace(/^English proof:.*/, "Send English scores or check waiver eligibility")
    .replace("Send an English test score", "Send English scores")
    .replace(" for recommendations", "")
    .replace("Submit the CSS Profile", "Submit CSS Profile")
    .replace(/^Submit the ISFAA .*/, "Submit ISFAA")
    .replace("Find this college's aid form for international students", "Find the international aid form");
}
function Task({
  item,
  busy,
  onChange,
}: {
  item: AppItemProp;
  busy: boolean;
  onChange: (done: boolean) => void;
}) {
  const [show, setShow] = React.useState(false);
  const name = taskName(item.title);
  const details = item.notes || (item.title !== name ? item.title : null);
  return (
    <li>
      <div className="flex items-center">
        <label className="flex min-h-12 flex-1 cursor-pointer items-center gap-3 py-2 text-sm">
          <span className="relative size-5 shrink-0">
            <input
              className="peer block size-5 cursor-pointer appearance-none rounded-[6px] border border-ink-muted checked:border-ink checked:bg-ink"
              type="checkbox"
              checked={item.done}
              disabled={busy}
              onChange={(e) => onChange(e.target.checked)}
            />
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              className="pointer-events-none absolute inset-0 text-white"
            >
              <path
                d="m5 10 3.2 3.2L15 6.5"
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset={item.done ? 0 : 1}
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                fill="none"
                className="motion-safe:transition-[stroke-dashoffset] motion-safe:duration-200"
              />
            </svg>
          </span>
          <span className={cn(item.done ? "text-ink-muted" : "text-ink", "[overflow-wrap:anywhere]")}>
            {name}
          </span>
        </label>
        {details && (
          <button
            aria-label={"Details for " + name}
            aria-expanded={show}
            onClick={() => setShow(!show)}
            className="grid size-11 shrink-0 place-items-center rounded-full text-ink-muted hover:bg-surface-2"
          >
            <ChevronDown
              aria-hidden
              className={cn("size-4 motion-safe:transition-transform", show && "rotate-180")}
            />
          </button>
        )}
      </div>
      {show && <p className="pb-3 pl-8 text-sm text-ink-2">{details}</p>}
    </li>
  );
}
const menuItem =
  "flex min-h-11 cursor-pointer items-center rounded-lg px-3 text-sm font-medium outline-none focus:bg-surface-2";
type Change = (body: Record<string, unknown>, method?: "PATCH" | "POST" | "DELETE", path?: string) => void;

function Folder({
  app,
  expanded,
  toggle,
  busy,
  change,
  remove,
}: {
  app: ApplicationProp;
  expanded: boolean;
  toggle: () => void;
  busy: boolean;
  change: Change;
  remove: () => void;
}) {
  const done = app.items.filter((i) => i.done).length,
    total = app.items.length;
  const ready = total > 0 && done === total && !submitted(app);
  const binding = app.rounds.find((r) => r.id === app.roundId)?.binding;
  const status = (
    <NativeSelect
      aria-label={"Status for " + app.name}
      disabled={busy}
      value={app.status}
      onChange={(e) => change({ applicationId: app.id, status: e.target.value })}
      className="text-sm"
    >
      {nextStatuses(app.status).map((s) => (
        <option value={s} key={s}>
          {label(s)}
        </option>
      ))}
    </NativeSelect>
  );
  const passed = !submitted(app) && isAppPassed(app);
  const urgent = !submitted(app) && !passed && app.daysLeft != null && app.daysLeft < 7;
  return (
    <article id={"app-" + app.id} aria-label={app.name} className="scroll-mt-24">
      <div
        className={cn(
          "relative z-[1] flex h-8 w-[180px] items-center justify-center rounded-t-xl border border-line text-[13px] font-medium tabular-nums",
          submitted(app)
            ? app.status === "REJECTED"
              ? "bg-surface-2 text-ink-2"
              : "bg-ok-bg text-ok-ink"
            : urgent
              ? "bg-bad-bg text-bad-ink"
              : passed
                ? "bg-surface-2 text-ink-2"
                : "border-b-surface bg-surface text-ink-2",
        )}
      >
        {due(app)}
      </div>
      <div className="-mt-px rounded-[20px] rounded-tl-none border border-line bg-surface">
        <div className="relative grid grid-cols-[minmax(0,1fr)_auto] items-center gap-y-2 p-3 sm:p-5 @[720px]:grid-cols-[minmax(0,1fr)_145px_156px_auto] @[720px]:gap-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <CollegeLogo name={app.name} slug={app.slug} size={40} />
            <h2 className="text-base font-semibold leading-tight tracking-tight [overflow-wrap:anywhere]">
              {app.name}
            </h2>
          </div>
          <div className="col-span-2 row-start-3 space-y-1.5 @[720px]:col-span-1 @[720px]:col-start-2 @[720px]:row-start-1">
            <div className="flex justify-between text-[13px] font-medium tabular-nums">
              <span>
                {done} of {total} done
              </span>
              {!expanded && !submitted(app) && (
                <span className="text-ink-muted @[720px]:hidden">{label(app.status)}</span>
              )}
            </div>
            <div
              role="progressbar"
              aria-label={app.name + " checklist"}
              aria-valuemin={0}
              aria-valuemax={total || 1}
              aria-valuenow={done}
              className="h-1.5 overflow-hidden rounded-full bg-track"
            >
              <div
                className="h-full rounded-full bg-ink motion-safe:transition-[width] motion-safe:duration-300"
                style={{ width: (total ? (100 * done) / total : 0) + "%" }}
              />
            </div>
          </div>
          <div
            className={cn(
              "relative z-[2] col-span-2 row-start-4 @[720px]:col-span-1 @[720px]:col-start-3 @[720px]:row-start-1",
              !expanded && "hidden @[720px]:block",
            )}
          >
            {status}
          </div>
          <div className="col-start-2 row-start-1 flex items-center @[720px]:col-start-4">
            <DropdownMenu.Root>
              <DropdownMenu.Trigger
                disabled={busy}
                aria-label={"More for " + app.name}
                className="relative z-[2] grid size-11 place-items-center rounded-full hover:bg-surface-2"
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
                  className="z-50 rounded-2xl border border-line bg-surface p-1.5 shadow-lg"
                >
                  <DropdownMenu.Item className={menuItem} asChild>
                    <Link href={"/colleges/" + app.slug}>College page</Link>
                  </DropdownMenu.Item>
                  <DropdownMenu.Item className={cn(menuItem, "text-bad-ink")} onSelect={remove}>
                    Remove application
                  </DropdownMenu.Item>
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
            <button
              aria-label={"Checklist for " + app.name}
              aria-expanded={expanded}
              aria-controls={"tasks-" + app.id}
              onClick={toggle}
              className="grid size-11 place-items-center rounded-full hover:bg-surface-2 after:absolute after:inset-0 after:cursor-pointer after:rounded-[20px]"
            >
              <ChevronDown
                aria-hidden
                className={cn("size-5 motion-safe:transition-transform", expanded && "rotate-180")}
              />
            </button>
          </div>
          {((app.onList && app.rounds.length > 0 && !app.roundsClosed) ||
            app.deadlineDisplay ||
            app.pickHref) && (
            <div className="col-span-2 row-start-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-ink-2 @[720px]:col-span-4 @[720px]:pl-[50px]">
              {app.onList && app.rounds.length > 0 && !app.roundsClosed ? (
                <NativeSelect
                  wrapperClassName="z-[2] sm:max-w-[215px]"
                  className="text-sm"
                  aria-label={"Application round for " + app.name}
                  value={app.roundId ?? ""}
                  disabled={busy}
                  onChange={(e) =>
                    change(
                      { collegeId: app.collegeId, roundId: e.target.value || null },
                      "PATCH",
                      "/api/colleges/list",
                    )
                  }
                >
                  <option value="">Choose round</option>
                  {app.rounds.map((r) => (
                    <option key={r.id} value={r.id} disabled={r.passed && app.roundId !== r.id}>
                      {r.name}
                      {r.id !== app.roundId && (
                        <>
                          {r.binding ? " (binding)" : ""} · {r.display}
                          {r.passed ? " (passed)" : ""}
                        </>
                      )}
                    </option>
                  ))}
                </NativeSelect>
              ) : (
                app.pickHref && (
                  <Link className="relative z-[2] underline" href={app.pickHref}>
                    Add to list to choose a round
                  </Link>
                )
              )}
              {app.deadlineDisplay && <span>{app.deadlineDisplay}</span>}
              {binding && <span className="text-bad-ink">Binding: you must go if accepted.</span>}
            </div>
          )}
        </div>
        <div id={"tasks-" + app.id} hidden={!expanded} className="border-t border-line px-3 py-4 sm:px-5">
          <div className="grid items-start gap-x-8 gap-y-4 @[660px]:grid-cols-2">
            {groups.map((group) => {
              const items = app.items.filter((i) => groupFor(i) === group);
              if (
                !items.length &&
                !(group === "Essays" && app.essays.total) &&
                !(group === "Money" && app.aidForms.length)
              )
                return null;
              return (
                <section key={group}>
                  <div className="flex flex-wrap items-center justify-between gap-x-3">
                    <h3 className="text-sm font-semibold">{group}</h3>
                    {group === "Essays" && (
                      <Link
                        href="/essays"
                        className="inline-flex min-h-9 items-center text-[13px] font-medium underline underline-offset-4"
                      >
                        {app.essays.total
                          ? app.essays.started + " of " + app.essays.total + " essays started"
                          : "No essays yet"}
                      </Link>
                    )}
                    {group === "Money" && (
                      <Link
                        href="/money"
                        className="inline-flex min-h-9 items-center text-[13px] font-medium underline underline-offset-4"
                      >
                        Money & aid
                      </Link>
                    )}
                  </div>
                  {group === "Money" &&
                    app.aidForms
                      .filter((f) => !items.some((i) => i.title.includes(f.form)))
                      .map((f) => (
                        <p className="py-1 text-sm text-ink-2" key={f.form}>
                          {f.form} · {f.done ? "Done" : "To do"}
                        </p>
                      ))}
                  <ul className="divide-y divide-line-subtle">
                    {items.map((item) => (
                      <Task
                        key={item.id}
                        item={item}
                        busy={busy}
                        onChange={(done) => change({ itemId: item.id, done })}
                      />
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
          {ready && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
              <p className="font-medium">Ready to submit</p>
              <Button disabled={busy} onClick={() => change({ applicationId: app.id, status: "SUBMITTED" })}>
                Mark as submitted
              </Button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export function ApplicationsView({
  applications,
  startable,
}: {
  applications: ApplicationProp[];
  startable: StartableProp[];
}) {
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);
  const [sheet, setSheet] = React.useState(false);
  const [removing, setRemoving] = React.useState<ApplicationProp | null>(null);
  const [prevApps, setPrevApps] = React.useState(applications);
  const [statuses, setStatuses] = React.useState<Record<string, string>>({});
  const [itemStates, setItemStates] = React.useState<Record<string, boolean>>({});
  const [roundPicks, setRoundPicks] = React.useState<Record<string, string | null>>({});
  const [deletedIds, setDeletedIds] = React.useState<Record<string, true>>({});

  if (applications !== prevApps) {
    setPrevApps(applications);
    const ids = new Set(applications.map((a) => a.id));
    setDeletedIds((prev) => {
      let changed = false;
      const next: Record<string, true> = {};
      for (const id of Object.keys(prev)) {
        if (ids.has(id)) next[id] = true;
        else changed = true;
      }
      return changed ? next : prev;
    });
    setStatuses((prev) => {
      let changed = false;
      const next: Record<string, string> = {};
      for (const a of applications) {
        if (Object.hasOwn(prev, a.id)) {
          if (a.status !== prev[a.id]) next[a.id] = prev[a.id];
          else changed = true;
        }
      }
      if (Object.keys(prev).length !== Object.keys(next).length) changed = true;
      return changed ? next : prev;
    });
    setItemStates((prev) => {
      let changed = false;
      const next: Record<string, boolean> = {};
      for (const a of applications) {
        for (const item of a.items) {
          if (Object.hasOwn(prev, item.id)) {
            if (item.done !== prev[item.id]) next[item.id] = prev[item.id];
            else changed = true;
          }
        }
      }
      if (Object.keys(prev).length !== Object.keys(next).length) changed = true;
      return changed ? next : prev;
    });
    setRoundPicks((prev) => {
      let changed = false;
      const next: Record<string, string | null> = {};
      for (const a of applications) {
        if (Object.hasOwn(prev, a.collegeId)) {
          if (a.roundId !== prev[a.collegeId]) next[a.collegeId] = prev[a.collegeId];
          else changed = true;
        }
      }
      if (Object.keys(prev).length !== Object.keys(next).length) changed = true;
      return changed ? next : prev;
    });
  }

  const pending = React.useMemo<ApplicationProp[]>(
    () =>
      applications
        .filter((app) => !deletedIds[app.id])
        .map((app) => {
          const nextStatus = Object.hasOwn(statuses, app.id) ? statuses[app.id] : app.status;
          const nextItems = app.items.map((i) =>
            Object.hasOwn(itemStates, i.id) ? { ...i, done: itemStates[i.id] } : i,
          );
          if (Object.hasOwn(roundPicks, app.collegeId)) {
            const nextRoundId = roundPicks[app.collegeId];
            if (nextRoundId !== app.roundId) {
              const nextRound = app.rounds.find((r) => r.id === nextRoundId) ?? null;
              const nextDeadlineState: DeadlineState = nextRound
                ? nextRound.passed
                  ? "passed"
                  : "upcoming"
                : "none";
              return {
                ...app,
                status: nextStatus,
                items: nextItems,
                roundId: nextRoundId,
                round: nextRound?.name ?? null,
                deadlineDisplay: nextRound?.display ?? null,
                deadlineShort: null,
                daysLeft: null,
                passed: nextRound?.passed ?? false,
                deadlineState: nextDeadlineState,
              };
            }
          }
          if (nextStatus === app.status && !app.items.some((i) => Object.hasOwn(itemStates, i.id))) {
            return app;
          }
          return { ...app, status: nextStatus, items: nextItems };
        }),
    [applications, deletedIds, statuses, itemStates, roundPicks],
  );

  const count = pending.length;
  const active = pending.filter((app) => !submitted(app));
  const nearest = active
    .filter((app) => !isAppPassed(app) && app.daysLeft != null && app.daysLeft >= 0)
    .sort((a, b) => a.daysLeft! - b.daysLeft!)[0];
  const [expanded, setExpanded] = React.useState<string | null>(
    (nearest ?? active[0] ?? pending[0])?.id ?? null,
  );
  const folderIds = applications.map((app) => app.id).join(",");
  React.useEffect(() => {
    function followHash() {
      const id = folderIds.split(",").find((id) => "#app-" + id === window.location.hash);
      if (id) {
        setExpanded(id);
        requestAnimationFrame(() => document.getElementById("app-" + id)?.scrollIntoView({ block: "start" }));
      }
    }
    followHash();
    window.addEventListener("hashchange", followHash);
    return () => window.removeEventListener("hashchange", followHash);
  }, [folderIds]);
  function open(id: string | null) {
    setExpanded(id);
    window.history.replaceState(
      null,
      "",
      window.location.pathname + window.location.search + (id ? "#app-" + id : ""),
    );
  }
  const change: Change = (body, method = "PATCH", path = "/api/applications") => {
    if (busy) return;
    setBusy(true);

    const statusAppId =
      method === "PATCH" && typeof body.applicationId === "string" && typeof body.status === "string"
        ? body.applicationId
        : null;
    const itemId =
      method === "PATCH" && typeof body.itemId === "string" ? body.itemId : null;
    const roundCollegeId =
      method === "PATCH" &&
      path === "/api/colleges/list" &&
      typeof body.collegeId === "string" &&
      Object.hasOwn(body, "roundId")
        ? body.collegeId
        : null;
    const deleteAppId =
      method === "DELETE" && typeof body.applicationId === "string" ? body.applicationId : null;

    if (statusAppId) {
      setStatuses((prev) => ({ ...prev, [statusAppId]: body.status as string }));
    }
    if (itemId) {
      setItemStates((prev) => ({ ...prev, [itemId]: Boolean(body.done) }));
    }
    if (roundCollegeId) {
      setRoundPicks((prev) => ({ ...prev, [roundCollegeId]: (body.roundId as string | null) ?? null }));
    }
    if (deleteAppId) {
      setRemoving(null);
      setDeletedIds((prev) => ({ ...prev, [deleteAppId]: true }));
      if (deleteAppId === expanded) {
        open(pending.find((app) => app.id !== deleteAppId)?.id ?? null);
      }
    }

    void (async () => {
      try {
        const res = await fetch(path, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        if (!res.ok) {
          const problem = await res.json().catch(() => null);
          if (problem?.error === "round_passed") {
            throw new Error("This deadline has passed.");
          }
          throw new Error("Couldn’t save that change. Please try again.");
        }
        const data = await res.json().catch(() => null);
        if (method === "POST" && data?.id) {
          setSheet(false);
          open(data.id);
        }
        router.refresh();
      } catch (err) {
        if (statusAppId) {
          setStatuses((prev) => {
            const next = { ...prev };
            delete next[statusAppId];
            return next;
          });
        }
        if (itemId) {
          setItemStates((prev) => {
            const next = { ...prev };
            delete next[itemId];
            return next;
          });
        }
        if (roundCollegeId) {
          setRoundPicks((prev) => {
            const next = { ...prev };
            delete next[roundCollegeId];
            return next;
          });
        }
        if (deleteAppId) {
          setDeletedIds((prev) => {
            const next = { ...prev };
            delete next[deleteAppId];
            return next;
          });
        }
        toast.error(err instanceof Error && err.message ? err.message : "Couldn’t save that change. Please try again.");
      } finally {
        setBusy(false);
      }
    })();
  };
  function choices() {
    return (
      <ul className="divide-y divide-line">
        {startable.map((c) => (
          <li key={c.collegeId} className="flex min-h-16 items-center gap-2 py-2">
            <CollegeLogo name={c.name} size={36} />
            <span className="min-w-0 flex-1 text-sm font-medium [overflow-wrap:anywhere]">{c.name}</span>
            <Button
              variant="secondary"
              aria-label={"Start " + c.name}
              disabled={busy}
              onClick={() => change({ collegeId: c.collegeId }, "POST")}
            >
              Start
            </Button>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <div className="@container mx-auto max-w-[1040px] space-y-5 text-ink">
      <header className="space-y-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-[28px] leading-9 font-semibold tracking-tight md:text-[32px]">Applications</h1>
          {count > 0 && (
            <Button variant="secondary" className="px-3 text-sm" onClick={() => setSheet(true)}>
              Add application
            </Button>
          )}
        </div>
        {count > 0 && (
          <p className="text-sm text-ink-2 tabular-nums">
            {active.length} in progress · {count - active.length} submitted
            {nearest ? " · Next due " + nearest.deadlineShort : ""}
          </p>
        )}
      </header>
      {pending.map((app) => (
        <Folder
          key={app.id}
          app={app}
          expanded={expanded === app.id}
          toggle={() => open(expanded === app.id ? null : app.id)}
          remove={() => setRemoving(app)}
          change={change}
          busy={busy}
        />
      ))}
      {!count ? (
        <EmptyState
          art={<FolderArt />}
          title="Start your first application"
          description="Choose a college to see its deadlines and checklist."
          action={<Button onClick={() => setSheet(true)}>Choose a college</Button>}
        />
      ) : (
        startable.length > 0 && (
          <section>
            <h2 className="text-lg font-semibold tracking-tight">Also on your list</h2>
            {choices()}
          </section>
        )
      )}
      <Sheet
        open={sheet}
        onOpenChange={setSheet}
        title="Add application"
        description={
          startable.length
            ? "Choose a college from your list."
            : "Save another college to start an application."
        }
      >
        {choices()}
        <Button asChild variant="secondary" className="mt-3">
          <Link href="/colleges/explore">Explore colleges</Link>
        </Button>
      </Sheet>
      <Dialog
        open={!!removing}
        onOpenChange={(value) => {
          if (!value) setRemoving(null);
        }}
        title={"Remove " + (removing?.name ?? "application") + "?"}
        description="This removes the checklist. Your college list stays the same."
        footer={
          <>
            <Button variant="secondary" onClick={() => setRemoving(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              disabled={busy}
              onClick={() => removing && change({ applicationId: removing.id }, "DELETE")}
            >
              Remove
            </Button>
          </>
        }
      />
    </div>
  );
}
