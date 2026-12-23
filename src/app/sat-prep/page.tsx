import { DIAGNOSTIC_LABEL } from "@/lib/sat/diagnostic";
import { desmosKey } from "@/lib/sat/desmos";
import Link from "next/link";
import { ArrowRight } from "@/components/ui/icons";
import { PublicFooter } from "@/components/public-footer";
import { EditorialArt } from "@/components/landing3/art";
import { PublicHeader } from "@/components/public-header";
import { FullTestPreview, ReviewDaysPreview, SatPreview, ScorePreview, SkillsPreview, TimerPreview, ToolsPreview } from "@/components/landing/previews";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "SAT Prep",
  description:
    "Digital SAT practice in the real test layout, full timed practice tests and a free score check.",
};

const STEPS = [
  { n: "1", title: "Take the free check", body: `${DIAGNOSTIC_LABEL}. A score range and the skills to fix first.`, mock: <ScorePreview /> },
  { n: "2", title: "Practice by skill", body: "Your weakest skills first, in the test layout.", mock: <SkillsPreview /> },
  { n: "3", title: "Take full tests", body: "2 adaptive modules per section + 10-min break.", mock: <FullTestPreview /> },
];

const FEATURES = [
  { title: "Timed modules", body: "Two modules per section, timed as on test day, with a review page before you submit.", mock: <TimerPreview /> },
  { title: "Mistakes come back", body: "Spaced review: Day 1, 3, 7, 21", mock: <ReviewDaysPreview /> },
  /* Until NEXT_PUBLIC_DESMOS_API_KEY is set the built-in Desmos panel is a placeholder, so the card says so (Daler, Dec 19). */
  desmosKey()
    ? { title: "Test-day tools", body: "The Desmos graphing calculator and reference sheet in every Math question.", mock: <ToolsPreview />, soon: false }
    : { title: "Test-day tools", body: "The reference sheet in every Math question. The built-in Desmos calculator is on its way.", mock: <ToolsPreview />, soon: true },
];

export default function SatPrepPublicPage() {
  return (
    <div className="min-h-screen bg-background text-ink">
      <PublicHeader />

      <main>
        {/* Hero: message on the left, the player on the right */}
        <section className="mx-auto grid max-w-6xl items-center gap-5 lg:gap-9 px-4 pt-8 pb-16 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,500px)] lg:px-8 lg:pt-20 lg:pb-24">
          <div>
            <div className="mb-5 flex items-center gap-3">
              <EditorialArt id="sat" className="w-24 md:w-32" />
              <p className="text-[18px] text-ink-muted">SAT prep</p>
            </div>
            <h1 className="text-[36px] leading-[42px] font-medium tracking-[-0.03em] text-ink sm:text-[52px] sm:leading-[58px]">
              Digital SAT® practice that finds your weak spots.
            </h1>
            <p className="mt-4 max-w-[46ch] text-lead text-ink-2">
              The real test layout, timed modules and full practice tests, focused on the skills you miss most.
            </p>
            <div className="mt-5 sm:mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/free-sat-test">
                  Take the free SAT check
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button className="max-sm:hidden" asChild variant="secondary" size="lg">
                <Link href="/sign-in">Start free</Link>
              </Button>
            </div>
          </div>

          <div className="relative rounded-[20px] bg-[#ffebd7] p-3 sm:p-10">
            <SatPreview />
            <div className="mt-4 sm:-mb-16 sm:ml-auto sm:w-[78%]">
              <ScorePreview />
            </div>
          </div>
        </section>

        {/* How it works */}
        <section aria-labelledby="how-title" className="border-y bg-subtle py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <div className="mb-3 text-label font-semibold text-muted-foreground">How it works</div>
              <h2 id="how-title" className="text-[30px] leading-9 font-medium tracking-[-0.03em] text-balance text-ink sm:text-[42px] sm:leading-[48px]">
                From your first check to your target score.
              </h2>
            </div>
            <ol className="mt-12 grid gap-4 md:grid-cols-3">
              {STEPS.map((s) => (
                <li key={s.n} className="flex flex-col rounded-[16px] bg-white p-6 shadow-[0_0_0_1px_var(--border)]">
                  <span className="grid size-8 place-items-center rounded-full bg-ink text-sm font-semibold text-white tabular-nums">{s.n}</span>
                  <h3 className="mt-4 text-title font-semibold text-ink">{s.title}</h3>
                  <p className="mt-1.5 text-body text-ink-2">{s.body}</p>
                  <div className="dots mt-5 flex flex-1 items-center rounded-[16px] p-4">
                    <div className="w-full">{s.mock}</div>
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
              <h2 id="inside-title" className="text-[30px] leading-9 font-medium tracking-[-0.03em] text-balance text-ink sm:text-[42px] sm:leading-[48px]">
                Practice that feels like test day.
              </h2>
            </div>
            <div className="mt-12 grid gap-4 md:grid-cols-3">
              {FEATURES.map((f) => (
                <div key={f.title} className="flex flex-col rounded-[16px] bg-subtle p-6 shadow-[0_0_0_1px_var(--border)]">
                  <div className="flex min-h-36 items-center">
                    <div className="w-full">{f.mock}</div>
                  </div>
                  <h3 className="mt-6 flex flex-wrap items-center gap-2 text-title font-semibold text-ink">
                    {f.title}
                    {"soon" in f && f.soon ? (
                      <span className="rounded-full bg-stage px-2.5 py-0.5 text-caption font-medium text-ink-2 shadow-[inset_0_0_0_1px_var(--stage-line)]">Coming soon</span>
                    ) : null}
                  </h3>
                  <p className="mt-1.5 text-body text-ink-2">{f.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="px-4 pb-16 sm:px-6 sm:pb-24 lg:px-8">
          <div className="mx-auto flex max-w-4xl flex-col items-center rounded-[16px] bg-ink px-6 py-16 text-center">
            <h2 className="text-[28px] leading-9 font-medium tracking-[-0.03em] text-white sm:text-[36px] sm:leading-[42px]">Find your starting score.</h2>
            <p className="mt-3 text-lead text-white/70">{DIAGNOSTIC_LABEL} · no account</p>
            <Button asChild variant="secondary" size="lg" className="mt-8">
              <Link href="/free-sat-test">
                Take the free SAT check
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
