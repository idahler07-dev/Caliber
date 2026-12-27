"use client";

import Link from "next/link";
import * as React from "react";

import { ExternalLink } from "@/components/ui/icons";
import { AffordabilityBadge } from "@/components/ui/states";
import { formatUsd, policyGivesAid, yearlyCost } from "@/lib/money";
import { cn } from "@/lib/utils";

import type { CollegeDetailFitProp, CollegeDetailProp, CollegeDetailRound } from "./college-detail-view";
import { CARD } from "./college-visuals";
import { satScale } from "./sat-range";

type Props = {
  college: CollegeDetailProp;
  fit: CollegeDetailFitProp | null;
  isSignedIn: boolean;
  signInUrl: string;
  studentSat: number | null;
};

/** The four numbers a student came for, side by side on one card. */
export function CollegeAnswers(props: Props) {
  return (
    <section
      aria-label="The short answers"
      className={cn(CARD, "grid grid-cols-2 overflow-hidden @min-[600px]:grid-cols-4 @min-[600px]:py-5")}
    >
      <Chances {...props} />
      <Sat {...props} />
      <Cost {...props} />
      <Due college={props.college} />
    </section>
  );
}

/** Name, big value, one simple visual, one line. Rows line up across cells; an unknown fact drops its visual. */
function Cell({ label, value, small, visual, children }: { label: string; value: React.ReactNode; small?: boolean; visual?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="min-w-0 border-[#e4e2dc] px-3 py-3.5 @min-[780px]:px-5 even:border-l nth-[n+3]:border-t @min-[600px]:py-0 @min-[600px]:nth-[n+2]:border-l @min-[600px]:nth-[n+3]:border-t-0">
      <h2 className="text-sm @3xl:text-[16px] leading-5 font-semibold text-[#39393e]">{label}</h2>
      <p
        className={cn(
          "mt-0.5 flex min-h-9 items-end leading-[1.15] font-heading font-bold tracking-[-0.03em] break-words text-ink tabular-nums @3xl:min-h-12",
          small ? "text-[clamp(18px,6.4cqw,24px)] @3xl:text-[clamp(24px,3.2cqw,32px)]" : "text-[clamp(24px,8cqw,30px)] @3xl:text-[36px]",
        )}
      >
        {value}
      </p>
      {visual ? <div className="mt-2.5 flex min-h-6 items-center">{visual}</div> : null}
      {children ? <div className="mt-1.5 text-[13px] @3xl:text-sm leading-[18px] text-ink-2">{children}</div> : null}
    </div>
  );
}

function Pill({ tone = "bg-[#f1f2f5] text-[#37383e]", children }: { tone?: string; children: React.ReactNode }) {
  return (
    <span className={cn("inline-flex min-h-6 items-center rounded-xl px-2.5 @max-[310px]:px-1.5 py-1 text-xs font-semibold @3xl:text-[13px]", tone)}>
      {children}
    </span>
  );
}

const track = "relative h-2 w-full rounded-full bg-[#e6e6e9]";
const action = "font-medium text-brand-deep hover:underline max-md:inline-flex max-md:min-h-11 max-md:items-center";

function Chances({ college, fit, isSignedIn, signInUrl }: Props) {
  const raw = college.admitRate ?? college.facts?.admitRate ?? null;
  const rate = raw == null ? null : raw > 1 ? raw / 100 : raw;
  const open = college.facts?.openAdmission === true;
  const percent = rate == null ? null : rate < 0.1 ? Math.round(rate * 1000) / 10 : Math.round(rate * 100);
  const share = open ? 100 : percent;
  const frequency = percent != null && percent > 0 && percent < 1
    ? "Under 1 in 100"
    : `${Math.round(percent ?? 0)} in 100`;
  return (
    <Cell
      label="Admit rate"
      value={open ? "Open" : percent != null ? `${percent}%` : "Not listed"}
      small={!open && percent == null}
      visual={
        share != null ? (
          <div className={track} aria-hidden="true">
            <span className="absolute inset-y-0 left-0 rounded-full bg-brand-deep" style={{ width: `${share}%` }} />
          </div>
        ) : null
      }
    >
      <p>{open ? "Open admissions" : percent != null ? frequency : "Rate unavailable"}</p>
      {!isSignedIn ? (
        <Link href={signInUrl} className={action}>
          Sign in to see your fit
        </Link>
      ) : fit?.prompt ? (
        fit.prompt === NOT_ENOUGH ? (
          percent != null ? <p>Too few numbers to judge your fit.</p> : null
        ) : (
          <Link href="/profile" className={action}>
            {fit.prompt}
          </Link>
        )
      ) : null}
    </Cell>
  );
}

function Sat({ college, studentSat }: Props) {
  const lo = college.sat25 ?? college.facts?.sat25 ?? null;
  const hi = college.sat75 ?? college.facts?.sat75 ?? null;
  const blind = college.testPolicy === "TEST_BLIND" || college.facts?.testPolicy2027 === "TEST_BLIND";
  if (blind) return <Cell label="SAT" value="Not used" small visual={<Pill>Don’t send it</Pill>} />;

  const scale = lo != null && hi != null ? satScale([{ sat25: lo, sat75: hi }], studentSat) : null;
  const at = (n: number) => (scale ? ((Math.min(Math.max(n, scale.lo), scale.hi) - scale.lo) / (scale.hi - scale.lo)) * 100 : 0);
  const range = lo != null && hi != null ? `${lo}–${hi}` : null;
  return (
    <Cell
      label={studentSat != null ? "Your SAT" : "SAT range"}
      value={studentSat ?? range ?? "Not listed"}
      small={studentSat == null}
      visual={
        range && lo != null && hi != null ? (
          <div
            className={track}
            role="img"
            aria-label={`Half of admitted students scored ${lo} to ${hi} on the SAT.${studentSat != null ? ` You have ${studentSat}.` : ""}`}
          >
            <span className="absolute inset-y-0 rounded-full bg-[#303036]" style={{ left: `${at(lo)}%`, right: `${100 - at(hi)}%` }} />
            {studentSat != null ? (
              <span
                className="absolute top-1/2 size-4 -translate-1/2 rounded-full border-2 border-white bg-brand-deep shadow-[0_1px_3px_rgb(25_24_22/.35)]"
                style={{ left: `clamp(10px, ${at(studentSat)}%, calc(100% - 10px))` }}
              />
            ) : null}
          </div>
        ) : null
      }
    >
      <p>{range ? (studentSat != null ? `Middle half: ${range}` : "Middle 50%") : "No SAT range available."}</p>
    </Cell>
  );
}

function Cost({ college, fit }: Props) {
  const { cost, aid, pay, tuition, tuitionOnly } = collegeCost(college);
  const yours = pay ?? cost ?? tuition;
  const label = tuitionOnly ? (aid ? "Est. tuition" : "Annual tuition") : (aid ? "Est. yearly cost" : "Yearly cost");
  const [headline, line] = aidAnswer(college.aid);
  return (
    <Cell label={label} value={yours != null ? formatUsd(yours) : "Not listed"} small={yours == null} visual={aid ? <Pill>After average aid</Pill> : <Pill>{headline}</Pill>}>
      {aid && cost != null ? <p>{formatUsd(cost)} before aid</p> : null}
      {tuitionOnly ? <p>Excludes living costs</p> : null}
      {line ? <p>{line}</p> : null}
      {!tuitionOnly && yours != null && fit?.affordabilityRisk ? <AffordabilityBadge risk={fit.affordabilityRisk} className="mt-2" /> : null}
    </Cell>
  );
}

const daysLeft = (n: number) => (n === 0 ? "Today" : n === 1 ? "Tomorrow" : `${n} days left`);

function Due({ college }: { college: CollegeDetailProp }) {
  const rounds: CollegeDetailRound[] = [...college.rounds].sort((a, b) => a.daysLeft - b.daysLeft);
  const next = rounds.find((r) => r.daysLeft >= 0);
  const site = college.websiteUrl ?? college.facts?.websiteUrl ?? null;
  if (!next)
    return (
      <Cell label="Deadline" value={rounds.length ? "Closed" : "Not listed"} small>
        {site ? (
          <a href={site} target="_blank" rel="noopener noreferrer" className={cn(action, "inline-flex items-center gap-1.5")}>
            Check the college’s site
            <ExternalLink className="size-4 shrink-0" aria-hidden="true" />
          </a>
        ) : null}
      </Cell>
    );
  return (
    <Cell label="Deadline" value={next.dateLabel} visual={<Pill tone={next.daysLeft <= 7 ? "bg-[#ffebdc] text-[#9c3300]" : undefined}>{daysLeft(next.daysLeft)}</Pill>}>
      <p>{next.name}</p>
      {next.isBinding ? <p>You must go if admitted.</p> : next.isRestrictive ? <p>It limits where else you can apply early.</p> : null}
    </Cell>
  );
}

/** What the fit check says when a college shares nothing to compare a student with. */
export const NOT_ENOUGH = "Not enough data to judge";

export function collegeCost(college: CollegeDetailProp) {
  const f = college.facts;
  const result = yearlyCost({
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
  const tuition = classesCost(college);
  const tuitionOnly = tuition != null && (result.cost == null ||
    (result.cost === tuition && college.costOfAttendance == null && f?.costOfAttendance == null));
  return { ...result, tuition, tuitionOnly };
}

/** What classes cost a student from abroad. */
function classesCost({ control, tuition, facts: f }: CollegeDetailProp) {
  return control === "PUBLIC" ? (f?.tuitionOutOfState ?? tuition) : (tuition ?? f?.tuitionOutOfState ?? null);
}

/** The aid answer: a few words, and one line only when it changes what a student does. */
function aidAnswer(aid: CollegeDetailProp["aid"]): [string, string | null] {
  if (!aid) return ["Aid not listed", null];
  switch (aid.intlAidPolicy) {
    case "NEED_BLIND":
      return ["Aid available", null];
    case "NEED_AWARE":
      return ["Aid available", "Aid requests can affect admission."];
    case "LIMITED":
      return ["Little aid", "Few international students get any."];
    case "NONE":
      return aid.meritAidIntl ? ["Scholarships only", "No aid based on need."] : ["No need-based aid", "For international students."];
    default:
      return aid.meritAidIntl ? ["Gives scholarships", null] : ["Aid not listed", null];
  }
}
