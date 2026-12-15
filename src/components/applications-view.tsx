"use client";

import Link from "next/link";
import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Bank, Calendar, Clipboard, Trash } from "@/components/ui/icons";
import { Big, Grow, Tile } from "@/components/ui/bento";
import type { AidFormStatus, DeadlineState } from "@/lib/admissions/tracker";
import { statusLabel } from "@/lib/admissions/tracker";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, NativeSelect } from "@/components/ui/controls";
import { CollegeLogo, StepsBar } from "@/components/ui/data";

export type AppItemProp = {
  id: string;
  groupName: string;
  title: string;
  done: boolean;
  notes: string | null;
};

export type ApplicationProp = {
  id: string;
  slug: string;
  name: string;
  status: string;
  deadlineDisplay: string | null;
  round: string;
  deadlineShort: string | null;
  daysLeft: number | null;
  deadlineState: DeadlineState;
  essays: { total: number; started: number };
  aidForms: AidFormStatus[];
  items: AppItemProp[];
};

export type StartableProp = { collegeId: string; name: string };

const STATUSES = [
  "PLANNING",
  "IN_PROGRESS",
  "SUBMITTED",
  "ACCEPTED",
  "WAITLISTED",
  "DEFERRED",
  "REJECTED",
] as const;

const label = statusLabel;

function DueText({ app }: { app: ApplicationProp }) {
  if (app.deadlineState === "none" || app.daysLeft == null) return <span className="text-muted-foreground">No deadline yet</span>;
  if (app.deadlineState === "passed") return <span className="text-ink-2 line-through">{app.deadlineShort}</span>;
  const soon = app.deadlineState === "soon";
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="text-ink">{app.deadlineShort}</span>
      <span className={cn("inline-flex items-center gap-1.5 text-[13px]", soon ? "font-medium text-bad-dark" : "text-muted-foreground")}>
        {soon && <span aria-hidden="true" className="size-2 rounded-full bg-bad-dot" />}
        {app.daysLeft === 0 ? "Today" : app.daysLeft === 1 ? "Tomorrow" : `In ${app.daysLeft} days`}
      </span>
    </span>
  );
}

function AidForms({ forms }: { forms: AidFormStatus[] }) {
  if (forms.length === 0) return <span className="text-muted-foreground">None listed</span>;
  return (
    <span className="flex flex-wrap gap-x-3 gap-y-1">
      {forms.map((f) => (
        <span key={f.form} className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className={cn("size-2 rounded-full", f.done ? "bg-ink" : "shadow-[inset_0_0_0_1.5px_var(--muted-foreground)]")} />
          <span className={f.done ? "text-ink" : "text-ink-2"}>{f.form === "CSS Profile" ? "CSS" : f.form}</span>
          <span className="sr-only">{f.done ? "done" : "to do"}</span>
        </span>
      ))}
    </span>
  );
}

function Progress({ app }: { app: ApplicationProp }) {
  const done = app.items.filter((i) => i.done).length;
  const total = app.items.length;
  const share = total ? (done / total) * 100 : 0;
  return (
    <span className="flex min-w-0 flex-col gap-1.5">
      <span className="text-ink tabular-nums">
        {done} of {total} steps
        <span className="text-muted-foreground"> · {app.essays.total ? `${app.essays.started} of ${app.essays.total} essays` : "no essays yet"}</span>
      </span>
      <span role="img" aria-label={`${Math.round(share)}% of the checklist done`} className="relative h-1.5 w-full max-w-40 overflow-hidden rounded-full bg-track">
        <Grow to={share} className="bg-ink" />
      </span>
    </span>
  );
}

/* The College Tracker (issue #56): every application in one view, above the per-college checklists. */
function CollegeTracker({ applications }: { applications: ApplicationProp[] }) {
  const soon = applications.filter((a) => a.deadlineState === "soon").length;
  const submitted = applications.filter((a) => ["SUBMITTED", "ACCEPTED", "WAITLISTED", "DEFERRED", "REJECTED"].includes(a.status)).length;
  const formsLeft = applications.reduce((n, a) => n + a.aidForms.filter((f) => !f.done).length, 0);
  return (
    <section aria-labelledby="tracker-title" className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Tile title="Submitted" icon={Clipboard}>
          <Big unit={`of ${applications.length}`}>{submitted}</Big>
        </Tile>
        <Tile title="Due in 3 days" icon={Calendar}>
          <Big unit={soon === 1 ? "deadline" : "deadlines"}>{soon}</Big>
        </Tile>
        <Tile title="Aid forms left" icon={Bank}>
          <Big unit="ISFAA and CSS">{formsLeft}</Big>
        </Tile>
      </div>
      <div className="overflow-hidden rounded-[20px] bg-white shadow-[0_0_0_1px_var(--border)]">
        <h2 id="tracker-title" className="px-5 pt-4 pb-1 text-sm font-medium text-ink-2">College tracker</h2>
        {/* laptop: a hairline table */}
        <table className="hidden w-full border-collapse text-left text-sm md:table">
          <thead>
            <tr className="border-b text-[13px] text-muted-foreground">
              <th className="px-5 py-3 font-medium">College</th>
              <th className="px-4 py-3 font-medium">Round</th>
              <th className="px-4 py-3 font-medium">Deadline</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Checklist and essays</th>
              <th className="px-5 py-3 font-medium">Aid forms</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {applications.map((app) => (
              <tr key={app.id} className="transition-colors duration-150 hover:bg-subtle">
                <td className="px-5 py-3">
                  <a href={`#app-${app.id}`} className="flex items-center gap-3 font-medium text-ink no-underline hover:underline hover:underline-offset-4">
                    <CollegeLogo name={app.name} size={32} />
                    <span className="min-w-0">{app.name}</span>
                  </a>
                </td>
                <td className="px-4 py-3 text-ink-2">{app.round}</td>
                <td className="px-4 py-3 whitespace-nowrap tabular-nums"><DueText app={app} /></td>
                <td className="px-4 py-3 text-ink">{label(app.status)}</td>
                <td className="px-4 py-3"><Progress app={app} /></td>
                <td className="px-5 py-3"><AidForms forms={app.aidForms} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {/* phone: stacked rows */}
        <ul className="divide-y border-t md:hidden">
          {applications.map((app) => (
            <li key={app.id}>
              <a href={`#app-${app.id}`} className="flex items-start gap-3 px-4 py-3.5 text-ink no-underline active:bg-subtle">
                <CollegeLogo name={app.name} size={36} className="mt-0.5" />
                <span className="flex min-w-0 flex-1 flex-col gap-1.5 text-sm">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="truncate font-medium text-ink">{app.name}</span>
                    <span className="shrink-0 text-[13px] text-ink-2">{label(app.status)}</span>
                  </span>
                  <span className="truncate text-[13px] text-muted-foreground">{app.round}</span>
                  <span className="text-[13px] tabular-nums"><DueText app={app} /></span>
                  <Progress app={app} />
                  <span className="text-[13px]"><AidForms forms={app.aidForms} /></span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

async function call(method: string, body: unknown) {
  const res = await fetch("/api/applications", {
    method,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  return res.ok;
}

export function ApplicationsView({
  applications,
  startable,
}: {
  applications: ApplicationProp[];
  startable: StartableProp[];
}) {
  const router = useRouter();

  async function run(method: string, body: unknown, errorText: string) {
    if (!(await call(method, body))) {
      toast.error(errorText);
      return;
    }
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {startable.length > 0 ? (
        <Card className="gap-3 p-5">
          <p className="text-sm font-semibold text-ink">Start an application</p>
          <div className="flex flex-wrap gap-2">
            {startable.map((s) => (
              <Button
                key={s.collegeId}
                variant="secondary"
                onClick={() =>
                  run("POST", { collegeId: s.collegeId }, "Could not start that application.")
                }
              >
                {s.name}
              </Button>
            ))}
          </div>
        </Card>
      ) : null}

      {applications.length > 0 ? <CollegeTracker applications={applications} /> : null}

      {applications.length === 0 && startable.length === 0 ? (
        <p className="text-sm text-ink-2">
          Add colleges on{" "}
          <Link href="/colleges/explore" className="font-semibold underline">
            Explore
          </Link>{" "}
          first, then start an application here.
        </p>
      ) : null}

      {applications.map((app) => {
        const done = app.items.filter((i) => i.done).length;
        const groups = Array.from(new Set(app.items.map((i) => i.groupName)));
        return (
          <Card key={app.id} id={`app-${app.id}`} className="scroll-mt-24 gap-4 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex min-w-0 items-start gap-3">
                <CollegeLogo name={app.name} size={40} className="mt-0.5" />
                <div>
                  <Link
                    href={`/colleges/${app.slug}`}
                    className="text-base font-semibold text-ink hover:underline"
                  >
                    {app.name}
                  </Link>
                  <p className="text-sm text-ink-2 tabular-nums">
                    {done} of {app.items.length} done
                    {app.deadlineDisplay ? ` · ${app.deadlineDisplay}` : ""}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <NativeSelect wrapperClassName="w-auto"
         aria-label={`Status for ${app.name}`}
         
         value={app.status}
         onChange={(e) =>
                    run(
                      "PATCH",
                      { applicationId: app.id, status: e.target.value },
                      "Could not update status.",
                    )
                  }
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {label(s)}
                    </option>
                  ))}
                </NativeSelect>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Delete application for ${app.name}`}
                  onClick={() =>
                    run("DELETE", { applicationId: app.id }, "Could not delete.")
                  }
                >
                  <Trash className="size-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
            {app.items.length > 0 ? (
              <StepsBar done={done} total={app.items.length} />
            ) : null}
            {groups.map((g) => (
              <div key={g} className="space-y-2 border-t pt-3">
                <p className="text-label font-medium text-muted-foreground">
                  {g}
                </p>
                <ul className="space-y-2">
                  {app.items
                    .filter((i) => i.groupName === g)
                    .map((item) => (
                      <li key={item.id}>
                        <label className="flex items-start gap-3 text-sm">
                          <input
                            type="checkbox"
                            className="mt-0.5 size-5"
                            checked={item.done}
                            onChange={(e) =>
                              run(
                                "PATCH",
                                { itemId: item.id, done: e.target.checked },
                                "Could not update.",
                              )
                            }
                          />
                          <span>
                            <span className={item.done ? "text-ink-2 line-through" : "text-ink"}>
                              {item.title}
                            </span>
                            {item.notes ? (
                              <span className="block text-xs text-ink-2">{item.notes}</span>
                            ) : null}
                          </span>
                        </label>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </Card>
        );
      })}
      <p className="text-xs text-ink-2">
        Checklists are a starting point built from our data. Always confirm requirements on
        the college&apos;s own site.
      </p>
    </div>
  );
}
