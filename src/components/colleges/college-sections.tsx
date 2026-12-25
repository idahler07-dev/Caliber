"use client";

import * as React from "react";
import { ExternalLink } from "@/components/ui/icons";
import { FeeSolid, LetterSolid, PenSolid, TestSolid } from "./ask-icons";
import { formatUsd } from "@/lib/money";
import { cn } from "@/lib/utils";
import { collegeCost } from "./college-answers";
import type { CollegeDetailFitProp, CollegeDetailProp } from "./college-detail-view";
import { WeighingCard } from "./weighing-card";

const PLATFORM = { COMMON_APP: "Common App", UC: "UC Application", COALITION: "Coalition App", DIRECT: "The college’s own site" } as const;
const SETTING = { URBAN: "In a city", SUBURBAN: "In the suburbs", RURAL: "In the countryside" } as const;

const pct = (v: number | null | undefined) => (v == null ? null : `${Math.round(v <= 1 ? v * 100 : v)}%`);
const usd = (v: number | null | undefined) => (v == null ? null : formatUsd(v));

type Row = [label: string, value: React.ReactNode | null | undefined | false];

/** Label and value on hairlines. A fact we don't have is left out, never "Not reported". */
function Rows({ title, rows }: { title: string; rows: Row[] }) {
  const known = rows.filter(([, v]) => v != null && v !== false && v !== "");
  if (!known.length) return null;
  return (
    <section>
      <h3 className="text-[16px] leading-6 font-semibold text-ink">{title}</h3>
      <dl className="mt-2 divide-y divide-line">
        {known.map(([label, value]) => (
          <div key={label} className="flex items-baseline justify-between gap-6 py-3 text-[14px] leading-5">
            <dt className="shrink-0 text-ink-muted">{label}</dt>
            <dd className="text-right font-medium text-ink tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

const Pair = ({ children }: { children: React.ReactNode }) => (
  <div className="grid gap-x-14 gap-y-8 @3xl:grid-cols-2">{children}</div>
);

export function ApplyingSection({ college, fit, timeZone }: { college: CollegeDetailProp; fit: CollegeDetailFitProp; timeZone: string | null }) {
  const r = college.requirements;
  const policy = college.testPolicy !== "UNKNOWN" ? college.testPolicy : (college.facts?.testPolicy2027 ?? null);
  const essays = r ? (r.commonAppRequired ? 1 : 0) + r.supplementCount : 0;
  const asks = [
    policy ? { icon: TestSolid, value: policy === "REQUIRED" ? "Needed" : policy === "TEST_BLIND" ? "Not used" : "Optional", label: "SAT" } : null,
    r ? { icon: PenSolid, value: String(essays), label: essays === 1 ? "Essay" : "Essays" } : null,
    r ? { icon: LetterSolid, value: String(r.recCount), label: r.recCount === 1 ? "Letter" : "Letters" } : null,
    r?.appFeeUsd != null ? { icon: FeeSolid, value: r.appFeeUsd === 0 ? "Free" : formatUsd(r.appFeeUsd), label: r.appFeeUsd > 0 && r.feeWaiverAvailable ? "Fee, can be waived" : "Fee" } : null,
  ].filter((a) => a != null);

  return (
    <div className="flex flex-col gap-10">
      {asks.length ? (
        <ul className="grid grid-cols-2 gap-x-6 gap-y-6 @3xl:grid-cols-4" aria-label="What they ask for">
          {asks.map(({ icon: Icon, value, label }) => (
            <li key={label} className="flex items-center gap-3">
              <Icon className="size-7 shrink-0 text-ink" aria-hidden="true" />
              <span className="min-w-0">
                <span className="block text-[20px] leading-6 font-semibold tracking-[-0.015em] text-ink tabular-nums">{value}</span>
                <span className="block text-[13px] leading-5 text-ink-muted">{label}</span>
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      <Pair>
        <Rows
          title="The application"
          rows={[
            ["Apply on", r && r.platform !== "OTHER" ? PLATFORM[r.platform] : null],
            ["Interview", r?.interviewPolicy],
            ["Deadline times", timeZone && college.rounds.length ? timeZone.replace(/_/g, " ").split("/").pop() + " time" : null],
          ]}
        />
        <Rows
          title="English test"
          rows={[
            ["IELTS", r?.englishMinIelts != null ? `${r.englishMinIelts} or higher` : null],
            ["TOEFL", r?.englishMinToefl != null ? `${r.englishMinToefl} or higher` : null],
            ["Duolingo", r?.englishMinDet != null ? `${r.englishMinDet} or higher` : null],
            ["Can be waived", r?.englishWaiverAvailable ? "Yes" : null],
          ]}
        />
      </Pair>
      {r?.notes ? <p className="max-w-[640px] text-[14px] leading-6 text-ink-2">{r.notes}</p> : null}
      {fit?.whatWouldChange.length ? (
        <section>
          <h3 className="text-[16px] leading-6 font-semibold text-ink">What would help you</h3>
          <ul className="mt-2 flex max-w-[640px] flex-col gap-2 text-[14px] leading-6 text-ink-2">
            {fit.whatWouldChange.slice(0, 3).map((w) => (
              <li key={w} className="flex gap-3">
                <span aria-hidden="true" className="mt-2.5 size-1.5 shrink-0 rounded-full bg-brand" />
                {w}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <WeighingCard slug={college.slug} name={college.name} />
    </div>
  );
}

export function MoneySection({ college }: { college: CollegeDetailProp }) {
  const { aid: a, facts: f } = college;
  const { cost, aid } = collegeCost(college);
  const tuition = college.control === "PUBLIC" ? (f?.tuitionOutOfState ?? college.tuition) : (college.tuition ?? f?.tuitionOutOfState ?? null);
  const calc = a?.netPriceCalcUrl ?? f?.netPriceCalcUrl ?? null;
  const gives = a != null && (a.intlAidPolicy !== "NONE" || a.meritAidIntl);
  const recipients = gives ? (a?.intlRecipientsCount ?? f?.intlAid?.recipients ?? null) : null;
  const out = college.anonymizedOutcomes;
  return (
    <div className="flex flex-col gap-10">
      <Pair>
        <Rows
          title="The price"
          rows={[
            ["Tuition", usd(tuition)],
            ["Living and other costs", cost != null && tuition != null && cost > tuition ? usd(cost - tuition) : null],
            ["Everything, for one year", aid ? usd(cost) : null],
            ["One-bedroom rent nearby", f?.rent.oneBed != null ? `${formatUsd(f.rent.oneBed)} a month` : null],
          ]}
        />
        <Rows
          title="Aid for international students"
          rows={[
            ["Merit scholarships", a?.meritAidIntl ? "Yes" : null],
            ["Students who got aid", recipients ? recipients.toLocaleString("en-US") : null],
            ["Forms", a ? [a.cssProfileRequired ? `CSS Profile${a.cssFeeWaiverAvailable ? " (fee can be waived)" : ""}` : null, a.isfaaAccepted ? "ISFAA" : null].filter(Boolean).join(", ") : null],
            ["Aid deadline", a?.aidDeadlineNote],
            ["Caliber students paid", out.count >= 5 && out.avgNetCostUsd != null ? `${formatUsd(out.avgNetCostUsd)} on average` : null],
          ]}
        />
      </Pair>
      {calc ? (
        <a href={calc} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 self-start text-[14px] font-medium text-brand-deep underline-offset-4 hover:underline">
          Work out your own price
          <ExternalLink className="size-4" aria-hidden="true" />
        </a>
      ) : null}
    </div>
  );
}

export function CampusSection({ college, major }: { college: CollegeDetailProp; major: string | null }) {
  const f = college.facts;
  const majors = college.popularMajors.length ? college.popularMajors : (f?.topMajors.map((m) => m.name) ?? []);
  const mine = (m: string) => major != null && m.toLowerCase() === major.toLowerCase();
  const graduate = college.graduationRate ?? f?.graduationRate ?? null;
  const act = f?.act25 != null && f.act75 != null ? `${f.act25}–${f.act75}` : null;
  return (
    <div className="flex flex-col gap-10">
      {majors.length ? (
        <section>
          <h3 className="text-[16px] leading-6 font-semibold text-ink">Popular majors</h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {majors.slice(0, 8).map((m) => (
              <li key={m} className={cn("rounded-full px-3.5 py-1.5 text-[14px] leading-5", mine(m) ? "bg-brand-tint font-medium text-brand-deep" : "bg-surface-2 text-ink")}>
                {m}
                {mine(m) ? " · yours" : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <Pair>
        <Rows
          title="After you start"
          rows={[
            ["Come back for year two", pct(college.retentionRate ?? f?.retentionRate)],
            ["Graduate", pct(graduate)],
            ["Pay, ten years after starting", f?.medianEarnings10yr != null ? `${formatUsd(f.medianEarnings10yr)} a year` : null],
          ]}
        />
        <Rows
          title="Who and where"
          rows={[
            ["International students", pct(college.intlPercent ?? f?.intlPercent)],
            ["Students per teacher", f?.studentFacultyRatio != null ? String(Math.round(f.studentFacultyRatio)) : null],
            ["Campus", SETTING[college.setting]],
            ["Average GPA", college.gpaAvg != null ? college.gpaAvg.toFixed(2) : null],
            ["ACT, middle half", act],
          ]}
        />
      </Pair>
    </div>
  );
}

