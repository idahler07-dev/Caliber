"use client";

/*
 * Money & aid (design/MONEY-AID-PLAN.md, rounds 2 and 3, Dec 21: "clear at a glance", "more illustrative").
 * - One answer on top, in words: which college costs you the least, and how many
 *   fit your budget. The budget field sits right beside it.
 * - Then every college, cheapest first, with one big number: what you'd pay a
 *   year after the college's average aid for international students. Under the
 *   name, the sum in plain words: cost minus aid.
 * - A receipt for the cheapest college (after OnePrep's cost receipt), and per
 *   college a bar that is the whole cost, split into what aid covers (green) and
 *   what's left for you (dark, orange when over budget), labelled right under it.
 * - Links kept: the college's net price calculator, College Board's CSS Profile
 *   page, and an ISFAA tag (each college's own form).
 */
import { TaskArt } from "@/components/ui/task-art";
import * as React from "react";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/overlays";
import { ExternalLink } from "@/components/ui/icons";
import { CollegeLogo } from "@/components/ui/data";
import { SelectSheet } from "@/components/ui/SelectSheet";
import { formatBudget, parseUsd } from "@/lib/budget";
import { formatUsd, sortByMoney, yearlyCost } from "@/lib/money";
import { cn } from "@/lib/utils";

export type MoneyRow = {
  id: string;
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

/* Under each name: the full price, in plain words. */
function costLine(r: MoneyRow) {
  const { cost } = yearlyCost(r);
  if (cost == null) return <>Cost not published yet</>;
  return (
    <>
      Full cost <span className="num">{formatUsd(cost)}</span> a year
    </>
  );
}

/*
 * The picture of one college's year: the whole bar is the full cost; the green
 * part is what its average aid covers, the dark part is what's left for you.
 * The labels sit right under their own part, so no key is needed.
 */
function SplitBar({ r, ok }: { r: MoneyRow; ok: boolean | null }) {
  const { cost, aid, pay } = yearlyCost(r);
  if (cost == null || pay == null) return null;
  const aidPct = aid > 0 ? Math.min(100, (aid / cost) * 100) : 0;
  const payTone = ok === false ? "bg-brand" : "bg-action";
  return (
    <div data-testid="split-bar">
      <div
        role="img"
        aria-label={aid > 0 ? `${formatUsd(aid)} of the ${formatUsd(cost)} cost is covered by average aid, leaving ${formatUsd(pay)} for you` : `No aid: you pay the full ${formatUsd(cost)}`}
        className="flex h-3.5 overflow-hidden rounded-full bg-surface-2"
      >
        {aidPct > 0 ? <span className="h-full bg-ok" style={{ width: `${aidPct}%` }} /> : null}
        {pay > 0 ? <span className={cn("h-full", payTone, aidPct > 0 && "border-l-2 border-surface")} style={{ width: `${Math.max(1.5, 100 - aidPct)}%` }} /> : null}
      </div>
      <div className="mt-1.5 flex items-start justify-between gap-3 text-[12.5px] leading-4">
        {aid > 0 ? (
          <span className="flex items-center gap-1.5 text-ok-ink">
            <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-ok" />
            <span>
              Aid covers <span className="num font-medium">{formatUsd(aid)}</span>
            </span>
          </span>
        ) : (
          <span className="text-ink-muted">{r.givesIntlAid ? "Aid amount not published" : "No aid for international students"}</span>
        )}
        <span className={cn("flex shrink-0 items-center gap-1.5 text-right", ok === false ? "text-brand-deep" : "text-ink")}>
          <span aria-hidden="true" className={cn("size-2 shrink-0 rounded-full", payTone)} />
          <span>
            You pay <span className="num font-medium">{formatUsd(pay)}</span>
          </span>
        </span>
      </div>
    </div>
  );
}

/* The receipt for the cheapest college, after OnePrep's cost receipt: it prints out of a slot. */
function Receipt({ r }: { r: MoneyRow }) {
  const still = useReducedMotion();
  const { cost, aid, pay } = yearlyCost(r);
  if (cost == null || pay == null) return null;
  return (
    <figure aria-label={`Receipt for ${r.name}`} data-testid="money-receipt" className="relative mx-auto w-full max-w-[300px]">
      <div aria-hidden="true" className="relative z-10 h-4 rounded-full bg-action shadow-[0_2px_6px_rgba(0,0,0,0.25)]" />
      <div className="-mt-2 overflow-hidden px-3">
        <motion.div
          initial={still ? false : { y: "-100%" }}
          animate={{ y: 0 }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
          className="relative bg-surface px-5 pt-6 pb-7 shadow-[0_0_0_1px_var(--line),0_10px_24px_-12px_rgba(17,17,17,0.25)] [mask:conic-gradient(from_-45deg_at_bottom,#0000,#000_1deg_89deg,#0000_90deg)_50%/14px_100%]"
        >
          <div className="flex items-center gap-2.5">
            <CollegeLogo name={r.name} size={28} />
            <span className="min-w-0 truncate text-[13px] font-medium text-ink">{r.name}</span>
          </div>
          <p className="mt-4 text-[12px] text-ink-muted">What you&apos;d pay a year</p>
          <p className="num text-[32px] leading-10 font-semibold tracking-[-0.02em] text-ink">{formatUsd(pay)}</p>
          <div aria-hidden="true" className="my-4 border-t border-dashed border-line-strong" />
          <dl className="space-y-2 text-[13px]">
            <div className="flex justify-between gap-3">
              <dt className="text-ink-2">Full cost</dt>
              <dd className="num text-ink">{formatUsd(cost)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-2">Average aid</dt>
              <dd className="num text-ok-ink">{aid > 0 ? `− ${formatUsd(aid)}` : formatUsd(0)}</dd>
            </div>
          </dl>
          <div aria-hidden="true" className="my-4 border-t border-dashed border-line-strong" />
          <div className="flex justify-between gap-3 text-[14px] font-semibold text-ink">
            <span>You pay</span>
            <span className="num">{formatUsd(pay)}</span>
          </div>
        </motion.div>
      </div>
    </figure>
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
  const router = useRouter();
  const [text, setText] = React.useState(formatBudget(initialBudgetUsd));
  const [saved, setSaved] = React.useState<"idle" | "saving" | "saved">("idle");
  const budget = parseUsd(text);
  const lastSaved = React.useRef(initialBudgetUsd);
  const saveSeq = React.useRef(0);

  // Save a moment after typing stops, to the same profile field Profile edits.
  React.useEffect(() => {
    if (budget === lastSaved.current) return;
    const seq = ++saveSeq.current;
    const t = window.setTimeout(async () => {
      setSaved("saving");
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section: "budget", budgetUsd: budget }),
      }).catch(() => null);
      if (seq !== saveSeq.current) return;
      if (res?.ok) {
        lastSaved.current = budget;
        setSaved("saved");
        router.refresh();
      } else {
        setSaved("idle");
        toast.error("Couldn't save your budget. Try again.");
      }
    }, 700);
    return () => window.clearTimeout(t);
  }, [budget, router]);

  const sorted = React.useMemo(() => sortByMoney(rows, "pay"), [rows]);
  const priced = sorted.filter((r) => yearlyCost(r).pay != null);
  const cheapest = priced[0] ?? null;
  const cheapestPay = cheapest ? (yearlyCost(cheapest).pay ?? 0) : null;
  const within = budget != null ? priced.filter((r) => (yearlyCost(r).pay ?? 0) <= budget).length : null;

  return (
    <div className="mt-6 space-y-8">
      {/* The answer, in words, with the budget beside it */}
      <section aria-label="Summary" className="grid overflow-hidden items-center gap-6 rounded-[20px] border border-line bg-[#fdf1e8] p-6 max-sm:p-4 md:grid-cols-[minmax(0,1fr)_300px] md:gap-10 md:p-8">
        <div className="min-w-0 space-y-6" data-testid="money-answer">
        <div>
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
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0 max-w-[300px] flex-1">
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
          <TaskArt name="aid" className="w-[34%] max-w-[184px] md:hidden xl:block" />
        </div>
        </div>
        {cheapest ? <Receipt r={cheapest} /> : null}
      </section>

      {/* Every college, cheapest first, one number each */}
      <section aria-labelledby="money-list-title">
        <h2 id="money-list-title" className="mb-3 text-[17px] leading-6 font-semibold tracking-tight text-ink">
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
                    <div className="mt-0.5 text-[13px] leading-[18px] text-ink-muted">{costLine(r)}</div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="num text-[20px] leading-7 font-semibold tracking-[-0.01em] text-ink">{pay != null ? formatUsd(pay) : "—"}</div>
                    {pay == null ? (
                      <div className="text-[12px] leading-4 text-ink-muted">unknown</div>
                    ) : ok === true ? (
                      <span className="mt-0.5 inline-flex h-[22px] items-center rounded-full bg-ok-bg px-2 text-[12px] font-medium whitespace-nowrap text-ok-ink">Fits budget</span>
                    ) : ok === false ? (
                      <span className="num mt-0.5 inline-flex h-[22px] items-center rounded-full bg-brand-tint px-2 text-[12px] font-medium whitespace-nowrap text-brand-deep">{formatUsd(pay - (budget ?? 0))} over</span>
                    ) : (
                      <div className="text-[12px] leading-4 text-ink-muted">a year</div>
                    )}
                  </div>
                </div>
                <div className="mt-3 ml-12 min-[360px]:ml-[68px]">
                  <SplitBar r={r} ok={ok} />
                </div>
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
    const parsed = parseUsd(award);
    if (parsed == null) return;
    setBusy(true);
    const r = await fetch("/api/aid-outcomes", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ collegeId, cohortYear: Number(year), awardUsd: parsed }),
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
            <Button onClick={share} disabled={parseUsd(award) == null || busy}>Share</Button>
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
              Year applied
              <input inputMode="numeric" value={year} onChange={(e) => setYear(e.target.value.replace(/\D/g, "").slice(0, 4))} className="num mt-1.5 h-10 w-full min-w-0 rounded-[8px] px-3 text-base text-ink shadow-[inset_0_0_0_1px_var(--border-default)] outline-none focus:shadow-[inset_0_0_0_1.5px_var(--ink)] md:text-sm" />
            </label>
            <label className="min-w-0 text-[13px] font-medium text-ink-2">
              Yearly award (USD)
              <input inputMode="numeric" value={award} onChange={(e) => setAward(e.target.value)} onBlur={() => setAward(formatBudget(parseUsd(award)))} placeholder="$40,000" className="num mt-1.5 h-10 w-full min-w-0 rounded-[8px] px-3 text-base text-ink shadow-[inset_0_0_0_1px_var(--border-default)] outline-none placeholder:text-dis focus:shadow-[inset_0_0_0_1.5px_var(--ink)] md:text-sm" />
            </label>
          </div>
        </div>
      </Dialog>
    </>
  );
}
