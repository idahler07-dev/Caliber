"use client";

import Link from "next/link";
import * as React from "react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { ExternalLink } from "@/components/ui/icons";
import { AffordabilityBadge } from "@/components/ui/states";
import { formatUsd, policyGivesAid, yearlyCost } from "@/lib/money";
import { DURATION, EASE_EDITORIAL } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { CollegeDetailFitProp, CollegeDetailProp, CollegeDetailRound } from "./college-detail-view";
import { satScale, SatRange, ScoreChip, ScoreLine } from "./sat-range";

const VERDICT = { SAFETY: "A safe pick for you", MATCH: "About right for you", REACH: "Hard, worth a try" } as const;
const TONE = { SAFETY: "bg-ok-dot", MATCH: "bg-warn-dot", REACH: "bg-bad-dot" } as const;

const note = "text-[14px] leading-5 text-ink-2";
const quiet = "font-medium text-brand-deep underline-offset-4 hover:underline";

/** The three questions every student asks first, answered once each. */
export function CollegeAnswers({
  college,
  fit,
  isSignedIn,
  signInUrl,
  studentSat,
}: {
  college: CollegeDetailProp;
  fit: CollegeDetailFitProp;
  isSignedIn: boolean;
  signInUrl: string;
  studentSat: number | null;
}) {
  return (
    <section
      aria-label="The short answers"
      className="grid rounded-[20px] bg-white shadow-[inset_0_0_0_1px_var(--line)] @max-3xl:divide-y @3xl:grid-cols-3 @3xl:divide-x divide-line"
    >
      <Answer question="Can I get in?">
        <GetIn college={college} fit={fit} isSignedIn={isSignedIn} signInUrl={signInUrl} studentSat={studentSat} />
      </Answer>
      <Answer question="Can I afford it?">
        <Afford college={college} fit={fit} />
      </Answer>
      <Answer question="When is it due?">
        <Due college={college} />
      </Answer>
    </section>
  );
}

function Answer({ question, children }: { question: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col p-5 @3xl:p-6">
      <h2 className="text-[14px] leading-5 font-medium text-ink-muted">{question}</h2>
      {children}
    </div>
  );
}

const Headline = ({ children }: { children: React.ReactNode }) => (
  <p className="mt-1 text-[20px] leading-7 font-semibold tracking-[-0.015em] text-ink">{children}</p>
);

function GetIn({ college, fit, isSignedIn, signInUrl, studentSat }: { college: CollegeDetailProp; fit: CollegeDetailFitProp; isSignedIn: boolean; signInUrl: string; studentSat: number | null }) {
  const sat25 = college.sat25 ?? college.facts?.sat25 ?? null;
  const sat75 = college.sat75 ?? college.facts?.sat75 ?? null;
  const blind = college.testPolicy === "TEST_BLIND" || college.facts?.testPolicy2027 === "TEST_BLIND";
  const chart = !blind && sat25 != null && sat75 != null;
  const scale = satScale([{ sat25, sat75 }], studentSat);
  const open = college.facts?.openAdmission === true;
  const verdict = fit?.category ? VERDICT[fit.category] : open ? "Takes everyone who finished school" : isSignedIn ? "Tell us a little more" : "See your own chances";

  return (
    <>
      <Headline>{verdict}</Headline>
      {chart ? (
        <div className="relative mt-5">
          {studentSat != null ? (
            <div className="relative h-8">
              <ScoreChip score={studentSat} scale={scale} className="top-0" />
              <ScoreLine score={studentSat} scale={scale} className="top-6 -bottom-5" />
            </div>
          ) : null}
          <SatRange sat25={sat25} sat75={sat75} testBlind={false} score={studentSat} scale={scale} tone={fit?.category ? TONE[fit.category] : "bg-ink"} />
          <p className="text-[13px] leading-5 text-ink-muted">SAT of the middle half who got in</p>
        </div>
      ) : null}
      <div className="mt-4 flex flex-col items-start gap-3">
        {fit?.reason ? <p className={note}>{fit.reason}</p> : null}
        {blind && !fit?.reason ? <p className={note}>This college doesn’t look at SAT scores.</p> : null}
        {fit?.prompt === "Not enough data to judge" ? (
          <p className={note}>This college hasn’t shared enough numbers to judge.</p>
        ) : fit?.prompt ? (
          <Link href="/profile" className={cn(quiet, "text-[14px] leading-5")}>
            {fit.prompt}
          </Link>
        ) : null}
        {!isSignedIn ? (
          <Button asChild variant="secondary" size="sm" className="max-md:min-h-11">
            <Link href={signInUrl}>Sign in to see your fit</Link>
          </Button>
        ) : null}
      </div>
    </>
  );
}

/** One plain sentence for the college's aid policy, so no two places can disagree. */
function aidLine(aid: CollegeDetailProp["aid"]) {
  if (!aid) return null;
  switch (aid.intlAidPolicy) {
    case "NEED_BLIND":
      return aid.meetsFullNeedIntl ? "Covers everything you can’t pay. Asking for aid doesn’t hurt your chances." : "Asking for aid doesn’t hurt your chances.";
    case "NEED_AWARE":
      return aid.meetsFullNeedIntl ? "Covers everything you can’t pay, but asking for aid makes it harder to get in." : "Gives some aid, but asking for it makes it harder to get in.";
    case "LIMITED":
      return "Gives aid to only a few international students.";
    case "NONE":
      return aid.meritAidIntl ? "No aid based on need for international students. Merit scholarships only." : "No aid based on need for international students.";
    default:
      return null;
  }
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

function Afford({ college, fit }: { college: CollegeDetailProp; fit: CollegeDetailFitProp }) {
  const { cost, aid, pay } = collegeCost(college);
  const line = aidLine(college.aid);
  return (
    <>
      {pay != null && cost != null ? (
        <>
          <Headline>
            {formatUsd(pay)} <span className="text-[16px] font-medium tracking-normal text-ink-2">a year{aid ? ", after usual aid" : ""}</span>
          </Headline>
          {aid ? (
            <div className="mt-5">
              <div className="flex h-2.5 gap-0.5 overflow-hidden rounded-full" role="img" aria-label={`${formatUsd(cost)} full price: ${formatUsd(aid)} usual aid, ${formatUsd(pay)} left to pay`}>
                <Grow className="bg-ink" share={pay / cost} />
                <Grow className="bg-surface-3" share={aid / cost} />
              </div>
              <p className="mt-2 flex justify-between text-[13px] leading-5 text-ink-muted tabular-nums">
                <span>You pay</span>
                <span>Aid {formatUsd(aid)}</span>
              </p>
            </div>
          ) : null}
        </>
      ) : (
        <Headline>Price not published</Headline>
      )}
      <div className="mt-4 flex flex-col items-start gap-3">
        {fit?.affordabilityRisk ? <AffordabilityBadge risk={fit.affordabilityRisk} /> : null}
        {line ? <p className={note}>{line}</p> : null}
      </div>
    </>
  );
}

function Grow({ share, className }: { share: number; className: string }) {
  return (
    <motion.span
      className={cn("block h-full origin-left", className)}
      style={{ width: `${share * 100}%` }}
      initial={{ scaleX: 0 }}
      animate={{ scaleX: 1 }}
      transition={{ duration: DURATION.data, ease: EASE_EDITORIAL }}
    />
  );
}

const DAY = 86_400_000;
const MONTHS = ["Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar"];
const inDays = (n: number) => (n < 0 ? "Passed" : n === 0 ? "Today" : n === 1 ? "Tomorrow" : `In ${n} days`);

function Due({ college }: { college: CollegeDetailProp }) {
  const rounds = React.useMemo(() => [...college.rounds].sort((a, b) => a.daysLeft - b.daysLeft), [college.rounds]);
  const next = rounds.find((r) => r.daysLeft >= 0);
  const site = college.websiteUrl ?? college.facts?.websiteUrl;

  if (!rounds.length) {
    return (
      <>
        <Headline>Not listed yet</Headline>
        {site ? (
          <a href={site} target="_blank" rel="noopener noreferrer" className={cn(quiet, "mt-4 inline-flex items-center gap-1.5 text-[14px] leading-5")}>
            Check the college’s site
            <ExternalLink className="size-4" aria-hidden="true" />
          </a>
        ) : null}
      </>
    );
  }
  return (
    <>
      <Headline>
        {next ? (
          <>
            {next.dateLabel} <span className={cn("text-[16px] font-medium tracking-normal", next.daysLeft <= 3 ? "text-bad-dark" : "text-ink-2")}>{inDays(next.daysLeft).toLowerCase()}</span>
          </>
        ) : (
          "Closed for this year"
        )}
      </Headline>
      <Season rounds={rounds} next={next} />
      <ul className="mt-3 flex flex-col">
        {rounds.map((r) => (
          <li key={r.id} className="flex items-baseline justify-between gap-3 py-1 text-[14px] leading-5">
            <span className={r === next ? "font-medium text-ink" : "text-ink-muted"}>
              {r.name}
              {r.isBinding ? <span className="text-ink-muted"> · you must go if admitted</span> : null}
            </span>
            <span className={cn("shrink-0 tabular-nums", r === next ? "font-medium text-ink" : "text-ink-muted")}>{r === next ? r.dateLabel : r.daysLeft < 0 ? `${r.dateLabel}, passed` : r.dateLabel}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

/** September to March: where today sits, and which deadlines are still ahead. */
function Season({ rounds, next }: { rounds: CollegeDetailRound[]; next?: CollegeDetailRound }) {
  // Set after mount so the server and the browser never disagree about the time.
  const [now, setNow] = React.useState<number | null>(null);
  React.useEffect(() => setNow(Date.now()), []);
  const day = new Date(now ?? 0);
  const year = day.getUTCMonth() >= 6 ? day.getUTCFullYear() : day.getUTCFullYear() - 1;
  const start = Date.UTC(year, 8, 1);
  const end = Date.UTC(year + 1, 3, 1);
  const pos = (t: number) => Math.min(98.5, Math.max(1.5, ((t - start) / (end - start)) * 100));
  return (
    <div aria-hidden="true" className="mt-5">
      <div className="relative h-4">
        <span className="absolute inset-x-0 top-[5px] h-1.5 rounded-full bg-surface-3" />
        {now != null ? (
          <>
            <motion.span
              className="absolute top-[5px] left-0 h-1.5 origin-left rounded-full bg-ink"
              style={{ width: `${pos(now)}%` }}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: DURATION.data, ease: EASE_EDITORIAL }}
            />
            {rounds.map((r) => (
              <span
                key={r.id}
                className={cn("absolute top-0 size-4 -translate-x-1/2 rounded-full border-[3px] border-white", r === next ? "bg-brand" : r.daysLeft < 0 ? "bg-ink" : "bg-ink-muted")}
                style={{ left: `${pos(now + r.daysLeft * DAY)}%` }}
              />
            ))}
          </>
        ) : null}
      </div>
      <div className="mt-1 grid grid-cols-7 text-[13px] leading-5 text-ink-muted">
        {MONTHS.map((m, i) => (
          <span key={m} className={now != null && (day.getUTCMonth() + 4) % 12 === i ? "font-semibold text-ink" : undefined}>
            {m}
          </span>
        ))}
      </div>
    </div>
  );
}
