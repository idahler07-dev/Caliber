import * as React from "react";

import { Button } from "@/components/ui/button";
import { Calculator, Check, TrendUp } from "@/components/ui/icons";
import { formatUsd } from "@/lib/money";
import { cn } from "@/lib/utils";

import { classesCost, collegeCost } from "./college-answers";
import type { CollegeDetailFitProp, CollegeDetailProp } from "./college-detail-view";
import {
  ClassDots,
  CoinArt,
  EssayArt,
  FactTile,
  FeeArt,
  FormArt,
  HomeArt,
  LetterArt,
  MedalArt,
  PeopleDots,
  PlaceArt,
  Ring,
  TestArt,
  Tile,
  WindowArt,
} from "./college-visuals";
import { WeighingCard } from "./weighing-card";

const PLATFORM = { COMMON_APP: "Common App", UC: "UC Application", COALITION: "Coalition App", DIRECT: "The college’s own site" } as const;
const SETTING = { URBAN: "In a city", SUBURBAN: "In the suburbs", RURAL: "In the countryside" } as const;

/** Rates arrive as 0.84 or 84. */
const part = (v: number | null | undefined) => (v == null ? null : v <= 1 ? v : v / 100);
const pct = (v: number) => `${Math.round(v * 100)}%`;

const stack = "flex flex-col gap-3 @3xl:gap-4";
const facts = "flex flex-wrap gap-3 @3xl:gap-4";
const four = "@3xl:min-w-[180px]";

function Panel({ title, note, className, children }: { title: string; note?: string | null; className?: string; children: React.ReactNode }) {
  return (
    <section className={cn("min-w-0 rounded-[20px] bg-white p-5 shadow-[inset_0_0_0_1px_var(--line)] @3xl:p-7", className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 className="text-[20px] leading-7 font-semibold tracking-[-0.015em] text-ink">{title}</h2>
        {note ? <p className="text-[14px] leading-5 text-ink-muted">{note}</p> : null}
      </div>
      {children}
    </section>
  );
}

export function ApplyingSection({ college, fit }: { college: CollegeDetailProp; fit: CollegeDetailFitProp | null }) {
  const r = college.requirements;
  const policy = college.testPolicy !== "UNKNOWN" ? college.testPolicy : (college.facts?.testPolicy2027 ?? null);
  const essays = r ? (r.commonAppRequired ? 1 : 0) + r.supplementCount : 0;
  const english = [
    { name: "IELTS", min: r?.englishMinIelts, top: 9 },
    { name: "TOEFL", min: r?.englishMinToefl, top: 120 },
    { name: "Duolingo", min: r?.englishMinDet, top: 160 },
  ].filter((t): t is { name: string; min: number; top: number } => t.min != null);
  const platform = r && r.platform !== "OTHER" ? PLATFORM[r.platform] : null;
  const tips = fit?.whatWouldChange.slice(0, 3) ?? [];

  return (
    <div className={stack}>
      <ul aria-label="What they ask for" className={facts}>
        {policy ? (
          <FactTile
            className={four}
            art={<TestArt used={policy !== "TEST_BLIND"} />}
            value={policy === "REQUIRED" ? "Needed" : policy === "TEST_BLIND" ? "Not used" : "Optional"}
            label="SAT"
          />
        ) : null}
        {essays > 0 ? <FactTile className={four} art={<EssayArt count={essays} />} value={essays} label={essays === 1 ? "Essay" : "Essays"} /> : null}
        {r?.recCount ? <FactTile className={four} art={<LetterArt count={r.recCount} />} value={r.recCount} label={r.recCount === 1 ? "Teacher letter" : "Teacher letters"} /> : null}
        {r?.appFeeUsd != null ? (
          <FactTile className={four} art={<FeeArt />} value={r.appFeeUsd === 0 ? "Free" : formatUsd(r.appFeeUsd)} label={r.appFeeUsd > 0 && r.feeWaiverAvailable ? "Fee, can be waived" : "Fee"} />
        ) : null}
      </ul>

      {platform || english.length ? (
        <div className={cn("grid gap-3 @3xl:gap-4", platform && english.length && "@3xl:grid-cols-2")}>
          {platform ? (
            <Tile stage={<WindowArt />} stageClass="h-[148px] @3xl:h-auto @3xl:min-h-[168px] @3xl:flex-1">
              <p className="text-[14px] leading-5 text-ink-muted">Apply on</p>
              <h2 className="text-[20px] leading-7 font-semibold tracking-[-0.015em] text-ink">{platform}</h2>
              {r?.interviewPolicy ? <p className="mt-1 text-[14px] leading-5 text-ink-2">Interview: {r.interviewPolicy.toLowerCase()}</p> : null}
            </Tile>
          ) : null}
          {english.length ? (
            <Panel title="English test" note="Any one of these">
              <ul className="mt-5 flex justify-around gap-3">
                {english.map((t) => (
                  <li key={t.name} className="flex min-w-0 flex-1 flex-col items-center gap-2">
                    <Ring share={t.min / t.top} size="size-24 @3xl:size-28" width={14}>
                      <span className="block text-[20px] leading-6 font-semibold tracking-[-0.02em] text-ink tabular-nums @3xl:text-[24px] @3xl:leading-7">{t.min}</span>
                    </Ring>
                    <span className="text-[14px] leading-5 font-medium text-ink">{t.name}</span>
                  </li>
                ))}
              </ul>
              {r?.englishWaiverAvailable ? (
                <p className="mt-5 flex items-center justify-center gap-2 text-[14px] leading-5 text-ink-2">
                  <Check className="size-[18px] text-(--c-text)" aria-hidden="true" />
                  Can be waived
                </p>
              ) : null}
            </Panel>
          ) : null}
        </div>
      ) : null}

      <WeighingCard slug={college.slug} name={college.name} />

      {tips.length ? (
        <Panel title="What would help you">
          <ul className="mt-4 grid gap-2 @3xl:grid-cols-[repeat(auto-fit,minmax(240px,1fr))] @3xl:gap-3">
            {tips.map((w) => (
              <li key={w} className="flex gap-3 rounded-[14px] bg-brand-tint p-4 text-[14px] leading-5 text-ink">
                <TrendUp className="size-5 shrink-0 text-brand-deep" aria-hidden="true" />
                {w}
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}
      {r?.notes ? <p className="max-w-[640px] px-1 text-[14px] leading-6 text-ink-2">{r.notes}</p> : null}
    </div>
  );
}

export function MoneySection({ college }: { college: CollegeDetailProp }) {
  const { aid: a, facts: f } = college;
  const { cost, aid } = collegeCost(college);
  const tuition = classesCost(college);
  const calc = a?.netPriceCalcUrl ?? f?.netPriceCalcUrl ?? null;
  const gives = a != null && (a.intlAidPolicy !== "NONE" || a.meritAidIntl);
  const recipients = gives ? (a?.intlRecipientsCount ?? f?.intlAid?.recipients ?? null) : null;
  const out = college.anonymizedOutcomes;
  const living = cost != null && tuition != null && cost > tuition ? cost - tuition : null;
  const rent = f?.rent?.oneBed ?? null;
  const parts = [
    { label: "Classes", amount: tuition, fill: "bg-(--c-text) text-white" },
    { label: "Living", amount: living, fill: "bg-(--c-soft) text-ink" },
  ].filter((x): x is { label: string; amount: number; fill: string } => x.amount != null);
  const total = parts.reduce((n, x) => n + x.amount, 0);
  const forms = a ? [a.cssProfileRequired ? "CSS Profile" : null, a.isfaaAccepted ? "ISFAA" : null].filter(Boolean) : [];

  return (
    <div className={stack}>
      {parts.length ? (
        <Panel title="One year" note={cost != null ? undefined : "Living costs not listed"}>
          <p className="mt-1 text-[32px] leading-10 font-semibold tracking-[-0.03em] text-ink tabular-nums">{formatUsd(cost ?? total)}</p>
          <div className="mt-4 flex gap-1.5">
            {parts.map((x) => (
              <div
                key={x.label}
                style={{ flexGrow: x.amount / total }}
                className={cn("flex min-h-[104px] min-w-[112px] basis-0 flex-col justify-between rounded-[14px] p-4 @max-3xl:px-3.5 @3xl:min-h-[120px]", x.fill)}
              >
                <span className="text-[14px] leading-5 font-medium">{x.label}</span>
                <span className="text-[20px] leading-6 font-semibold tracking-[-0.015em] tabular-nums @3xl:text-[24px] @3xl:leading-7">{formatUsd(x.amount)}</span>
              </div>
            ))}
          </div>
          {aid && cost ? (
            <div className="mt-1.5 flex">
              <div style={{ width: `${Math.max(34, Math.min(100, (aid / cost) * 100))}%` }} className="flex flex-wrap items-baseline justify-between gap-x-3 rounded-[14px] bg-ok-bg px-4 py-3 text-ok-ink">
                <span className="text-[14px] leading-5 font-medium">Usual aid</span>
                <span className="text-[20px] leading-6 font-semibold tracking-[-0.015em] tabular-nums">−{formatUsd(aid)}</span>
              </div>
            </div>
          ) : null}
          {calc ? (
            <Button asChild variant="secondary" className="mt-5 @max-3xl:w-full">
              <a href={calc} target="_blank" rel="noopener noreferrer">
                <Calculator className="size-5" aria-hidden="true" />
                Work out your own price
              </a>
            </Button>
          ) : null}
        </Panel>
      ) : null}
      <ul aria-label="Money facts" className={cn(facts, "empty:hidden")}>
        {rent != null ? <FactTile className={four} art={<HomeArt />} value={formatUsd(rent)} label="Monthly rent, one bedroom" /> : null}
        {a?.meritAidIntl ? <FactTile className={four} art={<MedalArt />} value="Yes" label="Scholarships for good grades" /> : null}
        {recipients ? <FactTile className={four} art={<CoinArt />} value={recipients.toLocaleString("en-US")} label="International students got aid" /> : null}
        {forms.length ? <FactTile className={four} art={<FormArt />} value={forms.join(" + ")} label={a?.cssProfileRequired && a.cssFeeWaiverAvailable ? "Aid form, fee can be waived" : "Aid form"} /> : null}
      </ul>
      {a?.aidDeadlineNote || (out.count >= 5 && out.avgNetCostUsd != null) ? (
        <p className="px-1 text-[14px] leading-6 text-ink-2">
          {a?.aidDeadlineNote}
          {out.count >= 5 && out.avgNetCostUsd != null ? ` Caliber students paid ${formatUsd(out.avgNetCostUsd)} on average.` : null}
        </p>
      ) : null}
    </div>
  );
}

export function CampusSection({ college, major }: { college: CollegeDetailProp; major: string | null }) {
  const f = college.facts;
  const majors = (college.popularMajors.length ? college.popularMajors : (f?.topMajors.map((m) => m.name) ?? [])).slice(0, 8);
  const mine = (m: string) => major != null && m.toLowerCase() === major.toLowerCase();
  const stay = part(college.retentionRate ?? f?.retentionRate);
  const finish = part(college.graduationRate ?? f?.graduationRate);
  const intl = part(college.intlPercent ?? f?.intlPercent);
  const perTeacher = f?.studentFacultyRatio ? Math.round(f.studentFacultyRatio) : null;
  const stage = "h-[136px] @3xl:h-[152px]";
  const ring = (v: number) => (
    <Ring share={v} size="size-[104px] @3xl:size-[120px]" width={16}>
      <span className="text-[20px] leading-6 font-semibold tracking-[-0.02em] text-ink tabular-nums @3xl:text-[24px]">{pct(v)}</span>
    </Ring>
  );
  const cards: [string, React.ReactNode, React.ReactNode, string][] = [];
  if (finish != null) cards.push(["finish", ring(finish), "Graduate", "within six years"]);
  if (stay != null) cards.push(["stay", ring(stay), "Come back", "for a second year"]);
  if (intl != null) cards.push(["intl", <PeopleDots key="p" rate={intl} />, intl < 0.01 ? "Under 1%" : pct(intl), "from other countries"]);
  if (perTeacher) cards.push(["class", <ClassDots key="c" students={perTeacher} />, perTeacher, "students per teacher"]);
  if (college.setting) cards.push(["place", <PlaceArt key="s" setting={college.setting} />, SETTING[college.setting], [college.city, college.state].filter(Boolean).join(", ")]);
  if (f?.medianEarnings10yr) cards.push(["pay", <CoinArt key="e" />, formatUsd(f.medianEarnings10yr), "yearly pay, ten years after starting"]);

  // Every row full: four across, or threes, with a last pair sharing the row.
  const n = cards.length;
  const span = (i: number) => (n === 4 ? "@3xl:col-span-3" : n === 1 ? "@3xl:col-span-12" : n === 2 || (n === 5 && i > 2) ? "@3xl:col-span-6" : "@3xl:col-span-4");

  return (
    <div className={stack}>
      <ul aria-label="Life there" className="grid grid-cols-2 gap-3 empty:hidden @3xl:grid-cols-12 @3xl:gap-4">
        {cards.map(([id, art, value, label], i) => (
          <Tile key={id} as="li" stage={art} stageClass={stage} className={cn(span(i), n % 2 && i === n - 1 && "@max-3xl:col-span-2")}>
            <span className="text-[20px] leading-6 font-semibold tracking-[-0.015em] text-ink tabular-nums">{value}</span>
            <span className="mt-0.5 text-[14px] leading-5 text-ink-muted">{label}</span>
          </Tile>
        ))}
      </ul>
      {majors.length ? (
        <Panel title="Popular majors">
          <ul className="mt-4 flex flex-wrap gap-2">
            {majors.map((m) => (
              <li key={m} className={cn("inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[14px] leading-5 font-medium", mine(m) ? "bg-ink pl-3 text-white" : "bg-(--c-tint) text-ink")}>
                {mine(m) ? <Check className="size-[18px]" aria-hidden="true" /> : null}
                {m}
                {mine(m) ? <span className="sr-only">, your major</span> : null}
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}
    </div>
  );
}
