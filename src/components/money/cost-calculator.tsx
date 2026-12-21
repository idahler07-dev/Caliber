"use client";

/*
 * Money & international aid (Dec 19 overhaul, Pass 2).
 * - One family budget, saved to the profile (the same number Profile shows),
 *   typed as "$20,000" with "/ yr" beside it. Saves a moment after typing.
 * - Laptop: one dense comparison table. Phone: full-width rows on hairlines.
 * - "Est. you pay" turns orange when it is over the budget and green when it
 *   fits. CSS Profile and ISFAA are neutral stone tags.
 * - Crowd-reported awards show only once 5 students have reported (and then
 *   as one line); sharing an award is one quiet link under the table.
 */
import * as React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/overlays";
import { ExternalLink } from "@/components/ui/icons";
import { CollegeLogo } from "@/components/ui/data";
import { SelectSheet } from "@/components/ui/SelectSheet";
import { formatBudget, parseUsd } from "@/lib/budget";
import { formatUsd } from "@/lib/money";
import { cn } from "@/lib/utils";

export type MoneyRow = {
  id: string;
  name: string;
  policy: string;
  givesIntlAid: boolean;
  meetsFullNeedIntl: boolean;
  costOfAttendance: number | null;
  avgIntlAwardUsd: number | null;
  isfaa: boolean;
  css: boolean;
  netPriceCalcUrl: string | null;
  /** Crowd-reported median award, only when at least 5 students reported. */
  reported?: { median: number; count: number } | null;
};

const POLICY: Record<string, string> = {
  NEED_BLIND: "Need-blind",
  NEED_AWARE: "Need-aware",
  LIMITED: "Limited aid",
  NONE: "No need aid",
  UNKNOWN: "Not confirmed",
};

function youPayOf(r: MoneyRow): { coa: number | null; award: number; pay: number | null } {
  const coa = r.costOfAttendance != null && r.costOfAttendance > 0 ? r.costOfAttendance : null;
  const award = coa && r.givesIntlAid && r.avgIntlAwardUsd ? Math.min(coa, r.avgIntlAwardUsd) : 0;
  return { coa, award, pay: coa != null ? Math.max(0, coa - award) : null };
}

function Tag({ children }: { children: React.ReactNode }) {
  return <span className="inline-flex h-[22px] items-center rounded-[6px] bg-tile px-1.5 text-xs font-medium whitespace-nowrap text-ink-2">{children}</span>;
}

export function CostCalculator({ rows, initialBudgetUsd }: { rows: MoneyRow[]; initialBudgetUsd: number | null }) {
  const [text, setText] = React.useState(formatBudget(initialBudgetUsd));
  const [saved, setSaved] = React.useState<"idle" | "saving" | "saved">("idle");
  const budget = parseUsd(text);
  const lastSaved = React.useRef(initialBudgetUsd);

  // Save a moment after typing stops, to the same profile field Profile edits.
  React.useEffect(() => {
    if (budget === lastSaved.current) return;
    const t = window.setTimeout(async () => {
      setSaved("saving");
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section: "budget", budgetUsd: budget }),
      }).catch(() => null);
      if (res?.ok) {
        lastSaved.current = budget;
        setSaved("saved");
      } else {
        setSaved("idle");
        toast.error("Couldn't save your budget. Try again.");
      }
    }, 700);
    return () => window.clearTimeout(t);
  }, [budget]);

  const fits = (pay: number | null) => (budget == null || pay == null ? null : pay <= budget);
  const pays = rows.map((r) => youPayOf(r).pay).filter((n): n is number => n != null);
  const lowest = pays.length ? Math.min(...pays) : null;
  const within = budget != null ? pays.filter((p) => p <= budget).length : null;

  return (
    <div className="space-y-5">
      {/* Budget + summary on one strip */}
      <section className="grid gap-4 rounded-[12px] border border-line bg-white p-5 max-md:-mx-4 max-md:rounded-none max-md:border-x-0 max-md:px-4 md:grid-cols-[minmax(0,320px)_1fr] md:items-end">
        <div>
          <label htmlFor="budget" className="text-[13px] font-medium text-ink-2">
            Family budget
          </label>
          <div className="mt-1.5 flex h-11 items-center rounded-[8px] bg-white shadow-[inset_0_0_0_1px_var(--border-default)] focus-within:shadow-[inset_0_0_0_1.5px_var(--ink)]">
            <input
              id="budget"
              inputMode="numeric"
              autoComplete="off"
              value={text}
              onChange={(e) => setText(e.target.value.replace(/[^0-9$,]/g, "").slice(0, 11))}
              onBlur={() => setText(formatBudget(parseUsd(text)))}
              placeholder="$20,000"
              className="num h-full min-w-0 flex-1 bg-transparent px-3 text-base font-semibold text-ink outline-none placeholder:font-normal placeholder:text-dis"
            />
            <span className="pr-3 text-sm text-muted-foreground">/ yr</span>
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground" aria-live="polite">
            {saved === "saving" ? "Saving…" : saved === "saved" ? "Saved to your profile. Parents never see it." : "Saved to your profile. Parents never see it."}
          </p>
        </div>
        <dl className="grid grid-cols-2 gap-4 md:border-l md:border-line md:pl-6">
          <div>
            <dt className="text-[13px] text-muted-foreground">Lowest est. cost</dt>
            <dd className="num mt-0.5 text-[22px] leading-7 font-semibold tracking-[-.02em] text-ink">{lowest != null ? formatUsd(lowest) : "—"}</dd>
          </div>
          <div>
            <dt className="text-[13px] text-muted-foreground">Within budget</dt>
            <dd className="num mt-0.5 text-[22px] leading-7 font-semibold tracking-[-.02em] text-ink">
              {within != null ? `${within} of ${rows.length}` : "—"}
            </dd>
          </div>
        </dl>
      </section>

      {/* Laptop: the comparison table */}
      <div role="table" aria-label="Costs and aid" className="hidden overflow-hidden rounded-[12px] border border-line bg-white lg:block" data-testid="money-rows">
        <div role="row" className="grid h-9 grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_96px_104px_112px_52px] items-center gap-4 border-b border-line bg-tile px-4 text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">
          <span role="columnheader">College</span>
          <span role="columnheader">Aid policy</span>
          <span role="columnheader">Forms</span>
          <span role="columnheader" className="text-right">COA</span>
          <span role="columnheader" className="text-right">Avg intl aid</span>
          <span role="columnheader" className="text-right">Est. you pay</span>
          <span role="columnheader" className="text-right">NPC</span>
        </div>
        {rows.map((r) => {
          const { coa, award, pay } = youPayOf(r);
          const ok = fits(pay);
          return (
            <div role="row" key={r.id} className="grid min-h-14 grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_96px_104px_112px_52px] items-center gap-4 border-b border-line-subtle px-4 py-2.5 last:border-b-0">
              <div role="cell" className="flex min-w-0 items-center gap-3">
                {/* The college's crest, as on every other list of colleges */}
                <CollegeLogo name={r.name} size={32} />
                <div className="min-w-0">
                  <div className="t-row text-ink">{r.name}</div>
                  {r.reported ? (
                    <div className="num text-xs text-muted-foreground">Reported awards: about {formatUsd(r.reported.median)} ({r.reported.count})</div>
                  ) : null}
                </div>
              </div>
              <div role="cell" className="text-[13px] leading-tight text-ink-2">
                {POLICY[r.policy] ?? POLICY.UNKNOWN}
                {r.meetsFullNeedIntl ? <span className="block text-muted-foreground">Full need</span> : null}
              </div>
              <div role="cell" className="flex flex-wrap gap-1">
                {r.css ? <Tag>CSS Profile</Tag> : null}
                {r.isfaa ? <Tag>ISFAA</Tag> : null}
                {!r.css && !r.isfaa ? <span className="text-[13px] text-dis">—</span> : null}
              </div>
              <div role="cell" className="num text-right text-sm text-ink">{coa != null ? formatUsd(coa) : "—"}</div>
              <div role="cell" className="num text-right text-sm text-ink-2">{award ? formatUsd(award) : "—"}</div>
              <div role="cell" data-testid="gap" className={cn("num text-right text-sm font-semibold", ok === true ? "text-pass" : ok === false ? "text-accent-brand-hover" : "text-ink")}>
                {pay != null ? formatUsd(pay) : "—"}
              </div>
              <div role="cell" className="text-right">
                {r.netPriceCalcUrl ? (
                  <a href={r.netPriceCalcUrl} target="_blank" rel="noopener noreferrer" aria-label={`${r.name} net price calculator`} className="hitbox-44 inline-grid size-8 place-items-center rounded-[8px] text-ink-muted hover:bg-soft hover:text-ink">
                    <ExternalLink className="size-4" aria-hidden="true" />
                  </a>
                ) : (
                  <span className="text-[13px] text-dis">—</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Phone and tablet: full-width rows */}
      <ul className="-mx-4 border-y border-line bg-white md:mx-0 md:rounded-[12px] md:border lg:hidden">
        {rows.map((r) => {
          const { coa, award, pay } = youPayOf(r);
          const ok = fits(pay);
          return (
            <li key={r.id} className="border-b border-line-subtle px-4 py-3.5 last:border-b-0">
              <div className="flex items-start justify-between gap-3">
                <span className="flex min-w-0 items-center gap-2.5">
                  <CollegeLogo name={r.name} size={28} />
                  <span className="t-row text-ink">{r.name}</span>
                </span>
                <span className={cn("num shrink-0 text-[15px] font-semibold", ok === true ? "text-pass" : ok === false ? "text-accent-brand-hover" : "text-ink")}>
                  {pay != null ? `${formatUsd(pay)}/yr` : "—"}
                </span>
              </div>
              <p className="num mt-1 text-[13px] text-muted-foreground">
                {[POLICY[r.policy] ?? POLICY.UNKNOWN, r.meetsFullNeedIntl ? "Full need" : null, coa != null ? `${formatUsd(coa)} COA` : null, award ? `${formatUsd(award)} avg aid` : null].filter(Boolean).join(" · ")}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-1">
                {r.css ? <Tag>CSS Profile</Tag> : null}
                {r.isfaa ? <Tag>ISFAA</Tag> : null}
                {r.netPriceCalcUrl ? (
                  <a href={r.netPriceCalcUrl} target="_blank" rel="noopener noreferrer" className="ml-auto inline-flex h-8 items-center gap-1 text-[13px] font-medium text-ink no-underline">
                    Net price calculator
                    <ExternalLink className="size-3.5" aria-hidden="true" />
                  </a>
                ) : null}
              </div>
              {r.reported ? <p className="num mt-1 text-xs text-muted-foreground">Reported awards: about {formatUsd(r.reported.median)} ({r.reported.count})</p> : null}
            </li>
          );
        })}
      </ul>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-[72ch] text-xs text-muted-foreground">
          Est. you pay is the cost of attendance minus the college&apos;s average international award, where it gives one. An average award is not your award: run each college&apos;s net price calculator before you decide.
        </p>
        <ShareAward colleges={rows.map((r) => ({ value: r.id, label: r.name }))} />
      </div>
    </div>
  );
}

/* One quiet link for anonymous award reports, instead of a form on every card. */
function ShareAward({ colleges }: { colleges: { value: string; label: string }[] }) {
  const [open, setOpen] = React.useState(false);
  const [collegeId, setCollegeId] = React.useState(colleges[0]?.value ?? "");
  const [year, setYear] = React.useState(String(new Date().getFullYear()));
  const [award, setAward] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  async function share() {
    setBusy(true);
    const r = await fetch("/api/aid-outcomes", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ collegeId, cohortYear: Number(year), awardUsd: parseUsd(award) ?? 0 }),
    }).catch(() => null);
    setBusy(false);
    if (!r?.ok) return void toast.error("Couldn't share. Check the numbers.");
    setOpen(false);
    setAward("");
    toast.success("Thank you. Your report is anonymous.");
  }

  if (!colleges.length) return null;
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="cursor-pointer text-[13px] font-medium text-ink underline decoration-ink/25 underline-offset-4 hover:decoration-ink">
        Share an award anonymously
      </button>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Share an award anonymously"
        description="We store only the college, the year and the amount: no name or account, so it can't be traced or removed later. Awards show once 5 students have reported."
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={share} disabled={!parseUsd(award) || busy}>Share</Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <div>
            <span className="mb-1.5 block text-[13px] font-medium text-ink-2">College</span>
            <SelectSheet label="College" value={collegeId} options={colleges} onChange={setCollegeId} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="text-[13px] font-medium text-ink-2">
              Year applied
              <input inputMode="numeric" value={year} onChange={(e) => setYear(e.target.value.replace(/\D/g, "").slice(0, 4))} className="num mt-1.5 h-10 w-full rounded-[8px] px-3 text-base text-ink shadow-[inset_0_0_0_1px_var(--border-default)] outline-none focus:shadow-[inset_0_0_0_1.5px_var(--ink)] md:text-sm" />
            </label>
            <label className="text-[13px] font-medium text-ink-2">
              Yearly award (USD)
              <input inputMode="numeric" value={award} onChange={(e) => setAward(e.target.value)} onBlur={() => setAward(formatBudget(parseUsd(award)))} placeholder="$40,000" className="num mt-1.5 h-10 w-full rounded-[8px] px-3 text-base text-ink shadow-[inset_0_0_0_1px_var(--border-default)] outline-none placeholder:text-dis focus:shadow-[inset_0_0_0_1.5px_var(--ink)] md:text-sm" />
            </label>
          </div>
        </div>
      </Dialog>
    </>
  );
}
