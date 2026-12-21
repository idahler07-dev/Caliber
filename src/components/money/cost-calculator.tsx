"use client";

/*
 * Money & aid (design/MONEY-AID-PLAN.md, Dec 21).
 * - One family budget, saved to the profile (the same number Profile shows).
 * - Every college on one shared scale: a cost bar whose green part is the
 *   college's average international aid and whose graphite part is what you'd
 *   pay, with a dashed budget line through every bar.
 * - The numbers read as a receipt: Cost, minus Avg aid, Est. you pay.
 * - Sort by list order, lowest payment or most aid.
 * - Links kept: each college's net price calculator, the official CSS Profile
 *   site, and an ISFAA tag (each college's own form).
 * - 1280 and up: a table. Under 1280: cards (two across from 768).
 */
import * as React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/overlays";
import { ExternalLink } from "@/components/ui/icons";
import { CollegeLogo } from "@/components/ui/data";
import { SelectSheet } from "@/components/ui/SelectSheet";
import { formatBudget, parseUsd } from "@/lib/budget";
import { formatUsd, moneyScale, pct, sortByMoney, yearlyCost, type MoneySort } from "@/lib/money";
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

const POLICY: Record<string, string> = {
  NEED_BLIND: "Need-blind",
  NEED_AWARE: "Need-aware",
  LIMITED: "Limited aid",
  NONE: "No need aid",
  UNKNOWN: "Aid not confirmed",
};

const SORTS: { id: MoneySort; label: string }[] = [
  { id: "list", label: "My order" },
  { id: "pay", label: "Lowest payment" },
  { id: "aid", label: "Most aid" },
];

function policyLine(r: MoneyRow) {
  return [POLICY[r.policy] ?? POLICY.UNKNOWN, r.meetsFullNeedIntl ? "meets full need" : null].filter(Boolean).join(", ");
}

/* The cost bar: aid in green from the left, what you'd pay in graphite, on the shared scale. */
function CostBar({ r, scale, budget, className }: { r: MoneyRow; scale: number; budget: number | null; className?: string }) {
  const { cost, aid, pay } = yearlyCost(r);
  const label =
    cost == null
      ? `${r.name}: cost not published`
      : `${r.name}: cost ${formatUsd(cost)}, average aid ${formatUsd(aid)}, estimated payment ${formatUsd(pay ?? cost)}`;
  return (
    <div role="img" aria-label={label} className={cn("relative h-3", className)}>
      <div className="absolute inset-0 rounded-full bg-surface-2" />
      {cost != null ? (
        <div className="absolute inset-y-0 left-0 flex overflow-hidden rounded-full" style={{ width: `${pct(cost, scale)}%` }}>
          {aid > 0 ? <span className="h-full bg-ok" style={{ width: `${(aid / cost) * 100}%` }} /> : null}
          <span className="h-full flex-1 bg-action" />
        </div>
      ) : null}
      {budget != null && budget > 0 ? (
        <span
          aria-hidden="true"
          className="absolute -top-1 -bottom-1 w-0 border-l-[1.5px] border-dashed border-brand-deep"
          style={{ left: `${pct(budget, scale)}%` }}
        />
      ) : null}
    </div>
  );
}

function PayFigure({ pay, ok, className }: { pay: number | null; ok: boolean | null; className?: string }) {
  return (
    <span className={cn("num font-semibold", ok === true ? "text-ok-ink" : ok === false ? "text-brand-deep" : "text-ink", className)}>
      {pay != null ? formatUsd(pay) : "—"}
    </span>
  );
}

function Segmented<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (v: T) => void; options: { id: T; label: string }[] }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-full bg-surface-2 p-1">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          onClick={() => onChange(o.id)}
          className={cn(
            "h-8 cursor-pointer rounded-full px-3 text-[13px] font-medium whitespace-nowrap transition-colors duration-150 max-[359px]:px-2.5",
            value === o.id ? "bg-surface text-ink shadow-[0_0_0_1px_var(--line),var(--shadow-xs)]" : "text-ink-2 hover:text-ink",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* Value over a small label, as OnePrep's college rows. */
function Stat({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("min-w-0", className)}>
      <div className="num text-[15px] leading-5 font-medium text-ink">{children}</div>
      <div className="mt-0.5 text-[12px] leading-4 text-ink-muted">{label}</div>
    </div>
  );
}

/* Within budget or how far over, like a list's Reach / Match badge. */
function BudgetBadge({ pay, budget }: { pay: number | null; budget: number | null }) {
  if (pay == null || budget == null) return null;
  const over = pay - budget;
  return over <= 0 ? (
    <span className="inline-flex h-[22px] items-center rounded-full bg-ok-bg px-2 text-[12px] font-medium whitespace-nowrap text-ok-ink">Within budget</span>
  ) : (
    <span className="num inline-flex h-[22px] items-center rounded-full bg-brand-tint px-2 text-[12px] font-medium whitespace-nowrap text-brand-deep">{formatUsd(over)} over</span>
  );
}

function FormLinks({ r, phone }: { r: MoneyRow; phone?: boolean }) {
  const link =
    "inline-flex h-8 items-center gap-1 rounded-full border border-line bg-surface px-2.5 text-[12.5px] font-medium whitespace-nowrap text-ink no-underline hover:border-line-strong hover:bg-surface-2";
  return (
    <div className={cn("flex flex-wrap items-center gap-1.5", !phone && "justify-end")}>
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
        <span title="The college's own aid form, on its financial aid site" className="inline-flex h-8 items-center rounded-full bg-surface-2 px-2.5 text-[12.5px] font-medium whitespace-nowrap text-ink-2">
          ISFAA
        </span>
      ) : null}
    </div>
  );
}

export function CostCalculator({ rows, initialBudgetUsd }: { rows: MoneyRow[]; initialBudgetUsd: number | null }) {
  const [text, setText] = React.useState(formatBudget(initialBudgetUsd));
  const [saved, setSaved] = React.useState<"idle" | "saving" | "saved">("idle");
  const [sort, setSort] = React.useState<MoneySort>("list");
  const [years, setYears] = React.useState<1 | 4>(1);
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
  const sorted = React.useMemo(() => sortByMoney(rows, sort), [rows, sort]);
  const scale = moneyScale(rows, budget);
  const priced = rows.map((r) => ({ r, y: yearlyCost(r) })).filter((x) => x.y.pay != null);
  const cheapest = priced.length ? priced.reduce((a, b) => ((b.y.pay ?? 0) < (a.y.pay ?? 0) ? b : a)) : null;
  const mostAid = priced.length ? priced.reduce((a, b) => (b.y.aid > a.y.aid ? b : a)) : null;
  const within = budget != null ? priced.filter((x) => (x.y.pay ?? 0) <= budget).length : null;

  return (
    <div className="space-y-5">
      {/* Budget and the three facts that answer "can we afford it?" */}
      <section className="grid gap-5 rounded-[16px] border border-line bg-surface p-5 max-sm:p-4 lg:grid-cols-[minmax(0,300px)_1fr] lg:items-end">
        <div>
          <label htmlFor="budget" className="text-[13px] font-medium text-ink-2">
            Family budget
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
            <span className="pr-3 text-sm text-ink-muted">per year</span>
          </div>
          <p className="mt-1.5 text-xs text-ink-muted" aria-live="polite">
            {saved === "saving" ? "Saving…" : "Saved to your profile. Parents never see it."}
          </p>
        </div>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-3 lg:border-l lg:border-line-subtle lg:pl-6">
          <div className="min-w-0">
            <dt className="text-[13px] text-ink-muted">Lowest est. payment</dt>
            <dd className="num mt-0.5 text-[22px] leading-7 font-semibold tracking-[-.02em] text-ink">{cheapest ? formatUsd(cheapest.y.pay ?? 0) : "—"}</dd>
            {cheapest ? <dd className="truncate text-[12px] text-ink-muted">{cheapest.r.name}</dd> : null}
          </div>
          <div className="min-w-0">
            <dt className="text-[13px] text-ink-muted">Within budget</dt>
            <dd className="num mt-0.5 text-[22px] leading-7 font-semibold tracking-[-.02em] text-ink">{within != null ? `${within} of ${rows.length}` : "—"}</dd>
            {within == null ? <dd className="text-[12px] text-ink-muted">Add a budget</dd> : null}
          </div>
          <div className="min-w-0 max-sm:col-span-2">
            <dt className="text-[13px] text-ink-muted">Most avg aid</dt>
            <dd className="num mt-0.5 text-[22px] leading-7 font-semibold tracking-[-.02em] text-ok-ink">{mostAid && mostAid.y.aid > 0 ? formatUsd(mostAid.y.aid) : "—"}</dd>
            {mostAid && mostAid.y.aid > 0 ? <dd className="truncate text-[12px] text-ink-muted">{mostAid.r.name}</dd> : null}
          </div>
        </dl>
      </section>

      {/* Sort, per year or four years, and the bar key */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-3">
        <Segmented label="Sort colleges" value={sort} onChange={setSort} options={SORTS} />
        <Segmented
          label="Show amounts"
          value={years === 1 ? "1" : "4"}
          onChange={(v) => setYears(v === "4" ? 4 : 1)}
          options={[
            { id: "1", label: "Per year" },
            { id: "4", label: "4 years" },
          ]}
        />
        <ul aria-label="Bar key" className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] text-ink-2 xl:ml-auto">
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-2.5 rounded-full bg-ok" />
            Avg aid
          </li>
          <li className="flex items-center gap-1.5">
            <span aria-hidden="true" className="size-2.5 rounded-full bg-action" />
            You pay
          </li>
          {budget != null ? (
            <li className="flex items-center gap-1.5">
              <span aria-hidden="true" className="h-3 w-0 border-l-[1.5px] border-dashed border-brand-deep" />
              Budget
            </li>
          ) : null}
        </ul>
      </div>

      {/* 1280 and up: one row card per college, every bar on the same scale */}
      <ul aria-label="Costs and aid" className="hidden space-y-2 xl:block" data-testid="money-rows">
        {sorted.map((r) => {
          const { cost, aid, pay } = yearlyCost(r);
          return (
            <li
              key={r.id}
              data-testid="money-row"
              className="grid grid-cols-[minmax(200px,1.15fr)_minmax(150px,1fr)_minmax(300px,auto)_minmax(150px,auto)] items-center gap-6 rounded-[14px] border border-line bg-surface px-5 py-4 transition-colors duration-150 hover:border-line-strong"
            >
              <div className="flex min-w-0 items-center gap-3">
                <CollegeLogo name={r.name} size={36} />
                <div className="min-w-0">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="truncate text-[15px] leading-5 font-medium text-ink">{r.name}</span>
                    <BudgetBadge pay={pay == null ? null : pay * years} budget={budget == null ? null : budget * years} />
                  </div>
                  <div className="truncate text-[12.5px] leading-[18px] text-ink-muted">{policyLine(r)}</div>
                  {r.aidNote ? (
                    <div title={r.aidNote} className="truncate text-[12px] leading-4 text-ink-muted">
                      {r.aidNote}
                    </div>
                  ) : null}
                  {r.reported ? <div className="num truncate text-[12px] leading-4 text-ink-muted">Students report about {formatUsd(r.reported.median)} ({r.reported.count})</div> : null}
                </div>
              </div>
              <CostBar r={r} scale={scale} budget={budget} />
              <div className="grid grid-cols-3 gap-5 text-right">
                <Stat label={years === 1 ? "Cost / yr" : "Cost, 4 yrs"}>{cost != null ? formatUsd(cost * years) : "—"}</Stat>
                <Stat label="Avg aid">{aid ? <span className="text-ok-ink">−{formatUsd(aid * years)}</span> : <span className="text-ink-faint">—</span>}</Stat>
                <Stat label="Est. you pay">
                  <span data-testid="gap">
                    <PayFigure pay={pay == null ? null : pay * years} ok={fits(pay)} />
                  </span>
                </Stat>
              </div>
              <FormLinks r={r} />
            </li>
          );
        })}
      </ul>

      {/* Phone and tablet (under 1280): one card per college, the payment first */}
      <ul aria-label="Costs and aid" className="grid gap-3 md:grid-cols-2 xl:hidden">
        {sorted.map((r) => {
          const { cost, aid, pay } = yearlyCost(r);
          return (
            <li key={r.id} data-testid="money-card" className="flex flex-col rounded-[16px] border border-line bg-surface p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <CollegeLogo name={r.name} size={32} />
                  <div className="min-w-0">
                    <div className="text-[15px] leading-5 font-medium text-ink">{r.name}</div>
                    <div className="text-[12.5px] leading-[18px] text-ink-muted">{policyLine(r)}</div>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <PayFigure pay={pay == null ? null : pay * years} ok={fits(pay)} className="block text-[17px] leading-6" />
                  <span className="text-[11.5px] text-ink-muted">{years === 1 ? "you pay / yr" : "you pay, 4 yrs"}</span>
                </div>
              </div>
              <CostBar r={r} scale={scale} budget={budget} className="mt-3.5" />
              <div className="mt-3 flex items-end justify-between gap-3">
                <dl className="grid min-w-0 flex-1 grid-cols-2 gap-2 text-[12px] text-ink-muted">
                  <div className="min-w-0">
                    <dt>{years === 1 ? "Cost / yr" : "Cost, 4 yrs"}</dt>
                    <dd className="num mt-0.5 text-[14px] text-ink">{cost != null ? formatUsd(cost * years) : "—"}</dd>
                  </div>
                  <div className="min-w-0">
                    <dt>Avg aid</dt>
                    <dd className={cn("num mt-0.5 text-[14px]", aid ? "text-ok-ink" : "text-ink-faint")}>{aid ? `−${formatUsd(aid * years)}` : "—"}</dd>
                  </div>
                </dl>
                <BudgetBadge pay={pay == null ? null : pay * years} budget={budget == null ? null : budget * years} />
              </div>
              {r.aidNote ? <p className="mt-2 line-clamp-2 text-[12px] leading-4 text-ink-muted">{r.aidNote}</p> : null}
              {r.reported ? <p className="num mt-2 text-[12px] text-ink-muted">Students report about {formatUsd(r.reported.median)} ({r.reported.count})</p> : null}
              {r.netPriceCalcUrl || r.css || r.isfaa ? (
                <div className="mt-auto pt-3">
                  <div className="border-t border-line-subtle pt-3">
                    <FormLinks r={r} phone />
                  </div>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-[64ch] text-[12.5px] leading-[18px] text-ink-muted">
          Est. you pay is the cost minus the college&apos;s average aid for international students. Your award can differ, so run each net price calculator.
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
