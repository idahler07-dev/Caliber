"use client";

import Link from "next/link";
import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ApplicationChecklist, callApplications } from "@/components/applications/application-checklist";
import { Button } from "@/components/ui/button";
import { CRing } from "@/components/ui/c-ring";
import { CollegeLogo } from "@/components/ui/data";
import { Sheet } from "@/components/ui/overlays";
import { isSubmitted, type NextAction, type RowStatus } from "@/lib/admissions/tracker";
import { cn } from "@/lib/utils";
import type { ApplicationProp } from "@/server/application-view";

export type ApplicationRow = ApplicationProp & { row: RowStatus };
export type StartableProp = { collegeId: string; name: string };

const CARD = "overflow-hidden rounded-[20px] border border-line bg-surface";
const FILLED = "h-11 self-start bg-brand-deep px-6 text-white hover:bg-brand-deep hover:brightness-95 md:h-11";

function DarkCard({ label, title, line, children }: { label: string; title: string; line?: string; children?: React.ReactNode }) {
  return (
    <section aria-labelledby="next-title" className="on-night flex flex-col gap-4 rounded-[20px] bg-night p-5 text-on-night md:flex-row md:items-center md:justify-between md:p-6">
      <div className="min-w-0">
        <p className="text-[13px] font-medium text-on-night-muted">{label}</p>
        <h2 id="next-title" className="mt-1 text-[20px] leading-7 font-semibold text-balance text-on-night">{title}</h2>
        {line ? <p className="mt-1 text-[14px] text-on-night-muted tabular-nums">{line}</p> : null}
      </div>
      {children}
    </section>
  );
}

function Progress({ app }: { app: ApplicationRow }) {
  if (isSubmitted(app.status)) return <CRing done size={32} title="Submitted" />;
  const done = app.items.filter((i) => i.done).length;
  const total = app.items.length;
  return (
    <span className="flex items-center gap-2">
      <span aria-hidden="true" className="text-[13px] text-ink-2 tabular-nums">{done}/{total}</span>
      <CRing value={total ? done / total : 0} size={32} title={`${done} of ${total} steps done`} />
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

  const none = applications.length === 0;
  // with no applications yet, the first college is the one action and the rest wait below
  const first = none ? startable[0] : undefined;
  const rest = first ? startable.slice(1) : startable;

  return (
    <div className="mx-auto flex max-w-[1024px] flex-col gap-6 pb-12">
      <h1 ref={heading} tabIndex={-1} className="pt-2 text-[28px] leading-9 font-semibold tracking-[-.02em] text-ink outline-none">
        Applications
      </h1>

      {next ? (
        <DarkCard label="Next" title={next.title} line={next.line}>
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
          <DarkCard label="Next" title={`Start ${first.name}`} line="Get its checklist and deadline">
            <Button className={FILLED} loading={starting === first.collegeId} onClick={() => start(first.collegeId)}>
              Start application
            </Button>
          </DarkCard>
        ) : (
          <DarkCard label="Next" title="Add your first college" line="Then start its application here">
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
                className="flex min-h-[72px] items-center gap-3 px-4 py-3 no-underline outline-2 -outline-offset-2 outline-transparent transition-colors hover:bg-paper focus-visible:outline-ring md:px-5"
              >
                <CollegeLogo name={app.name} slug={app.slug} size={40} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-[16px] leading-6 font-semibold break-words text-ink">{app.name}</span>
                  <span
                    className={cn(
                      "text-[14px] leading-5 tabular-nums",
                      app.row.tone === "soon" ? "font-medium text-brand-deep" : app.row.tone === "passed" ? "font-medium text-ink" : "text-ink-muted",
                    )}
                  >
                    {app.row.text}
                  </span>
                </span>
                <span className="shrink-0"><Progress app={app} /></span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {rest.length > 0 ? (
        <section aria-labelledby="start-title" className="flex flex-col gap-3">
          <h2 id="start-title" className="text-[16px] font-semibold text-ink">Start an application</h2>
          <ul className={cn(CARD, "divide-y divide-line-subtle")}>
            {rest.map((s) => (
              <li key={s.collegeId} className="flex items-center gap-3 px-4 py-2.5 md:px-5">
                <CollegeLogo name={s.name} size={32} />
                <span className="min-w-0 flex-1 text-[14px] leading-5 font-medium break-words text-ink">{s.name}</span>
                <Button
                  variant="secondary"
                  className="md:h-9"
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
        <Sheet open={Boolean(shown)} onOpenChange={(o) => !o && close()} title={inPanel.name}>
          <ApplicationChecklist
            key={inPanel.id}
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
