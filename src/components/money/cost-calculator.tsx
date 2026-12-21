"use client";

/*
 * Money & aid (design/MONEY-AID-PLAN.md, round 2, Dec 21: "clear at a glance").
 * - One answer on top, in words: which college costs you the least, and how many
 *   fit your budget. The budget field sits right beside it.
 * - Then every college, cheapest first, with one big number: what you'd pay a
 *   year after the college's average aid for international students. Under the
 *   name, the sum in plain words: cost minus aid.
 * - One plain bar per college: what you'd pay, green when it fits your budget,
 *   orange when it doesn't.
 * - Links kept: the college's net price calculator, College Board's CSS Profile
 *   page, and an ISFAA tag (each college's own form).
 */
import * as React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/overlays";
import { ExternalLink } from "@/components/ui/icons";
import { CollegeLogo } from "@/components/ui/data";
import { SelectSheet } from "@/components/ui/SelectSheet";
import { formatBudget, parseUsd } from "@/lib/budget";
import { formatUsd, pct, sortByMoney, yearlyCost } from "@/lib/money";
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
  /** The college's own note on its aid forms or terms, e.g. "Uses its own form instead of CSS Profile". */
  aidNote?: string | null;
  /** Crowd-reported median award, only when at least 5 students reported. */
  reported?: { median: number; count: number } | null;
};

/** College Board's own CSS Profile page for international students. */
export const CSS_PROFILE_URL = "https://cssprofile.collegeboard.org/international-students";

/* The sum under each name, in plain words. */
function sumLine(r: MoneyRow) {
  const { cost, aid } = yearlyCost(r);
  if (cost == null) return <>Cost not published yet</>;
  if (aid > 0)
    return (
      <>
        <span className="num">{formatUsd(cost)}</span> cost <span aria-hidden="true">−</span>
        <span className="sr-only">minus</span> <span className="num text-ok-ink">{formatUsd(aid)}</span> avg aid
      </>
    );
  return (
    <>
      <span className="num">{formatUsd(cost)}</span> cost · {r.givesIntlAid ? "aid amount not published" : "no aid for international students"}
    </>
  );
}

function Links({ r }: { r: MoneyRow }) {
  const link = "inline-flex items-center gap-1 text-[13px] font-medium text-ink-2 underline decoration-line-strong underline-offset-[3px] hover:text-ink hover:decoration-ink";
  if (!r.netPriceCalcUrl && !r.css && !r.isfaa) return null;
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
      {r.netPriceCalcUrl ? (
        <a href={r.netPriceCalcUrl} target="_blank" rel="noopener noreferrer" aria-label={`${r.name} net price calculator (opens the college's site)`} className={link}>
          Net price calculator
          <ExternalLink className="size-3.5 text-ink-muted" aria-hidden="true" />
        </a>
      ) : null}
      {r.css ? (
        <a href={CSS_PROFILE_URL} target="_blank" rel="noopener noreferrer" aria-label={`CSS Profile for ${r.name} (opens College Board)`} className={link}>
          CSS Profile
          <ExternalLink className="size-3.5 text-ink-muted" aria-hidden="true" />
        </a>
      ) : null}
      {r.isfaa ? (
        <span title="The college's own aid form, on its financial aid site" className="text-[13px] font-medium text-ink-muted">
          ISFAA form
        </span>
      ) : null}
    </div>
  );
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

  const sorted = React.useMemo(() => sortByMoney(rows, "pay"), [rows]);
  const priced = sorted.filter((r) => yearlyCost(r).pay != null);
  const cheapest = priced[0] ?? null;
  const cheapestPay = cheapest ? (yearlyCost(cheapest).pay ?? 0) : null;
  const within = budget != null ? priced.filter((r) => (yearlyCost(r).pay ?? 0) <= budget).length : null;
  const top = Math.max(1, ...priced.map((r) => yearlyCost(r).pay ?? 0), budget ?? 0);

  return (
    <div className="space-y-6">
      {/* The answer, in words, with the budget beside it */}
      <section aria-label="Summary" data-testid="money-answer" className="grid gap-5 rounded-[16px] border border-line bg-surface p-5 max-sm:p-4 md:grid-cols-[minmax(0,1fr)_260px] md:items-center">
        <div className="min-w-0">
          {cheapest && cheapestPay != null ? (
            <p className="text-[20px] leading-7 font-semibold tracking-[-0.015em] text-balance text-ink max-sm:text-[18px] max-sm:leading-[26px]">
              {cheapest.name} costs you the least: about <span className="num">{formatUsd(cheapestPay)}</span> a year.
            </p>
          ) : (
            <p className="text-[18px] leading-[26px] font-semibold text-ink">None of your colleges has published its cost yet.</p>
          )}
          <p className="mt-1.5 text-[15px] leading-[22px] text-ink-2">
            {within != null ? (
              <>
                <span className={cn("font-semibold", within > 0 ? "text-ok-ink" : "text-brand-deep")}>
                  {within} of {priced.length}
                </span>{" "}
                {priced.length === 1 ? "college fits" : "colleges fit"} your budget of <span className="num">{formatUsd(budget ?? 0)}</span> a year.
              </>
            ) : (
              <>Add your yearly budget to see which colleges you can afford.</>
            )}
          </p>
        </div>
        <div>
          <label htmlFor="budget" className="text-[13px] font-medium text-ink-2">
            Your budget per year
          </label>
          <div className="mt-1.5 flex h-11 items-center rounded-[10px] bg-surface shadow-[inset_0_0_0_1px_var(--line-strong)] focus-within:shadow-[inset_0_0_0_1.5px_var(--action)]">
            <input
              id="budget"
              inputMode="numeric"
              autoComplete="off"
              value={text}
              onChange={(e) => setText(e.target.value.replace(/[^0-9$,]/g, "").slice(0, 11))}
              onBlur={() => setText(formatBudget(parseUsd(text)))}
              placeholder="$20,000"
              className="num h-full min-w-0 flex-1 bg-transparent px-3 text-base font-semibold text-ink outline-none placeholder:font-normal placeholder:text-ink-faint"
            />
          </div>
          <p className="mt-1.5 text-xs text-ink-muted" aria-live="polite">
            {saved === "saving" ? "Saving…" : "Saved to your profile. Parents never see it."}
          </p>
        </div>
      </section>

      {/* Every college, cheapest first, one number each */}
      <section aria-labelledby="money-list-title">
        <h2 id="money-list-title" className="mb-3 text-[15px] font-semibold text-ink">
          What you&apos;d pay each year, cheapest first
        </h2>
        <ol className="overflow-hidden rounded-[16px] border border-line bg-surface" data-testid="money-rows">
          {sorted.map((r, i) => {
            const { cost, pay } = yearlyCost(r);
            const ok = budget == null || pay == null ? null : pay <= budget;
            return (
              <li key={r.id} data-testid="money-row" className="border-b border-line-subtle px-5 py-4 last:border-b-0 max-sm:px-4">
                <div className="flex items-start gap-3">
                  <span className="num mt-2 w-5 shrink-0 text-center text-[13px] font-semibold text-ink-muted max-[359px]:hidden">{cost != null ? i + 1 : "–"}</span>
                  <CollegeLogo name={r.name} size={36} />
                  <div className="min-w-0 flex-1">
                    <div className="text-[15px] leading-5 font-medium text-ink">{r.name}</div>
                    <div className="mt-0.5 text-[13px] leading-[18px] text-ink-muted">{sumLine(r)}</div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className={cn("num text-[20px] leading-7 font-semibold tracking-[-0.01em]", ok === true ? "text-ok-ink" : ok === false ? "text-brand-deep" : "text-ink")}>
                      {pay != null ? formatUsd(pay) : "—"}
                    </div>
                    <div className="text-[12px] leading-4 text-ink-muted">
                      {pay == null ? "unknown" : ok === true ? "a year · fits" : ok === false ? `a year · ${formatUsd(pay - (budget ?? 0))} over` : "a year"}
                    </div>
                  </div>
                </div>
                {pay != null ? (
                  <div aria-hidden="true" className="mt-3 ml-12 h-2 rounded-full bg-surface-2 min-[360px]:ml-[68px]">
                    <div
                      className={cn("h-full rounded-full", ok === true ? "bg-ok" : ok === false ? "bg-brand" : "bg-action")}
                      style={{ width: `${Math.max(2, pct(pay, top))}%` }}
                    />
                  </div>
                ) : null}
                {r.aidNote || r.reported || r.netPriceCalcUrl || r.css || r.isfaa ? (
                  <div className="mt-3 ml-12 space-y-1.5 min-[360px]:ml-[68px]">
                    {r.aidNote ? <p className="text-[12.5px] leading-[18px] text-ink-muted">{r.aidNote}</p> : null}
                    {r.reported ? <p className="num text-[12.5px] text-ink-muted">Students report about {formatUsd(r.reported.median)} in aid ({r.reported.count} reports)</p> : null}
                    <Links r={r} />
                  </div>
                ) : null}
              </li>
            );
          })}
        </ol>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-[64ch] text-[12.5px] leading-[18px] text-ink-muted">
          What you&apos;d pay is the cost minus the college&apos;s average aid for international students. Your own aid can differ, so check each net price calculator.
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
