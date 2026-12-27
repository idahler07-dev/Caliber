import { Button } from "@/components/ui/button";
import { Check, ExternalLink } from "@/components/ui/icons";
import { formatUsd } from "@/lib/money";
import { cn } from "@/lib/utils";
import { classesCost, collegeCost, NOT_ENOUGH } from "./college-answers";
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

function Panel({ title, note, className, children }: { title: string; note?: string; className?: string; children?: React.ReactNode }) {
  return (
    <section className={cn(CARD, "min-w-0 p-4 @3xl:p-7", className)}>
      <h2 className="font-heading text-[20px] leading-7 font-[650] tracking-[-0.02em] text-ink">{title}</h2>
      {note ? <p className="mt-0.5 text-[14px] leading-5 text-ink-muted">{note}</p> : null}
      {children ? <div className="mt-5">{children}</div> : null}
    </section>
  );
}

/** One plain card when a college shares nothing for a tab, so the tab is never blank. */
function Unlisted({ title, site }: { title: string; site: string | null }) {
  return (
    <Panel title={title} note="The college doesn’t share them.">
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

const TILES = cn(
  // Hairlines are the gaps, so every row stays ruled however many facts there are.
  "empty:hidden grid grid-cols-2 gap-px overflow-hidden rounded-[20px] bg-[#e4e2dc] shadow-[0_0_0_1px_#e4e2dc,0_12px_24px_-20px_rgb(25_24_22/.35)] @3xl:grid-cols-4 @max-3xl:[&>li:last-child:nth-child(odd)]:col-span-2",
  "[&:has(>li:only-child)]:grid-cols-1 @3xl:[&:has(>li:nth-child(2):last-child)]:grid-cols-2 @3xl:[&:has(>li:nth-child(3):last-child)]:grid-cols-3 @3xl:[&:has(>li:nth-child(5):last-child)]:grid-cols-5 @3xl:[&:has(>li:nth-child(6):last-child)]:grid-cols-3",
);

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
    <div className="flex flex-col gap-4">
      {policy || r ? (
        <ul aria-label="What they ask for" className={TILES}>
          {policy ? <FactTile value={policy === "REQUIRED" ? "Needed" : policy === "TEST_BLIND" ? "Not used" : "Optional"} label="SAT or ACT" /> : null}
          {essays ? <FactTile value={essays} label={essays === 1 ? "Essay" : "Essays"} /> : null}
          {r?.recCount ? <FactTile value={r.recCount} label={r.recCount === 1 ? "Teacher letter" : "Teacher letters"} /> : null}
          {r?.appFeeUsd != null ? <FactTile value={r.appFeeUsd === 0 ? "Free" : formatUsd(r.appFeeUsd)} label={r.appFeeUsd > 0 && r.feeWaiverAvailable ? "Fee, can be waived" : "To apply"} /> : null}
          {platform ? <FactTile value={platform} label="Apply on" /> : null}
          {r?.interviewPolicy ? <FactTile value={INTERVIEW[r.interviewPolicy] ?? r.interviewPolicy} label="Interview" /> : null}
        </ul>
      ) : null}

      {english.length || tips.length ? (
        <div className={cn("grid gap-4", english.length && tips.length && "@3xl:grid-cols-2")}>
          {english.length ? (
            <Panel title="English proficiency" note={r?.englishWaiverAvailable ? "Choose one test. Waivers available." : "Choose one test."}>
              <ul className="flex flex-col gap-4">
                {english.map((t) => (
                  <li key={t.name}>
                    <p className="flex items-baseline justify-between text-[16px] leading-6 text-ink">
                      {t.name}
                      <span className="text-[14px] text-ink-muted">
                        <span className="text-[20px] font-bold tracking-[-0.03em] text-ink tabular-nums">{t.min}</span> of {t.top}
                      </span>
                    </p>
                    <span className="mt-2 flex h-2.5 overflow-hidden rounded-full bg-(--c-line)" aria-hidden="true">
                      <span className="rounded-full bg-ink" style={{ width: `${(t.min / t.top) * 100}%` }} />
                    </span>
                  </li>
                ))}
              </ul>
            </Panel>
          ) : null}
          {tips.length ? (
            <Panel title="Refine your fit estimate">
              <ol className="flex flex-col gap-4">
                {tips.map((tip, i) => (
                  <li key={tip} className="flex gap-3 text-[16px] leading-6 text-ink">
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-ink text-[14px] font-semibold text-white" aria-hidden="true">
                      {i + 1}
                    </span>
                    <span className="min-w-0 pt-0.5">{tip}</span>
                  </li>
                ))}
              </ol>
            </Panel>
          ) : null}
        </div>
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
  const { cost, aid } = collegeCost(college);
  const tuition = classesCost(college);
  const calc = a?.netPriceCalcUrl ?? f?.netPriceCalcUrl ?? null;
  const gives = a != null && (a.intlAidPolicy !== "NONE" || a.meritAidIntl);
  const recipients = gives ? (a?.intlRecipientsCount ?? f?.intlAid?.recipients ?? null) : null;
  const award = gives ? (a?.avgIntlAwardUsd ?? f?.intlAid?.avgAwardUsd ?? null) : null;
  const living = cost != null && tuition != null && cost > tuition ? cost - tuition : null;
  const parts = [
    { label: "Tuition", amount: tuition, className: "bg-ink text-white" },
    { label: "Other costs", amount: living, className: "bg-(--c) text-ink" },
  ].filter((p): p is { label: string; amount: number; className: string } => p.amount != null);
  const total = parts.reduce((sum, p) => sum + p.amount, 0);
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
      ? [row("From this state", usd(f.tuitionInState)), row("From anywhere else, you too", usd(f.tuitionOutOfState))]
      : [];
  const rentRows = f ? [row("Studio", usd(f.rent.studio)), row("One bedroom", usd(f.rent.oneBed)), row("Two bedrooms", usd(f.rent.twoBed)), row("Three bedrooms", usd(f.rent.threeBed))] : [];

  const rent = f?.rent.oneBed ?? null;
  const site = college.websiteUrl ?? f?.websiteUrl ?? null;
  const known = parts.length || calc || rent != null || out.count >= 5 || [aidRows, priceRows, tuitionRows, rentRows].some(any);

  if (!known) return <Unlisted title="Costs not listed" site={site} />;

  return (
    <div className="flex flex-col gap-4">
      {parts.length || calc ? (
        <Panel title={cost == null && tuition != null ? "Annual tuition" : "Annual cost before aid"} note={cost == null && parts.length ? "Living costs not listed" : undefined}>
          {parts.length ? (
            <>
              <p className="font-heading text-[32px] leading-10 font-[650] tracking-[-0.03em] text-ink tabular-nums @3xl:text-[40px] @3xl:leading-[48px]">{formatUsd(cost ?? total)}</p>
              <div className="mt-6 flex gap-1.5">
                {parts.map((p) => (
                  <div key={p.label} className={cn("flex min-w-[108px] flex-col justify-end rounded-xl px-2.5 @sm:px-4 py-3.5 @3xl:min-h-24", p.className)} style={{ flexGrow: p.amount / total, flexBasis: 0 }}>
                    <span className="text-[14px] leading-5">{p.label}</span>
                    <span className="text-[20px] leading-7 font-bold tracking-[-0.03em] tabular-nums">{formatUsd(p.amount)}</span>
                  </div>
                ))}
              </div>
            </>
          ) : null}
          {aid || calc ? (
            <div className={cn("flex flex-wrap items-center justify-between gap-3", parts.length && "mt-5")}>
              {aid ? <span className="rounded-full bg-ok-bg px-4 py-2 text-[14px] leading-5 font-semibold text-ok-ink tabular-nums">Average aid −{formatUsd(aid)}</span> : null}
              {calc ? (
                <Button asChild variant="secondary">
                  <a href={calc} target="_blank" rel="noopener noreferrer">
                    Net price calculator <ExternalLink aria-hidden="true" className="size-4" />
                  </a>
                </Button>
              ) : null}
            </div>
          ) : null}
        </Panel>
      ) : null}

      {rent != null || a?.meritAidIntl || recipients || forms.length ? (
        <ul aria-label="Money facts" className={TILES}>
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
      <ul aria-label="Life there" className={TILES}>
        {finish != null ? <FactTile value={pct(finish)} label="Graduate within six years" /> : null}
        {stay != null ? <FactTile value={pct(stay)} label="Return for year two" /> : null}
        {intl != null ? <FactTile value={pct(intl)} label="International students" /> : null}
        {perTeacher ? <FactTile value={perTeacher} label="Students per teacher" /> : null}
        {f?.medianEarnings10yr != null ? <FactTile value={formatUsd(f.medianEarnings10yr)} label="Yearly pay, ten years after starting" /> : null}
        {college.setting ? <FactTile value={SETTING[college.setting]} label={`${college.city}, ${college.state}`} /> : null}
      </ul>

      {majors.length ? (
        <Panel title="Popular majors">
          <ul className="flex flex-wrap gap-2">
            {majors.map((m) => (
              <li key={m} className={cn("inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[14px] leading-5 font-medium", mine(m) ? "bg-ink pl-3 text-white" : "bg-(--c-tint) text-ink")}>
                {mine(m) ? <Check className="size-4" aria-hidden="true" /> : null}
                {m}
                {mine(m) ? <span className="sr-only">, your major</span> : null}
              </li>
            ))}
          </ul>
        </Panel>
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
        <More title="About the college">
          <Facts
            rows={[
              row("Students", students?.toLocaleString("en-US")),
              row("Size", college.size ? SIZE[college.size] : null),
              row("Type", college.control === "PUBLIC" ? "Public" : college.control === "PRIVATE" ? "Private" : null),
              row("Where", `${college.city}, ${college.state}`),
              row("Students on low-income grants", pct(part(f?.pellPercent))),
            ]}
          />
          {site ? (
            <a href={site} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center gap-1.5 text-[14px] font-medium text-brand-deep hover:underline">
              Visit the college’s site
              <ExternalLink className="size-4" aria-hidden="true" />
            </a>
          ) : null}
        </More>
      </MoreGroup>
    </div>
  );
}
