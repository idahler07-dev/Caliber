"use client";

import styles from "./college-controls.module.css";
import { Explanation } from "./college-explanation";
import Link from "next/link";
import * as React from "react";

import { ExternalLink } from "./college-icons";
import { AffordabilityBadge } from "@/components/ui/states";
import { formatUsd, policyGivesAid, yearlyCost } from "@/lib/money";
import { cn } from "@/lib/utils";

import type { CollegeDetailFitProp, CollegeDetailProp, CollegeDetailRound } from "./college-detail-view";
import { satScale } from "./sat-range";

type Props = {
  jumpTo: (id: "applying" | "aid", section?: "academics" | "requirements") => void;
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
      className={styles.metrics}
    >
      <Chances {...props} />
      <Sat {...props} />
      <Cost {...props} />
      <Due jumpTo={props.jumpTo} college={props.college} />
    </section>
  );
}

/** Name, big value, one simple visual, one line. Rows line up across cells; an unknown fact drops its visual. */
function Cell({ onOpen, label, value, small, visual, children, info }: { onOpen: () => void; info?: React.ReactNode; label: string; value: React.ReactNode; small?: boolean; visual?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <div className="flex min-h-6 items-center gap-0.5"><h2 className="text-[13px] @3xl:text-[15px] leading-5 font-medium text-[#52535b]">{label}</h2>{info}</div>
      <button type="button" onClick={onOpen} aria-label={`${label}: ${value}. View details`}
        className={cn(
          styles.metricValue,
          "flex text-left min-h-11 items-center leading-[1.15] font-heading font-[660] tracking-[-0.035em] break-words text-ink tabular-nums @3xl:min-h-10",
          small ? "text-[clamp(17px,6.35cqw,25px)] @3xl:text-[clamp(23px,2.95cqw,32px)]" : "text-[clamp(21px,7.25cqw,30px)] @3xl:text-[33px]",
        )}
      >
        {value}
      </button>
      {visual ? <div className="flex min-h-5 items-center">{visual}</div> : null}
      {children ? <div className="text-[13px] @3xl:text-sm leading-[18px] text-ink-2">{children}</div> : null}
    </div>
  );
}

function Detail({ children }: { children: React.ReactNode }) {
  return <span className="text-[13px] font-medium text-[#494b54] @3xl:text-sm">{children}</span>;
}

const track = "relative h-1.5 w-full rounded-full bg-[#f1f0ee]";
const action = "font-medium text-[#202023] hover:underline max-md:inline-flex max-md:min-h-11 max-md:items-center";

function Chances({ jumpTo, college, fit, isSignedIn, signInUrl }: Props) {
  const raw = college.admitRate ?? college.facts?.admitRate ?? null;
  const rate = raw == null ? null : raw > 1 ? raw / 100 : raw;
  const open = college.facts?.openAdmission === true;
  const percent = rate == null ? null : rate < 0.1 ? Math.round(rate * 1000) / 10 : Math.round(rate * 100);

  const frequency = percent != null && percent > 0 && percent < 1
    ? "Under 1 in 100"
    : `${Math.round(percent ?? 0)} in 100`;
  return (
    <Cell onOpen={() => jumpTo("applying")}
      label="Admit rate"
      value={open ? "Open" : percent != null ? `${percent}%` : "Not listed"}
      small={!open && percent == null}
      visual={isSignedIn && !open && percent != null ? <Detail>{frequency}</Detail> : null}
    >
      {fit?.prompt === NOT_ENOUGH && percent != null ? <p>Too few numbers to judge your fit.</p> : null}
      {!isSignedIn ? (
        <Link href={signInUrl} className="inline-flex min-h-6 items-center font-medium text-[#075c78] underline decoration-[#a3c3cb] underline-offset-4 hover:decoration-current">
          Sign in to see your fit
        </Link>
      ) : fit?.prompt && fit.prompt !== NOT_ENOUGH ? (
        <Link href="/profile" className={action}>
          {fit.prompt}
        </Link>
      ) : null}
    </Cell>
  );
}

function Sat({ jumpTo, college, studentSat }: Props) {
  const lo = college.sat25 ?? college.facts?.sat25 ?? null;
  const hi = college.sat75 ?? college.facts?.sat75 ?? null;
  const blind = college.testPolicy === "TEST_BLIND" || college.facts?.testPolicy2027 === "TEST_BLIND";
  if (blind) return <Cell onOpen={() => jumpTo("applying", "requirements")} label="SAT" value="Not used" small visual={<Detail>Don’t send it</Detail>} />;

  const scale = lo != null && hi != null ? satScale([{ sat25: lo, sat75: hi }], studentSat) : null;
  const at = (n: number) => (scale ? ((Math.min(Math.max(n, scale.lo), scale.hi) - scale.lo) / (scale.hi - scale.lo)) * 100 : 0);
  const range = lo != null && hi != null ? `${lo}–${hi}` : null;
  return (
    <Cell onOpen={() => jumpTo("applying", range ? "academics" : "requirements")}
      label={studentSat != null ? "Your SAT" : "SAT range"}
      value={studentSat ?? range ?? "Not listed"}
      small={studentSat == null}
      visual={
        range && studentSat != null && lo != null && hi != null ? (
          <div
            className={track}
            role="img"
            aria-label={`Half of admitted students scored ${lo} to ${hi} on the SAT.${studentSat != null ? ` You have ${studentSat}.` : ""}`}
          >
            <span className="absolute inset-y-0 rounded-full bg-[#38383c]" style={{ left: `${at(lo)}%`, right: `${100 - at(hi)}%` }} />
            {studentSat != null ? (
              <span
                className="absolute top-1/2 size-4 -translate-1/2 rounded-full border-2 border-white bg-brand-deep shadow-[0_1px_3px_rgb(25_24_22/.35)]"
                style={{ left: `clamp(10px, ${at(studentSat)}%, calc(100% - 10px))` }}
              />
            ) : null}
          </div>
        ) : range ? <Detail>Middle 50%</Detail> : null
      }
    >
      {studentSat != null ? <p>{range ? `Middle half: ${range}` : "No SAT range available."}</p> : null}
    </Cell>
  );
}

function Cost({ jumpTo, college, fit }: Props) {
  const { cost, aid, pay, tuition, tuitionOnly } = collegeCost(college);
  const yours = pay ?? cost ?? tuition;
  const label = tuitionOnly ? (aid ? "Est. tuition" : "Annual tuition") : (aid ? "Est. per year" : "Yearly cost");
  const [headline, line] = aidAnswer(college.aid);
  return (
    <Cell onOpen={() => jumpTo("aid")} label={label} info={line || tuitionOnly ? (
      <Explanation title={label}>
        {aid && cost != null ? <p>{formatUsd(cost)} before aid</p> : null}
        {tuitionOnly ? <p>Excludes living costs</p> : null}
        {line ? <p>{line}</p> : null}
      </Explanation>
    ) : null} value={yours != null ? formatUsd(yours) : "Not listed"} small={yours == null} visual={aid ? <Detail>After average aid</Detail> : <Detail>{headline}</Detail>}>
      {!tuitionOnly && yours != null && fit?.affordabilityRisk ? <AffordabilityBadge risk={fit.affordabilityRisk} className="mt-2" /> : null}
    </Cell>
  );
}

export const daysLeft = (n: number) => (n === 0 ? "Today" : n === 1 ? "Tomorrow" : `${n} days left`);

function Due({ jumpTo, college }: Pick<Props, "college" | "jumpTo">) {
  const rounds: CollegeDetailRound[] = [...college.rounds].sort((a, b) => a.daysLeft - b.daysLeft);
  const next = rounds.find((r) => r.daysLeft >= 0);
  const site = college.websiteUrl ?? college.facts?.websiteUrl ?? null;
  if (!next)
    return (
      <Cell onOpen={() => jumpTo("applying")} label="Deadline" value={rounds.length ? "Closed" : "Not listed"} small>
        {site ? (
          <a href={site} target="_blank" rel="noopener noreferrer" className={cn(action, "inline-flex items-center gap-1.5")}>
            Check the college’s site
            <ExternalLink className="size-4 shrink-0" aria-hidden="true" />
          </a>
        ) : null}
      </Cell>
    );
  return (
    <Cell onOpen={() => jumpTo("applying")} label="Deadline" value={next.dateLabel} visual={<Detail>{daysLeft(next.daysLeft)}</Detail>}>
      <p>{next.name}{next.isBinding ? " · Binding" : next.isRestrictive ? " · Restrictive" : ""}</p>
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
