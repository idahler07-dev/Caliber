"use client";

import Link from "next/link";
import * as React from "react";

import { Button } from "@/components/ui/button";
import { ExternalLink } from "@/components/ui/icons";
import { AffordabilityBadge } from "@/components/ui/states";
import { formatUsd, policyGivesAid, yearlyCost } from "@/lib/money";
import { cn } from "@/lib/utils";

import type { CollegeDetailFitProp, CollegeDetailProp, CollegeDetailRound } from "./college-detail-view";
import { CARD, Gauge, MonthPage } from "./college-visuals";
import { satScale } from "./sat-range";

const VERDICT = { SAFETY: "Safe pick", MATCH: "About right", REACH: "Hard, worth a try" } as const;
const TONE = { SAFETY: "bg-ok-dot", MATCH: "bg-warn-dot", REACH: "bg-bad-dot" } as const;

/** The three things a student opens this page for, one picture each. */
export function CollegeAnswers({ college, fit, isSignedIn, signInUrl, studentSat }: { college: CollegeDetailProp; fit: CollegeDetailFitProp | null; isSignedIn: boolean; signInUrl: string; studentSat: number | null }) {
  return (
    <section aria-label="The short answers" className="grid gap-3 @3xl:grid-cols-3 @3xl:gap-4">
      <Chances college={college} fit={fit} isSignedIn={isSignedIn} signInUrl={signInUrl} studentSat={studentSat} />
      <Afford college={college} fit={fit} />
      <Due college={college} />
    </section>
  );
}

function Answer({ question, stage, value, line, dot, children }: { question: string; stage: React.ReactNode; value: React.ReactNode; line?: React.ReactNode; dot?: string; children?: React.ReactNode }) {
  return (
    <div className={cn(CARD, "flex min-w-0 flex-col p-5 @3xl:p-6")}>
      <h2 className="text-[16px] leading-6 font-semibold text-ink">{question}</h2>
      <div className="flex min-h-[196px] items-center justify-center py-5 @3xl:min-h-[212px]">{stage}</div>
      <p className="flex items-center gap-2.5 text-[20px] leading-7 font-semibold tracking-[-0.015em] text-balance text-ink">
        {dot ? <span className={cn("size-3 shrink-0 rounded-full", dot)} aria-hidden="true" /> : null}
        {value}
      </p>
      {line ? <p className="mt-0.5 text-[14px] leading-5 text-pretty text-ink-2">{line}</p> : null}
      {children}
    </div>
  );
}

const big = "text-[40px] leading-[44px] font-bold tracking-[-0.045em] text-ink tabular-nums";
const huge = "text-[56px] leading-[56px] font-bold tracking-[-0.05em] text-ink tabular-nums";

type Slice = { label: string; amount: string; share: number; className: string };

/** A bill: the total, one bar, and what the bar is made of. */
function Slip({ total, unit, label, slices }: { total: string; unit: string; label: string; slices: Slice[] }) {
  return (
    <div role="img" aria-label={label} className="w-full">
      <p className={huge}>{total}</p>
      <p className="mt-1.5 text-[14px] leading-5 text-ink-muted">{unit}</p>
      <div className="mt-5 flex gap-1">
        {slices.map((s) => (
          <span key={s.label} className={cn("h-6 min-w-3 rounded-[7px]", s.className)} style={{ flexGrow: s.share, flexBasis: 0 }} />
        ))}
      </div>
      {slices.length > 1 ? (
        <div className="mt-3 flex flex-wrap justify-between gap-x-4 gap-y-1">
          {slices.map((s) => (
            <span key={s.label} className="flex items-center gap-2 text-[14px] leading-5 text-ink-2">
              <span className={cn("size-3 rounded-[4px]", s.className)} />
              {s.label} <span className="font-semibold text-ink tabular-nums">{s.amount}</span>
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function Chances({ college, fit, isSignedIn, signInUrl, studentSat }: { college: CollegeDetailProp; fit: CollegeDetailFitProp | null; isSignedIn: boolean; signInUrl: string; studentSat: number | null }) {
  const sat25 = college.sat25 ?? college.facts?.sat25 ?? null;
  const sat75 = college.sat75 ?? college.facts?.sat75 ?? null;
  const blind = college.testPolicy === "TEST_BLIND" || college.facts?.testPolicy2027 === "TEST_BLIND";
  const open = college.facts?.openAdmission === true;
  const scale = !blind && sat25 != null && sat75 != null ? satScale([{ sat25, sat75 }], studentSat) : null;
  const rate = college.admitRate ?? college.facts?.admitRate ?? null;
  const share = rate == null ? null : rate > 1 ? rate / 100 : rate;

  const stage =
    scale && sat25 != null && sat75 != null ? (
      <Gauge
        {...scale}
        from={sat25}
        to={sat75}
        score={studentSat}
        label={`Half of admitted students scored ${sat25} to ${sat75} on the SAT.${studentSat ? ` You have ${studentSat}.` : ""}`}
      >
        <span className={studentSat ? big : "block text-[24px] leading-8 font-bold tracking-[-0.03em] text-ink tabular-nums"}>{studentSat ?? `${sat25}–${sat75}`}</span>
        <span className="block text-[14px] leading-5 text-ink-muted">{studentSat ? "your SAT" : "usual SAT"}</span>
      </Gauge>
    ) : (
      <div className="w-full">
        <p className={huge}>{open ? "Open" : share == null ? "?" : `${Math.max(1, Math.round(share * 100))}%`}</p>
        <p className="mt-1.5 text-[14px] leading-5 text-ink-muted">{open ? "to everyone who applies" : share == null ? "how many get in" : "of students get in"}</p>
        {share != null && !open ? (
          <div className="mt-5 flex gap-1">
            <span className="h-6 min-w-3 rounded-[7px] bg-(--c)" style={{ flexGrow: share, flexBasis: 0 }} />
            <span className="h-6 rounded-[7px] bg-(--c-line)" style={{ flexGrow: 1 - share, flexBasis: 0 }} />
          </div>
        ) : null}
      </div>
    );

  const value = fit?.category ? VERDICT[fit.category] : open ? "Open to everyone" : isSignedIn ? "Tell us more" : "See your chances";
  return (
    <Answer
      question="Can I get in?"
      stage={stage}
      value={value}
      dot={fit?.category ? TONE[fit.category] : undefined}
      line={
        blind ? (
          "SAT scores aren’t used here."
        ) : fit?.prompt ? (
          fit.prompt === "Not enough data to judge" ? (
            "This college shares too few numbers to judge."
          ) : (
            <Link href="/profile" className="font-medium text-brand-deep hover:underline max-md:inline-flex max-md:min-h-11 max-md:items-center">
              {fit.prompt}
            </Link>
          )
        ) : scale && studentSat ? (
          <>Middle half got {sat25}–{sat75}</>
        ) : null
      }
    >
      {!isSignedIn ? (
        <Button asChild variant="secondary" size="sm" className="mt-3 self-start max-md:min-h-11">
          <Link href={signInUrl}>Sign in to see your fit</Link>
        </Button>
      ) : null}
    </Answer>
  );
}

export function collegeCost(college: CollegeDetailProp) {
  const f = college.facts;
  return yearlyCost({
    control: college.control,
    costOfAttendance: college.costOfAttendance ?? f?.costOfAttendance ?? null,
    tuitionInState: f?.tuitionInState ?? null,
    tuitionOutOfState: f?.tuitionOutOfState ?? null,
    tuition: college.tuition,
    avgIntlAwardUsd: college.aid?.avgIntlAwardUsd ?? null,
    givesIntlAid: policyGivesAid(college.aid?.intlAidPolicy ?? "") || Boolean(college.aid?.meritAidIntl),
    intlAidPolicy: college.aid?.intlAidPolicy,
    meritAidIntl: college.aid?.meritAidIntl,
  });
}

/** What classes cost a student from abroad. */
export function classesCost({ control, tuition, facts: f }: CollegeDetailProp) {
  return control === "PUBLIC" ? (f?.tuitionOutOfState ?? tuition) : (tuition ?? f?.tuitionOutOfState ?? null);
}

/** The aid answer: a few words, and one line only when it changes what a student does. */
function aidAnswer(aid: CollegeDetailProp["aid"]): [string, string | null] {
  if (!aid) return ["Aid not listed", null];
  switch (aid.intlAidPolicy) {
    case "NEED_BLIND":
      return [aid.meetsFullNeedIntl ? "Covers all your need" : "Gives aid", "Asking won’t hurt your chances."];
    case "NEED_AWARE":
      return [aid.meetsFullNeedIntl ? "Covers all your need" : "Gives aid", "Asking can hurt your chances."];
    case "LIMITED":
      return ["Little aid", "Few international students get any."];
    case "NONE":
      return aid.meritAidIntl ? ["Scholarships only", "No aid based on need."] : ["No need-based aid", "For international students."];
    default:
      return aid.meritAidIntl ? ["Gives scholarships", null] : ["Aid not listed", null];
  }
}

function Afford({ college, fit }: { college: CollegeDetailProp; fit: CollegeDetailFitProp | null }) {
  const { cost, aid, pay } = collegeCost(college);
  const yours = pay ?? cost;
  const classes = classesCost(college);
  const slices: Slice[] =
    cost == null || yours == null
      ? []
      : aid
        ? [
            { label: "You pay", amount: formatUsd(yours), share: yours, className: "bg-ink" },
            { label: "Usual aid", amount: formatUsd(aid), share: aid, className: "bg-[#23995f]" },
          ]
        : classes != null && classes < cost
          ? [
              { label: "Classes", amount: formatUsd(classes), share: classes, className: "bg-ink" },
              { label: "Living", amount: formatUsd(cost - classes), share: cost - classes, className: "bg-(--c)" },
            ]
          : [{ label: "Total", amount: formatUsd(cost), share: 1, className: "bg-ink" }];
  const [headline, line] = aidAnswer(college.aid);
  return (
    <Answer
      question="Can I afford it?"
      stage={
        cost != null && yours != null ? (
          <Slip
            total={formatUsd(yours)}
            unit={aid ? `a year, of ${formatUsd(cost)}` : "a year"}
            label={aid ? `You pay about ${formatUsd(yours)} of ${formatUsd(cost)} after usual aid.` : `About ${formatUsd(cost)} a year.`}
            slices={slices}
          />
        ) : (
          <div className="w-full">
            <p className={huge}>?</p>
            <p className="mt-1.5 text-[14px] leading-5 text-ink-muted">Yearly price not listed</p>
          </div>
        )
      }
      value={headline}
      line={line}
    >
      {fit?.affordabilityRisk ? <AffordabilityBadge risk={fit.affordabilityRisk} className="mt-3 self-start" /> : null}
    </Answer>
  );
}

const inDays = (n: number) => (n < 0 ? "Passed" : n === 0 ? "Today" : n === 1 ? "Tomorrow" : `In ${n} days`);

function Due({ college }: { college: CollegeDetailProp }) {
  const rounds: CollegeDetailRound[] = [...college.rounds].sort((a, b) => a.daysLeft - b.daysLeft);
  const next = rounds.find((r) => r.daysLeft >= 0) ?? null;
  const site = college.websiteUrl ?? college.facts?.websiteUrl ?? null;
  const others = rounds.filter((r) => r !== next);
  return (
    <Answer
      question="When is it due?"
      stage={next ? <MonthPage dateLabel={next.dateLabel} note={inDays(next.daysLeft)} /> : <MonthPage dateLabel={null} note={rounds.length ? "Closed" : "Not listed"} />}
      value={next ? next.name : rounds.length ? "Closed this year" : "Not listed yet"}
      line={
        next ? (
          next.isBinding ? "You must go if admitted." : next.isRestrictive ? "It limits where else you can apply early." : null
        ) : null
      }
    >
      {others.length ? (
        <ul aria-label="Other rounds" className="mt-3 flex flex-wrap gap-1.5">
          {others.map((r) => (
            <li key={r.id} className={cn("rounded-full bg-surface-2 px-3 py-1 text-[13px] leading-5", r.daysLeft < 0 ? "text-ink-muted" : "text-ink")}>
              {r.name} <span className="font-semibold tabular-nums">{r.dateLabel}</span>
              {r.daysLeft < 0 ? ", closed" : ""}
            </li>
          ))}
        </ul>
      ) : null}
      {!next && site ? (
        <a href={site} target="_blank" rel="noreferrer" className="mt-1 inline-flex min-h-11 items-center gap-1.5 self-start text-[14px] font-medium text-brand-deep hover:underline">
          Check the college’s site
          <ExternalLink className="size-4" aria-hidden="true" />
        </a>
      ) : null}
    </Answer>
  );
}
