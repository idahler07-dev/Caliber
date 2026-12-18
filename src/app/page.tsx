import Link from "next/link";
import { ArrowRight } from "@/components/ui/icons";
import {
  AidPreview,
  CostPreview,
  DeadlinePreview,
  EssayReviewPreview,
  GoalPreview,
  HeroShowcase,
  SkillsPreview,
} from "@/components/landing/previews";
import { PublicFooter } from "@/components/public-footer";
import { PublicHeader } from "@/components/public-header";
import { Button } from "@/components/ui/button";
import { Cal } from "@/components/ui/cal";
import { cn } from "@/lib/utils";
import { en } from "@/messages/en";

/*
 * Landing page (Dec 18 redesign, design/REDESIGN.md). One promise and the
 * product, then four spotlights that alternate sides on one neutral stage,
 * the free tools as a plain list, and one closing line with Cal. No tinted
 * section colours, no "Example" tags, no logo strip.
 */

function Overline({ children }: { children: React.ReactNode }) {
  return <div className="mb-3 text-label font-semibold text-muted-foreground">{children}</div>;
}

function TextLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex min-h-11 items-center gap-1.5 text-body font-semibold text-ink underline-offset-4 outline-2 outline-offset-2 outline-transparent hover:underline focus-visible:outline-ring",
        className,
      )}
    >
      {children}
      <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
    </Link>
  );
}

/* A spotlight: words on one side, the product on a quiet grey stage on the other. */
function Spotlight({ id, overline, title, body, href, cta, flip, children }: { id: string; overline: string; title: string; body: string; href: string; cta: string; flip?: boolean; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className={cn("grid items-center gap-10 lg:gap-20", flip ? "lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]" : "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]")}>
      <div className={cn("max-w-md", flip && "lg:order-2")}>
        <Overline>{overline}</Overline>
        <h2 id={id} className="text-[32px] leading-[38px] font-semibold tracking-[-0.035em] text-balance text-ink sm:text-[40px] sm:leading-[46px]">
          {title}
        </h2>
        <p className="mt-4 text-lead text-ink-2">{body}</p>
        <div className="mt-5">
          <TextLink href={href}>{cta}</TextLink>
        </div>
      </div>
      <div className={cn("rounded-[32px] bg-subtle p-5 shadow-[inset_0_0_0_1px_var(--border)] sm:p-10 lg:p-12", flip && "lg:order-1")}>
        <div className="mx-auto max-w-[480px] space-y-4">{children}</div>
      </div>
    </section>
  );
}

const PARTS: { title: string; line: string; href: string; cta: string }[] = [
  { title: "Colleges", line: "Fit, cost after aid and the aid rules for students from abroad, on every college.", href: "/colleges/explore", cta: "Explore colleges" },
  { title: "Applications", line: "Every round, essay and form for your list, with deadlines in your own time.", href: "/sign-in", cta: "Start your list" },
  { title: "SAT prep", line: "Practice in the digital SAT layout that goes after the questions you miss.", href: "/sat-prep", cta: "See SAT prep" },
];

const TOOLS: { href: string; title: string; line: string }[] = [
  { href: "/free-sat-test", title: "Free SAT check", line: "24 questions, a score range in about 25 minutes." },
  { href: "/tools/gpa-converter", title: "GPA converter", line: "Your school's grades on the US 4.0 scale." },
  { href: "/tools/english-converter", title: "English score converter", line: "IELTS, TOEFL and Duolingo, side by side." },
  { href: "/tools/round-checker", title: "Early round checker", line: "Which Early Decision and Early Action plans mix." },
  { href: "/tools/essay-grader", title: "Essay grader", line: "A score out of 100 in six parts." },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-ink">
      <PublicHeader />

      <main>
        {/* Hero: one promise, two buttons, then the product itself */}
        <section className="relative overflow-hidden">
          <div aria-hidden="true" className="hero-dots pointer-events-none absolute inset-0" />
          <div className="relative mx-auto max-w-6xl px-5 pt-16 pb-20 sm:px-6 sm:pt-28 lg:px-8 lg:pb-32">
            <div className="mx-auto max-w-4xl text-center">
              <p className="text-body font-medium text-muted-foreground">For students applying from outside the US</p>
              <h1 className="mt-4 text-[44px] leading-[46px] font-semibold tracking-[-0.045em] text-balance text-ink sm:text-[72px] sm:leading-[74px] lg:text-[84px] lg:leading-[84px]">
                {en.brand.tagline}
              </h1>
              <p className="mx-auto mt-6 max-w-[40ch] text-lead text-balance text-ink-2 sm:text-[20px] sm:leading-[30px]">{en.brand.subtitle}</p>
              <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button asChild size="lg" className="w-full sm:w-auto">
                  <Link href="/sign-in">
                    Start free
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild variant="secondary" size="lg" className="w-full sm:w-auto">
                  <Link href="/colleges/explore">Explore colleges</Link>
                </Button>
              </div>
            </div>

            <div className="mx-auto mt-14 max-w-5xl sm:mt-20">
              <HeroShowcase />
            </div>
          </div>
        </section>

        {/* The three parts, in words only */}
        <section aria-labelledby="parts-title" className="border-t">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-6 sm:py-28 lg:px-8">
            <h2 id="parts-title" className="max-w-2xl text-[32px] leading-[38px] font-semibold tracking-[-0.035em] text-balance text-ink sm:text-[48px] sm:leading-[54px]">
              The whole application, in one place.
            </h2>
            <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-12">
              {PARTS.map((p, i) => (
                <li key={p.title} className="border-t border-ink pt-5">
                  <div className="text-label font-semibold text-muted-foreground tabular-nums">0{i + 1}</div>
                  <h3 className="mt-3 text-title font-semibold tracking-[-0.015em] text-ink">{p.title}</h3>
                  <p className="mt-2 text-body text-ink-2">{p.line}</p>
                  <TextLink href={p.href} className="mt-3">
                    {p.cta}
                  </TextLink>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Spotlights */}
        <div className="mx-auto max-w-6xl space-y-24 px-5 pb-24 sm:space-y-36 sm:px-6 sm:pb-36 lg:px-8">
          <Spotlight
            id="aid-title"
            overline="Colleges"
            title="See who funds students from abroad."
            body="Need-blind or need-aware, full need or not, and what a year would cost you after aid. Every fact links to its source."
            href="/colleges/explore"
            cta="Browse colleges"
          >
            <AidPreview />
            <CostPreview />
          </Spotlight>
          <Spotlight
            id="deadlines-title"
            overline="Applications"
            title="Every deadline, in your time."
            body="Early and regular rounds converted to your clock, with a reminder before each one."
            href="/tools/round-checker"
            cta="Check your early rounds"
            flip
          >
            <DeadlinePreview />
          </Spotlight>
          <Spotlight
            id="sat-title"
            overline="SAT prep"
            title="Raise your SAT, skill by skill."
            body="Practice in the digital SAT layout. Caliber finds the skills you miss and puts them first."
            href="/free-sat-test"
            cta="Take the free SAT check"
          >
            <GoalPreview />
            <SkillsPreview />
          </Spotlight>
          <Spotlight
            id="essays-title"
            overline="Essays"
            title="Essays that sound like you."
            body="A score in six parts and one question at a time to sharpen the draft. Caliber never writes it for you."
            href="/tools/essay-grader"
            cta="Review an essay"
            flip
          >
            <EssayReviewPreview />
          </Spotlight>
        </div>

        {/* Free tools: a plain list */}
        <section aria-labelledby="tools-title" className="border-t bg-subtle">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 sm:px-6 sm:py-28 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20 lg:px-8">
            <div>
              <Overline>Free tools</Overline>
              <h2 id="tools-title" className="text-[32px] leading-[38px] font-semibold tracking-[-0.035em] text-balance text-ink sm:text-[40px] sm:leading-[46px]">
                Try it without an account.
              </h2>
            </div>
            <ul className="divide-y border-y">
              {TOOLS.map((t) => (
                <li key={t.href}>
                  <Link
                    href={t.href}
                    className="group flex min-h-[72px] items-center gap-4 py-4 outline-2 outline-offset-2 outline-transparent focus-visible:outline-ring"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block text-body font-semibold text-ink">{t.title}</span>
                      <span className="mt-0.5 block text-body-sm text-muted-foreground">{t.line}</span>
                    </span>
                    <ArrowRight className="size-5 shrink-0 text-muted-foreground transition duration-150 group-hover:translate-x-0.5 group-hover:text-ink" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Closing line with Cal */}
        <section className="px-5 py-24 sm:px-6 sm:py-36 lg:px-8">
          <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
            <Cal size={72} />
            <h2 className="mt-8 text-[36px] leading-[42px] font-semibold tracking-[-0.04em] text-balance text-ink sm:text-[56px] sm:leading-[60px]">
              Start your college list today.
            </h2>
            <p className="mt-4 text-lead text-ink-2">Free to start. Cal helps at every step.</p>
            <Button asChild size="lg" className="mt-9">
              <Link href="/sign-in">
                Start free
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
