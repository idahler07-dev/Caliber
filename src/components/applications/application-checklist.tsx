"use client";
/*
 * One application's checklist: round and date, status, steps and delete.
 * Used by /applications/[id] and by the side panel on the list.
 */
import Link from "next/link";
import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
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

const TEXT_LINK = "inline-flex min-h-11 items-center text-[14px] font-medium text-ink underline underline-offset-4";

export function ApplicationChecklist({
  app,
  focusId,
  onDeleted,
}: {
  app: ApplicationProp;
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

  return (
    <div ref={root} className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        {shown.round ? (
          <p className="text-[16px] leading-6 text-ink tabular-nums">
            {shown.round}
            {shown.deadlineDisplay ? <span className="block text-[14px] text-ink-2">{shown.deadlineDisplay}</span> : null}
          </p>
        ) : shown.pickHref ? (
          <p>
            <Link href={shown.pickHref} className={TEXT_LINK}>Pick a round</Link>
          </p>
        ) : (
          <p className="text-[16px] text-ink-2">{shown.roundsClosed ? "Deadline passed" : "No deadline yet"}</p>
        )}
        <p>
          <Link href={`/colleges/${shown.slug}`} className={TEXT_LINK}>View college</Link>
        </p>
      </div>

      <div id="status" className="flex scroll-mt-24 flex-col gap-2">
        <span aria-hidden="true" className="text-[13px] font-medium text-ink-2">Status</span>
        <SelectSheet<ApplicationStatusValue>
          label={`Status for ${shown.name}`}
          value={shown.status as ApplicationStatusValue}
          options={options}
          onChange={pickStatus}
          className="h-11 md:h-11"
        />
        {asking ? (
          <div role="group" aria-label="Confirm submitted" className="flex flex-col gap-3 rounded-[12px] bg-surface-2 p-3">
            <p className="text-[14px] text-ink">
              {open === 1 ? "1 step is" : `${open} steps are`} still open. Mark as submitted?
            </p>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" className="md:h-9" onClick={() => { setAsking(false); setStatus("SUBMITTED"); }}>
                Mark submitted
              </Button>
              <Button variant="ghost" className="md:h-9" onClick={() => setAsking(false)}>Cancel</Button>
            </div>
          </div>
        ) : null}
      </div>

      {shown.items.length > 0 ? (
        <p className="text-[14px] text-ink-2 tabular-nums">{done} of {shown.items.length} steps done</p>
      ) : null}

      {groups.map((group) => (
        <section key={group} aria-label={group} className="flex flex-col gap-1">
          <h2 className="text-[14px] font-semibold text-ink">{group}</h2>
          <ul className="divide-y divide-line-subtle">
            {shown.items
              .filter((i) => i.groupName === group)
              .map((item) => (
                <li key={item.id} className="flex flex-wrap items-center justify-between gap-x-3">
                  <label className="flex min-h-11 min-w-0 flex-1 basis-48 cursor-pointer items-start gap-3 py-3 text-[14px] leading-5">
                    <input
                      id={`step-${item.id}`}
                      type="checkbox"
                      className="size-5 shrink-0 scroll-mt-24 accent-ink"
                      checked={item.done}
                      onChange={(e) => patch({ itemId: item.id, done: e.target.checked }, "Could not update.")}
                    />
                    <span className="min-w-0">
                      <span className={cn("break-words", item.done ? "text-ink-muted" : "text-ink")}>{item.title}</span>
                      {item.notes ? <span className="mt-0.5 block text-[13px] text-ink-muted">{item.notes}</span> : null}
                    </span>
                  </label>
                  {isEssayStep(item) ? (
                    <Link href="/essays" className={cn(TEXT_LINK, "ml-8")}>Open essays</Link>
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

      <div className="border-t border-line pt-3">
        <Button variant="ghost" className="-ml-3 px-3 md:h-9" aria-label={`Delete application for ${shown.name}`} onClick={() => setDeleting(true)}>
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
