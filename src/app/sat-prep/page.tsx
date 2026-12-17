import Link from "next/link";
import { ArrowRight } from "@/components/ui/icons";
import { PublicFooter } from "@/components/public-footer";
import { PublicHeader } from "@/components/public-header";
import { AimPreview, ReviewDaysPreview, SatPreview, ScorePreview, SkillsPreview, TimerPreview, ToolsPreview } from "@/components/landing/previews";
import { Button } from "@/components/ui/button";
import { CalPeek } from "@/components/ui/cal-peek";

export const metadata = {
  title: "SAT Prep",
  description:
    "Digital SAT practice in the real test's layout, a free score check, and the score each college on your list asks for.",
};

const STEPS = [
  { n: "1", title: "Take the free check", body: "24 questions give you a score range and the skills to fix first.", mock: <ScorePreview /> },
  { n: "2", title: "Practise by skill", body: "Questions in the test's own layout, weakest skills first.", mock: <SkillsPreview /> },
  { n: "3", title: "Aim for your colleges", body: "See the score each college on your list looks for.", mock: <AimPreview /> },
];

const FEATURES = [
  { title: "Timed modules", body: "Two modules per section, timed like test day, with a review page before you submit.", mock: <TimerPreview /> },
  { title: "Mistakes come back", body: "A missed question returns after 1, 3, 7 and 21 days until you get it right.", mock: <ReviewDaysPreview /> },
  { title: "Test-day tools", body: "The graphing calculator and the reference sheet, built into every Math question.", mock: <ToolsPreview /> },
];

export default function SatPrepPublicPage() {
  return (
    <div className="min-h-screen bg-background text-ink">
      <PublicHeader />

      <main>
        {/* Hero: message on the left, the player on the right */}
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pt-16 pb-16 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,500px)] lg:px-8 lg:pt-20 lg:pb-24">
          <div>
            <div className="mb-4 text-label font-semibold text-sky-text">Digital SAT prep</div>
            <h1 className="text-[36px] leading-[42px] font-semibold tracking-[-0.035em] text-ink sm:text-[52px] sm:leading-[58px]">
              SAT practice that knows your college list.
            </h1>
            <p className="mt-4 max-w-[46ch] text-lead text-ink-2">
              Practise in the Digital SAT&apos;s own layout and see what each point means for the colleges you want.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/free-sat-test">
                  Take the free SAT check
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild variant="secondary" size="lg">
                <Link href="/sign-in">Start free</Link>
              </Button>
            </div>
          </div>

          <div className="dots relative rounded-[28px] p-6 shadow-[0_0_0_1px_var(--border)] sm:p-12">
            <CalPeek size={56}>
              <SatPreview />
            </CalPeek>
            <div className="mt-4 sm:-mb-16 sm:ml-auto sm:w-[78%]">
              <ScorePreview />
            </div>
          </div>
        </section>

        {/* How it works */}
        <section aria-labelledby="how-title" className="border-y border-sky-line bg-sky-bg py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <div className="mb-3 text-label font-semibold text-sky-text">How it works</div>
              <h2 id="how-title" className="text-[30px] leading-9 font-semibold tracking-[-0.03em] text-balance text-ink sm:text-[42px] sm:leading-[48px]">
                From your first check to your target score.
              </h2>
            </div>
            <ol className="mt-12 grid gap-4 md:grid-cols-3">
              {STEPS.map((s) => (
                <li key={s.n} className="flex flex-col rounded-[24px] bg-white p-6 shadow-[0_0_0_1px_var(--sky-line),var(--sh-sm)]">
                  <span className="grid size-8 place-items-center rounded-full bg-sky text-sm font-semibold text-white tabular-nums">{s.n}</span>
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
              <h2 id="inside-title" className="text-[30px] leading-9 font-semibold tracking-[-0.03em] text-balance text-ink sm:text-[42px] sm:leading-[48px]">
                Practice that feels like test day.
              </h2>
            </div>
            <div className="mt-12 grid gap-4 md:grid-cols-3">
              {FEATURES.map((f) => (
                <div key={f.title} className="flex flex-col rounded-[24px] bg-subtle p-6 shadow-[0_0_0_1px_var(--border)]">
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
          <div className="mx-auto flex max-w-4xl flex-col items-center rounded-[28px] bg-ink px-6 py-16 text-center">
            <h2 className="text-[28px] leading-9 font-semibold tracking-[-0.03em] text-white sm:text-[36px] sm:leading-[42px]">Find your starting score.</h2>
            <p className="mt-3 text-lead text-white/70">24 questions, about 25 minutes, no account.</p>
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
