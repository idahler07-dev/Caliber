"use client";

import * as React from "react";
import { ExternalLink } from "lucide-react";
import { Card, Overline } from "@/components/ui/controls";
import { FactRow, SourceNote } from "@/components/ui/data";
import { intlCostOfAttendance } from "@/lib/money";
import { cn } from "@/lib/utils";

/*
 * Every College Scorecard and HUD fact Caliber has for one college
 * (data/colleges/README.md). A missing number reads "Not reported", never 0.
 * Public colleges' net prices are for in-state students, so they say so.
 * Each card names the source and the year its numbers describe.
 */

export const NOT_REPORTED = "Not reported";

export type CollegeFactsProp = {
  isPublic: boolean;
  scorecardRelease: string | null;
  admitRate: number | null;
  openAdmission: boolean | null;
  sat25: number | null;
  sat75: number | null;
  satAverage: number | null;
  act25: number | null;
  act75: number | null;
  testPolicy2027: "REQUIRED" | "TEST_OPTIONAL" | "TEST_BLIND" | null;
  undergradCount: number | null;
  intlPercent: number | null;
  studentFacultyRatio: number | null;
  retentionRate: number | null;
  graduationRate: number | null;
  pellPercent: number | null;
  medianEarnings10yr: number | null;
  tuitionInState: number | null;
  tuitionOutOfState: number | null;
  costOfAttendance: number | null;
  netPriceAvg: number | null;
  netPriceByIncome: { label: string; value: number | null }[];
  netPriceCalcUrl: string | null;
  rent: { area: string | null; studio: number | null; oneBed: number | null; twoBed: number | null; threeBed: number | null };
  topMajors: { cip: string; name: string; earn: number | null; debt: number | null }[];
  intlAid: { recipients: number | null; avgAwardUsd: number | null } | null;
  websiteUrl: string | null;
  zip: string | null;
};

const usd = (n: number | null) => (n === null ? null : `$${n.toLocaleString("en-US")}`);
const pct = (n: number | null) => (n === null ? null : `${Math.round(n * 100)}%`);
const range = (a: number | null, b: number | null) => (a !== null && b !== null ? `${a}–${b}` : null);

export const TEST_POLICY_LABEL = {
  REQUIRED: "Tests required",
  TEST_OPTIONAL: "Test-optional",
  TEST_BLIND: "Test-blind",
} as const;

function releaseLabel(release: string | null): string {
  if (!release) return "College Scorecard, most recent data";
  const d = new Date(`${release}T00:00:00Z`);
  return `College Scorecard, released ${d.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" })}`;
}

function Section({ title, children, note, className }: { title: string; children: React.ReactNode; note?: React.ReactNode; className?: string }) {
  return (
    <Card className={cn("gap-3", className)}>
      <Overline>{title}</Overline>
      {children}
      {note ? <SourceNote>{note}</SourceNote> : null}
    </Card>
  );
}

function Facts({ children }: { children: React.ReactNode }) {
  return <dl className="-my-3">{children}</dl>;
}

/* Net price by family income: one bar per band, the bands share one scale. */
function IncomeBars({ bands, isPublic }: { bands: CollegeFactsProp["netPriceByIncome"]; isPublic: boolean }) {
  const max = Math.max(1, ...bands.map((b) => b.value ?? 0));
  if (bands.every((b) => b.value === null)) {
    return <p className="text-sm text-muted-foreground">{NOT_REPORTED}</p>;
  }
  return (
    <figure aria-label={`Average net price by family income${isPublic ? ", in-state students" : ""}`}>
      <ul className="space-y-2.5">
        {bands.map((b) => (
          <li key={b.label} className="grid grid-cols-[88px_1fr_72px] items-center gap-3 text-sm">
            <span className="text-ink-2 tabular-nums">{b.label}</span>
            <span className="h-2 overflow-hidden rounded-full bg-track" aria-hidden="true">
              {b.value !== null ? (
                <span className="block h-full rounded-full bg-ink" style={{ width: `${Math.max(2, (b.value / max) * 100)}%` }} />
              ) : null}
            </span>
            <span className={cn("text-right tabular-nums", b.value === null ? "text-muted-foreground" : "font-medium text-ink")}>
              {b.value === null ? "—" : usd(b.value)}
            </span>
          </li>
        ))}
      </ul>
      {bands.some((b) => b.value === null) ? (
        <figcaption className="mt-2 text-label text-muted-foreground">— means not reported for that income band.</figcaption>
      ) : null}
    </figure>
  );
}

export function CollegeFacts({ facts }: { facts: CollegeFactsProp }) {
  const f = facts;
  const source = releaseLabel(f.scorecardRelease);
  const inState = f.isPublic ? " (in-state)" : "";
  const satRange = range(f.sat25, f.sat75);
  const actRange = range(f.act25, f.act75);
  const intlCoa = f.isPublic
    ? intlCostOfAttendance({
        control: "PUBLIC",
        costOfAttendance: f.costOfAttendance,
        tuitionInState: f.tuitionInState,
        tuitionOutOfState: f.tuitionOutOfState,
      })
    : null;
  const showEstOosCoa =
    f.isPublic && intlCoa !== null && intlCoa !== f.costOfAttendance;

  return (
    <section aria-labelledby="college-facts-title" className="space-y-4">
      <h2 id="college-facts-title" className="text-[20px] font-semibold leading-7 tracking-[-.02em] text-ink">
        The numbers
      </h2>
      <div className="grid gap-4 lg:grid-cols-2">
        <Section title="Admissions" note={`${source}. Fall admissions and test scores for the latest year reported to IPEDS.`}>
          <Facts>
            <FactRow missingText={NOT_REPORTED} label="Admit rate" value={f.openAdmission ? "Open admission" : pct(f.admitRate)} />
            <FactRow missingText={NOT_REPORTED} label="SAT middle 50%" value={satRange} />
            <FactRow missingText={NOT_REPORTED} label="SAT average" value={f.satAverage} />
            <FactRow missingText={NOT_REPORTED} label="ACT middle 50%" value={actRange} />
            <FactRow
              missingText={NOT_REPORTED}
              label="Testing, 2026-27"
              hint="From Caliber's checked list. Shown only for colleges we have checked."
              value={f.testPolicy2027 ? TEST_POLICY_LABEL[f.testPolicy2027] : null}
            />
          </Facts>
        </Section>

        <Section title="Students and outcomes" note={`${source}. Retention: students who came back for year two. Graduation: finished within 6 years (150% of normal time). Earnings: 10 years after starting.`}>
          <Facts>
            <FactRow missingText={NOT_REPORTED} label="Undergraduates" value={f.undergradCount?.toLocaleString("en-US")} />
            <FactRow missingText={NOT_REPORTED} label="International students" value={pct(f.intlPercent)} />
            <FactRow missingText={NOT_REPORTED} label="Students per teacher" value={f.studentFacultyRatio !== null ? `${f.studentFacultyRatio} to 1` : null} />
            <FactRow missingText={NOT_REPORTED} label="Came back for year two" value={pct(f.retentionRate)} />
            <FactRow missingText={NOT_REPORTED} label="Graduated in 6 years" value={pct(f.graduationRate)} />
            <FactRow missingText={NOT_REPORTED} label="Pell grant students" value={pct(f.pellPercent)} />
            <FactRow missingText={NOT_REPORTED} label="Median earnings after 10 years" value={usd(f.medianEarnings10yr)} />
          </Facts>
        </Section>

        <Section
          title="Cost a year"
          note={
            <>
              {source}. Net price is what US students on federal aid paid on average
              {f.isPublic ? ", at in-state tuition" : ""}. International students usually pay the full{f.isPublic ? " out-of-state" : ""} cost.
            </>
          }
        >
          <Facts>
            {f.isPublic ? <FactRow missingText={NOT_REPORTED} label="Tuition, in-state" value={usd(f.tuitionInState)} /> : null}
            <FactRow missingText={NOT_REPORTED} label={f.isPublic ? "Tuition, out-of-state" : "Tuition"} value={usd(f.tuitionOutOfState)} />
            <FactRow missingText={NOT_REPORTED} label={f.isPublic ? "Full cost of attendance (in-state)" : "Full cost of attendance"} value={usd(f.costOfAttendance)} />
            {showEstOosCoa ? (
              <FactRow missingText={NOT_REPORTED} label="Est. full cost (out-of-state)" value={usd(intlCoa)} />
            ) : null}
            <FactRow missingText={NOT_REPORTED} label={`Average net price${inState}`} value={usd(f.netPriceAvg)} />
          </Facts>
          <div className="pt-2">
            <div className="mb-3 text-sm text-ink-2">Net price by family income{inState}</div>
            <IncomeBars bands={f.netPriceByIncome} isPublic={f.isPublic} />
          </div>
          {f.netPriceCalcUrl ? (
            <a
              href={f.netPriceCalcUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-ink underline-offset-4 hover:underline"
            >
              The college&apos;s net price calculator
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </a>
          ) : null}
        </Section>

        <Section title="Rent nearby, per month" note={`HUD Fair Market Rent, FY2027${f.rent.area ? `, ${f.rent.area}` : ""}.`}>
          <Facts>
            <FactRow missingText={NOT_REPORTED} label="Studio" value={usd(f.rent.studio)} />
            <FactRow missingText={NOT_REPORTED} label="1 bedroom" value={usd(f.rent.oneBed)} />
            <FactRow missingText={NOT_REPORTED} label="2 bedrooms" value={usd(f.rent.twoBed)} />
            <FactRow missingText={NOT_REPORTED} label="3 bedrooms" value={usd(f.rent.threeBed)} />
          </Facts>
        </Section>

        <Section title="Top majors" note="College Scorecard, field of study data.">
          {f.topMajors.length === 0 ? (
            <p className="text-sm text-muted-foreground">{NOT_REPORTED}</p>
          ) : (
            <Facts>
              {f.topMajors.map((m) => (
                <FactRow
                  key={m.cip}
                  missingText={NOT_REPORTED}
                  label={m.name}
                  value={m.earn !== null ? `${usd(m.earn)} earnings` : null}
                />
              ))}
            </Facts>
          )}
        </Section>

        {f.intlAid ? (
          <Section title="Aid for international students" note="Common Data Set, section H6.">
            <Facts>
              <FactRow missingText={NOT_REPORTED} label="International students with aid" value={f.intlAid.recipients?.toLocaleString("en-US")} />
              <FactRow missingText={NOT_REPORTED} label="Average award" value={usd(f.intlAid.avgAwardUsd)} />
            </Facts>
          </Section>
        ) : null}
      </div>
    </section>
  );
}
