"use client";

import Link from "next/link";
import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ChevronRight, Trash } from "@/components/ui/icons";
import { Grow } from "@/components/ui/bento";
import type { AidFormStatus, DeadlineState } from "@/lib/admissions/tracker";
import { nextStatuses, statusLabel } from "@/lib/admissions/tracker";
import { cn } from "@/lib/utils";
import { Calendar, Pencil, Wallet } from "@/components/ui/icons";
import { SectionHead } from "@/components/ui/section-head";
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
  /** Null until the student picks one. */
  round: string | null;
  pickHref: string | null;
  roundsClosed: boolean;
  deadlineShort: string | null;
  daysLeft: number | null;
  deadlineState: DeadlineState;
  essays: { total: number; started: number };
  aidForms: AidFormStatus[];
  items: AppItemProp[];
};

export type StartableProp = { collegeId: string; name: string };

const label = statusLabel;

function StatusPill({ status }: { status: string }) {
  const tone = status === "ACCEPTED" ? "bg-ok-ink/10 text-ok-ink"
    : ["DEFERRED", "WAITLISTED"].includes(status) ? "bg-brand-tint text-brand-deep"
    : "bg-surface-2 text-ink-2";
  return <span className={cn("inline-flex rounded-md px-2 py-1 text-xs font-medium",tone)}>{label(status)}</span>;
}

function PickRound({ href, className }: { href: string; className?: string }) {
  return (
    <Link href={href} className={cn("font-medium whitespace-nowrap text-ink underline underline-offset-4", className)}>
      Pick a round
    </Link>
  );
}

function DueText({ app }: { app: ApplicationProp }) {
  if (app.roundsClosed) return <span className="text-ink-2">Deadline passed</span>;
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
      <dl className="grid grid-cols-2 overflow-hidden rounded-[18px] bg-paper ring-1 ring-inset ring-line sm:grid-cols-4">
        {[
          { k: "Applications", v: String(applications.length), sub: null },
          { k: "Submitted", v: String(submitted), sub: `of ${applications.length}` },
          { k: "Due in 3 days", v: String(soon), sub: null, urgent: soon > 0 },
          { k: "Aid forms left", v: String(formsLeft), sub: null },
        ].map((kpi, i) => (
          <div
            key={kpi.k}
            className={cn(
              "flex flex-col gap-1 px-4 py-4 md:px-5 md:py-5",
              i % 2 === 1 && "border-l border-line",
              i >= 2 && "border-t border-line sm:border-t-0",
              i === 2 && "sm:border-l",
            )}
          >
            <dt className="text-[13px] text-muted-foreground">{kpi.k}</dt>
            <dd className={cn("num text-[24px] font-semibold tracking-[-.02em]", kpi.urgent ? "text-brand-deep" : "text-ink")}>
              {kpi.v}
              {kpi.sub ? <span className="ml-1 text-sm font-normal text-muted-foreground">{kpi.sub}</span> : null}
            </dd>
          </div>
        ))}
      </dl>
      <div className="overflow-hidden rounded-[16px] border border-line bg-surface">
        <h2 id="tracker-title" className="px-5 py-4 text-lg font-semibold tracking-tight text-ink">College tracker</h2>
        {/* laptop: a hairline table */}
        <table className="hidden w-full border-collapse text-left text-sm xl:table">
          <thead>
            <tr className="border-b border-line bg-subtle text-[13px] font-medium text-ink-2">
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
                <td className="px-4 py-3 whitespace-nowrap text-ink-2">{app.round ?? (app.pickHref ? <PickRound href={app.pickHref} /> : "—")}</td>
                <td className="px-4 py-3 whitespace-nowrap tabular-nums">{app.pickHref ? <span className="text-ink-muted">—</span> : <DueText app={app} />}</td>
                <td className="px-4 py-3 whitespace-nowrap"><StatusPill status={app.status} /></td>
                <td className="px-4 py-3 whitespace-nowrap"><Progress app={app} /></td>
                <td className="px-5 py-3 whitespace-nowrap"><AidForms forms={app.aidForms} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {/* phone: stacked rows */}
        <ul className="grid divide-y border-t xl:hidden">
          {applications.map((app) => (
            <li key={app.id}>
              <a href={`#app-${app.id}`} className="flex items-start gap-3 px-4 py-3.5 text-ink no-underline active:bg-subtle">
                <CollegeLogo name={app.name} size={36} className="mt-0.5" />
                <span className="flex min-w-0 flex-1 flex-col gap-1.5 text-sm">
                  <span className="font-medium text-ink">{app.name}</span>
                  <span className="flex flex-wrap items-center gap-2">
                    <StatusPill status={app.status} />
                    {app.round ? <span className="text-[13px] text-muted-foreground">{app.round}</span> : null}
                  </span>
                  {app.pickHref ? null : <span className="text-[13px] tabular-nums"><DueText app={app} /></span>}
                  <Progress app={app} />
                  <span className="text-[13px]"><AidForms forms={app.aidForms} /></span>
                </span>
              </a>
              {app.pickHref ? <PickRound href={app.pickHref} className="mb-1.5 ml-[64px] inline-flex min-h-11 items-center text-[13px]" /> : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const INSIDE = [
  { icon: Calendar, title: "Deadlines", line: "Dates in your time zone", href: "/deadlines" },
  { icon: Pencil, title: "Essays", line: "Prompts and word counts", href: "/essays" },
  { icon: Wallet, title: "Money & aid", line: "Costs and required forms", href: "/money" },
];

/** What an application brings together, shown until the first one is started. */
function Inside() {
  return (
    <section aria-labelledby="inside-title">
      <h2 id="inside-title" className="mb-3 text-[17px] leading-6 font-semibold tracking-tight text-ink">Application tools</h2>
      <ul className="grid divide-y divide-line-subtle overflow-hidden rounded-2xl border border-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {INSIDE.map((x) => (
          <li key={x.href}>
            <Link href={x.href} className="group grid h-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-4 no-underline transition-colors hover:bg-paper sm:grid-cols-[minmax(0,1fr)_auto] sm:p-5">
              <span className="grid size-10 place-items-center rounded-xl border border-line bg-paper text-ink transition-colors group-hover:text-brand-deep">
                <x.icon aria-hidden="true" className="size-5" />
              </span>
              <span className="sm:col-span-2 sm:row-start-2">
                <span className="block text-[15px] leading-6 font-semibold text-ink">{x.title}</span>
                <span className="block text-[13px] leading-5 text-ink-muted">{x.line}</span>
              </span>
              <ChevronRight aria-hidden="true" className="ml-auto size-4 text-ink-muted motion-safe:transition-transform group-hover:translate-x-0.5" />
            </Link>
          </li>
        ))}
      </ul>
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
    <div className="space-y-6 md:space-y-8">
      {applications.length > 0 ? <CollegeTracker applications={applications} /> : null}
      {applications.map((app) => {
        const done = app.items.filter((i) => i.done).length;
        const groups = Array.from(new Set(app.items.map((i) => i.groupName)));
        return (
          <Card key={app.id} id={`app-${app.id}`} className="scroll-mt-24 gap-4 rounded-[20px] p-4 md:p-6">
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
                    {app.pickHref ? <> · <PickRound href={app.pickHref} /></> : null}
                    {app.roundsClosed ? " · Deadline passed" : ""}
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
                  {nextStatuses(app.status).map((s) => (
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
            <div className="grid gap-x-10 gap-y-5 border-t border-line pt-4 md:grid-cols-2">
            {groups.map((g) => (
              <div key={g} className="space-y-1.5">
                <h3 className="text-[14px] font-semibold text-ink">
                  {g}
                </h3>
                <ul className="space-y-1">
                  {app.items
                    .filter((i) => i.groupName === g)
                    .map((item) => (
                      <li key={item.id}>
                        <label className="flex min-h-11 cursor-pointer items-start gap-3 py-2.5 text-sm leading-6">
                          <input
                            type="checkbox"
                            className="mt-0.5 size-5 shrink-0 accent-ink"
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
                            <span className={item.done ? "text-ink-muted" : "text-ink"}>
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
            </div>
          </Card>
        );
      })}
      {startable.length > 0 ? (
        <section aria-labelledby="start-title" className="flex flex-col">
          <SectionHead id="start-title" icon="application" title="Start an application" />
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {startable.map((s) => (
              <li key={s.collegeId}>
                <button
                  type="button"
                  className="group flex h-full min-h-[76px] w-full items-center gap-3 rounded-[16px] border border-line bg-surface p-4 text-left outline-2 outline-offset-2 outline-transparent transition-colors hover:border-line-strong focus-visible:outline-ring"
                  onClick={() =>
                    run("POST", { collegeId: s.collegeId }, "Could not start that application.")
                  }
                >
                  <CollegeLogo name={s.name} size={44} />
                  <span className="min-w-0 flex-1 text-[15px] leading-5 font-semibold text-balance text-ink">{s.name}</span>
                  <span className="inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-surface-2 pr-2 pl-3 text-[13px] font-medium text-ink transition-colors group-hover:bg-surface-3">
                    Start
                    <ChevronRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {applications.length === 0 && startable.length === 0 ? (
        <section className="grid items-center gap-5 rounded-2xl border border-line p-5 sm:grid-cols-2 sm:p-7">
          <div>
            <h2 className="text-[22px] font-semibold leading-tight tracking-tight">Start your first application</h2>
            <Button asChild className="mt-4 min-h-11"><Link href="/colleges/explore">Explore colleges</Link></Button>
          </div>
          <ol className="space-y-3 border-line text-sm max-sm:border-t max-sm:pt-4 sm:border-l sm:pl-6">
            {["Save a college to your list", "Choose an application round", "Track essays, aid forms and deadlines"].map((step, i) => (
              <li className="flex items-center gap-3" key={step}>
                <span className={cn("grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold", i === 0 ? "bg-ink text-white" : "bg-surface-2 text-ink-2")}>{i+1}</span>
                {step}
              </li>
            ))}
          </ol>
        </section>
      ) : null}
      {applications.length === 0 ? <Inside /> : null}

      {applications.length > 0 && (
        <p className="text-xs text-ink-2">Confirm checklist requirements on each college&apos;s website.</p>
      )}
    </div>
  );
}
