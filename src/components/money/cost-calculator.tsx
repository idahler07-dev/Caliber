"use client";

import { TaskArt } from "@/components/ui/task-art";
import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/overlays";
import { CollegeLogo } from "@/components/ui/data";
import { SelectSheet } from "@/components/ui/SelectSheet";
import { formatBudget, parseUsd } from "@/lib/budget";
import { formatUsd, moneyScale, pct, sortByMoney, yearlyCost } from "@/lib/money";
import { cn } from "@/lib/utils";

export type MoneyRow = {
  id: string;
  slug: string;
  name: string;
  control?: string | null;
  policy: string;
  intlAidPolicy?: string | null;
  meritAidIntl?: boolean | null;
  givesIntlAid: boolean;
  meetsFullNeedIntl: boolean;
  costOfAttendance: number | null;
  tuitionInState?: number | null;
  tuitionOutOfState?: number | null;
  roomBoardOnCampus?: number | null;
  booksSupplies?: number | null;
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

function noAid(r: MoneyRow) {
  return r.policy === "NONE" && !r.meritAidIntl;
}

function amountLabel(r: MoneyRow) {
  if (noAid(r)) return "No aid for international students";
  return r.policy === "UNKNOWN" && !r.meritAidIntl ? "Aid policy unknown" : "Average aid unavailable";
}

function Receipt({ r, budget }: { r: MoneyRow; budget: number | null }) {
  const { cost, pay, aid } = yearlyCost(r);
  const tuition = r.tuitionOutOfState;
  const housing = r.roomBoardOnCampus;
  const known = cost != null && tuition != null && housing != null && tuition >= 0 && housing >= 0 && tuition + housing <= cost;
  const gap = pay != null && budget != null ? pay - budget : null;
  const link = "flex min-h-11 items-center text-sm font-medium underline underline-offset-4 hover:text-brand-deep";
  return (
    <figure id="cost-receipt" aria-label={`Receipt for ${r.name}`} data-testid="money-receipt"
      className="relative mx-1 my-3 rounded-t-xl border border-line bg-surface px-4 pt-4 pb-5 shadow-sm lg:mx-0 lg:mt-0 lg:px-5">
      <figcaption className="text-lg font-semibold leading-6 tracking-tight [overflow-wrap:anywhere]">{r.name}</figcaption>
      <p className="mt-1 text-xs text-ink-2">Estimated yearly cost · USD</p>
      <div className="mt-4 space-y-2 text-sm tabular-nums [&>p]:flex [&>p]:justify-between [&>p]:gap-2">
        {known && <>
          <p>Tuition <span>{formatUsd(tuition)}</span></p>
          <p>Housing and food <span>{formatUsd(housing)}</span></p>
          <p>Other <span>{formatUsd(cost - tuition - housing)}</span></p>
        </>}
        <p className="border-t border-dashed border-line-strong pt-3">Full cost <span>{cost == null ? "Unavailable" : formatUsd(cost)}</span></p>
        {r.avgIntlAwardUsd != null && cost != null
          ? <p>Average aid <span>{aid > 0 && "−"}{formatUsd(aid)}</span></p>
          : <p className="text-ink-2">{amountLabel(r)}</p>}
        <p className="flex-wrap items-baseline border-t border-dashed border-line-strong pt-3 font-medium">
          You pay <strong className="text-2xl tracking-tight">{pay == null ? "Unknown" : formatUsd(pay)}</strong>
        </p>
      </div>
      {gap != null && <p className={cn("mt-1 flex items-center gap-2 text-sm font-medium", gap > 0 ? "text-bad-dark" : "text-ok-ink")}>
        <span aria-hidden className="size-2 rounded-full bg-current" />
        {gap > 0 ? `${formatUsd(gap)} over budget` : "Fits your budget"}
      </p>}
      {r.reported && <p className="mt-3 text-xs text-ink-2">Median award of {formatUsd(r.reported.median)} from {r.reported.count} student reports</p>}
      {r.aidNote && <p className="mt-3 text-sm leading-5 text-ink-2 [overflow-wrap:anywhere]">{r.aidNote}</p>}
      {(r.netPriceCalcUrl || r.css) && <div className="mt-3 divide-y divide-line-subtle border-t border-line">
        {r.netPriceCalcUrl && <a href={r.netPriceCalcUrl} target="_blank" rel="noopener noreferrer"
          aria-label={`${r.name} net price calculator (opens the college’s site)`} className={link}>Net price calculator</a>}
        {r.css && <a href={CSS_PROFILE_URL} target="_blank" rel="noopener noreferrer"
          aria-label={`CSS Profile for ${r.name} (opens College Board)`} className={link}>CSS Profile</a>}
      </div>}
      <svg aria-hidden className="absolute -bottom-2 left-0 h-[9px] w-full">
        <defs><pattern id="receipt-edge" width="14" height="9" patternUnits="userSpaceOnUse">
          <path d="M0 0H14V1L7 8 0 1Z" fill="var(--surface)" />
          <path d="M0 1L7 8 14 1" fill="none" stroke="var(--line)" />
        </pattern></defs>
        <rect width="100%" height="100%" fill="url(#receipt-edge)" />
      </svg>
    </figure>
  );
}

function useBudget(initial: number | null) {
  const [text, setText] = React.useState(formatBudget(initial));
  const [state, setState] = React.useState<"idle" | "saving" | "saved" | "error">("idle");
  const [roundedNote, setRoundedNote] = React.useState<string | null>(null);
  const cleaned = text.replace(/[$,\s]/g, "");
  const budget = parseUsd(text);
  const invalid = !!text.trim() && (budget === null || Number(cleaned) > 1_000_000);
  const hasDecimals = !invalid && /^\d+\.\d{1,2}$/.test(cleaned) && budget !== null && Number(cleaned) !== budget;
  const last = React.useRef(initial);
  const queue = React.useRef(Promise.resolve());
  const revision = React.useRef(0);
  const timer = React.useRef<number | undefined>(undefined);
  const pending = React.useRef<(() => void) | null>(null);

  function flush() {
    clearTimeout(timer.current);
    pending.current?.();
    pending.current = null;
  }

  React.useEffect(() => {
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, []);

  function change(value: string) {
    clearTimeout(timer.current);
    pending.current = null;
    setText(value);
    setRoundedNote(null);
    const next = parseUsd(value);
    const seq = ++revision.current;
    if (value.trim() && (next === null || Number(value.replace(/[$,\s]/g, "")) > 1_000_000)) {
      setState("idle");
      return;
    }
    setState("saving");
    // Queue writes so clearing or reverting during an earlier PATCH wins.
    pending.current = () => {
      queue.current = queue.current.then(async () => {
        if (seq !== revision.current) return;
        if (next !== last.current) {
          const res = await fetch("/api/profile", {
            method: "PATCH", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ section: "budget", budgetUsd: next }), keepalive: true,
          }).catch(() => null);
          if (!res?.ok) {
            if (seq === revision.current) setState("error");
            return;
          }
          last.current = next;
        }
        if (seq === revision.current) setState("saved");
      });
    };
    timer.current = window.setTimeout(flush, 700);
  }
  return {
    text,
    budget: invalid ? null : budget,
    state,
    invalid,
    roundingNote: hasDecimals && budget != null ? `Cents are rounded to whole dollars (${formatUsd(budget)}).` : roundedNote,
    change,
    blur: () => {
      if (!invalid) {
        if (hasDecimals && budget != null) {
          setRoundedNote(`Rounded to whole dollars (${formatUsd(budget)}).`);
        }
        setText(formatBudget(budget));
      }
      flush();
    },
  };
}

function subscribeViewport(notify: () => void) {
  const media = window.matchMedia("(min-width: 64rem)");
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}

export function CostCalculator({
  rows,
  initialBudgetUsd,
  currentYear,
}: {
  rows: MoneyRow[];
  initialBudgetUsd: number | null;
  currentYear?: number;
}) {
  const desktop = React.useSyncExternalStore(subscribeViewport, () => window.matchMedia("(min-width: 64rem)").matches, () => false);
  const input = useBudget(initialBudgetUsd);
  const { budget } = input;
  const [selected, setSelected] = React.useState("");
  const sorted = sortByMoney(rows, "pay");
  const chosen = sorted.find(r => r.id === selected) ?? sorted[0];
  const priced = sorted.filter(r => yearlyCost(r).pay != null);
  const lowest = priced[0];
  const within = budget == null ? 0 : priced.filter(r => yearlyCost(r).pay! <= budget).length;
  const scale = moneyScale(rows, budget);
  const forms = [
    { title: "CSS Profile required", colleges: rows.filter(r => r.css) },
    { title: "ISFAA accepted", colleges: rows.filter(r => r.isfaa) },
  ].filter(f => f.colleges.length);
  const receipt = <Receipt r={chosen} budget={budget} />;
  return (
    <div className="space-y-6">
      <section className="relative isolate overflow-hidden rounded-[20px] border border-line bg-surface-2 p-4 sm:p-6">
        <TaskArt name="aid" className="pointer-events-none absolute right-0 bottom-0 -z-10 w-[36%] max-w-[310px]" />
        <label className="text-sm font-medium" htmlFor="budget">My family can pay</label>
        <div className="mt-2 flex w-fit max-w-full items-center gap-2">
          <input id="budget" inputMode="numeric" autoComplete="off" maxLength={14} aria-invalid={input.invalid}
            value={input.text} onChange={e => input.change(e.target.value)} onBlur={input.blur} placeholder="e.g. $20,000"
            className="h-12 w-[136px] rounded-xl border border-line-strong bg-surface px-2 text-xl font-semibold tracking-tight tabular-nums placeholder:text-base placeholder:font-normal placeholder:text-ink-muted sm:placeholder:text-xl sm:w-[220px] sm:px-3 sm:text-3xl" />
          <span className="text-sm text-ink-2">a year</span>
        </div>
        <div className="mt-3 max-w-[62%] text-sm" data-testid="money-answer">
          {budget != null && priced.length > 0 && <p className="font-semibold">{within} of {priced.length} {priced.length === 1 ? "college fits" : "colleges fit"} your budget</p>}
          {priced.length > 1 && <p className="text-ink-2">{lowest.name} costs you the least: about {formatUsd(yearlyCost(lowest).pay!)} a year.</p>}
          {priced.length < rows.length && <p className="text-ink-2">Missing costs for {rows.length - priced.length} of {rows.length} colleges.</p>}
          <div role="status" className="mt-1 min-h-4 text-xs text-ink-2">
            {input.invalid ? "Enter $0 to $1,000,000." :
              input.state === "saving" ? "Saving…" :
              input.state === "error" ? <button className="underline" onClick={() => input.change(input.text)}>Retry save</button> :
              input.state === "saved" ? budget == null ? "Budget cleared" : "Saved to your profile" : null}
            {!input.invalid && input.roundingNote && (
              <span className={input.state !== "idle" ? "ml-1.5" : undefined}>{input.roundingNote}</span>
            )}
          </div>
        </div>
      </section>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold">Yearly estimates</h2>
          <p className="mt-1 text-sm text-ink-2">Full cost minus average international aid, when available. Your award may differ.</p>
          <ol data-testid="money-rows" className="mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line">
            {sorted.map(r => {
              const { cost, pay, aid } = yearlyCost(r);
              const active = chosen.id === r.id;
              return <li key={r.id}>
                <div data-testid="money-row" className={cn("relative flex min-h-[72px] items-center gap-2 px-3 py-3 sm:gap-3 sm:px-4", active ? "bg-surface-2" : "hover:bg-surface-2")}>
                  <CollegeLogo slug={r.slug} name={r.name} size={32} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                      <button type="button" className="cursor-pointer text-left text-sm font-semibold after:absolute after:inset-0 sm:text-base"
                        aria-label={`Show receipt for ${r.name}`} aria-pressed={active} aria-controls="cost-receipt"
                        onClick={() => setSelected(r.id)}>{r.name}</button>
                      {pay != null && <span className="text-sm font-semibold tabular-nums"><span className="sr-only">You pay </span>{formatUsd(pay)}</span>}
                    </div>
                    {pay != null && cost != null && <div role="img" data-testid="split-bar"
                      aria-label={aid > 0 ? `${formatUsd(aid)} of the ${formatUsd(cost)} cost is covered by average aid, leaving ${formatUsd(pay)} for you` : `${amountLabel(r)}. Full cost ${formatUsd(cost)}`}
                      className="pointer-events-none relative mt-2 h-2">
                      <div className="flex h-full overflow-hidden rounded-full" style={{ width: pct(cost, scale) + "%" }}>
                        <span className="bg-ink motion-safe:transition-[width]" style={{ width: pct(pay, cost) + "%" }} />
                        <span className="flex-1 bg-line-strong" />
                      </div>
                      {budget != null && <span className="absolute -inset-y-1 w-0.5 -translate-x-1/2 bg-brand" style={{ left: pct(budget, scale) + "%" }} />}
                    </div>}
                    <div className="mt-1 text-xs text-ink-2">{cost == null ? "Cost unavailable" :
                      r.avgIntlAwardUsd == null ? amountLabel(r) : `Aid covers ${formatUsd(aid)}`}</div>
                  </div>
                </div>
                {active && !desktop && receipt}
              </li>;
            })}
          </ol>
          {!!forms.length && <section className="mt-6">
            <h2 className="text-lg font-semibold">Aid forms</h2>
            <dl className="mt-2 divide-y divide-line border-y border-line">
              {forms.map(form => <div key={form.title} className="grid gap-1 py-3 text-sm sm:grid-cols-[10rem_1fr]">
                <dt className="font-medium">{form.title}</dt>
                <dd className="text-ink-2">{form.colleges.map(r => r.name).join(" · ")}</dd>
              </div>)}
            </dl>
          </section>}
          <ShareAward colleges={rows.map(r => ({ value: r.id, label: r.name }))} currentYear={currentYear} />
        </div>
        {desktop && <aside className="min-w-0 lg:sticky lg:top-5">{receipt}</aside>}
      </div>
    </div>
  );
}

function ShareAward({ colleges, currentYear }: { colleges: { value: string; label: string }[]; currentYear?: number }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [collegeId, setCollegeId] = React.useState(colleges[0]?.value ?? "");
  const [year, setYear] = React.useState(String(currentYear ?? 2026));
  const [award, setAward] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  const parsedAward = parseUsd(award);
  const rawAwardNum = Number(award.replace(/[$,\s]/g, ""));
  const awardInvalid = Boolean(award.trim()) && parsedAward === null;
  const awardTooHigh = parsedAward !== null && (parsedAward > 120000 || rawAwardNum > 120000);
  const yearNum = Number(year);
  const yearInvalid = !year.trim() || !Number.isInteger(yearNum) || yearNum < 2020 || yearNum > 2040;
  const canShare = parsedAward !== null && !awardTooHigh && !yearInvalid && !busy;

  async function share() {
    if (!canShare || parsedAward == null) return;
    setBusy(true);
    const r = await fetch("/api/aid-outcomes", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ collegeId, cohortYear: yearNum, awardUsd: parsedAward }),
    }).catch(() => null);
    setBusy(false);
    if (!r?.ok) return void toast.error("Couldn't share. Check the numbers.");
    setOpen(false);
    setAward("");
    router.refresh();
    toast.success("Shared without your name.");
  }

  if (!colleges.length) return null;
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="min-h-11 cursor-pointer text-[13px] font-medium text-ink underline decoration-ink/25 underline-offset-4 hover:decoration-ink">
        Share an award
      </button>
      <Sheet
        open={open}
        onOpenChange={setOpen}
        title="Share an award"
        description="We save the college, year and amount without your name or account. You can’t remove a report later. A median appears after five reports."
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={share} disabled={!canShare}>Share</Button>
          </>
        }
      >
        <div className="flex min-w-0 flex-col gap-4">
          <div className="min-w-0">
            <span className="mb-1.5 block text-[13px] font-medium text-ink-2">College</span>
            <SelectSheet label="College" value={collegeId} options={colleges} onChange={setCollegeId} />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="min-w-0 text-[13px] font-medium text-ink-2">
              Year applied (2020–2040)
              <input
                inputMode="numeric"
                aria-invalid={yearInvalid}
                value={year}
                onChange={(e) => setYear(e.target.value.replace(/\D/g, "").slice(0, 4))}
                className="num mt-1.5 h-10 w-full min-w-0 rounded-[8px] px-3 text-base text-ink shadow-[inset_0_0_0_1px_var(--border-default)] outline-none focus:shadow-[inset_0_0_0_1.5px_var(--ink)] md:text-sm"
              />
              {yearInvalid && <span className="mt-1 block text-xs text-bad-dark">Enter a year from 2020 to 2040.</span>}
            </label>
            <label className="min-w-0 text-[13px] font-medium text-ink-2">
              Yearly award (up to $120,000)
              <input
                inputMode="numeric"
                aria-invalid={awardInvalid || awardTooHigh}
                value={award}
                onChange={(e) => setAward(e.target.value)}
                onBlur={() => {
                  if (parsedAward != null && !awardTooHigh) setAward(formatBudget(parsedAward));
                }}
                placeholder="$40,000"
                className="num mt-1.5 h-10 w-full min-w-0 rounded-[8px] px-3 text-base text-ink shadow-[inset_0_0_0_1px_var(--border-default)] outline-none placeholder:text-dis focus:shadow-[inset_0_0_0_1.5px_var(--ink)] md:text-sm"
              />
              {awardInvalid && <span className="mt-1 block text-xs text-bad-dark">Enter a valid amount (e.g. $40,000).</span>}
              {awardTooHigh && <span className="mt-1 block text-xs text-bad-dark">Enter $120,000 or less.</span>}
            </label>
          </div>
        </div>
      </Sheet>
    </>
  );
}
