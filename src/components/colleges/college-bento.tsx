"use client";

/*
 * The top of a college page, as the kit's college screen (design/preview, CollegeScreen): a bento of
 * small visual tiles, one idea each, a drawing first and a number second. Your fit as a ring and the
 * admitted students' SAT band, what families pay as a true-scale split bar, the admit rate, deadlines
 * on a month track, what the application asks for, outcomes, majors and students. Only real figures:
 * a tile with nothing verified says so instead of guessing.
 */
import * as React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Book, Calendar, Clipboard, Funnel, Globe, GraduationCap, Target, Wallet } from "@/components/ui/icons";
import { Badge } from "@/components/ui/controls";
import { Button } from "@/components/ui/button";
import { CRing } from "@/components/ui/c-ring";
import { Big, EASE, Grow, Tile } from "@/components/ui/bento";
import { CategoryTag } from "@/components/ui/states";
import { cn } from "@/lib/utils";
import { FitPrompt } from "@/components/colleges/fit-prompt";
import type { CollegeDetailFitProp, CollegeDetailProp } from "./college-detail-view";

const pct = (v: number | null) => (v == null ? null : v <= 1 ? v * 100 : v);
const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
/** Admit rate as one whole percent everywhere on the site ("8%", "<1%"). */
function admitText(rate: number | null) {
  const p = pct(rate);
  if (p == null || p <= 0) return null;
  return p < 1 ? "<1%" : `${Math.round(p)}%`;
}
const NONE = "Not verified yet";

function Missing({ line = NONE }: { line?: string }) {
  return <div className="text-[13px] text-muted-foreground">{line}</div>;
}

function FitTile({ college, fit, studentSat, signInUrl }: { college: CollegeDetailProp; fit: CollegeDetailFitProp; studentSat: number | null; signInUrl: string }) {
  const lo = 400;
  const hi = 1600;
  const at = (v: number) => ((Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo)) * 100;
  const band = college.sat25 != null && college.sat75 != null ? [college.sat25, college.sat75] : null;
  return (
    <Tile title="Your fit" icon={Target}>
      {fit ? (
        <div className="flex items-center gap-4">
          {fit.fitScore != null && <CRing value={fit.fitScore / 100} size={56} label title={`Fit ${fit.fitScore}%`} />}
          <div className="flex min-w-0 flex-col items-start gap-0.5">
            {fit.category ? (
              <>
                <CategoryTag category={fit.category} className="text-ink" />
                <span className="text-[13px] text-muted-foreground">{fit.fitScore != null ? `From ${fit.signalsCompared} of 4 parts of your profile` : fit.basis}</span>
              </>
            ) : (
              <FitPrompt prompt={fit.prompt!} />
            )}
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-start gap-3">
          <span className="text-[13px] text-muted-foreground">Sign in to see if it&apos;s a reach, match or safety for you.</span>
          <Button asChild variant="secondary" size="sm">
            <Link href={signInUrl}>Sign in</Link>
          </Button>
        </div>
      )}
      <div className="mt-auto flex flex-col gap-2">
        {band ? (
          <>
            <div role="img" aria-label={`Admitted students' SAT, middle 50% ${band[0]} to ${band[1]}${studentSat ? `; you ${studentSat}` : ""}`} className="relative h-8">
              <div aria-hidden="true" className="absolute inset-0 flex items-center justify-between">
                {Array.from({ length: 13 }, (_, i) => (
                  <span key={i} className={cn("w-px bg-line", i % 3 === 0 ? "h-5" : "h-3")} />
                ))}
              </div>
              <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-track" />
              <motion.div
                className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-ink"
                style={{ left: `${at(band[0])}%` }}
                initial={{ width: 0 }}
                whileInView={{ width: `${at(band[1]) - at(band[0])}%` }}
                viewport={{ once: true }}
                transition={{ duration: 0.9, ease: EASE }}
              />
              {studentSat != null && (
                <span className="absolute top-0 bottom-0 flex -translate-x-1/2 flex-col items-center" style={{ left: `${at(studentSat)}%` }}>
                  <span className="h-full w-[2px] rounded-full bg-brand" />
                  <span className="absolute top-1/2 size-2.5 -translate-y-1/2 rounded-full border-2 border-brand bg-white" />
                </span>
              )}
            </div>
            <div className="flex justify-between gap-2 text-center text-[12px] text-muted-foreground tabular-nums">
              <span>{lo}</span>
              <span>
                Middle 50% <span className="font-medium text-ink">{band[0]}–{band[1]}</span>
                {studentSat != null && (
                  <>
                    , <span className="font-medium text-ink">you {studentSat}</span>
                  </>
                )}
              </span>
              <span>{hi}</span>
            </div>
          </>
        ) : (
          <Missing line={college.testPolicy === "TEST_BLIND" ? "Test-blind: SAT scores aren't read" : "Admitted students' SAT: not verified yet"} />
        )}
      </div>
    </Tile>
  );
}

function CostTile({ college }: { college: CollegeDetailProp }) {
  const sticker = college.costOfAttendance;
  const aid = college.aid?.avgIntlAwardUsd ?? null;
  const net = sticker != null && aid != null ? Math.max(0, sticker - aid) : null;
  const aidShare = sticker && aid ? Math.min(100, (aid / sticker) * 100) : 0;
  const outcomes = college.anonymizedOutcomes;
  return (
    <Tile title="What families pay" icon={Wallet} className="sm:col-span-2">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        {net != null ? <Big unit="a year, after average aid">{money(net)}</Big> : sticker != null ? <Big unit="a year, before aid">{money(sticker)}</Big> : <Big>—</Big>}
        {college.aid?.meetsFullNeedIntl ? (
          <Badge variant="ok" className="text-ink-2">
            Full need met, internationals too
          </Badge>
        ) : college.aid?.intlAidPolicy === "NONE" ? (
          <span className="text-[13px] text-muted-foreground">No need-based aid for internationals</span>
        ) : null}
      </div>
      {sticker != null && aid != null ? (
        <div className="flex flex-col gap-1.5">
          <div role="img" aria-label={`Full cost ${money(sticker)}: average aid for internationals ${money(aid)}, families pay ${money(net!)}`} className="flex h-8 gap-[3px] overflow-hidden rounded-[8px] text-[12px] font-medium">
            <motion.span className="flex items-center overflow-hidden whitespace-nowrap bg-brand-tint px-2.5 text-win-ink" initial={{ width: 0 }} whileInView={{ width: `${aidShare}%` }} viewport={{ once: true }} transition={{ duration: 0.9, ease: EASE }}>
              Aid {money(aid)}
            </motion.span>
            <span className="flex flex-1 items-center justify-center whitespace-nowrap bg-ink px-1 text-white">You</span>
          </div>
          <div className="flex justify-between text-[12px] text-muted-foreground">
            <span>Full cost {money(sticker)}</span>
            <span>You pay {Math.round(100 - aidShare)}%</span>
          </div>
        </div>
      ) : (
        <Missing line={sticker != null ? "Average aid for internationals: not verified yet" : "Cost: not verified yet"} />
      )}
      {outcomes.count >= 5 && outcomes.avgNetCostUsd != null && (
        <div className="flex items-baseline justify-between gap-3 border-t pt-4 text-sm">
          <span className="text-ink-2">What {outcomes.count} Caliber students reported paying</span>
          <span className="font-medium text-ink tabular-nums">{money(outcomes.avgNetCostUsd)}</span>
        </div>
      )}
    </Tile>
  );
}

function AdmitTile({ college }: { college: CollegeDetailProp }) {
  const p = pct(college.admitRate);
  const text = admitText(college.admitRate);
  return (
    <Tile title="Admit rate" icon={Funnel}>
      {text ? <Big unit="of applicants get in">{text}</Big> : <Big>—</Big>}
      <div className="mt-auto flex flex-col gap-2">
        {p != null ? (
          <div role="img" aria-label={`${text} of applicants get in`} className="relative h-3 overflow-hidden rounded-full bg-track">
            <Grow to={p} className="bg-ink" />
          </div>
        ) : (
          <Missing />
        )}
      </div>
    </Tile>
  );
}

const MONTHS = ["Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar"];
function DeadlineTile({ college }: { college: CollegeDetailProp }) {
  const now = new Date();
  // the application season: Sep 1 to the end of March, the one this school year is in
  const startYear = now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1;
  const start = new Date(startYear, 8, 1).getTime();
  const end = new Date(startYear + 1, 3, 1).getTime();
  const pos = (t: number) => Math.max(0, Math.min(100, ((t - start) / (end - start)) * 100));
  const today = pos(now.getTime());
  const rows = college.rounds.map((r) => {
    const at = new Date(now.getTime() + r.daysLeft * 86_400_000);
    const past = r.daysLeft < 0;
    return {
      id: r.id,
      date: r.dateLabel,
      at: pos(at.getTime()),
      what: r.name,
      past,
      note: past ? "Passed" : r.daysLeft === 0 ? "Today" : r.daysLeft === 1 ? "Tomorrow" : `In ${r.daysLeft} days`,
      soon: !past && r.daysLeft <= 3,
    };
  });
  return (
    <Tile icon={Calendar} title="Deadlines" className="sm:col-span-2">
      {rows.length === 0 ? (
        <Missing line="Application rounds: not verified yet" />
      ) : (
        <>
          <div role="img" aria-label={rows.map((r) => `${r.what} ${r.past ? "was due" : "is due"} ${r.date}`).join("; ")} className="relative pt-6 pb-1">
            <div className="relative h-1 rounded-full bg-track">
              <Grow to={today} className="bg-input" />
              {rows.map((g) => (
                <span key={g.id} className={cn("absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-[3px] ring-white", g.past ? "bg-input" : "bg-ink")} style={{ left: `${g.at}%` }} />
              ))}
              <motion.span
                className="absolute -top-5 flex -translate-x-1/2 flex-col items-center"
                style={{ left: `${today}%` }}
                initial={{ opacity: 0, y: -4 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.7, duration: 0.4, ease: EASE }}
              >
                <span className="text-[12px] leading-3 font-medium text-ink">Today</span>
                <span className="mt-1 h-3.5 w-px bg-ink" />
              </motion.span>
            </div>
            <div className="mt-2.5 grid grid-cols-7 text-[13px] text-muted-foreground">
              {MONTHS.map((m) => (
                <span key={m}>{m}</span>
              ))}
            </div>
          </div>
          <ul className="flex flex-col divide-y border-t">
            {rows.map((g) => (
              <li key={g.id} className="flex items-center gap-4 py-3 last:pb-0">
                <span className={cn("w-16 shrink-0 text-[17px] font-medium tracking-[-.01em] tabular-nums", g.past ? "text-muted-foreground" : "text-ink")}>{g.date}</span>
                <span className={cn("min-w-0 flex-1 text-sm", g.past ? "text-muted-foreground line-through decoration-ink-2 decoration-[1.5px]" : "text-ink")}>{g.what}</span>
                <span className={cn("flex shrink-0 items-center gap-1.5 text-[13px] tabular-nums", g.past ? "text-muted-foreground" : g.soon ? "font-medium text-bad-dark" : "font-medium text-ink")}>
                  {g.soon && <span aria-hidden="true" className="size-2 rounded-full bg-bad-dot" />}
                  {g.note}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </Tile>
  );
}

/* What an application needs. A filled dot means required, a ring means optional. */
function ApplyTile({ college }: { college: CollegeDetailProp }) {
  const r = college.requirements;
  const test =
    college.testPolicy === "REQUIRED"
      ? { value: "Required", sub: college.sat25 != null ? `Middle 50% ${college.sat25}–${college.sat75}` : "SAT or ACT", required: true }
      : college.testPolicy === "TEST_BLIND"
        ? { value: "Not read", sub: "Test-blind", required: false }
        : college.testPolicy === "UNKNOWN"
          ? { value: "—", sub: NONE, required: false }
          : { value: "Optional", sub: "Send if it helps", required: false };
  const needs: { label: string; value: string; sub: string; required: boolean }[] = [
    { label: "SAT or ACT", ...test },
    {
      label: "Essays",
      value: r ? String((r.commonAppRequired || r.platform === "COMMON_APP" ? 1 : 0) + r.supplementCount) : "—",
      sub: r ? (r.supplementCount ? `Personal essay + ${r.supplementCount} supplement${r.supplementCount === 1 ? "" : "s"}` : "Personal essay") : NONE,
      required: true,
    },
    { label: "Letters", value: r ? String(r.recCount) : "—", sub: r ? "From teachers" : NONE, required: Boolean(r && r.recCount > 0) },
    {
      label: "Fee",
      value: r?.appFeeUsd != null ? (r.appFeeUsd === 0 ? "Free" : `$${r.appFeeUsd}`) : "—",
      sub: r ? (r.feeWaiverAvailable ? "Waiver available" : "No waiver listed") : NONE,
      required: Boolean(r?.appFeeUsd),
    },
  ];
  return (
    <Tile icon={Clipboard} title="What they ask for" className="sm:col-span-2 lg:col-span-3">
      <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-[14px] bg-border shadow-[0_0_0_1px_var(--border)] lg:grid-cols-4">
        {needs.map((n, i) => (
          <li key={n.label} className="bg-white">
            <motion.div className="flex h-full flex-col gap-1 p-4" initial={{ opacity: 0, y: 6 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.07, duration: 0.5, ease: EASE }}>
              <span className="flex items-center gap-2 text-sm text-ink-2">
                <span aria-hidden="true" className={cn("size-2 rounded-full", n.required ? "bg-ink" : "shadow-[inset_0_0_0_1.5px_var(--muted-foreground)]")} />
                {n.label}
              </span>
              <span className={cn("text-[22px] font-medium tracking-[-.02em]", n.required ? "text-ink" : "text-ink-2")}>{n.value}</span>
              <span className="text-[13px] text-muted-foreground">{n.sub}</span>
            </motion.div>
          </li>
        ))}
      </ul>
      <div className="flex gap-4 text-[13px] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-ink" />
          Required
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-full shadow-[inset_0_0_0_1.5px_var(--muted-foreground)]" />
          Optional
        </span>
      </div>
    </Tile>
  );
}

function OutcomesTile({ college }: { college: CollegeDetailProp }) {
  const grad = pct(college.graduationRate);
  const ret = pct(college.retentionRate);
  return (
    <Tile icon={GraduationCap} title="Graduate">
      {grad != null ? <Big unit="finish in 6 years">{Math.round(grad)}%</Big> : <Big>—</Big>}
      <div className="mt-auto flex flex-col gap-2">
        {grad != null && (
          <div role="img" aria-label={`${Math.round(grad)}% graduate in 6 years`} className="relative h-3 overflow-hidden rounded-full bg-track">
            <Grow to={grad} className="bg-ink" />
          </div>
        )}
        <div className="text-[13px] text-muted-foreground">{ret != null ? <><span className="font-medium text-ink tabular-nums">{Math.round(ret)}%</span> come back for a second year</> : grad == null ? NONE : "Second-year return rate not verified yet"}</div>
      </div>
    </Tile>
  );
}

function MajorsTile({ college, studentMajor }: { college: CollegeDetailProp; studentMajor: string | null }) {
  const majors = college.popularMajors.slice(0, 4);
  const mine = (m: string) => Boolean(studentMajor && m.toLowerCase().includes(studentMajor.toLowerCase().split(" ")[0]!));
  return (
    <Tile icon={Book} title="Popular majors">
      {majors.length === 0 ? (
        <Missing />
      ) : (
        <ul className="flex flex-col gap-2.5">
          {majors.map((m, n) => (
            <li key={m} className="flex items-center gap-2 text-sm">
              <span className={cn("size-2 rounded-full", n === 0 ? "bg-ink" : n === 1 ? "bg-muted-foreground" : "bg-input")} />
              <span className="flex-1 text-ink">{m}</span>
              {mine(m) && <span className="text-[13px] text-muted-foreground">Your subject</span>}
            </li>
          ))}
        </ul>
      )}
    </Tile>
  );
}

function StudentsTile({ college }: { college: CollegeDetailProp }) {
  const intl = pct(college.intlPercent);
  const setting = { URBAN: "City campus", SUBURBAN: "Suburban campus", RURAL: "Rural campus" }[college.setting] ?? "";
  return (
    <Tile icon={Globe} title="Students">
      {college.undergradCount != null ? <Big unit="undergraduates">{college.undergradCount.toLocaleString("en-US")}</Big> : <Big>—</Big>}
      <div className="mt-auto flex flex-col gap-2">
        {intl != null ? (
          <>
            <div role="img" aria-label={`${Math.round(intl)}% international`} className="relative h-3 overflow-hidden rounded-full bg-track">
              <Grow to={intl} className="bg-ink" />
            </div>
            <div className="flex justify-between text-[13px] text-muted-foreground">
              <span>
                <span className="font-medium text-ink">{intl < 10 ? intl.toFixed(1) : Math.round(intl)}%</span> international
              </span>
              <span>{setting}</span>
            </div>
          </>
        ) : (
          <Missing line={setting || NONE} />
        )}
      </div>
    </Tile>
  );
}

export function CollegeBento({ college, fit, studentSat, studentMajor, signInUrl }: { college: CollegeDetailProp; fit: CollegeDetailFitProp; studentSat: number | null; studentMajor: string | null; signInUrl: string }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-flow-row-dense sm:grid-cols-2 lg:grid-cols-3">
      <FitTile college={college} fit={fit} studentSat={studentSat} signInUrl={signInUrl} />
      <CostTile college={college} />
      <AdmitTile college={college} />
      <DeadlineTile college={college} />
      <ApplyTile college={college} />
      <OutcomesTile college={college} />
      <MajorsTile college={college} studentMajor={studentMajor} />
      <StudentsTile college={college} />
    </div>
  );
}
