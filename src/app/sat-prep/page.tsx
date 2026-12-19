import Link from "next/link";
import { ArrowRight } from "@/components/ui/icons";
import { PublicFooter } from "@/components/public-footer";
import { PublicHeader } from "@/components/public-header";
import { FullTestPreview, ReviewDaysPreview, SatPreview, ScorePreview, SkillsPreview, TimerPreview, ToolsPreview } from "@/components/landing/previews";
import { Button } from "@/components/ui/button";
import { DarkCta } from "@/components/landing/dark-cta";
import { ShowcaseStage } from "@/components/landing/stage";

export const metadata = {
  title: "SAT Prep",
  description:
    "Digital SAT practice in the real test layout, full timed practice tests and a free score check.",
};

const STEPS = [
  { n: "1", title: "Take the free check", body: "24 questions. A score range and the skills to fix first.", mock: <ScorePreview /> },
  { n: "2", title: "Practice by skill", body: "Your weakest skills first, in the test layout.", mock: <SkillsPreview /> },
  { n: "3", title: "Take full tests", body: "Both sections, timed, with the break and a score at the end.", mock: <FullTestPreview /> },
];

const FEATURES = [
  { title: "Timed modules", body: "Two modules per section, timed as on test day, with a review page before you submit.", mock: <TimerPreview /> },
  { title: "Mistakes come back", body: "A missed question returns after 1, 3, 7 and 21 days.", mock: <ReviewDaysPreview /> },
  { title: "Test-day tools", body: "The Desmos graphing calculator and reference sheet in every Math question.", mock: <ToolsPreview /> },
];

export default function SatPrepPublicPage() {
  return (
    <div className="min-h-screen bg-background text-ink">
      <PublicHeader />

      <main>
        {/* Hero: message on the left, the player on the right */}
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-16 pb-16 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,500px)] lg:px-8 lg:pt-20 lg:pb-24">
          <div>
            <div className="mb-4 text-label font-semibold text-muted-foreground">Digital SAT prep</div>
            <h1 className="font-display text-[38px] leading-[1.08] font-semibold tracking-[-0.025em] text-balance text-ink sm:text-[56px]">
              Digital SAT® practice that finds your weak spots.
            </h1>
            <p className="mt-4 max-w-[46ch] text-lead text-ink-2">
              The real test layout, timed modules and full practice tests, focused on the skills you miss most.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="max-sm:w-full">
                <Link href="/free-sat-test">
                  Take the free SAT check
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="secondary" size="lg" className="max-sm:w-full">
                <Link href="/sign-in">Start free</Link>
              </Button>
            </div>
          </div>

          <ShowcaseStage label="Example question">
            <SatPreview />
            <ScorePreview />
          </ShowcaseStage>
        </section>

        {/* How it works */}
        <section aria-labelledby="how-title" className="border-y bg-white/50 py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <div className="mb-3 text-label font-semibold text-muted-foreground">How it works</div>
              <h2 id="how-title" className="font-display text-[30px] leading-[1.1] font-semibold tracking-[-0.025em] text-balance text-ink sm:text-[44px]">
                From your first check to your target score.
              </h2>
            </div>
            <ol className="mt-12 grid gap-4 md:grid-cols-3">
              {STEPS.map((s) => (
                <li key={s.n} className="flex flex-col rounded-[24px] bg-white p-6 shadow-[0_0_0_1px_var(--border)]">
                  <span className="grid size-8 place-items-center rounded-full bg-ink text-sm font-semibold text-white tabular-nums">{s.n}</span>
                  <h3 className="mt-4 text-title font-semibold text-ink">{s.title}</h3>
                  <p className="mt-1.5 text-body text-ink-2">{s.body}</p>
                  <div className="relative mt-5 flex flex-1 items-center overflow-hidden rounded-[16px] bg-stage p-4 shadow-[inset_0_0_0_1px_var(--stage-line)]">
                    <div aria-hidden="true" className="stage-dots pointer-events-none absolute inset-0" />
                    <div className="relative w-full">{s.mock}</div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* What's inside */}
        <section aria-labelledby="inside-title" className="py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 id="inside-title" className="font-display text-[30px] leading-[1.1] font-semibold tracking-[-0.025em] text-balance text-ink sm:text-[44px]">
                Practice that feels like test day.
              </h2>
            </div>
            <div className="mt-12 grid gap-4 md:grid-cols-3">
              {FEATURES.map((f) => (
                <div key={f.title} className="flex flex-col rounded-[24px] bg-stage p-6 shadow-[inset_0_0_0_1px_var(--stage-line)]">
                  <div className="flex min-h-36 items-center">
                    <div className="w-full">{f.mock}</div>
                  </div>
                  <h3 className="mt-6 text-title font-semibold text-ink">{f.title}</h3>
                  <p className="mt-1.5 text-body text-ink-2">{f.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 pb-16 sm:px-6 sm:pb-24 lg:px-8">
          <DarkCta title="Find your starting score." line="24 questions, about 25 minutes, no account." className="max-w-5xl">
            <Button asChild variant="secondary" size="lg">
              <Link href="/free-sat-test">
                Take the free SAT check
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </DarkCta>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
