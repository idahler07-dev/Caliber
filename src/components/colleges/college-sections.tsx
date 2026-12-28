import styles from "./college-controls.module.css";
import { CollegePaper } from "./college-paper";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, ExternalLink } from "@/components/ui/icons";
import { formatUsd } from "@/lib/money";
import { cn } from "@/lib/utils";
import { collegeCost, NOT_ENOUGH } from "./college-answers";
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

function Panel({ title, note, className, children, illustration, action }: { illustration?: "application" | "cost" | "catalog"; action?: React.ReactNode; title: string; note?: string; className?: string; children?: React.ReactNode }) {
  return (
    <section className={cn(CARD, "min-w-0 p-5 @3xl:p-7", className)}>
      <div className={cn("flex items-center justify-between gap-3", illustration && styles.banner, action && "flex-wrap gap-y-1")}>
        <h2 className="relative z-[1] font-heading text-balance text-[22px] leading-[1.14] font-[680] tracking-[-0.024em] text-ink @3xl:text-[26px]">{title}</h2>
        {action}
        {illustration ? (
          <div aria-hidden="true" className={styles.object}>
            <svg viewBox="0 0 228 144" preserveAspectRatio="none" className={styles.ribbon}>
              {illustration === "application" ? (
                <>
                  <path fill="#ccd8ff" d="M0 144 136 0h92v144Z"/>
                  <path fill="#b2c5ff" d="M42 144 178 0h50v144Z"/>
                  <path fill="#809df8" d="M116 144 228 25v119Z"/>
                  <path stroke="white" strokeOpacity=".85" strokeWidth="2" d="M23 144 159 0"/>
                </>
              ) : illustration === "cost" ? (
                <>
                  <path fill="#cfdbff" d="M0 144Q52 136 85 83T228 2v142Z"/>
                  <path fill="#afc4ff" d="M50 144C130 126 104 46 228 24v120Z"/>
                  <path fill="#7795f2" d="M105 144C172 128 177 84 228 61v83Z"/>
                  <path stroke="white" strokeWidth="2" fill="none" d="M24 144C110 121 79 32 228 11"/>
                </>
              ) : (
                <>
                  <path fill="#cdd9ff" d="M18 144a140 140 0 0 1 210-121v121Z"/>
                  <path fill="#b0c3ff" d="M52 144a106 106 0 0 1 176-80v80Z"/>
                  <path fill="#849ff7" d="M93 144a66 66 0 0 1 135 0Z"/>
                  <path stroke="white" strokeWidth="2" fill="none" d="M36 144A122 122 0 0 1 228 44"/>
                </>
              )}
              <path fill="#e9eeff" d="M0 125C60 109 118 170 228 107V144H0Z" />
            </svg>
            <CollegePaper kind={illustration} />
          </div>
        ) : null}
      </div>
      {note ? <p className="mt-2 text-[14px] leading-5 text-ink-muted">{note}</p> : null}
      {children ? <div className="mt-3">{children}</div> : null}
    </section>
  );
}

/** One plain card when a college shares nothing for a tab, so the tab is never blank. */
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

const TILES = "empty:hidden divide-y divide-[#d0d8ef]";
const PAIR = "grid gap-5 empty:hidden @min-[620px]:grid-cols-2 @3xl:gap-8 [&>:only-child]:col-span-full [&:has(ul:empty)>*]:col-span-full";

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
    row("SAT, middle half", range(college.sat25 ?? f?.sat25, college.sat75 ?? f?.sat75)),
    row("SAT, average", f?.satAverage),
    row("ACT, middle half", range(f?.act25, f?.act75)),
    row("GPA, average", college.gpaAvg?.toFixed(2)),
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

  return (
    <div className="flex flex-col gap-6">
      <div className={PAIR}>
        {policy || r ? (
          <Panel title="What they ask for" illustration="application" className="[&:has(ul:empty)]:hidden">
            <ul aria-label="What they ask for" className={TILES}>
              {policy ? <FactTile value={policy === "REQUIRED" ? "Needed" : policy === "TEST_BLIND" ? "Not used" : "Optional"} label="SAT or ACT" /> : null}
              {essays ? <FactTile value={essays} label={essays === 1 ? "Essay" : "Essays"} /> : null}
              {r?.recCount ? <FactTile value={r.recCount} label={r.recCount === 1 ? "Teacher letter" : "Teacher letters"} /> : null}
              {r?.appFeeUsd != null ? <FactTile value={r.appFeeUsd === 0 ? "Free" : formatUsd(r.appFeeUsd)} label={r.appFeeUsd > 0 && r.feeWaiverAvailable ? "Fee, can be waived" : "To apply"} /> : null}
              {platform ? <FactTile value={platform} label="Apply on" /> : null}
              {r?.interviewPolicy ? <FactTile value={INTERVIEW[r.interviewPolicy] ?? r.interviewPolicy} label="Interview" /> : null}
            </ul>
          </Panel>
        ) : null}
        {english.length ? (
          <Panel className="bg-transparent px-1 py-2 @min-[620px]:pt-10 @3xl:px-2 @3xl:pt-[47px]" title="Minimum English scores" note={r?.englishWaiverAvailable ? "A waiver may be available." : "Choose one accepted test."}>
            <ul className="flex flex-col gap-6 @3xl:gap-10">
              {english.map((t) => (
                <li key={t.name}>
                  <p className="flex items-baseline justify-between text-[16px] leading-6 text-ink">
                    {t.name}
                    <span className="text-[14px] text-ink-muted">
                      <span className="text-[20px] font-[600] tracking-[-0.03em] text-ink tabular-nums">{t.min}</span> of {t.top}
                    </span>
                  </p>
                  <span className="mt-2 flex h-1.5 overflow-hidden rounded-full bg-[#e8eafa]" aria-hidden="true">
                    <span className="rounded-full bg-[#4559d9]" style={{ width: `${(t.min / t.top) * 100}%` }} />
                  </span>
                </li>
              ))}
            </ul>
          </Panel>
        ) : null}
      </div>
      {tips.length ? (
        <Panel title="Refine your fit estimate" className="bg-[#f5f6fa]" action={(
          <Link href="/profile" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#3144bd] hover:underline">
            Update profile <ArrowRight aria-hidden="true" className="size-[18px] stroke-2" />
          </Link>
        )}>
          <ol className="grid gap-4 @3xl:grid-cols-[repeat(auto-fit,minmax(200px,1fr))] @3xl:gap-7">
            {tips.map((tip, i) => (
              <li key={tip} className="flex gap-3 text-[16px] leading-6 text-ink">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#dfe5ff] text-sm font-semibold text-[#253686]" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="min-w-0">{tip}</span>
              </li>
            ))}
          </ol>
        </Panel>
      ) : null}

      <WeighingCard slug={college.slug} name={college.name} />

      {!policy && !r && !english.length && !college.rounds.length && !any(scores) ? (
        <Unlisted title="Requirements not listed" site={college.websiteUrl ?? f?.websiteUrl ?? null} />
      ) : null}

      <MoreGroup label="More about applying">
        {college.rounds.length ? (
          <More title="Every deadline" hint={`${college.rounds.length} ${college.rounds.length === 1 ? "round" : "rounds"}`}>
            <Facts
              rows={college.rounds.map((d): Row => [
                d.name + (d.isBinding ? ", you must go if admitted" : d.isRestrictive ? ", limits where else you can apply early" : ""),
                d.deadlineDisplay,
              ])}
            />
          </More>
        ) : null}
        {any(scores) ? (
          <More title="Scores of admitted students" hint="SAT, ACT, GPA">
            <Facts rows={scores} />
          </More>
        ) : null}
        {any(fitRows) ? (
          <More title="How your fit is worked out" hint={fit?.fitScore != null ? `${Math.round(fit.fitScore)}%` : undefined}>
            {fit?.reason ? <p className="mb-4 text-[16px] leading-6 text-ink-2">{fit.reason}</p> : null}
            <Facts rows={fitRows} />
            {fit?.basis ? <p className="mt-4 text-[14px] leading-5 text-ink-muted">{fit.basis}</p> : null}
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
  const forms = a ? [a.cssProfileRequired ? "CSS Profile" : null, a.isfaaAccepted ? "ISFAA" : null].filter(Boolean) : [];
  const isPublic = college.control === "PUBLIC";

  const aidRows = a
    ? [
        row(
          "Does asking for aid affect your chances?",
          a.intlAidPolicy === "NEED_BLIND" ? "No" : a.intlAidPolicy === "NEED_AWARE" ? "Yes, it can" : null,
        ),
        row("Meets full demonstrated need", a.intlAidPolicy === "NEED_BLIND" || a.intlAidPolicy === "NEED_AWARE" ? (a.meetsFullNeedIntl ? "Yes" : "Not promised") : null),
        row("Scholarships for good grades", a.meritAidIntl ? "Yes" : null),
        row("International students who got aid", recipients?.toLocaleString("en-US")),
        row("Usual award", award != null ? `${formatUsd(award)} a year` : null),
        row("Aid forms", forms.length ? forms.join(" + ") : null),
        row("CSS Profile fee", a.cssProfileRequired && a.cssFeeWaiverAvailable ? "Can be waived" : null),
        row("When to ask", a.aidDeadlineNote),
      ]
    : [];
  const income = f?.netPriceByIncome.filter((b) => b.value != null) ?? [];
  const priceRows = [...income.map((b) => row(b.label, usd(b.value))), row("Average", usd(f?.netPriceAvg))];
  const tuitionRows =
    f?.tuitionInState != null && f.tuitionOutOfState != null && f.tuitionInState !== f.tuitionOutOfState
      ? [row("In state", usd(f.tuitionInState)), row("Out of state", usd(f.tuitionOutOfState))]
      : [];
  const rentRows = f ? [row("Studio", usd(f.rent.studio)), row("One bedroom", usd(f.rent.oneBed)), row("Two bedrooms", usd(f.rent.twoBed)), row("Three bedrooms", usd(f.rent.threeBed))] : [];

  const rent = f?.rent.oneBed ?? null;
  const site = college.websiteUrl ?? f?.websiteUrl ?? null;
  const known = total != null || calc || rent != null || out.count >= 5 || [aidRows, priceRows, tuitionRows, rentRows].some(any);

  if (!known) return <Unlisted title="Costs not listed" site={site} />;

  return (
    <div className="flex flex-col gap-4">
      {total != null || calc ? (
        <section className={cn(CARD, "grid items-center", total != null && (aid || calc) && "@3xl:grid-cols-[1.12fr_1fr]")}>
          <Panel
            illustration="cost"
            title={tuitionOnly ? "Annual tuition" : total != null ? "Annual cost before aid" : "Estimate your cost"}
            note={tuitionOnly ? "Living costs are not included." : undefined}
          >
            {total != null ? (
              <div className="min-w-0 pt-2">
                <p className="font-heading text-[26px] font-[550] leading-none tracking-tight tabular-nums @3xl:text-[32px]">{formatUsd(total)}</p>
                {breakdown ? (
                  <>
                    <div aria-hidden="true" className="mt-4 flex h-2.5 overflow-hidden rounded-full bg-[#6578ec]">
                      <span className="bg-[#263777]" style={{ width: `${breakdown.percent}%` }} />
                    </div>
                    <dl className="mt-3 grid grid-cols-2 gap-2">
                      {[
                        { label: "Tuition", amount: breakdown.tuition, tone: "bg-[#263777]" },
                        { label: "Other costs", amount: breakdown.other, tone: "bg-[#6578ec]" },
                      ].map(({ label, amount, tone }) => (
                        <div key={label}>
                          <dt className="flex items-center gap-1.5 text-sm text-ink-2">
                            <span aria-hidden="true" className={cn("h-2 w-3 rounded-sm", tone)} />{label}
                          </dt>
                          <dd className="mt-1 font-heading text-xl font-[680] tracking-tight tabular-nums">{formatUsd(amount)}</dd>
                        </div>
                      ))}
                    </dl>
                  </>
                ) : null}
              </div>
            ) : null}
          </Panel>
          {aid || calc ? (
            <div className={cn("min-w-0 mx-5 pb-5 @3xl:mx-7 @3xl:pb-7", total != null && "border-t border-[#cdd6f4] pt-5 @3xl:border-t-0 @3xl:pt-7")}>
              {aid && pay != null ? (
                <dl className="grid gap-3 tabular-nums @3xl:gap-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2 text-sm @3xl:text-base @3xl:border-b @3xl:border-[#cdd6f4] @3xl:pb-5">
                    <dt className="text-ink-2">Average aid</dt>
                    <dd className="text-base font-medium text-ink">−{formatUsd(aid)}</dd>
                  </div>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                    <dt className="text-sm font-semibold @3xl:text-base">{tuitionOnly ? "Est. tuition after aid" : "Est. cost after aid"}</dt>
                    <dd className="font-heading text-[clamp(26px,8.5cqw,38px)] leading-tight font-[650] tracking-tight">{formatUsd(pay)}</dd>
                  </div>
                </dl>
              ) : null}
              {calc ? (
                <Button asChild variant="secondary" className={cn(styles.key, "min-h-11 w-full mb-1", aid && "mt-4 @3xl:mt-6")}>
                  <a href={calc} target="_blank" rel="noopener noreferrer">
                    Net price calculator <ExternalLink aria-hidden="true" className="size-[18px] stroke-2" />
                  </a>
                </Button>
              ) : null}
            </div>
          ) : null}
        </section>
      ) : null}

      {rent != null || a?.meritAidIntl || recipients || forms.length ? (
        <ul aria-label="Money facts" className="grid gap-x-10 px-1 divide-y divide-[#ededf0] @3xl:grid-cols-2 @3xl:divide-y-0 [&>li:only-child]:col-span-full">
          {a?.meritAidIntl ? <FactTile value="Yes" label="Scholarships for good grades" /> : null}
          {recipients ? <FactTile value={recipients.toLocaleString("en-US")} label="International students got aid" /> : null}
          {rent != null ? <FactTile value={formatUsd(rent)} label="Monthly rent, one bedroom" /> : null}
          {forms.length ? <FactTile value={forms.join(" + ")} label={forms.length === 1 ? "Aid form" : "Aid forms"} /> : null}
        </ul>
      ) : null}

      <MoreGroup label="More about money">
        {any(aidRows) ? (
          <More title="Aid for international students">
            <Facts rows={aidRows} />
          </More>
        ) : null}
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
  const majors = (college.popularMajors.length ? college.popularMajors : (f?.topMajors.map((m) => m.name) ?? [])).slice(0, 8);
  const mine = (m: string) => major != null && m.toLowerCase() === major.toLowerCase();
  const stay = part(college.retentionRate ?? f?.retentionRate);
  const finish = part(college.graduationRate ?? f?.graduationRate);
  const intl = part(college.intlPercent ?? f?.intlPercent);
  const perTeacher = f?.studentFacultyRatio ? Math.round(f.studentFacultyRatio) : null;
  const students = college.undergradCount ?? f?.undergradCount ?? null;
  const site = college.websiteUrl ?? f?.websiteUrl ?? null;
  const pay = f?.topMajors.filter((m) => m.earn != null || m.debt != null) ?? [];

  return (
    <div className="flex flex-col gap-4">
      <div className={PAIR}>
        <section className="px-1 pt-2 @min-[620px]:pt-0 @3xl:px-2 has-[ul:empty]:hidden">
          <h2 className="flex items-center font-heading text-[22px] font-[680] tracking-tight @min-[620px]:min-h-[108px] @3xl:min-h-[124px] @3xl:text-[26px]">Life there</h2>
          <ul aria-label="Life there" className={cn(TILES, "mt-3 [&_li>p:first-child]:text-[19px] [&_li]:min-h-[52px]")}>
            {finish != null ? <FactTile value={pct(finish)} label="Graduate within six years" /> : null}
            {stay != null ? <FactTile value={pct(stay)} label="Return for year two" /> : null}
            {intl != null ? <FactTile value={pct(intl)} label="International students" /> : null}
            {perTeacher ? <FactTile value={perTeacher} label="Students per teacher" /> : null}
            {f?.medianEarnings10yr != null ? <FactTile value={formatUsd(f.medianEarnings10yr)} label="Yearly pay, ten years after starting" /> : null}
            {college.setting ? <FactTile value={SETTING[college.setting]} label="Campus setting" /> : null}
          </ul>
        </section>

        {majors.length ? (
          <Panel title="Popular majors" illustration="catalog">
            <ul>
              {majors.map((m) => (
                <li key={m} className="flex min-h-[52px] items-center justify-between gap-2 border-b border-[#d0d8ef] py-2 text-[16px] font-[560] last:border-0">
                  <span className="min-w-0 break-words">{m}</span>
                  {mine(m) ? <span className="shrink-0 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-[#3144bd]">Your major</span> : null}
                </li>
              ))}
            </ul>
          </Panel>
        ) : null}

      </div>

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
        <More title="About the college">
          <Facts
            rows={[
              row("Students", students?.toLocaleString("en-US")),
              row("Size", college.size ? SIZE[college.size] : null),
              row("Type", college.control === "PUBLIC" ? "Public" : college.control === "PRIVATE" ? "Private" : null),
              row("Location", [college.city, college.state].filter(Boolean).join(", ") || null),
              row("Students on low-income grants", pct(part(f?.pellPercent))),
            ]}
          />
          {site ? (
            <a href={site} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-[14px] font-medium text-[#3144bd] hover:underline">
              Visit the college’s site
              <ExternalLink className="size-[18px] stroke-2" aria-hidden="true" />
            </a>
          ) : null}
        </More>
      </MoreGroup>
    </div>
  );
}
