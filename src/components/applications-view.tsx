"use client";

import Link from "next/link";
import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ApplicationChecklist, callApplications } from "@/components/applications/application-checklist";
import { LogoTile, StepRing } from "@/components/applications/parts";
import { Button } from "@/components/ui/button";
import { ChevronRight } from "@/components/ui/icons";
import { Sheet } from "@/components/ui/overlays";
import { isSubmitted, type NextAction, type RowStatus } from "@/lib/admissions/tracker";
import { cn } from "@/lib/utils";
import type { ApplicationProp } from "@/server/application-view";

export type ApplicationRow = ApplicationProp & { row: RowStatus };
export type StartableProp = { collegeId: string; name: string };

const CARD = "overflow-hidden rounded-[20px] border border-line bg-surface";
const FILLED = "h-12 bg-win px-7 text-[16px] text-night hover:bg-win hover:brightness-105 md:h-12";

type College = { name: string; slug?: string };

function DarkCard({ title, line, college, children }: { title: string; line?: string; college?: College; children?: React.ReactNode }) {
  return (
    <section aria-labelledby="next-title" className="on-night flex flex-col gap-5 rounded-[20px] bg-night p-5 text-on-night md:flex-row md:items-center md:gap-6 md:p-8">
      {/* fades when the next thing changes; the button stays put and keeps focus */}
      <div key={title + line} className="flex min-w-0 flex-1 animate-[nav-label_var(--t-open)_var(--ease-app)] items-start gap-4 md:items-center md:gap-5">
        {college ? <LogoTile name={college.name} slug={college.slug} size={56} className="border-transparent max-md:hidden" /> : null}
        <div className="min-w-0">
          <p className="text-[14px] leading-5 font-medium text-on-night-muted">Next</p>
          <h2 id="next-title" className="mt-1 text-[20px] leading-[26px] font-semibold tracking-[-.01em] text-balance text-on-night md:text-[28px] md:leading-[34px] md:tracking-[-.02em]">{title}</h2>
          {line ? <p className="mt-1.5 text-[14px] leading-5 text-on-night-muted tabular-nums md:text-[16px] md:leading-6">{line}</p> : null}
        </div>
      </div>
      {children}
    </section>
  );
}

function Progress({ app }: { app: ApplicationRow }) {
  if (isSubmitted(app.status)) return <StepRing value={1} done title="Submitted" />;
  const done = app.items.filter((i) => i.done).length;
  const total = app.items.length;
  return (
    <span className="flex items-center gap-2.5">
      <span aria-hidden="true" className={cn("text-[14px] tabular-nums max-md:hidden", done ? "font-medium text-ink" : "text-ink-muted")}>{done}/{total}</span>
      <StepRing value={total ? done / total : 0} title={`${done} of ${total} steps done`} />
    </span>
  );
}

/* Laptop: what matters now ("21 days") over its detail ("Regular, Jan 15"). Phone: one line under the name. */
function When({ row, className }: { row: RowStatus; className?: string }) {
  const [a, b] = row.text.split(" \u00b7 ");
  const dated = b && !a.startsWith("Submitted") && /^(Deadline|Today|\d)/.test(b);
  const [top, under] = dated ? [b, a] : [a, b];
  return (
    <span className={cn("flex w-[240px] shrink-0 flex-col tabular-nums", className)}>
      <span className={cn("text-[14px] leading-5 font-medium", row.tone === "soon" ? "text-brand-deep" : row.tone === "passed" ? "text-ink-muted" : "text-ink-2")}>{top}</span>
      {under ? <span className="text-[13px] leading-[18px] text-ink-muted">{under}</span> : null}
    </span>
  );
}

export function ApplicationsView({
  applications,
  next,
  startable,
}: {
  applications: ApplicationRow[];
  next: NextAction | null;
  startable: StartableProp[];
}) {
  const router = useRouter();
  const [panel, setPanel] = React.useState<{ id: string; focusId: string | null } | null>(null);
  const [starting, setStarting] = React.useState<string | null>(null);
  const opener = React.useRef<HTMLElement | null>(null);
  const heading = React.useRef<HTMLHeadingElement>(null);
  const shown = applications.find((a) => a.id === panel?.id);
  // kept while the panel slides out
  const last = React.useRef(shown);
  if (shown) last.current = shown;
  const inPanel = shown ?? last.current;

  /* A plain click on a laptop opens the side panel; anything else follows the link. */
  function openHere(e: React.MouseEvent<HTMLAnchorElement>, id: string, focusId: string | null = null) {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (!window.matchMedia("(min-width: 1024px)").matches) return;
    e.preventDefault();
    opener.current = e.currentTarget;
    setPanel({ id, focusId });
  }

  function close() {
    setPanel(null);
    requestAnimationFrame(() => (opener.current?.isConnected ? opener.current : heading.current)?.focus());
  }

  async function start(collegeId: string) {
    setStarting(collegeId);
    if (await callApplications("POST", { collegeId })) router.refresh();
    else toast.error("Could not start that application.");
    setStarting(null);
  }

  const nextCollege = next
    ? (applications.find((a) => a.id === next.cta?.appId) ?? applications.find((a) => `${next.title} ${next.line}`.includes(a.name)))
    : undefined;
  const none = applications.length === 0;
  // with no applications yet, the first college is the one action and the rest wait below
  const first = none ? startable[0] : undefined;
  const rest = first ? startable.slice(1) : startable;

  return (
    <div className="mx-auto flex max-w-[1024px] flex-col gap-6 pb-8">
      <h1 ref={heading} tabIndex={-1} className="pt-2 text-[28px] leading-9 font-semibold tracking-[-.02em] text-ink outline-none">
        Applications
      </h1>

      {next ? (
        <DarkCard title={next.title} line={next.line} college={nextCollege}>
          {next.cta ? (
            <Button asChild className={FILLED}>
              <Link
                href={next.cta.href}
                onClick={next.cta.appId ? (e) => openHere(e, next.cta!.appId!, next.cta!.anchor) : undefined}
              >
                {next.cta.label}
              </Link>
            </Button>
          ) : null}
        </DarkCard>
      ) : null}

      {none ? (
        first ? (
          <DarkCard title={`Start ${first.name}`} line="Get its checklist and deadline" college={first}>
            <Button className={FILLED} loading={starting === first.collegeId} onClick={() => start(first.collegeId)}>
              Start application
            </Button>
          </DarkCard>
        ) : (
          <DarkCard title="Add your first college" line="Then start its application here">
            <Button asChild className={FILLED}>
              <Link href="/colleges/explore">Explore colleges</Link>
            </Button>
          </DarkCard>
        )
      ) : (
        <ul aria-label="Your applications" className={cn(CARD, "divide-y divide-line-subtle")}>
          {applications.map((app) => (
            <li key={app.id}>
              <Link
                href={`/applications/${app.id}`}
                onClick={(e) => openHere(e, app.id)}
                className="group/row flex min-h-[72px] items-center gap-3 px-4 py-3 no-underline outline-2 -outline-offset-2 outline-transparent transition-colors duration-(--t-press) hover:bg-surface-2 focus-visible:outline-ring active:bg-surface-3 md:gap-4 md:px-5"
              >
                <LogoTile name={app.name} slug={app.slug} />
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className={cn("text-[16px] leading-[22px] font-semibold break-words", app.row.tone === "passed" ? "text-ink-2" : "text-ink")}>{app.name}</span>
                  <span className={cn("text-[14px] leading-5 tabular-nums md:hidden", app.row.tone === "soon" ? "font-medium text-brand-deep" : "text-ink-muted")}>
                    {app.row.text.replace(/ (days?)\b/g, "\u00a0$1")}
                  </span>
                </span>
                <When row={app.row} className="max-md:hidden" />
                <span className="flex shrink-0 justify-end md:w-[76px]"><Progress app={app} /></span>
                <ChevronRight
                  aria-hidden="true"
                  className="size-5 shrink-0 text-line-strong transition-[color,transform] duration-(--t-move) ease-(--ease-app) group-hover/row:translate-x-0.5 group-hover/row:text-ink max-md:hidden"
                />
              </Link>
            </li>
          ))}
        </ul>
      )}

      {rest.length > 0 ? (
        <section aria-labelledby="start-title" className="mt-2 flex flex-col gap-3">
          <h2 id="start-title" className="text-[20px] leading-7 tracking-[-.01em] font-semibold text-ink">Start an application</h2>
          <ul className={cn(CARD, "divide-y divide-line-subtle")}>
            {rest.map((s) => (
              <li key={s.collegeId} className="flex items-center gap-3 px-4 py-3 md:gap-4 md:px-5">
                <LogoTile name={s.name} />
                <span className="min-w-0 flex-1 text-[16px] leading-[22px] font-medium break-words text-ink">{s.name}</span>
                <Button
                  variant="secondary"
                  className="shadow-none"
                  aria-label={`Start application for ${s.name}`}
                  loading={starting === s.collegeId}
                  onClick={() => start(s.collegeId)}
                >
                  Start
                </Button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {inPanel ? (
        <Sheet open={Boolean(shown)} onOpenChange={(o) => !o && close()} title={inPanel.name} bare>
          <ApplicationChecklist
            key={inPanel.id}
            panel
            app={inPanel}
            focusId={panel?.focusId}
            onDeleted={() => {
              close();
              router.refresh();
            }}
          />
        </Sheet>
      ) : null}
    </div>
  );
}
