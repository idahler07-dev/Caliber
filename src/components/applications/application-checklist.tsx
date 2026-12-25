"use client";
/*
 * One application: its header (college, round, status, progress), steps and delete.
 * Used by /applications/[id] and by the side panel on the list.
 */
import Link from "next/link";
import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Stamp, StepBar } from "@/components/applications/mail";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/overlays";
import { SelectSheet } from "@/components/ui/SelectSheet";
import { isEssayStep, isSubmitted, nextStatuses, statusLabel, type ApplicationStatusValue } from "@/lib/admissions/tracker";
import { cn } from "@/lib/utils";
import type { ApplicationProp } from "@/server/application-view";

export async function callApplications(method: "POST" | "PATCH" | "DELETE", body: unknown) {
  try {
    const res = await fetch("/api/applications", {
      method,
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    return res.ok;
  } catch {
    return false;
  }
}

const TEXT_LINK = "inline-flex min-h-11 items-center text-[14px] font-medium text-ink underline decoration-line-strong decoration-1 underline-offset-4 hover:decoration-ink";

/* A real checkbox, drawn here: the box fills, then the tick draws itself. */
function StepBox(props: React.ComponentProps<"input">) {
  return (
    <span className="relative grid size-[22px] shrink-0 place-items-center">
      <input
        {...props}
        type="checkbox"
        className="peer absolute inset-0 m-0 size-full scroll-mt-24 cursor-pointer appearance-none rounded-[7px] border-[1.5px] border-line-strong bg-surface transition-colors duration-(--t-press) ease-(--ease-app) checked:border-ink checked:bg-ink group-hover/step:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      />
      <svg
        viewBox="0 0 22 22"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none relative size-full stroke-white opacity-0 transition-[stroke-dashoffset,opacity] duration-(--t-move) ease-(--ease-app) [stroke-dashoffset:1] peer-checked:opacity-100 peer-checked:[stroke-dashoffset:0]"
      >
        <path d="M6.4 11.4l3.2 3.2 6.2-6.7" pathLength={1} strokeDasharray="1 2" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

export function ApplicationChecklist({
  app,
  panel = false,
  focusId,
  onDeleted,
}: {
  app: ApplicationProp;
  /** In the side panel, which names the college for screen readers itself. */
  panel?: boolean;
  /** Element to focus on open: "status" or "step-<id>". */
  focusId?: string | null;
  onDeleted: () => void;
}) {
  const router = useRouter();
  const [, startTransition] = React.useTransition();
  // ticks and status show at once; the server's answer replaces them
  const [shown, change] = React.useOptimistic(
    app,
    (current, patch: { itemId: string; done: boolean } | { status: string }) =>
      "status" in patch
        ? { ...current, status: patch.status }
        : { ...current, items: current.items.map((i) => (i.id === patch.itemId ? { ...i, done: patch.done } : i)) },
  );
  const [asking, setAsking] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);
  const root = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!focusId) return;
    const t = window.setTimeout(() => {
      const el = root.current?.querySelector<HTMLElement>(`[id="${focusId}"]`);
      el?.scrollIntoView({ block: "center" });
      (el?.matches("input") ? el : el?.querySelector<HTMLElement>("button"))?.focus();
    }, 80);
    return () => window.clearTimeout(t);
  }, [focusId]);

  const done = shown.items.filter((i) => i.done).length;
  const open = shown.items.length - done;
  const groups = Array.from(new Set(shown.items.map((i) => i.groupName)));
  const untracked = shown.aidForms.filter((f) => !shown.items.some((i) => i.groupName === "Financial aid" && i.title.includes(f.form)));
  const options = React.useMemo(
    () => nextStatuses(shown.status).map((s) => ({ value: s, label: statusLabel(s) })),
    [shown.status],
  );

  function patch(body: { itemId: string; done: boolean } | { applicationId: string; status: string }, errorText: string) {
    startTransition(async () => {
      change("status" in body ? { status: body.status } : body);
      if (await callApplications("PATCH", body)) startTransition(() => router.refresh());
      else toast.error(errorText);
    });
  }

  const setStatus = (status: string) => patch({ applicationId: app.id, status }, "Could not update status.");

  function pickStatus(status: ApplicationStatusValue) {
    if (status === shown.status) return setAsking(false);
    if (status === "SUBMITTED" && !isSubmitted(shown.status) && open > 0) return setAsking(true);
    setAsking(false);
    setStatus(status);
  }

  async function remove() {
    setDeleting(false);
    if (await callApplications("DELETE", { applicationId: app.id })) onDeleted();
    else toast.error("Could not delete.");
  }

  const Name = panel ? "p" : "h1";

  return (
    <div ref={root} className={cn("flex flex-col", !panel && "gap-6")}>
      <header className={cn("flex flex-col gap-5", panel && "sticky top-0 z-10 border-b border-line-subtle bg-surface px-6 pt-6 pb-5")}>
        <div className={cn("flex gap-3 md:gap-4", panel && "pr-10")}>
          <Stamp college={shown} sent={isSubmitted(shown.status)} className={cn("order-2", isSubmitted(shown.status) && "ml-7")} />
          <div className="min-w-0 flex-1">
            <Name
              aria-hidden={panel || undefined}
              className={cn("font-semibold text-balance break-words text-ink", panel ? "text-[20px] leading-6 tracking-[-.01em]" : "text-[20px] leading-6 tracking-[-.01em] md:text-[28px] md:leading-9 md:tracking-[-.02em]")}
            >
              {shown.name}
            </Name>
            {shown.round ? (
              <p className="mt-1 text-[14px] leading-5 text-ink-muted tabular-nums">
                {shown.round}
                {shown.deadlineDisplay?.split(" · ").map((part) => <span key={part} className="block">{part}</span>)}
              </p>
            ) : shown.pickHref ? null : (
              <p className="mt-1 text-[14px] leading-5 text-ink-muted">{shown.roundsClosed ? "Deadline passed" : "No deadline yet"}</p>
            )}
            <div className="mt-2 -mb-1 flex flex-wrap items-center gap-x-3 gap-y-1">
              {!shown.round && shown.pickHref ? (
                <Button asChild variant="secondary" className="px-4 shadow-none md:h-9">
                  <Link href={shown.pickHref}>Pick a round</Link>
                </Button>
              ) : null}
              <Link
                href={`/colleges/${shown.slug}`}
                className="inline-flex min-h-11 items-center text-[14px] font-medium text-ink-muted no-underline underline-offset-4 hover:text-ink hover:underline md:min-h-9"
              >
                View college
              </Link>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-[16px] bg-surface-2 p-3 pl-4">
          {shown.items.length > 0 ? (
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <p className="text-[14px] leading-5 font-medium text-ink tabular-nums">{done} of {shown.items.length} steps done</p>
              <StepBar done={done} total={shown.items.length} title={isSubmitted(shown.status) ? "Submitted" : "Progress"} className="max-w-[200px]" />
            </div>
          ) : null}
          <div id="status" className="ml-auto shrink-0 scroll-mt-24">
            <SelectSheet<ApplicationStatusValue>
              label={`Status for ${shown.name}`}
              value={shown.status as ApplicationStatusValue}
              options={options}
              onChange={pickStatus}
              align="end"
              className="h-11 w-auto gap-1.5 rounded-full px-4 text-[14px] md:h-10"
            />
          </div>
        </div>

        {asking ? (
          <div role="group" aria-label="Confirm submitted" className="flex animate-[nav-label_var(--t-open)_var(--ease-app)] flex-col gap-3">
            <p className="text-[14px] leading-5 text-ink">
              {open === 1 ? "1 step is" : `${open} steps are`} still open. Mark as submitted?
            </p>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" className="shadow-none" onClick={() => { setAsking(false); setStatus("SUBMITTED"); }}>
                Mark submitted
              </Button>
              <Button variant="ghost" onClick={() => setAsking(false)}>Cancel</Button>
            </div>
          </div>
        ) : null}
      </header>

      <div className={cn("flex flex-col gap-6", panel ? "px-6 pt-5 pb-6" : "md:rounded-[20px] md:border md:border-line md:p-6")}>
        {groups.map((group) => (
          <section key={group} aria-label={group}>
            <h2 className="mb-1 text-[13px] leading-5 font-medium text-ink-muted">{group}</h2>
            <ul>
              {shown.items
                .filter((i) => i.groupName === group)
                .map((item) => (
                  <li key={item.id} className="group/step -mx-3 rounded-[12px] transition-colors duration-(--t-press) hover:bg-paper">
                    <label className="flex min-h-11 cursor-pointer items-start gap-3 px-3 py-[11px]">
                      <StepBox
                        id={`step-${item.id}`}
                        checked={item.done}
                        onChange={(e) => patch({ itemId: item.id, done: e.target.checked }, "Could not update.")}
                      />
                      <span className="min-w-0 flex-1">
                        <span
                          className={cn(
                            "block text-[16px] leading-[22px] break-words transition-colors duration-(--t-move)",
                            item.done ? "text-ink-muted" : "font-medium text-ink",
                          )}
                        >
                          {item.title}
                        </span>
                        {/* a done step folds its note away; unticking brings it back */}
                        {item.notes ? (
                          <span
                            className={cn(
                              "grid transition-[grid-template-rows,opacity] duration-(--t-open) ease-(--ease-app)",
                              item.done ? "invisible grid-rows-[0fr] opacity-0" : "grid-rows-[1fr]",
                            )}
                          >
                            <span className="block min-h-0 overflow-hidden text-[13px] leading-[18px] text-pretty text-ink-muted">
                              <span className="block pt-1">{item.notes}</span>
                            </span>
                          </span>
                        ) : null}
                      </span>
                    </label>
                    {isEssayStep(item) && !item.done ? (
                      <Link href="/essays" className={cn(TEXT_LINK, "-mt-2.5 ml-[46px]")}>Open essays</Link>
                    ) : null}
                  </li>
                ))}
            </ul>
          </section>
        ))}

        {untracked.length > 0 ? (
          <p className="text-[14px] text-ink-2">
            Also needed: {untracked.map((f) => f.form).join(", ")} ·{" "}
            <Link href="/money" className={TEXT_LINK}>Open money &amp; aid</Link>
          </p>
        ) : null}

        <Button
          variant="ghost"
          className="-ml-4 self-start px-4 text-ink-muted md:h-9"
          aria-label={`Delete application for ${shown.name}`}
          onClick={() => setDeleting(true)}
        >
          Delete application
        </Button>
      </div>
      <Dialog
        open={deleting}
        onOpenChange={setDeleting}
        title={`Delete ${shown.name}?`}
        description="Its checklist is deleted too."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleting(false)}>Cancel</Button>
            <Button variant="danger" onClick={remove}>Delete</Button>
          </>
        }
      />
    </div>
  );
}
