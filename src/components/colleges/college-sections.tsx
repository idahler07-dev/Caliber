import { RoundInfo } from "./college-explanation";
import styles from "./college-controls.module.css";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, ChevronDown, ExternalLink } from "./college-icons";
import { formatUsd } from "@/lib/money";
import { cn } from "@/lib/utils";
import { collegeCost, daysLeft, NOT_ENOUGH } from "./college-answers";
import type { CollegeDetailFitProp, CollegeDetailProp } from "./college-detail-view";
import { CARD, Facts, FactTile, More, MoreGroup, type Row } from "./college-visuals";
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

const TILES = "empty:hidden divide-y divide-[#e6e5e3]";
const PAIR = "grid items-start gap-5 empty:hidden @min-[620px]:grid-cols-2 @3xl:gap-8 [&>:only-child]:col-span-full [&:has(ul:empty)>*]:col-span-full";

/* ---------------------------------------------------------------- Applying */

export function ApplyingSection({ college, fit }: { college: CollegeDetailProp; fit: CollegeDetailFitProp | null }) {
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

  const scores = [
    // The summary already lists the range unless this school ignores scores.
    college.testPolicy === "TEST_BLIND" || f?.testPolicy2027 === "TEST_BLIND"
      ? row("SAT, middle half", range(college.sat25 ?? f?.sat25, college.sat75 ?? f?.sat75))
      : null,
    row("SAT, average", f?.satAverage),
    row("ACT, middle half", range(f?.act25, f?.act75)),
    row("Average admitted GPA", college.gpaAvg?.toFixed(2)),
  ];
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

  const hasRequirements = Boolean(policy || essays || platform || r?.recCount || r?.appFeeUsd != null || r?.interviewPolicy);

  return (
    <div className="flex flex-col gap-6">
      <div className={PAIR}>
        {rounds.length ? (
          <Panel title="Deadlines" illustration="application">
            <ul className={TILES}>
              {rounds.map((d) => (
                <li key={d.id} className="py-3.5">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="min-w-0 break-words text-[15px] font-semibold">{d.name}</p>
                    <span className={cn("shrink-0 text-sm font-medium tabular-nums", d.daysLeft < 0 ? "text-[#59595e]" : "text-[#202023]")}>
                      {d.daysLeft < 0 ? "Closed" : daysLeft(d.daysLeft)}
                    </span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 text-[14px] leading-5 text-[#59595e]">
                    <span className="text-pretty">{d === next ? d.deadlineDisplay : d.dateLabel}</span>
                    {d !== next || d.isBinding || d.isRestrictive ? <RoundInfo round={d} /> : null}
                  </div>
                </li>
              ))}
            </ul>
          </Panel>
        ) : null}
        {hasRequirements || any(scores) ? (
          <div className="grid min-w-0 content-start gap-5 px-1">
            {hasRequirements ? (
              <section>
                <h2 className={styles.subhead}>Requirements</h2>
                <ul aria-label="Requirements" className={TILES}>
                  {platform ? <FactTile value={platform} label="Apply on" /> : null}
                  {policy ? <FactTile value={policy === "REQUIRED" ? "Needed" : policy === "TEST_BLIND" ? "Not used" : "Optional"} label="SAT or ACT" /> : null}
                  {essays ? <FactTile value={essays} label={essays === 1 ? "Essay" : "Essays"} /> : null}
                  {r?.recCount ? <FactTile value={r.recCount} label={r.recCount === 1 ? "Teacher letter" : "Teacher letters"} /> : null}
                  {r?.appFeeUsd != null ? <FactTile value={r.appFeeUsd === 0 ? "Free" : formatUsd(r.appFeeUsd)} label={r.appFeeUsd > 0 && r.feeWaiverAvailable ? <>Application fee<span className="block text-[13px] text-[#59595e]">Waiver available</span></> : "Application fee"} /> : null}
                  {r?.interviewPolicy ? <FactTile value={INTERVIEW[r.interviewPolicy] ?? r.interviewPolicy} label="Interview" /> : null}
                </ul>
              </section>
            ) : null}
            {any(scores) ? (
              <section>
                <h2 className={styles.subhead}>Academic profile</h2>
                <ul className={cn(TILES, "[&>li:only-child]:py-1")}>
                  {scores.map((score, i) => score && <FactTile key={i} label={score[0]} value={score[1]} />)}
                </ul>
              </section>
            ) : null}
          </div>
        ) : null}
      </div>
      <WeighingCard slug={college.slug} name={college.name} />

      {!hasRequirements && !english.length && !rounds.length && !any(scores) && !range(college.sat25 ?? f?.sat25, college.sat75 ?? f?.sat75) ? (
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
            <ul className={TILES}>
              {english.map((t) => <FactTile key={t.name} label={t.name} value={`${t.min} of ${t.top}`} />)}
            </ul>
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
  const breakdown = tuition != null && cost != null && cost > tuition
    ? { tuition, other: cost - tuition, percent: (tuition / cost) * 100 }
    : null;
  const forms = [
    row("CSS Profile", a?.cssProfileRequired ? <>Required{a.cssFeeWaiverAvailable ? <span className="mt-1 block text-[13px] font-normal tracking-normal text-[#59595e]">Fee waiver available</span> : null}</> : null),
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
        row("International aid recipients", recipients?.toLocaleString("en-US")),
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
    <div className="flex flex-col gap-4">
      <div className={cn(PAIR, "[&>:has(+div:empty)]:col-span-full")}>
        {total != null || calc ? (
          <Panel
            illustration="cost"
            amount={total != null ? formatUsd(aid && pay != null ? pay : total) : undefined}
            title={tuitionOnly ? "Annual tuition" : total == null ? "Estimate costs" : aid ? "Est. yearly cost" : "Annual cost"}
            caption={aid ? "After average aid" : total != null ? "Before aid" : undefined}
          >
            <div className={cn(styles.invoice, "py-3")}>
              {aid && pay != null && total != null ? (
                <dl className="mb-5 grid gap-3 text-[15px] tabular-nums">
                  <div className="flex justify-between gap-2"><dt>{tuitionOnly ? "Tuition before aid" : "Cost before aid"}</dt><dd className="font-semibold">{formatUsd(total)}</dd></div>
                  <div className="flex justify-between gap-2"><dt>Average international aid</dt><dd className="font-semibold">−{formatUsd(aid)}</dd></div>
                </dl>
              ) : null}
              {breakdown ? (
                <div className="min-w-0">
                  <div aria-hidden="true" className="flex h-2.5 overflow-hidden rounded-full bg-[#ff7426]">
                    <span className="bg-[#202023]" style={{ width: `${breakdown.percent}%` }} />
                  </div>
                  <dl className="mt-3 grid grid-cols-2 gap-2">
                    {[
                      { label: "Tuition", amount: breakdown.tuition, tone: "bg-[#202023]" },
                      { label: "Other costs", amount: breakdown.other, tone: "bg-[#ff7426]" },
                    ].map(({ label, amount, tone }) => (
                      <div key={label}>
                        <dt className="flex items-center gap-1.5 text-sm text-ink-2">
                          <span aria-hidden="true" className={cn("h-2 w-3 rounded-sm", tone)} />{label}
                        </dt>
                        <dd className="mt-1 font-heading text-xl font-[610] tracking-tight tabular-nums">{formatUsd(amount)}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ) : null}
              {tuitionOnly ? <p className="mt-3 text-sm">Living costs are not included.</p> : null}
              {aid ? <p className="mt-3 text-sm text-ink-muted">Your actual award may differ.</p> : null}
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
        <div className="grid min-w-0 content-start gap-5 empty:hidden">
          {any(priorityAid) ? (
            <section className="px-1">
              <h2 className={styles.subhead}>International aid</h2>
              <ul className={TILES}>
                {priorityAid.map((entry, i) => entry && <FactTile key={i} label={entry[0]} value={entry[1]} />)}
              </ul>
            </section>
          ) : null}
          {any(forms) || a?.aidDeadlineNote ? (
            <section className="px-1">
              <h2 className={styles.subhead}>Aid application</h2>
              <ul className={TILES}>
                {forms.map((entry, i) => entry && <FactTile key={i} label={entry[0]} value={entry[1]} />)}
              </ul>
              {a?.aidDeadlineNote ? <p className="mt-2 max-w-prose text-[15px] leading-6 break-words">{a.aidDeadlineNote}</p> : null}
            </section>
          ) : null}
        </div>
      </div>
      <MoreGroup label="More about money">
        {any(priceRows) ? (
          <More title="Price by family income" hint={isPublic ? "In-state students" : "US students"}>
            <p className="mb-4 text-[14px] leading-5 text-ink-muted">
              {isPublic ? "What in-state students paid a year after grants. You would pay more." : "What US students with federal aid paid a year after grants."}
            </p>
            <Facts rows={priceRows} />
          </More>
        ) : null}
        {any(tuitionRows) ? (
          <More title="Tuition by residency">
            <Facts rows={tuitionRows} />
          </More>
        ) : null}
        {any(rentRows) ? (
          <More title="Monthly rent nearby" hint={f?.rent.area ?? undefined}>
            <Facts rows={rentRows} />
          </More>
        ) : null}
        {out.count >= 5 && out.avgNetCostUsd != null ? (
          <More title="What Caliber students paid">
            <Facts rows={[row("Average a year", usd(out.avgNetCostUsd)), row("Average aid", usd(out.avgAidUsd)), row("Students", out.count)]} />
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
    row("Students per teacher", perTeacher || null),
    row("Size", college.size ? SIZE[college.size] : null),
    row("Students on low-income grants", pct(part(f?.pellPercent))),
  ];
  const hasOutcomes = stay != null || finish != null || f?.medianEarnings10yr != null;
  const site = college.websiteUrl ?? f?.websiteUrl ?? null;
  const pay = f?.topMajors.filter((m) => m.earn != null || m.debt != null) ?? [];

  return (
    <div className="flex flex-col gap-4">
      <div className={PAIR}>
        {majors.length ? (
          <Panel title="At a glance" illustration="catalog">
            <h3 className="pt-3 pb-1 font-heading text-[19px] font-[650] tracking-tight">Popular majors</h3>
            <ul>
              {majors.slice(0, 5).map((m) => (
                <li key={m} className="flex min-h-12 items-center justify-between gap-2 border-b border-[#e6e5e3] py-2 text-[16px] font-medium last:border-0">
                  <span className="min-w-0 break-words">{m}</span>
                  {mine(m) ? <span className="shrink-0 rounded-full bg-[#f1f0ee] px-2.5 py-1 text-xs font-semibold text-[#202023]">Your major</span> : null}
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
                  {majors.slice(5).map((m) => <li key={m} className="py-3 text-[16px] font-medium break-words">{m}</li>)}
                </ul>
              </details>
            ) : null}
          </Panel>
        ) : null}
        {hasOutcomes || any(profile) || site ? (
          <div className="flex flex-col gap-6 px-1 @min-[620px]:pt-1">
            {any(profile) ? (
              <section>
                <h2 className={styles.subhead}>Campus profile</h2>
                <ul className={TILES}>
                  {profile.map((entry, i) => entry && <FactTile key={i} label={entry[0]} value={entry[1]} />)}
                </ul>
              </section>
            ) : null}
            {hasOutcomes ? (
              <section>
                <h2 className={styles.subhead}>Student outcomes</h2>
                <dl className="mt-4 grid grid-cols-2 gap-y-5 [&>div:nth-child(2)]:border-l [&>div:nth-child(2)]:border-line [&>div:nth-child(2)]:pl-2 @sm:[&>div:nth-child(2)]:pl-5 [&>div:first-child]:pr-2">
                  {[
                    { label: "Return for year two", value: pct(stay) },
                    { label: "Graduate within 6 years", value: pct(finish) },
                    { label: "Annual pay after 10 years", value: usd(f?.medianEarnings10yr) },
                  ].map(({ label, value }) => value != null && (
                    <div key={label} className="flex flex-col-reverse justify-end gap-1 last:odd:col-span-full">
                      <dt className="text-pretty text-[15px] leading-5 text-[#59595e]">{label}</dt>
                      <dd className="font-heading text-[30px] leading-tight font-[650] tracking-tight tabular-nums">{value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ) : null}
            {site ? (
              <a href={site} target="_blank" rel="noopener noreferrer" className={cn(styles.key, styles.visit, "inline-flex items-center justify-center gap-2 px-5 @sm:self-start")}>
                Visit college site <ExternalLink className="size-5" />
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
      {!majors.length && !hasOutcomes && !any(profile) && !pay.length ? <Unlisted title="Campus details not listed" site={null} /> : null}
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
