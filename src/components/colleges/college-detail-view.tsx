"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Popover } from "radix-ui";
import { ExternalLink, Info } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { CollegeLogo } from "@/components/ui/data";
import { CategoryTag } from "@/components/ui/states";
import { COLLEGE_LOGO_SOURCE_LABEL, collegeLogoPath } from "@/lib/college-logos";
import { formatAdmitRate } from "@/lib/college-format";
import { eligibleIntlAward, intlCostOfAttendance } from "@/lib/money";
import { getC7Weighting } from "@/lib/admissions/cds-c7";
import { cn } from "@/lib/utils";
import { en } from "@/messages/en";
import { TEST_POLICY_LABEL, type CollegeFactsProp } from "./college-facts";
import { FitPrompt } from "./fit-prompt";
import type {
  AffordabilityRisk,
  ApplicationPlatform,
  ApplicationRoundType,
  CampusSetting,
  CollegeControl,
  CollegeSize,
  FitCategory,
  IntlAidPolicy,
  TestPolicy,
} from "@/generated/prisma/client";
export type CollegeDetailRound = {
  id: string;
  name: string;
  roundType: ApplicationRoundType;
  isBinding: boolean;
  isRestrictive: boolean;
  deadlineDisplay: string;
  /** The deadline's day, the same one Home and Applications show. */
  dateLabel: string;
  daysLeft: number;
  passed: boolean;
  urgency: "normal" | "amber" | "red";
};

export type CollegeDetailSource = {
  id: string;
  category: string;
  sourceName: string;
  sourceUrl: string | null;
  checkedDateLabel: string;
  notes: string | null;
};

export type CollegeDetailProp = {
  id: string;
  slug: string;
  name: string;
  shortName: string | null;
  city: string;
  state: string;
  region: string;
  control: CollegeControl;
  setting: CampusSetting;
  size: CollegeSize;
  undergradCount: number | null;
  admitRate: number | null;
  sat25: number | null;
  sat75: number | null;
  gpaAvg: number | null;
  costOfAttendance: number | null;
  tuition: number | null;
  roomBoardOnCampus: number | null;
  booksSupplies: number | null;
  intlPercent: number | null;
  retentionRate: number | null;
  graduationRate: number | null;
  testPolicy: TestPolicy;
  popularMajors: string[];
  websiteUrl: string | null;
  /** College Scorecard and HUD facts (data/colleges); absent for sample colleges. */
  facts?: CollegeFactsProp | null;
  aid: {
    intlAidPolicy: IntlAidPolicy;
    meetsFullNeedIntl: boolean;
    meritAidIntl: boolean;
    isfaaAccepted: boolean;
    cssProfileRequired: boolean;
    cssFeeWaiverAvailable: boolean;
    intlRecipientsCount: number | null;
    avgIntlAwardUsd: number | null;
    aidDeadlineNote: string | null;
    netPriceCalcUrl: string | null;
  } | null;
  requirements: {
    platform: ApplicationPlatform;
    commonAppRequired: boolean;
    supplementCount: number;
    recCount: number;
    interviewPolicy: string | null;
    englishMinIelts: number | null;
    englishMinToefl: number | null;
    englishMinDet: number | null;
    englishWaiverAvailable: boolean;
    appFeeUsd: number | null;
    feeWaiverAvailable: boolean;
    notes: string | null;
  } | null;
  rounds: CollegeDetailRound[];
  sources: CollegeDetailSource[];
  anonymizedOutcomes: {
    count: number;
    avgAidUsd: number | null;
    avgNetCostUsd: number | null;
  };
};

export type CollegeDetailFitProp = {
  category: FitCategory | null;
  fitScore: number | null;
  affordabilityRisk: AffordabilityRisk | null;
  signalsCompared: number;
  reason: string | null;
  basis: string | null;
  prompt: string | null;
  parts: {
    academic: number | "n/a";
    affordability: number | "n/a";
    major: number | "n/a";
    preferences: number | "n/a";
  };
  whatWouldChange: string[];
} | null;

function formatUsd(n: number | null | undefined): string {
  if (n === null || n === undefined) return en.brand.notVerified;
  return `$${n.toLocaleString("en-US")}`;
}

function formatBool(v: boolean | null | undefined): string {
  if (v === null || v === undefined) return en.brand.notVerified;
  return v ? "Yes" : "No";
}

function formatAidPolicyLabel(policy?: IntlAidPolicy | null): string {
  switch (policy) {
    case "NEED_BLIND":
      return "Need-blind for internationals";
    case "NEED_AWARE":
      return "Need-aware for internationals";
    case "LIMITED":
      return "Limited aid for internationals";
    case "NONE":
      return "No need-based international aid";
    default:
      return en.brand.notVerified;
  }
}

function formatPlatformLabel(platform?: ApplicationPlatform | null): string {
  switch (platform) {
    case "COMMON_APP":
      return "Common App";
    case "UC":
      return "UC Application";
    case "COALITION":
      return "Coalition App";
    case "DIRECT":
      return "Direct college portal";
    default:
      return en.brand.notVerified;
  }
}

function formatSettingLabel(setting: CampusSetting): string {
  if (setting === "URBAN") return "Urban";
  if (setting === "SUBURBAN") return "Suburban";
  return "Rural";
}

const tabs = ["Getting in", "Cost & aid", "Studying", "Students", "After"] as const;
type Section = (typeof tabs)[number];
const textLink =
  "inline-flex min-h-11 items-center gap-1 text-sm font-medium text-ink underline underline-offset-4";
const title = "text-lg font-semibold tracking-tight";
const pct = (n?: number | null) => {
  if (n == null || !Number.isFinite(n) || n < 0) return null;
  if (n === 0) return "0%";
  return formatAdmitRate(n);
};
const money = (n?: number | null) => (n == null ? null : formatUsd(n));

function Rows({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl className="divide-y divide-line-subtle">
      {rows.map(([label, value]) =>
        value == null || value === "" || value === false || value === en.brand.notVerified ? null : (
          <div
            className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-baseline gap-3 py-1.5 text-sm md:py-2.5"
            key={label}
          >
            <dt className="text-ink-2">{label}</dt>
            <dd className="text-right font-medium tabular-nums [overflow-wrap:anywhere]">{value}</dd>
          </div>
        ),
      )}
    </dl>
  );
}

function Sources({ college: c, section }: { college: CollegeDetailProp; section: Section }) {
  const c7 = section === "Getting in" && getC7Weighting(c.slug, undefined, c.name);
  return (
    <Popover.Root>
      <Popover.Trigger
        aria-label={`Sources for ${section}`}
        className="grid size-11 place-items-center rounded-full text-ink-2 hover:bg-surface-2"
      >
        <Info aria-hidden className="size-5" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          collisionPadding={16}
          aria-label="Sources"
          className="z-50 max-h-[min(60vh,460px)] w-96 max-w-[calc(100vw-32px)] space-y-2 overflow-y-auto rounded-2xl border border-line bg-surface p-4 text-sm text-ink shadow-lg"
        >
          <strong>Sources · {section}</strong>
          {c.facts && <p>College Scorecard {c.facts.scorecardRelease}</p>}
          {section === "Cost & aid" && c.facts?.rent.area && (
            <p>HUD Fair Market Rent, FY2027 · {c.facts.rent.area}</p>
          )}
          {section === "Getting in" &&
            (c7 ? (
              <>
                <a className={textLink} href={c7.sourceUrl} target="_blank" rel="noreferrer">
                  Common Data Set {c7.year}
                </a>
                {c7.byLevel
                  .filter((g) => g.level === "NOT_CONSIDERED" && g.factors.length)
                  .map((g) => (
                    <p key={g.level}>
                      {g.label} · {g.factors.map((f) => f.label).join(", ")}
                    </p>
                  ))}
              </>
            ) : (
              <p>Not verified. We show this only when the college publishes its admissions factors.</p>
            ))}
          {c.sources.map((s) => (
            <div key={s.id} className="border-t border-line-subtle py-1">
              {s.sourceUrl ? (
                <a className={textLink} href={s.sourceUrl} target="_blank" rel="noreferrer">
                  {s.sourceName}
                </a>
              ) : (
                s.sourceName
              )}
              <p className="text-ink-muted">
                {s.category} · Checked {s.checkedDateLabel}
              </p>
              {s.notes}
            </div>
          ))}
          {collegeLogoPath(c.name) && (
            <p className="text-ink-muted">
              Logo from {COLLEGE_LOGO_SOURCE_LABEL}. Caliber is independent of {c.name}.
            </p>
          )}
          <a
            className={textLink}
            href={`mailto:hello@caliberadmissions.com?subject=${encodeURIComponent(c.name + " — " + section + " correction")}`}
          >
            Report a mistake
          </a>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

function FitDial({ score }: { score: number }) {
  const id = React.useId();
  return (
    <svg
      viewBox="0 0 140 85"
      className="absolute right-0 top-0 w-28"
      role="img"
      aria-label={`Fit score ${score} out of 100`}
    >
      <defs>
        <linearGradient id={id}>
          <stop stopColor="#ffd09f" />
          <stop offset="1" stopColor="#ff6419" />
        </linearGradient>
      </defs>
      <path
        d="M14 72a56 56 0 0 1 112 0"
        fill="none"
        stroke="var(--line)"
        strokeWidth={6}
        strokeLinecap="round"
      />
      <path
        d="M14 72a56 56 0 0 1 112 0"
        fill="none"
        stroke={`url(#${id})`}
        strokeWidth={6}
        strokeLinecap="round"
        pathLength={100}
        strokeDasharray={`${score} 100`}
      />
      {Array.from({ length: 21 }, (_, i) => (
        <path
          key={i}
          transform={`rotate(${9 * i} 70 72)`}
          d={i % 5 === 0 ? "M22 72h9" : "M22 72h4"}
          stroke="currentColor"
          opacity={i % 5 === 0 ? 0.8 : 0.3}
        />
      ))}
      <path transform={`rotate(${score * 1.8} 70 72)`} d="M19 72L71 69V75Z" fill="currentColor" />
      <circle cx={70} cy={72} r={5} fill="#ff6419" stroke="currentColor" strokeWidth={2} />
    </svg>
  );
}

function Admissions({ c, studentSat }: { c: CollegeDetailProp; studentSat: number | null }) {
  const f = c.facts,
    r = c.requirements;
  const policy = f ? f.testPolicy2027 : c.testPolicy;
  const c7 = getC7Weighting(c.slug, undefined, c.name);
  const x = (score: number) => Math.min(100, Math.max(0, (score - 400) / 12));
  return (
    <>
      <Rows
        rows={[
          ["Admit rate", formatAdmitRate(c.admitRate, f?.openAdmission)],
          ["Testing", policy && policy !== "UNKNOWN" ? TEST_POLICY_LABEL[policy] : null],
          ["Average GPA", c.gpaAvg],
          ["SAT average", f?.satAverage],
          ["ACT middle 50%", f?.act25 && f.act75 ? `${f.act25}–${f.act75}` : null],
        ]}
      />
      {c.sat25 != null && c.sat75 != null && (
        <div className="py-1.5 text-sm md:py-3">
          <div className="flex justify-between">
            <span>SAT middle 50%</span>
            <strong>
              {c.sat25}–{c.sat75}
            </strong>
          </div>
          <div className="relative my-3 h-2 rounded-full bg-surface-2" aria-hidden>
            <div
              className="absolute inset-y-0 rounded-full bg-ink"
              style={{ left: x(c.sat25) + "%", width: x(c.sat75) - x(c.sat25) + "%" }}
            />
            {studentSat != null && (
              <div
                className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-brand"
                style={{ left: x(studentSat) + "%" }}
              />
            )}
          </div>
          <div className="flex justify-between text-[13px] text-ink-muted">
            <span>400</span>
            {studentSat != null && <span className="font-semibold text-ink">You · {studentSat}</span>}
            <span>1600</span>
          </div>
        </div>
      )}
      {r && (
        <>
          <h3 className={title}>Requirements</h3>
          <Rows
            rows={[
              ["Apply through", formatPlatformLabel(r.platform)],
              ["Common App required", formatBool(r.commonAppRequired)],
              ["Supplements", r.supplementCount],
              ["Recommendations", r.recCount],
              ["Interview", r.interviewPolicy],
              [
                "English minimum",
                [
                  r.englishMinIelts && "IELTS " + r.englishMinIelts,
                  r.englishMinDet && "Duolingo " + r.englishMinDet,
                  r.englishMinToefl && "TOEFL " + r.englishMinToefl,
                ]
                  .filter(Boolean)
                  .join(" · "),
              ],
              ["English waiver", formatBool(r.englishWaiverAvailable)],
              ["Application fee", money(r.appFeeUsd)],
              ["Fee waiver", formatBool(r.feeWaiverAvailable)],
            ]}
          />
          {r.notes && (
            <details className="text-sm">
              <summary className="cursor-pointer py-3">Application notes</summary>
              {r.notes}
            </details>
          )}
        </>
      )}
      <h3 className={title}>How applications are weighed</h3>
      {c7 ? (
        <table className="w-full text-left text-sm">
          <tbody className="divide-y divide-line">
            {c7.byLevel
              .filter((g) => g.level !== "NOT_CONSIDERED" && g.factors.length)
              .map((g) => (
                <tr key={g.level}>
                  <th scope="row" className="w-1/3 py-1.5 md:py-3 pr-3 align-top font-medium">
                    {g.label}
                  </th>
                  <td className="py-1.5 md:py-3 text-ink-2">{g.factors.map((f) => f.label).join(", ")}</td>
                </tr>
              ))}
          </tbody>
        </table>
      ) : (
        <p className="text-sm text-ink-muted">No verified breakdown yet.</p>
      )}
    </>
  );
}

function CollegeData({
  section,
  c,
  total,
  studentMajor,
}: {
  section: Section;
  c: CollegeDetailProp;
  total: number | null;
  studentMajor: string | null;
}) {
  const a = c.aid,
    f = c.facts,
    outcomes = c.anonymizedOutcomes;
  const calculator = f?.netPriceCalcUrl || a?.netPriceCalcUrl;
  const other =
    total != null && c.tuition != null && c.roomBoardOnCampus != null
      ? total - c.tuition - c.roomBoardOnCampus - (c.booksSupplies ?? 0)
      : null;
  const isPublic = f?.isPublic ?? c.control === "PUBLIC";
  if (section === "Cost & aid")
    return (
      <>
        <Rows
          rows={[
            [isPublic ? "Out-of-state tuition" : "Tuition", money(c.tuition)],
            ["Housing and food", money(c.roomBoardOnCampus)],
            ["Books and supplies", money(c.booksSupplies)],
            ["Other expenses", other != null && other > 0 ? money(other) : null],
            [other != null && other < 0 ? "Estimated yearly cost" : "Full yearly cost", money(total)],
            ["In-state tuition", isPublic ? money(f?.tuitionInState) : null],
          ]}
        />
        {other != null && other < 0 && (
          <p className="text-sm text-ink-muted">
            The listed expenses exceed the yearly estimate by {money(-other)}. Check the college’s current prices before budgeting.
          </p>
        )}
        {a && (
          <>
            <h3 className={title}>Aid for international students</h3>
            {a.intlAidPolicy !== "UNKNOWN" && (
              <p className="text-sm">
                {formatAidPolicyLabel(a.intlAidPolicy)}
                {a.meetsFullNeedIntl ? " · Meets full demonstrated need" : ""}
              </p>
            )}
            <Rows
              rows={[
                ["Merit aid", formatBool(a.meritAidIntl)],
                ["International recipients", a.intlRecipientsCount?.toLocaleString("en-US")],
                ["Average award", money(eligibleIntlAward(a))],
                ["ISFAA accepted", formatBool(a.isfaaAccepted)],
                ["CSS Profile required", formatBool(a.cssProfileRequired)],
                ["CSS fee waiver", formatBool(a.cssFeeWaiverAvailable)],
                ["Aid deadline", a.aidDeadlineNote],
              ]}
            />
          </>
        )}
        {calculator && (
          <a href={calculator} target="_blank" rel="noreferrer" className={textLink}>
            College net price calculator <ExternalLink aria-hidden className="size-4" />
          </a>
        )}
        {(outcomes.avgAidUsd != null || outcomes.avgNetCostUsd != null) && (
          <>
            <h3 className={title}>Reported by {outcomes.count} students</h3>
            <Rows
              rows={[
                ["Median award", money(outcomes.avgAidUsd)],
                ["Median cost", money(outcomes.avgNetCostUsd)],
              ]}
            />
          </>
        )}
        {f && (f.netPriceAvg != null || f.netPriceByIncome.some((b) => b.value != null)) && (
          <details className="text-sm">
            <summary className="cursor-pointer py-3 font-medium">
              US federal aid · net price by income{f.isPublic ? " (in-state)" : ""}
            </summary>
            <Rows
              rows={[
                ["Average", money(f.netPriceAvg)],
                ...f.netPriceByIncome.map((b) => [b.label, money(b.value)] as [string, string | null]),
              ]}
            />
          </details>
        )}
        {f && [f.rent.studio, f.rent.oneBed, f.rent.twoBed, f.rent.threeBed].some((v) => v != null) && (
          <details className="text-sm">
            <summary className="cursor-pointer py-3 font-medium">Monthly rent nearby</summary>
            <Rows
              rows={[
                ["Studio", money(f.rent.studio)],
                ["1 bedroom", money(f.rent.oneBed)],
                ["2 bedrooms", money(f.rent.twoBed)],
                ["3 bedrooms", money(f.rent.threeBed)],
              ]}
            />
          </details>
        )}
        {total == null && !a && !calculator && (
          <p className="text-sm">Check the college website for current costs.</p>
        )}
      </>
    );
  if (section === "Studying")
    return (
      <>
        <Rows rows={[["Students per teacher", f?.studentFacultyRatio]]} />
        {c.popularMajors.length > 0 ? (
          <>
            <h3 className={title}>Popular majors</h3>
            <ul className="divide-y divide-line-subtle">
              {c.popularMajors.map((m, i) => (
                <li key={m} className="flex items-baseline gap-4 py-3 text-sm">
                  <span className="text-ink-muted tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                  {m}
                  {studentMajor?.toLowerCase() === m.toLowerCase() && (
                    <span className="ml-auto font-medium">Your major</span>
                  )}
                </li>
              ))}
            </ul>
          </>
        ) : (
          !f?.studentFacultyRatio && <p>Check the college website for programs.</p>
        )}
      </>
    );
  if (section === "Students")
    return (
      <Rows
        rows={[
          ["Campus", formatSettingLabel(c.setting)],
          ["Region", c.region],
          ["International students", pct(c.intlPercent)],
          ["Pell Grant recipients", pct(f?.pellPercent)],
          ["Returned for year two", pct(c.retentionRate)],
        ]}
      />
    );
  return c.graduationRate == null && f?.medianEarnings10yr == null ? (
    <p className="text-sm">No published outcomes yet.</p>
  ) : (
    <Rows
      rows={[
        ["Graduated within six years", pct(c.graduationRate)],
        ["Median earnings ten years after starting", money(f?.medianEarnings10yr)],
      ]}
    />
  );
}

export function CollegeDetailView({
  college: c,
  fit,
  isSignedIn,
  inShell,
  initiallyOnList,
  applicationId,
  initialRound,
  studentMajor,
  studentSat = null,
}: {
  college: CollegeDetailProp;
  fit: CollegeDetailFitProp;
  isSignedIn: boolean;
  inShell: boolean;
  initiallyOnList: boolean;
  applicationId: string | null;
  initialRound: string | null;
  studentMajor: string | null;
  studentSat?: number | null;
}) {
  const [active, setActive] = React.useState<Section>("Getting in");
  const [onList, setOnList] = React.useState(initiallyOnList);
  const [round, setRound] = React.useState(initialRound);
  const [busy, setBusy] = React.useState(false);
  const [floating, setFloating] = React.useState(false);
  const header = React.useRef<HTMLDivElement>(null);
  const tablist = React.useRef<HTMLDivElement>(null);
  const panel = React.useRef<HTMLElement>(null);
  function selectSection(section: Section) {
    setActive(section);
    // A sticky tab can be pressed far down the previous section.
    requestAnimationFrame(() => {
      if (panel.current && tablist.current &&
          panel.current.getBoundingClientRect().top < tablist.current.getBoundingClientRect().bottom) {
        panel.current.scrollIntoView({ block: "start", behavior: "instant" });
      }
    });
  }
  const router = useRouter();
  const signIn = "/sign-in?next=" + encodeURIComponent("/colleges/" + c.slug);
  const total = intlCostOfAttendance({ ...c, tuitionInState: c.facts?.tuitionInState });
  const award = eligibleIntlAward(c.aid ?? {});
  const net = award != null && total != null ? Math.max(0, total - award) : null;
  const dial = fit?.category && fit.fitScore != null && fit.signalsCompared >= 3 ? fit.fitScore : null;
  React.useEffect(() => {
    if (!header.current) return;
    const observer = new IntersectionObserver(([entry]) => setFloating(entry.boundingClientRect.bottom <= 0));
    observer.observe(header.current);
    return () => observer.disconnect();
  }, []);
  async function run(fn: () => Promise<void>) {
    if (!isSignedIn) {
      router.push(signIn);
      return;
    }
    if (busy) return;
    setBusy(true);
    try {
      await fn();
    } catch (error) {
      toast.error(
        error instanceof Error && error.name === "Error" ? error.message : "Could not save. Try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function persist(action: "add" | "remove" | "round", roundId: string | null = null) {
    const response = await fetch("/api/colleges/list", {
      method: action === "add" ? "POST" : action === "remove" ? "DELETE" : "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ collegeId: c.id, roundId }),
    });
    if (!response.ok) {
      const problem = await response.json().catch(() => null);
      if (problem?.error === "free_limit_reached")
        throw new Error("Your list is full. Remove a college or see plans.");
      throw new Error(
        problem?.error === "round_passed"
          ? "This deadline has passed."
          : "Could not update your list. Try again.",
      );
    }
    if (action !== "round") setOnList(action === "add");
    if (action !== "add") setRound(roundId);
  }
  async function toggle() {
    const wasOnList = onList;
    const previous = round;
    await persist(wasOnList ? "remove" : "add");
    router.refresh();
    toast(wasOnList ? "Removed from your list" : "Added to your list", {
      action: {
        label: "Undo",
        onClick: () =>
          void run(async () => {
            await persist(wasOnList ? "add" : "remove");
            if (wasOnList && previous) {
              try {
                await persist("round", previous);
              } catch (err) {
                router.refresh();
                const msg = err instanceof Error ? err.message : "";
                toast(
                  msg === "This deadline has passed."
                    ? "Added back to your list. Its previous deadline has passed, so no round was restored."
                    : "Added back to your list, but could not restore your previous round.",
                );
                return;
              }
            }
            router.refresh();
          }),
      },
    });
  }
  async function apply() {
    let autoAdded = false;
    if (!onList) {
      await persist("add");
      autoAdded = true;
    }
    const response = await fetch("/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ collegeId: c.id }),
    }).catch(() => null);
    if (!response?.ok) {
      if (autoAdded) {
        const rolledBack = await persist("remove").then(() => true, () => false);
        router.refresh();
        throw new Error(
          rolledBack
            ? "Could not start your application. Try again."
            : "Could not start your application. The college stayed on your list.",
        );
      }
      throw new Error("Could not start your application. Try again.");
    }
    const data = await response.json();
    router.refresh();
    router.push("/applications#app-" + data.id);
  }
  const actions = (
    <>
      {isSignedIn ? (
        <Button
          variant="secondary"
          className="min-h-11 px-2 text-sm"
          disabled={busy}
          onClick={() => run(toggle)}
          aria-pressed={onList}
        >
          {onList ? "On your list" : "Add to list"}
        </Button>
      ) : (
        <Button variant="secondary" asChild className="min-h-11 px-2 text-sm">
          <Link href={signIn}>Add to list</Link>
        </Button>
      )}
      {applicationId || !isSignedIn ? (
        <Button asChild className="min-h-11 px-2 text-sm">
          <Link href={applicationId ? `/applications#app-${applicationId}` : signIn}>
            {applicationId ? "Open application" : "Start application"}
          </Link>
        </Button>
      ) : (
        <Button className="min-h-11 px-2 text-sm" disabled={busy} onClick={() => run(apply)}>
          Start application
        </Button>
      )}
    </>
  );
  return (
    <div className="min-w-0 space-y-3 pb-20 pt-3 text-ink md:space-y-5 md:pb-10 md:pt-5">
      {!inShell && (
        <Link href="/colleges/explore" className={textLink}>
          Explore colleges
        </Link>
      )}
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 flex-1 basis-[380px] items-start gap-3">
          <CollegeLogo name={c.name} slug={c.slug} size={56} />
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold leading-tight tracking-tight [overflow-wrap:anywhere] md:text-[32px]">
              {c.name}
            </h1>
            <p className="mt-1 text-sm text-ink-2">
              {c.city}, {c.state} · {c.control === "PRIVATE" ? "Private" : "Public"}
              {c.undergradCount != null ? " · " + c.undergradCount.toLocaleString("en-US") + " students" : ""}
            </p>
            {c.websiteUrl && (
              <a href={c.websiteUrl} className={textLink} target="_blank" rel="noreferrer">
                Website
                <ExternalLink className="size-3.5" aria-hidden />
              </a>
            )}
          </div>
        </div>
        <div ref={header} className="grid w-full grid-cols-[.9fr_1.25fr] gap-2 sm:w-auto sm:min-w-[300px]">
          {actions}
        </div>
      </header>
      <section className="grid divide-y divide-line overflow-hidden rounded-2xl border border-line md:grid-cols-2 md:divide-x md:divide-y-0">
        <div className="relative space-y-2 p-3 md:p-6">
          <h2 className="text-sm font-medium text-ink-2">Your fit</h2>
          {fit?.category ? (
            <>
              <CategoryTag category={fit.category} className="text-lg" />
              {dial != null && <FitDial score={dial} />}
              <p className="text-sm leading-5">{fit.reason || fit.basis}</p>
              {dial != null && (
                <details className="text-sm">
                  <summary className="cursor-pointer py-2 font-medium">Fit score · {dial}/100</summary>
                  <p>
                    Based on {fit.signalsCompared} profile signals. This score measures fit, not admission
                    odds.
                  </p>
                  <Rows
                    rows={Object.entries(fit.parts)
                      .filter(([, v]) => v !== "n/a")
                      .map(([k, v]) => [k[0].toUpperCase() + k.slice(1), v])}
                  />
                  {fit.whatWouldChange.map((note) => (
                    <p key={note}>{note}</p>
                  ))}
                </details>
              )}
            </>
          ) : (
            <>
              {isSignedIn ? (
                fit?.prompt ? (
                  <FitPrompt
                    prompt={fit.prompt}
                    className={fit.prompt.startsWith("Add ") ? textLink : "text-sm text-ink-2"}
                  />
                ) : (
                  <Link className={textLink} href="/profile#academics">
                    Add your GPA and SAT
                  </Link>
                )
              ) : (
                <>
                  <p className="text-sm">{fit?.prompt || "Add your GPA and SAT to see your fit."}</p>
                  <Link className={textLink} href={signIn}>
                    Sign in to check your fit
                  </Link>
                </>
              )}
            </>
          )}
        </div>
        <div className="space-y-1 p-3 md:p-6">
          <h2 className="text-sm font-medium text-ink-2">
            {net != null ? "Estimated yearly cost" : "Full yearly cost"}
          </h2>
          <p className="text-[30px] font-semibold leading-tight tracking-tight tabular-nums">
            {money(net ?? total) ?? "Check with college"}
          </p>
          {net != null && (
            <p className="text-sm text-ink-2">After average international aid · Full cost {money(total)}</p>
          )}
          <Link
            className={textLink}
            href={isSignedIn ? "/money?college=" + encodeURIComponent(c.slug) : signIn}
          >
            Check my cost
          </Link>
        </div>
      </section>
      <div
        ref={tablist}
        role="tablist"
        aria-label="College details"
        className={cn(
          "sticky z-20 flex gap-5 overflow-x-auto border-b border-line bg-surface no-scrollbar",
          inShell ? "top-14" : "top-0",
        )}
      >
        {tabs.map((t, i) => (
          <button
            key={t}
            role="tab"
            id={"college-tab-" + i}
            aria-selected={t === active}
            aria-controls="college-panel"
            tabIndex={t === active ? 0 : -1}
            className={cn(
              "min-h-12 shrink-0 cursor-pointer border-b-2 text-sm font-medium",
              t === active ? "border-ink" : "border-transparent text-ink-muted",
            )}
            onClick={() => selectSection(t)}
            onKeyDown={(e) => {
              const next =
                e.key === "Home"
                  ? 0
                  : e.key === "End"
                    ? tabs.length - 1
                    : e.key === "ArrowLeft"
                      ? (i + tabs.length - 1) % tabs.length
                      : e.key === "ArrowRight"
                        ? (i + 1) % tabs.length
                        : -1;
              if (next >= 0) {
                e.preventDefault();
                selectSection(tabs[next]);
                (tablist.current?.children[next] as HTMLElement)?.focus();
              }
            }}
          >
            {t}
          </button>
        ))}
      </div>
      <section
        ref={panel}
        role="tabpanel"
        tabIndex={0}
        id="college-panel"
        aria-labelledby={"college-tab-" + tabs.indexOf(active)}
        className={cn("space-y-2 md:space-y-3", inShell ? "scroll-mt-28" : "scroll-mt-14")}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold tracking-tight">{active}</h2>
          <Sources college={c} section={active} />
        </div>
        {active === "Getting in" ? (
          <>
            {c.rounds.length > 0 && (
              <ul className="divide-y divide-line-subtle">
                {c.rounds.map((r) => (
                  <li
                    key={r.id}
                    className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2 text-sm"
                  >
                    <div>
                      <p className="font-semibold">
                        {r.name}
                        {r.isBinding ? " · Binding" : r.isRestrictive ? " · Restrictive" : ""}
                      </p>
                      <p className="text-ink-2">
                        {r.deadlineDisplay}
                        {r.passed ? " · Passed" : ""}
                      </p>
                    </div>
                    {(!r.passed || r.id === round) && (
                      <Button
                        variant="secondary"
                        className="min-h-11 text-sm"
                        disabled={busy}
                        aria-pressed={r.id === round}
                        onClick={() =>
                          run(async () => {
                            let autoAdded = false;
                            if (!onList) {
                              await persist("add");
                              autoAdded = true;
                            }
                            try {
                              await persist("round", r.id === round ? null : r.id);
                            } catch (err) {
                              if (autoAdded) {
                                const rolledBack = await persist("remove").then(() => true, () => false);
                                router.refresh();
                                if (!rolledBack) {
                                  const msg = err instanceof Error ? err.message : "Could not save that round.";
                                  throw new Error(`${msg} The college stayed on your list.`);
                                }
                              }
                              throw err;
                            }
                            router.refresh();
                            toast.success(r.id === round ? "Round cleared" : "Round saved to My list");
                          })
                        }
                      >
                        {r.id === round ? "Clear round" : "Choose this round"}
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            )}
            <Admissions c={c} studentSat={studentSat} />
          </>
        ) : (
          <CollegeData c={c} section={active} total={total} studentMajor={studentMajor} />
        )}
      </section>
      {floating && (
        <div
          className={cn(
            "fixed inset-x-0 z-20 grid h-16 grid-cols-[.9fr_1.25fr] items-center gap-2 border-t border-line bg-surface px-4 md:hidden",
            inShell
              ? "bottom-[calc(56px+env(safe-area-inset-bottom))]"
              : "bottom-[env(safe-area-inset-bottom)]",
          )}
        >
          {actions}
        </div>
      )}
    </div>
  );
}
