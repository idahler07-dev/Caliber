import Image from "next/image";
import Link from "next/link";
import { PublicFooter } from "@/components/public-footer";
import { PublicHeader } from "@/components/public-header";
import { Button } from "@/components/ui/button";
import { desmosKey } from "@/lib/sat/desmos";
import { DIAGNOSTIC_LABEL } from "@/lib/sat/diagnostic";

export const metadata = {
  title: "SAT Prep",
  description:
    "Digital SAT practice in the real test layout, full timed practice tests and a free score check.",
};

const steps = [
  {
    id: "practice",
    label: "Practice",
    title: "Build a set around one skill.",
    body: "Choose a topic and difficulty. Start with five questions, then revisit the ones you missed.",
    alt: "Practice settings for section, topics, difficulty, question status, set size and source.",
    height: 660,
  },
  {
    id: "tests",
    label: "Timed tests",
    title: "Get used to the clock.",
    body: "Try a single section or take a full test with two timed modules per section and a 10-minute break.",
    alt: "The practice test screen with full test, single section and quick options.",
    height: 291,
  },
  {
    id: "progress",
    label: "Results",
    title: "See how your scores change.",
    body: "Check your accuracy by skill to plan your next session. Add official SAT scores to track them across test dates.",
    alt: "An example progress report with practice accuracy and a chart of four official scores.",
    height: 504,
  },
];

function CheckLink({ closing = false }: { closing?: boolean }) {
  return (
    <Button asChild size="lg" variant={closing ? "night" : "default"} className="max-sm:w-full">
      <Link href="/free-sat-test">Take the free SAT check</Link>
    </Button>
  );
}

export default function SatPrepPublicPage() {
  return (
    <div className="min-h-screen bg-background text-ink">
      <PublicHeader />
      <main className="mx-auto max-w-[1120px] px-4 pb-10 sm:px-6 sm:pb-16">
        <section className="grid items-center gap-4 py-6 md:grid-cols-2 md:gap-10 md:py-14">
          <div>
            <h1 className="text-display text-balance">Know what to practice for the SAT.</h1>
            <p className="mt-4 max-w-[42ch] text-lead text-pretty text-ink-2">
              Get a score range for Reading and Writing and for Math. See which skills to work on first.
            </p>
            <p className="mt-6 text-body-sm font-medium">{DIAGNOSTIC_LABEL} · No account needed</p>
            <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 max-sm:justify-center">
              <CheckLink />
              <Button asChild variant="link" className="min-h-11"><Link href="/sign-in">Sign in</Link></Button>
            </div>
          </div>
          {/* Focus the mobile preview on the passage and choices, omitting the 89px toolbar. */}
          <div className="mx-auto w-full max-w-[350px] overflow-hidden rounded-2xl shadow-lg">
            <Image
              src="/sat-prep/player.png"
              width={390}
              height={640}
              alt="A Reading and Writing question in the practice player with a passage and four choices."
              priority
              unoptimized
              className="h-auto w-full max-md:-mt-[22.82%]"
            />
          </div>
        </section>

        {steps.map(({ id, label, title, body, alt, height }, index) => (
          <section key={id} aria-labelledby={id} className="grid items-center gap-5 border-t border-line py-8 md:grid-cols-2 md:gap-10 md:py-12">
            <div className={index % 2 === 0 ? "md:order-last" : undefined}>
              <p className="mb-2 text-body-sm font-semibold text-brand-deep">{label}</p>
              <h2 id={id} className="text-h1 text-balance">{title}</h2>
              <p className="mt-3 max-w-[42ch] text-body text-pretty text-ink-2 md:text-lead">{body}</p>
              {id === "tests" && (
                <p className="mt-3 max-w-[42ch] text-body text-pretty text-ink-2 md:text-lead">
                  {desmosKey()
                    ? "Open the reference sheet or the Desmos graphing calculator on any Math question."
                    : "Open the reference sheet on any Math question. The built-in Desmos calculator is coming soon."}
                </p>
              )}
            </div>
            <Image
              src={`/sat-prep/${id}.png`}
              width={390}
              height={height}
              alt={alt}
              unoptimized
              loading="eager"
              className="mx-auto h-auto w-full max-w-[350px] rounded-2xl"
            />
          </section>
        ))}

        <section className="mt-2 flex flex-col gap-5 rounded-2xl bg-night p-5 text-on-night md:flex-row md:items-center md:justify-between md:p-8">
          <h2 className="text-h2 text-balance">Find your starting score range.</h2>
          <CheckLink closing />
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}
