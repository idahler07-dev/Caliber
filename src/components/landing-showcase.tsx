import Link from "next/link";
import { ArrowRight, Bank, Chalkboard, Clock, FileText } from "@/components/ui/icons";
import { Badge, Card, Overline } from "@/components/ui/controls";
import { CollegeLogo } from "@/components/ui/data";
import { CRing } from "@/components/ui/c-ring";
import type { Icon } from "@/components/ui/icons";

/* Colleges with data in Caliber. Their logos come from src/lib/college-logos.ts; grey initials where Caliber has none. */
const STRIP = [
  "Massachusetts Institute of Technology",
  "Amherst College",
  "Cornell University",
  "Dartmouth College",
  "Grinnell College",
  "University of Rochester",
  "Purdue University",
];
const SHORT: Record<string, string> = {
  "Massachusetts Institute of Technology": "MIT",
  "Amherst College": "Amherst",
  "Cornell University": "Cornell",
  "Dartmouth College": "Dartmouth",
  "Grinnell College": "Grinnell",
  "University of Rochester": "Rochester",
  "Purdue University": "Purdue",
};

export function CollegeStrip() {
  return (
    <section aria-labelledby="strip-title" className="border-t py-8">
      <div className="mx-auto max-w-6xl space-y-4 px-4 sm:px-6 lg:px-8">
        <p id="strip-title" className="text-label font-medium text-muted-foreground">
          Aid, tests and deadlines for colleges such as
        </p>
        <ul className="flex flex-wrap items-center gap-x-6 gap-y-3">
          {STRIP.map((name) => (
            <li key={name} className="flex items-center gap-2">
              <CollegeLogo name={name} size={28} />
              <span className="text-sm font-medium text-ink-2">{SHORT[name]}</span>
            </li>
          ))}
        </ul>
        <p className="text-caption text-muted-foreground">Caliber is not affiliated with these colleges.</p>
      </div>
    </section>
  );
}

function ShowcaseCard({
  icon: I,
  title,
  line,
  href,
  cta,
  children,
}: {
  icon: Icon;
  title: string;
  line: string;
  href: string;
  cta: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="gap-4 p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-lg bg-tile text-ink-2">
            <I className="size-4" />
          </span>
          <h3 className="text-base font-semibold text-ink">{title}</h3>
        </div>
        <span className="text-label font-medium text-cal-text">Sample</span>
      </div>
      <p className="text-sm text-ink-2">{line}</p>
      <div className="rounded-[14px] bg-subtle/70 p-4">{children}</div>
      <Link
        href={href}
        className="group mt-auto inline-flex min-h-11 items-center gap-1.5 self-start text-sm font-semibold text-ink underline-offset-4 outline-2 outline-offset-2 outline-transparent hover:underline focus-visible:outline-ring"
      >
        {cta}
        <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
      </Link>
    </Card>
  );
}

function Bar({ label, score, max }: { label: string; score: number; max: number }) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-label">
        <span className="text-ink-2">{label}</span>
        <span className="font-medium text-ink tabular-nums">
          {score} / {max}
        </span>
      </div>
      <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-track">
        <div className="h-full rounded-full bg-cal-strong" style={{ width: `${(score / max) * 100}%` }} />
      </div>
    </div>
  );
}

export function LandingShowcase() {
  return (
    <section aria-labelledby="showcase-title" className="border-t py-14 lg:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl space-y-2">
          <Overline className="mb-0">See it work</Overline>
          <h2 id="showcase-title" className="text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-[32px] sm:leading-[38px]">
            The three places you&apos;ll spend your week
          </h2>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <ShowcaseCard
            icon={Chalkboard}
            title="Digital SAT player"
            line="Practice in the same layout as the real test, with a timer and a hint before the answer."
            href="/sat-prep"
            cta="See SAT prep"
          >
            <div className="flex items-center justify-between text-label text-muted-foreground">
              <span>Math · Module 1</span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Clock className="size-3.5" aria-hidden="true" />
                <span className="sr-only">Time left</span>
                18:42
              </span>
            </div>
            <p className="mt-3 text-sm font-medium text-ink">If 3x + 5 = 20, what is the value of x?</p>
            <ol className="mt-3 grid grid-cols-2 gap-2 text-sm">
              {[
                ["A", "3"],
                ["B", "5"],
                ["C", "15"],
                ["D", "25"],
              ].map(([letter, value]) => (
                <li
                  key={letter}
                  className={
                    letter === "B"
                      ? "flex items-center gap-2 rounded-[10px] bg-white px-2.5 py-2 font-semibold text-ink shadow-[0_0_0_1.5px_var(--ink)]"
                      : "flex items-center gap-2 rounded-[10px] bg-white px-2.5 py-2 text-ink-2 shadow-[0_0_0_1px_var(--border)]"
                  }
                >
                  <span className="grid size-5 place-items-center rounded-full bg-subtle text-caption font-semibold">{letter}</span>
                  <span className="tabular-nums">{value}</span>
                  {letter === "B" ? <span className="sr-only">(chosen)</span> : null}
                </li>
              ))}
            </ol>
            <div className="mt-3 flex items-center justify-between">
              <Badge variant="ok">Nice work</Badge>
              <span className="text-label text-muted-foreground tabular-nums">Question 4 of 22</span>
            </div>
          </ShowcaseCard>

          <ShowcaseCard
            icon={Bank}
            title="International aid and fit"
            line="Every college shows its aid policy for international students and a fit score with its parts."
            href="/colleges/explore"
            cta="Explore colleges"
          >
            <div className="flex items-center gap-3">
              <CRing value={0.78} size={40} title="Fit 78 of 100" />
              <div>
                <div className="text-sm font-semibold text-ink tabular-nums">Fit 78 · Match</div>
                <div className="text-label text-muted-foreground">Based on 4 of 4 parts</div>
              </div>
            </div>
            <div className="mt-4 space-y-2">
              <div className="flex justify-between text-label text-muted-foreground tabular-nums">
                <span>Cost $86,000 a year</span>
                <span>You pay $21,000</span>
              </div>
              <div
                role="img"
                aria-label="Sample: $65,000 of $86,000 covered by aid, $21,000 left to pay"
                className="flex h-2 overflow-hidden rounded-full bg-track"
              >
                <div className="h-full bg-cal-strong" style={{ width: "75.6%" }} />
              </div>
              <div className="flex items-center gap-4 text-label text-ink-2" aria-hidden="true">
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-cal-strong" />
                  Aid
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-track" />
                  You pay
                </span>
              </div>
            </div>
            <p className="mt-3 text-caption text-muted-foreground">Fit is how well a college matches you, not your chance of getting in.</p>
          </ShowcaseCard>

          <ShowcaseCard
            icon={FileText}
            title="Essay rubric and tracker"
            line="A 0 to 100 score in six parts and every essay's status in one place. Your words stay yours."
            href="/tools/essay-grader"
            cta="Try the essay grader"
          >
            <div className="flex items-baseline justify-between">
              <span className="text-label font-medium text-muted-foreground">Rubric score</span>
              <span className="tabular-nums">
                <span className="text-2xl font-semibold tracking-[-.02em] text-ink">82</span>
                <span className="text-sm text-muted-foreground"> / 100</span>
              </span>
            </div>
            <div className="mt-3 space-y-2.5">
              <Bar label="Prompt fit" score={18} max={20} />
              <Bar label="Specific detail" score={16} max={20} />
              <Bar label="Reflection" score={14} max={20} />
            </div>
            <ul className="mt-4 divide-y border-t text-label">
              <li className="flex justify-between gap-2 py-2">
                <span className="text-ink-2">Personal statement</span>
                <span className="text-ink tabular-nums">612 / 650 · Reviewing</span>
              </li>
              <li className="flex justify-between gap-2 pt-2">
                <span className="text-ink-2">Why this college</span>
                <span className="text-ink tabular-nums">180 / 250 · Drafting</span>
              </li>
            </ul>
          </ShowcaseCard>
        </div>
      </div>
    </section>
  );
}
