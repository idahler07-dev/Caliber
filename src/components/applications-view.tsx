"use client";

import Link from "next/link";
import * as React from "react";
import { toast } from "sonner";
import { ApplicationChecklist, callApplications } from "@/components/applications/application-checklist";
import { Letter, Stamp, StepBar } from "@/components/applications/mail";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/overlays";
import { isSubmitted, type NextAction, type RowStatus } from "@/lib/admissions/tracker";
import { useRefresh } from "@/lib/use-refresh";
import { cn } from "@/lib/utils";
import type { ApplicationProp } from "@/server/application-view";

export type ApplicationRow = ApplicationProp & { row: RowStatus };
export type StartableProp = { collegeId: string; name: string };

type College = { name: string; slug?: string };

const PRIMARY = "h-12 px-7 text-[16px] max-md:w-full md:h-12";

/* The one thing to do now, beside the letter it is for. */
function Banner({ title, line, college, address, sent, big, children }: { title: string; line?: string; college?: College; address?: string; sent?: boolean; big?: boolean; children?: React.ReactNode }) {
  return (
    <section
      aria-labelledby="next-title"
      className={cn("relative flex flex-col overflow-hidden rounded-[20px] bg-tint-sand md:flex-row md:items-center", big ? "md:min-h-[480px]" : "md:min-h-[344px]")}
    >
      <div className="relative z-10 order-2 flex min-w-0 flex-1 flex-col items-start gap-6 p-5 md:order-1 md:p-10 md:pr-6">
        {/* fades when the next thing changes; the button stays put and keeps focus */}
        <div key={title + line} className="animate-[nav-label_var(--t-open)_var(--ease-app)]">
          <p className="text-[14px] leading-5 font-medium text-brand-deep">Next</p>
          <h2 id="next-title" className="mt-1 text-[28px] leading-[34px] font-semibold tracking-[-.02em] text-balance text-ink">{title}</h2>
          {line ? <p className="mt-2 text-[16px] leading-6 text-ink-2 tabular-nums">{line}</p> : null}
        </div>
        {children}
      </div>
      {/* the letter leans off the top of the banner on a phone and stands beside the words on a laptop */}
      <div className="order-1 h-[218px] shrink-0 md:order-2 md:h-auto md:w-[480px] md:self-stretch">
        <div className="flex h-full justify-center max-md:origin-bottom max-md:scale-[.6] max-md:items-end md:items-center md:pr-6">
          <Letter key={college?.name} college={college} line={address} sent={sent} className={cn("max-lg:md:-mx-10 max-lg:md:scale-[.8]", big && "lg:mr-8 lg:scale-[1.15]")} />
        </div>
      </div>
    </section>
  );
}

/* What matters now ("21 days") over its detail ("Regular, Jan 15"). */
function When({ row }: { row: RowStatus }) {
  const [a, b] = row.text.split(" \u00b7 ");
  const dated = b && !a.startsWith("Submitted") && /^(Deadline|Today|\d)/.test(b);
  const [top, under] = dated ? [b, a] : [a, b];
  return (
    <span className="flex min-w-0 flex-col tabular-nums">
      <span className={cn("text-[14px] leading-5 font-medium", row.tone === "soon" ? "text-brand-deep" : row.tone === "passed" ? "text-ink-muted" : "text-ink-2")}>{top}</span>
      {under ? <span className="text-[13px] leading-[18px] text-ink-muted">{under}</span> : null}
    </span>
  );
}

function LetterCard({ app, onOpen }: { app: ApplicationRow; onOpen: (e: React.MouseEvent<HTMLAnchorElement>) => void }) {
  const sent = isSubmitted(app.status);
  const done = app.items.filter((i) => i.done).length;
  const total = app.items.length;
  return (
    <Link
      href={`/applications/${app.id}`}
      onClick={onOpen}
      className="group/letter flex h-full flex-col gap-4 rounded-[20px] border border-line bg-surface p-4 no-underline outline-2 outline-offset-2 outline-transparent transition-[border-color,box-shadow,transform] duration-(--t-move) ease-(--ease-app) hover:border-line-strong hover:shadow-[0_10px_24px_-14px_rgb(25_24_22/.3)] focus-visible:outline-ring active:scale-[.985] active:duration-(--t-press) md:min-h-[196px] md:p-5"
    >
      <span className="flex flex-1 items-start justify-between gap-4">
        <span className="flex min-w-0 flex-col gap-1 self-stretch md:justify-between">
          <span className={cn("order-1 text-[16px] leading-[22px] font-semibold text-balance break-words md:order-2 md:text-[18px] md:leading-6 md:tracking-[-.01em]", app.row.tone === "passed" ? "text-ink-muted" : "text-ink")}>{app.name}</span>
          <span className="order-2 md:order-1"><When row={app.row} /></span>
        </span>
        <Stamp
          college={app}
          sent={sent}
          className={cn("transition-transform duration-(--t-move) ease-(--ease-app) group-hover/letter:rotate-3", app.row.tone === "passed" && "opacity-55 grayscale")}
        />
      </span>
      <span className="flex items-center gap-3">
        <StepBar done={done} total={total} sent={sent} title={sent ? "Submitted" : `${done} of ${total} steps done`} className="flex-1" />
        {sent ? null : <span aria-hidden="true" className="text-[13px] leading-[18px] font-medium text-ink-muted tabular-nums">{done}/{total}</span>}
      </span>
    </Link>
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
  const [panel, setPanel] = React.useState<{ id: string; focusId: string | null } | null>(null);
  // busy until the new letter is on the page, not only until it is saved
  const [refresh, busy] = useRefresh();
  const [asked, setAsked] = React.useState<string | null>(null);
  const starting = busy ? asked : null;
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

  function start(collegeId: string) {
    setAsked(collegeId);
    refresh(async () => {
      const ok = await callApplications("POST", { collegeId });
      if (!ok) toast.error("Could not start that application.");
      return ok;
    });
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
        <Banner title={next.title} line={next.line} college={nextCollege} address={nextCollege?.round ?? undefined} sent={nextCollege ? isSubmitted(nextCollege.status) : false}>
          {next.cta ? (
            <Button asChild className={PRIMARY}>
              <Link
                href={next.cta.href}
                onClick={next.cta.appId ? (e) => openHere(e, next.cta!.appId!, next.cta!.anchor) : undefined}
              >
                {next.cta.label}
              </Link>
            </Button>
          ) : null}
        </Banner>
      ) : null}

      {none ? (
        first ? (
          <Banner big title={`Start ${first.name}`} line="Get its checklist and deadline" college={first}>
            <Button className={PRIMARY} loading={starting === first.collegeId} onClick={() => start(first.collegeId)}>
              Start application
            </Button>
          </Banner>
        ) : (
          <Banner big title="Add your first college" line="Then start its application here">
            <Button asChild className={PRIMARY}>
              <Link href="/colleges/explore">Explore colleges</Link>
            </Button>
          </Banner>
        )
      ) : (
        <ul aria-label="Your applications" className="grid gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-3">
          {applications.map((app) => (
            <li key={app.id}>
              <LetterCard app={app} onOpen={(e) => openHere(e, app.id)} />
            </li>
          ))}
        </ul>
      )}

      {rest.length > 0 ? (
        <section aria-labelledby="start-title" className="mt-4 flex flex-col gap-4">
          <h2 id="start-title" className="text-[20px] leading-7 tracking-[-.01em] font-semibold text-ink">Start an application</h2>
          <ul className="grid gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-3">
            {rest.map((s) => (
              <li key={s.collegeId} className="flex items-center justify-between gap-4 rounded-[20px] bg-surface-2 p-4 md:p-5">
                <span className="flex min-w-0 flex-col items-start gap-3 self-stretch md:justify-between">
                  <span className="text-[16px] leading-[22px] font-semibold text-balance break-words text-ink">{s.name}</span>
                  <Button
                    variant="secondary"
                    className="shadow-none"
                    aria-label={`Start application for ${s.name}`}
                    loading={starting === s.collegeId}
                    onClick={() => start(s.collegeId)}
                  >
                    Start
                  </Button>
                </span>
                <Stamp college={s} />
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
              refresh();
            }}
          />
        </Sheet>
      ) : null}
    </div>
  );
}
