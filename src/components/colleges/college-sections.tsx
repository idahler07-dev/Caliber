import { satScale } from "./sat-range";
import { RoundInfo } from "./college-explanation";
import styles from "./college-controls.module.css";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, ChevronDown, ExternalLink } from "./college-icons";
import { formatUsd } from "@/lib/money";
import { cn } from "@/lib/utils";
import { collegeCost, daysLeft, NOT_ENOUGH } from "./college-answers";
import type { CollegeDetailFitProp, CollegeDetailProp } from "./college-detail-view";
import { CARD, Facts, More, MoreGroup, type Row } from "./college-visuals";
import { WeighingCard } from "./weighing-card";

const PLATFORM = { COMMON_APP: "Common App", UC: "UC Application", COALITION: "Coalition App", DIRECT: "The college’s own site" } as const;
const SETTING = { URBAN: "Urban", SUBURBAN: "Suburban", RURAL: "Rural" } as const;
const SIZE = { SMALL: "Small", MEDIUM: "Medium", LARGE: "Large" } as const;
const INTERVIEW: Record<string, string> = { REQUIRED: "Required", RECOMMENDED: "Recommended", OPTIONAL: "Optional", NONE: "None" };

/** Shares arrive as 0.94 or 94. */
const part = (v: number | null | undefined) => (v == null ? null : v <= 1 ? v : v / 100);
const pct = (v: number | null) => (v == null ? null : v > 0 && v < 0.01 ? "Under 1%" : `${Math.round(v * 100)}%`);
const usd = (v: number | null | undefined) => (v == null ? null : formatUsd(v));
const range = (a: number | null | undefined, b: number | null | undefined) => (a != null && b != null ? `${a}–${b}` : null);
const row = (label: string, value: React.ReactNode): Row | null => (value == null || value === "" ? null : [label, value]);
const any = (rows: (Row | null)[]) => rows.some(Boolean);

function DetailRows({ rows }: { rows: (Row | null)[] }) {
  if (!any(rows)) return null;
  return (
    <dl className={styles.detailRows}>
      {rows.map((item, i) => item && (
        <div key={i}>
          <dt>{item[0]}</dt>
          <dd>{item[1]}</dd>
        </div>
      ))}
    </dl>
  );
}

function Panel({ title, caption, children, illustration, amount }: {
  amount?: string;
  caption?: string;
  illustration?: "application" | "cost" | "catalog";
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cn(CARD, styles.illustrated, "min-w-0 overflow-hidden")}>
      <div data-art={illustration} className={illustration ? styles.banner : "px-5 pt-5 text-xl font-semibold"}>
        <h2 className="font-heading">{title}</h2>
        {amount ? <p className={styles.amount}>{amount}</p> : null}
        {caption ? <p className={styles.caption}>{caption}</p> : null}
      </div>
      <div className="px-[6.5%] py-2">{children}</div>
    </section>
  );
}

function Unlisted({ title, site }: { title: string; site: string | null }) {
  return (
    <Panel title={title}>
      {site ? (
        <Button asChild variant="secondary">
          <a href={site} target="_blank" rel="noopener noreferrer">
            Check the college’s site
          </a>
        </Button>
      ) : null}
    </Panel>
  );
}

const PAIR = "grid items-start gap-5 empty:hidden @min-[620px]:grid-cols-2 @3xl:gap-8 [&>:only-child]:col-span-full [&:has(ul:empty)>*]:col-span-full";

/* ---------------------------------------------------------------- Applying */

export function ApplyingSection({ college, fit, studentSat = null }: { college: CollegeDetailProp; fit: CollegeDetailFitProp | null; studentSat?: number | null }) {
  const { requirements: r, facts: f } = college;
  const policy = college.testPolicy !== "UNKNOWN" ? college.testPolicy : (f?.testPolicy2027 ?? null);
  const essays = r ? (r.commonAppRequired ? 1 : 0) + r.supplementCount : 0;
  const platform = r && r.platform !== "OTHER" ? PLATFORM[r.platform] : null;
  const english = [
    { name: "IELTS", min: r?.englishMinIelts, top: 9 },
    { name: "TOEFL", min: r?.englishMinToefl, top: 120 },
    { name: "Duolingo", min: r?.englishMinDet, top: 160 },
  ].filter((t): t is { name: string; min: number; top: number } => t.min != null);
  const tips = fit?.whatWouldChange.filter((t) => t !== NOT_ENOUGH).slice(0, 3) ?? [];

  const sat25 = college.sat25 ?? f?.sat25 ?? null;
  const sat75 = college.sat75 ?? f?.sat75 ?? null;
  const blind = college.testPolicy === "TEST_BLIND" || f?.testPolicy2027 === "TEST_BLIND";
  const showRange = !blind && sat25 != null && sat75 != null && sat75 >= sat25;
  const scale = satScale([{ sat25, sat75 }], studentSat);
  const position = (score: number) => ((Math.min(scale.hi, Math.max(scale.lo, score)) - scale.lo) / (scale.hi - scale.lo)) * 100;
  const testStats = [
    blind ? row("SAT, middle 50%", range(sat25, sat75)) : null,
    row("SAT, average", f?.satAverage),
    row("ACT, middle 50%", range(f?.act25, f?.act75)),
  ];
  const scores = [...testStats, row("Average admitted GPA", college.gpaAvg?.toFixed(2))];
  const fitRows = fit && fit.prompt !== NOT_ENOUGH
    ? [
        row("Overall", fit.fitScore != null ? `${Math.round(fit.fitScore)}%` : null),
        ...(
          [
            ["Grades and scores", fit.parts.academic],
            ["Price", fit.parts.affordability],
            ["Major", fit.parts.major],
            ["Place and size", fit.parts.preferences],
          ] as const
        ).map(([label, v]) => row(label, v === "n/a" ? null : `${Math.round(v)}%`)),
      ]
    : [];

  // Keep the next available round first. Retain full local times and binding terms.
  const rounds = [...college.rounds].sort((a, b) => {
    if ((a.daysLeft < 0) !== (b.daysLeft < 0)) return a.daysLeft < 0 ? 1 : -1;
    return a.daysLeft < 0 ? b.daysLeft - a.daysLeft : a.daysLeft - b.daysLeft;
  });
  const next = rounds.find((round) => round.daysLeft >= 0);

  const requirements = [
    row("Apply on", platform),
    r?.appFeeUsd != null ? row("Application fee", <>
      {r.appFeeUsd === 0 ? "Free" : formatUsd(r.appFeeUsd)}
      {r.appFeeUsd > 0 && r.feeWaiverAvailable ? <span className="block text-sm font-normal tracking-normal text-[#59595e]">Waiver available</span> : null}
    </>) : null,
    essays ? row(essays === 1 ? "Essay" : "Essays", essays) : null,
    r?.recCount ? row(r.recCount === 1 ? "Teacher letter" : "Teacher letters", r.recCount) : null,
    r?.interviewPolicy ? row("Interview", INTERVIEW[r.interviewPolicy] ?? r.interviewPolicy) : null,
    policy ? row("SAT or ACT", blind ? "Not used" : policy === "REQUIRED" ? "Required" : "Optional") : null,
  ];
  const hasRequirements = any(requirements);
  const hasAcademics = showRange || any(scores);

  return (
    <div className="flex flex-col gap-7">
      <div className={PAIR}>
        {rounds.length ? (
          <Panel title="Deadlines" illustration="application">
            <ol className="py-1">
              {rounds.map((d) => (
                <li key={d.id} className="relative py-3 pl-6 leading-6 before:absolute before:top-6 before:-bottom-6 before:left-[5px] before:w-px before:bg-[#cfd4da] last:before:hidden">
                  <span aria-hidden="true" className={cn(
                    "absolute top-[18px] left-0 size-[11px] rounded-full border-2",
                    d === next ? "border-[#d44d0b] bg-[#d44d0b] ring-4 ring-[#ffeadc]" : "border-[#8b929a] bg-white",
                  )} />
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2 text-[16px] font-semibold tracking-tight text-ink">
                    <span className="min-w-0 break-words">{d.name}</span>
                    <span className={cn("whitespace-nowrap text-sm font-medium tracking-normal tabular-nums", d === next ? "text-[#a63700]" : "text-[#555961]")}>
                      {d.daysLeft < 0 ? "Closed" : daysLeft(d.daysLeft)}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-[#555961]">
                    <span className={d === next ? "text-pretty text-ink" : undefined}>{d === next ? d.deadlineDisplay : d.dateLabel}</span>
                    {d !== next || d.isBinding || d.isRestrictive ? <RoundInfo round={d} /> : null}
                  </div>
                </li>
              ))}
            </ol>
          </Panel>
        ) : null}
        {hasRequirements ? (
          <section className="min-w-0 px-1">
            <h2 id="college-requirements" tabIndex={-1} className={styles.subhead}>Requirements</h2>
            <DetailRows rows={requirements} />
          </section>
        ) : null}
      </div>
      {hasAcademics ? (
        <section className="px-1">
          <h2 id="college-academics" tabIndex={-1} className={styles.subhead}>Academic profile</h2>
          {blind && any(testStats) ? <p className="text-sm text-[#555961]">Test scores are not used in admissions decisions.</p> : null}
          <div className={cn(PAIR, "gap-y-1")}>
            {showRange ? (
              <div className="min-w-0 pt-3 tabular-nums">
                <div className="flex flex-wrap items-baseline justify-between gap-x-2 text-[15px] text-[#464b54]">
                  <span>SAT, middle 50%</span>
                  <span className="text-base font-semibold tracking-tight text-ink">{sat25}–{sat75}</span>
                </div>
                <div aria-hidden="true" className="relative mt-3 h-1.5 rounded-full bg-[#e0e5ea]">
                  <span className="absolute inset-y-0 min-w-px rounded-full bg-[#123e55]" style={{ left: `${position(sat25)}%`, right: `${100 - position(sat75)}%` }} />
                  {studentSat != null ? (
                    <span className="absolute top-1/2 size-3.5 -translate-1/2 rounded-full border-2 border-white bg-[#c34a0b]" style={{ left: `${position(studentSat)}%` }} />
                  ) : null}
                </div>
                <div className="mt-2 flex justify-between text-[13px] text-[#555961]">
                  <span>{scale.lo}</span>
                  {studentSat != null ? <span className="font-medium text-[#a63700]">Your SAT {studentSat}</span> : null}
                  <span>{scale.hi}</span>
                </div>
              </div>
            ) : null}
            {any(scores) ? <DetailRows rows={scores} /> : null}
          </div>
        </section>
      ) : null}
      <WeighingCard slug={college.slug} name={college.name} />

      {!hasRequirements && !english.length && !rounds.length && !hasAcademics ? (
        <Unlisted title="Requirements not listed" site={college.websiteUrl ?? f?.websiteUrl ?? null} />
      ) : null}

      <MoreGroup label="More about applying">
        {tips.length ? (
          <More title="Refine your fit estimate">
            <ol className="grid list-decimal gap-3 pl-5 text-[15px] leading-6 marker:font-semibold marker:text-[#202023]">
              {tips.map((tip) => <li key={tip} className="pl-1">{tip}</li>)}
            </ol>
            <Link href="/profile" className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#202023] hover:underline">
              Update profile <ArrowRight aria-hidden="true" className="size-[18px] stroke-2" />
            </Link>
          </More>
        ) : null}
        {any(fitRows) ? (
          <More title="How your fit is worked out" hint={fit?.fitScore != null ? `${Math.round(fit.fitScore)}%` : undefined}>
            {fit?.reason ? <p className="mb-4 text-[16px] leading-6 text-ink-2">{fit.reason}</p> : null}
            <Facts rows={fitRows} />
            {fit?.basis ? <p className="mt-4 text-[14px] leading-5 text-ink-muted">{fit.basis}</p> : null}
          </More>
        ) : null}
        {english.length ? (
          <More title="Minimum English scores">
            <p className="mb-2 text-[14px] text-ink-2">{r?.englishWaiverAvailable ? "A waiver may be available." : "Choose one accepted test."}</p>
            <DetailRows rows={english.map((t) => row(t.name, `${t.min} of ${t.top}`))} />
          </More>
        ) : null}
        {r?.notes ? (
          <More title="Notes from the college">
            <p className="text-[16px] leading-6 text-ink-2">{r.notes}</p>
          </More>
        ) : null}
      </MoreGroup>
    </div>
  );
}

/* ------------------------------------------------------------------- Money */

export function MoneySection({ college }: { college: CollegeDetailProp }) {
  const { aid: a, facts: f, anonymizedOutcomes: out } = college;
  const { cost, aid, pay, tuition, tuitionOnly } = collegeCost(college);
  const calc = a?.netPriceCalcUrl ?? f?.netPriceCalcUrl ?? null;
  const gives = a != null && (a.intlAidPolicy !== "NONE" || a.meritAidIntl);
  const recipients = gives ? (a?.intlRecipientsCount ?? f?.intlAid?.recipients ?? null) : null;
  const award = gives ? (a?.avgIntlAwardUsd ?? f?.intlAid?.avgAwardUsd ?? null) : null;
  const total = cost ?? tuition;
  const hasAid = aid > 0 && pay != null;
  const hasBreakdown = tuition != null && cost != null && cost > tuition;
  const charges: { label: string; amount: number; subtotal?: boolean }[] = [];
  if (hasBreakdown) {
    charges.push({ label: "Tuition", amount: tuition }, { label: "Other costs", amount: cost - tuition });
  }
  if (hasAid && total != null) {
    charges.push(
      { label: tuitionOnly ? "Tuition before aid" : "Cost before aid", amount: total, subtotal: hasBreakdown },
      { label: "Average international aid", amount: -aid },
    );
  }
  const estimate = hasAid ? pay : total;
  const forms = [
    row("CSS Profile", a?.cssProfileRequired ? <>Required{a.cssFeeWaiverAvailable ? <span className="mt-1 block text-sm font-normal tracking-normal text-[#59595e]">Fee waiver available</span> : null}</> : null),
    row("ISFAA", a?.isfaaAccepted ? "Accepted" : null),
  ];
  const isPublic = college.control === "PUBLIC";

  const priorityAid = a
    ? [
        row(
          "Aid affects admission?",
          a.intlAidPolicy === "NEED_BLIND" ? "No" : a.intlAidPolicy === "NEED_AWARE" ? "Yes, it can" : null,
        ),
        row("Meets full need", a.intlAidPolicy === "NEED_BLIND" || a.intlAidPolicy === "NEED_AWARE" ? (a.meetsFullNeedIntl ? "Yes" : "Not promised") : null),
        row("Merit scholarships", a.meritAidIntl ? "Yes" : null),
        row("Need-based aid", a.intlAidPolicy === "NONE" ? "None" : a.intlAidPolicy === "LIMITED" ? "Limited" : null),
        row("Aid recipients", recipients?.toLocaleString("en-US")),
        row("Average award", award != null && award !== aid ? usd(award) : null),
      ]
    : [];
  const income = f?.netPriceByIncome.filter((b) => b.value != null) ?? [];
  const priceRows = [...income.map((b) => row(b.label, usd(b.value))), row("Average", usd(f?.netPriceAvg))];
  const tuitionRows =
    f?.tuitionInState != null && f.tuitionOutOfState != null && f.tuitionInState !== f.tuitionOutOfState
      ? [row("In state", usd(f.tuitionInState)), row("Out of state", usd(f.tuitionOutOfState))]
      : [];
  const rentRows = f ? [row("Studio", usd(f.rent.studio)), row("One bedroom", usd(f.rent.oneBed)), row("Two bedrooms", usd(f.rent.twoBed)), row("Three bedrooms", usd(f.rent.threeBed))] : [];

  const site = college.websiteUrl ?? f?.websiteUrl ?? null;
  const known = total != null || calc || (out.count >= 5 && out.avgNetCostUsd != null) || a?.aidDeadlineNote || [priorityAid, forms, priceRows, tuitionRows, rentRows].some(any);

  if (!known) return <Unlisted title="Costs not listed" site={site} />;

  return (
    <div className="flex flex-col gap-7">
      <div className={PAIR}>
        {total != null || calc ? (
          <Panel
            illustration="cost"
            amount={estimate != null ? formatUsd(estimate) : undefined}
            title={tuitionOnly ? "Annual tuition" : total == null ? "Estimate costs" : aid ? "Est. yearly cost" : "Annual cost"}
            caption={aid ? "After average aid" : total != null ? "Before aid" : undefined}
          >
            <div className={cn(styles.invoice, "py-3")}>
              {charges.length > 0 ? (
                <dl aria-label="Cost breakdown" className="grid gap-3 text-[15px] leading-5 text-[#414148] tabular-nums @md:text-base">
                  {charges.map(({ label, amount, subtotal }) => (
                    <div key={label} className={cn(
                      "flex items-baseline justify-between gap-3",
                      subtotal && "border-t border-[#dedee2] pt-3",
                    )}>
                      <dt>{label}</dt>
                      <dd className="shrink-0 font-medium text-ink">{amount < 0 ? "−" : ""}{formatUsd(Math.abs(amount))}</dd>
                    </div>
                  ))}
                  <div className="flex items-baseline justify-between gap-3 border-t border-[#dedee2] pt-4 font-semibold tracking-tight text-ink">
                    <dt>{hasAid ? (tuitionOnly ? "Est. tuition" : "Est. yearly cost") : "Cost before aid"}</dt>
                    <dd className="shrink-0 text-xl leading-6">{usd(estimate)}</dd>
                  </div>
                </dl>
              ) : null}
              {tuitionOnly ? <p className="mt-2 text-sm text-ink-muted">Living costs are not included.</p> : null}
              {hasAid ? <p className="mt-2 text-sm text-ink-muted">Your actual award may differ.</p> : null}
              {calc ? (
                <Button asChild variant="secondary" className={cn(styles.key, "min-h-11 w-full @3xl:px-6", total != null && "mt-4")}>
                  <a href={calc} target="_blank" rel="noopener noreferrer">
                    Net price calculator <ExternalLink aria-hidden="true" className="size-[18px] stroke-2" />
                  </a>
                </Button>
              ) : null}
            </div>
          </Panel>
        ) : null}
        {any(priorityAid) || any(forms) || a?.aidDeadlineNote ? (
          <div className="grid min-w-0 content-start gap-7">
            {any(priorityAid) ? (
              <section className="px-1">
                <h2 className={styles.subhead}>International aid</h2>
                <DetailRows rows={priorityAid} />
              </section>
            ) : null}
            {any(forms) || a?.aidDeadlineNote ? (
              <section className="px-1">
                <h2 className={styles.subhead}>Aid application</h2>
                <DetailRows rows={forms} />
                {a?.aidDeadlineNote ? <p className="mt-3 max-w-prose text-[15px] leading-6 break-words text-[#414148]">{a.aidDeadlineNote}</p> : null}
              </section>
            ) : null}
          </div>
        ) : null}
      </div>
      <MoreGroup label="More about money">
        {any(priceRows) ? (
          <More title="Price by family income" hint={isPublic ? "In-state students" : "US students"}>
            <p className="mb-4 text-[14px] leading-5 text-ink-muted">
              {isPublic ? "What in-state students paid a year after grants. International rates may differ." : "What US students with federal aid paid a year after grants."}
            </p>
            <DetailRows rows={priceRows} />
          </More>
        ) : null}
        {any(tuitionRows) ? (
          <More title="Tuition by residency">
            <DetailRows rows={tuitionRows} />
          </More>
        ) : null}
        {any(rentRows) ? (
          <More title="Monthly rent nearby" hint={f?.rent.area ?? undefined}>
            <DetailRows rows={rentRows} />
          </More>
        ) : null}
        {out.count >= 5 && out.avgNetCostUsd != null ? (
          <More title="What Caliber students paid">
            <DetailRows rows={[row("Average a year", usd(out.avgNetCostUsd)), row("Average aid", usd(out.avgAidUsd)), row("Students", out.count)]} />
          </More>
        ) : null}
      </MoreGroup>
    </div>
  );
}

/* ------------------------------------------------------------------ Campus */

export function CampusSection({ college, major }: { college: CollegeDetailProp; major: string | null }) {
  const f = college.facts;
  const availableMajors = college.popularMajors.length ? college.popularMajors : (f?.topMajors.map((m) => m.name) ?? []);
  const mine = (m: string) => major != null && m.toLowerCase() === major.toLowerCase();
  const majors = [...new Set(availableMajors)].sort((a, b) => Number(mine(b)) - Number(mine(a)));
  const stay = part(college.retentionRate ?? f?.retentionRate);
  const finish = part(college.graduationRate ?? f?.graduationRate);
  const intl = part(college.intlPercent ?? f?.intlPercent);
  const perTeacher = f?.studentFacultyRatio ? Math.round(f.studentFacultyRatio) : null;
  const profile = [
    row("Setting", college.setting ? SETTING[college.setting] : null),
    row("International students", pct(intl)),
    row("Student–faculty ratio", perTeacher ? `${perTeacher}:1` : null),
    row("Size", !college.undergradCount && !f?.undergradCount && college.size ? SIZE[college.size] : null),
    row("Students on low-income grants", pct(part(f?.pellPercent))),
  ];
  const outcomes = [
    { label: "Return for year two", rate: stay, value: pct(stay) },
    { label: "Graduate within 6 years", rate: finish, value: pct(finish) },
    { label: "Median earnings after 10 years", rate: null, value: usd(f?.medianEarnings10yr) },
  ].filter(({ value }) => value != null);
  const pay = f?.topMajors.filter((m) => m.earn != null || m.debt != null) ?? [];

  return (
    <div className="flex flex-col gap-6">
      <div className={PAIR}>
        {any(profile) ? (
          <Panel title="At a glance" illustration="catalog">
            <DetailRows rows={profile} />
          </Panel>
        ) : null}
        {outcomes.length || majors.length ? (
          <div className="flex min-w-0 flex-col gap-7 px-1">
            {outcomes.length ? (
              <section>
                <h2 className={styles.subhead}>Student outcomes</h2>
                <dl className={styles.outcomes}>
                  {outcomes.map(({ label, rate, value }) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>
                        {value}
                        {rate != null ? (
                          <span aria-hidden="true" className={styles.outcomeTrack}>
                            <span style={{ width: `${Math.min(1, Math.max(0, rate)) * 100}%` }} />
                          </span>
                        ) : null}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            ) : null}
            {majors.length ? (
              <section>
                <h2 className={styles.subhead}>Popular majors</h2>
                <ul>
                  {majors.slice(0, 5).map((m) => (
                    <li key={m} className="flex min-h-11 items-center justify-between gap-2 border-b border-[#e6e5e3] py-2 text-[15px] font-medium last:border-0">
                      <span className="min-w-0 break-words">{m}</span>
                      {mine(m) ? <span className="shrink-0 rounded-full bg-[#ffeadc] px-2.5 py-1 text-xs font-semibold text-[#202023]">Your major</span> : null}
                    </li>
                  ))}
                </ul>
                {majors.length > 5 ? (
                  <details className="group border-t border-[#e6e5e3]">
                    <summary className="flex min-h-12 cursor-pointer list-none items-center text-sm font-semibold text-[#202023] [&::-webkit-details-marker]:hidden">
                      <span className="group-open:hidden">Show {majors.length - 5} more</span>
                      <span className="hidden group-open:inline">Show fewer</span>
                      <ChevronDown className="ml-auto size-5 group-open:rotate-180" />
                    </summary>
                    <ul className="divide-y divide-[#e6e5e3]">
                      {majors.slice(5).map((m) => <li key={m} className="py-3 text-[15px] font-medium break-words">{m}</li>)}
                    </ul>
                  </details>
                ) : null}
              </section>
            ) : null}
          </div>
        ) : null}
      </div>
      {!majors.length && !outcomes.length && !any(profile) && !pay.length ? (
        <Unlisted title="Campus details not listed" site={college.websiteUrl ?? f?.websiteUrl ?? null} />
      ) : null}
      <MoreGroup label="More about the campus">
        {pay.length ? (
          <More title="Pay and debt by major">
            <Facts
              rows={pay.map((m): Row => [
                m.name,
                [m.earn != null ? `earn ${formatUsd(m.earn)}` : null, m.debt != null ? `owe ${formatUsd(m.debt)}` : null].filter(Boolean).join(", "),
              ])}
            />
          </More>
        ) : null}
      </MoreGroup>
    </div>
  );
}
