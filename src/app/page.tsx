import Link from "next/link";
import { ToolIcon, type CaliberIconName } from "@/components/icons/CaliberIcons";
import {
  AidPreview,
  CostPreview,
  DeadlinePreview,
  EssayReviewPreview,
  HeroShowcase,
  SkillsPreview,
} from "@/components/landing/previews";
import { BluebookShowcase } from "@/components/landing/bluebook-showcase";
import { CalcShowcase } from "@/components/landing/calc-showcase";
import { CollegeRibbon } from "@/components/landing/college-ribbon";
import { HeroStagger, StaggerItem, StaggerList, TiltIn, WordReveal } from "@/components/landing/motion-bits";
import { ToolTile } from "@/components/landing/tool-tile";
import { FREE_TOOLS } from "@/lib/free-tools";
import { Reveal } from "@/components/landing/reveal";
import { PublicFooter } from "@/components/public-footer";
import { PublicHeader } from "@/components/public-header";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { en } from "@/messages/en";

/*
 * Landing page (Dec 18 colour and motion round, design/REDESIGN.md). One
 * promise and the product, the college ribbon, three parts, four spotlights
 * that alternate sides, the free tools and one closing card. Paper canvas,
 * charcoal type, serif display headings, one warm stone stage; orange only
 * for the brand, urgency and hover (Dec 18 review). Each section enters as
 * one block (10px, 0.32s); nothing loops.
 */

type ToneKey = "green" | "yellow" | "blue" | "red" | "violet";

type IconT = CaliberIconName;

/* Light 14px arrow for editorial links: grey at rest, orange and 2px right on hover. */
function ThinArrow() {
  return (
    <svg className="size-3.5 shrink-0 text-[#78716C] transition-[transform,color] duration-200 group-hover:translate-x-0.5 group-hover:text-brand" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M3.5 8h9m0 0L8.75 4.25M12.5 8l-3.75 3.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* Link under section text: a hairline underline that turns orange on hover. The 44px row keeps the tap target. */
function InlineLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link href={href} className={cn("group inline-flex min-h-11 items-center outline-2 outline-offset-2 outline-transparent focus-visible:outline-ring", className)}>
      <span className="inline-flex items-center gap-1.5 border-b border-[#D6D0C6] pb-0.5 text-[15px] font-medium text-ink transition-colors duration-200 group-hover:border-brand">
        {children}
        <ThinArrow />
      </span>
    </Link>
  );
}

/* Link inside a card: a full-width hairline footer row, label left, arrow right. */
function CardLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="group mt-4 flex min-h-11 items-center justify-between border-t border-stage-line pt-3.5 text-[14px] font-medium text-ink outline-2 outline-offset-2 outline-transparent after:absolute after:inset-0 after:content-[''] focus-visible:outline-ring"
    >
      {children}
      <ThinArrow />
    </Link>
  );
}

/* A spotlight: words on one side, the product on a flat stage tinted in the section's colour. */
function Spotlight({ id, icon, overline, title, body, href, cta, flip, children }: { id: string; tone: ToneKey; icon: IconT; overline: string; title: string; body: string; href: string; cta: string; flip?: boolean; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className={cn("grid items-center gap-10 lg:gap-20", flip ? "lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]" : "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]")}>
      <Reveal className={cn("max-w-[30rem]", flip && "lg:order-2")}>
        <div className="mb-5 flex items-center gap-3">
          <ToolIcon name={icon} size="md" />
          <span className="text-[20px] leading-7 font-semibold tracking-[-0.015em] text-ink">{overline}</span>
        </div>
        <h2 id={id} className="font-display text-[28px] leading-[1.1] font-semibold tracking-[-0.025em] text-balance text-ink sm:text-[44px]">
          <WordReveal text={title} />
        </h2>
        <p className="mt-4 text-lead text-ink-2">
          <WordReveal text={body} />
        </p>
        <InlineLink href={href} className="mt-5">
          {cta}
        </InlineLink>
      </Reveal>
      <Reveal delay={0.12} className={cn(flip && "lg:order-1")}>
        <div className={cn("relative rounded-[32px] sm:overflow-hidden sm:bg-stage sm:p-10 sm:shadow-[inset_0_0_0_1px_var(--stage-line)] lg:p-12")}>
          <div className="relative mx-auto max-w-[480px] space-y-4">{children}</div>
        </div>
      </Reveal>
    </section>
  );
}

const PARTS: { title: string; line: string; href: string; cta: string; icon: IconT; tone: ToneKey }[] = [
  { title: "Colleges", line: "Compare fit, aid policies, and net cost.", href: "/colleges/explore", cta: "Explore colleges", icon: "college", tone: "green" },
  { title: "Applications", line: "Track rounds, essays, and required forms.", href: "/sign-in", cta: "Build your list", icon: "activities", tone: "yellow" },
  { title: "SAT® prep", line: "Targeted practice built from your mistakes.", href: "/sat-prep", cta: "Explore SAT® prep", icon: "sat-check", tone: "blue" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-background text-ink">
      <PublicHeader />

      <main>
        {/* Hero: one promise, two buttons, then the product tilting into view */}
        <section className="relative overflow-hidden">
          <div aria-hidden="true" className="hero-dots pointer-events-none absolute inset-0" />
          <div className="relative mx-auto max-w-[1120px] px-5 pt-16 pb-20 sm:px-6 sm:pt-28 lg:px-8 lg:pb-32">
            <HeroStagger className="mx-auto max-w-4xl text-center">
              <p className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-label font-semibold text-ink-2 shadow-[0_0_0_1px_var(--border),var(--sh-xs)]">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-brand" />
                Admissions, financial aid, and Digital SAT®
              </p>
              <h1 className="mt-6 font-display text-[40px] leading-[1.1] font-semibold tracking-[-0.025em] text-balance text-ink sm:text-[64px] lg:text-[80px]">
                {en.brand.tagline}
              </h1>
              <p className="mx-auto mt-6 max-w-[40ch] text-lead text-balance text-ink-2 sm:text-[20px] sm:leading-[30px]">{en.brand.subtitle}</p>
              <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button asChild size="lg" className="h-auto min-h-12 w-full rounded-lg px-5 py-3 font-medium sm:w-auto">
                  <Link href="/sign-in">Start free</Link>
                </Button>
                <Button asChild variant="secondary" size="lg" className="h-auto min-h-12 w-full rounded-lg px-5 py-3 font-medium sm:w-auto">
                  <Link href="/colleges/explore">Explore colleges</Link>
                </Button>
              </div>
            </HeroStagger>

            <TiltIn className="mx-auto mt-14 max-w-5xl sm:mt-20">
              <HeroShowcase />
            </TiltIn>
          </div>
        </section>

        <CollegeRibbon count="1,500+" />

        {/* The three parts */}
        <section aria-labelledby="parts-title">
          <div className="mx-auto max-w-[1120px] px-5 py-16 sm:px-6 sm:py-32 lg:px-8">
            <Reveal>
              <h2 id="parts-title" className="max-w-2xl font-display text-[28px] leading-[1.1] font-semibold tracking-[-0.025em] text-balance text-ink sm:text-[52px]">
                <WordReveal text="Your entire application, organized." />
              </h2>
            </Reveal>
            <StaggerList as="ol" className="mt-14 grid gap-5 md:grid-cols-3">
              {PARTS.map((p) => (
                <StaggerItem
                  key={p.title}
                  className="group relative overflow-hidden rounded-[16px] bg-white p-6 shadow-[0_0_0_1px_var(--border),var(--sh-sm)] transition-[transform,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[0_0_0_1px_var(--border),var(--sh-lg)] sm:p-7"
                >
                  <div className="flex items-center gap-3.5">
                    <ToolIcon name={p.icon} size="md" />
                    <h3 className="text-title font-semibold tracking-[-0.015em] text-ink">{p.title}</h3>
                  </div>
                  <p className="mt-4 text-body text-ink-2">{p.line}</p>
                  <CardLink href={p.href}>{p.cta}</CardLink>
                </StaggerItem>
              ))}
            </StaggerList>
          </div>
        </section>

        {/* Spotlights */}
        <div className="mx-auto max-w-[1120px] space-y-16 px-5 pb-16 sm:space-y-40 sm:px-6 sm:pb-40 lg:px-8">
          <Spotlight
            id="aid-title"
            tone="green"
            icon="aid"
            overline="Financial aid"
            title="Know your true cost before you apply."
            body="Published aid policies, net price estimates, and required forms."
            href="/colleges/explore"
            cta="Browse aid policies"
          >
            <AidPreview />
            <CostPreview />
          </Spotlight>
          <Spotlight
            id="deadlines-title"
            tone="yellow"
            icon="rounds"
            overline="Deadlines"
            title="Every deadline, in your local time."
            body="ED, EA, and Regular Decision dates synced to your time zone."
            href="/tools/round-checker"
            cta="Check round rules"
            flip
          >
            <DeadlinePreview />
          </Spotlight>
          <Spotlight
            id="sat-title"
            tone="blue"
            icon="sat-check"
            overline="SAT® prep"
            title="Raise your score, skill by skill."
            body="Weakest skills first, in the real test layout."
            href="/free-sat-test"
            cta="Free score check"
          >
            <CalcShowcase />
            <SkillsPreview />
          </Spotlight>
          {/* Practice tests: the Bluebook layout, played by a scripted cursor */}
          <section aria-labelledby="mock-title" className="space-y-10 sm:space-y-14">
            <Reveal className="max-w-[40rem]">
              <div className="mb-5 flex items-center gap-3">
                <ToolIcon name="sat-check" size="md" />
                <span className="text-[20px] leading-7 font-semibold tracking-[-0.015em] text-ink">Practice tests</span>
              </div>
              <h2 id="mock-title" className="font-display text-[28px] leading-[1.1] font-semibold tracking-[-0.025em] text-balance text-ink sm:text-[44px]">
                <WordReveal text="The test, as it looks on test day." />
              </h2>
              <p className="mt-4 text-lead text-ink-2">
                <WordReveal text="Two timed modules per section. A timer you can hide, the question navigator, and mark for review." />
              </p>
              <InlineLink href="/sat-prep" className="mt-5">
                See practice tests
              </InlineLink>
            </Reveal>
            <Reveal delay={0.12}>
              <div className="rounded-[32px] sm:bg-stage sm:p-8 sm:shadow-[inset_0_0_0_1px_var(--stage-line)] lg:p-12">
                <BluebookShowcase className="mx-auto max-w-[920px]" />
              </div>
            </Reveal>
          </section>
          <Spotlight
            id="essays-title"
            tone="violet"
            icon="essay"
            overline="Essays"
            title="Feedback that keeps your voice."
            body="Rubric scoring and focused questions. Your words, never rewritten."
            href="/tools/essay-grader"
            cta="Review a draft"
            flip
          >
            <EssayReviewPreview />
          </Spotlight>
        </div>

        {/* Free tools: five cards of one size, one icon, one name, one line */}
        <section aria-labelledby="tools-title" className="border-t bg-subtle">
          <div className="mx-auto max-w-[1120px] px-5 py-16 sm:px-6 sm:py-32 lg:px-8">
            <Reveal className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 id="tools-title" className="font-display text-[28px] leading-[1.1] font-semibold tracking-[-0.025em] text-balance text-ink sm:text-[44px]">
                  <WordReveal text="Free tools, no account required." />
                </h2>
              </div>
            </Reveal>
            <StaggerList className="mt-12 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
              {FREE_TOOLS.map((t, i) => (
                <StaggerItem key={t.href} className={cn("h-full", i < 3 ? "lg:col-span-2" : "lg:col-span-3")}>
                  <Link
                    href={t.href}
                    className="group flex h-full items-center gap-4 rounded-[12px] bg-white p-4 shadow-[0_0_0_1px_var(--border)] outline-2 outline-offset-2 outline-transparent transition-[transform,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[0_0_0_1px_var(--border),var(--sh-md)] focus-visible:outline-ring lg:p-5"
                  >
                    <ToolTile id={t.id} size="md" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-body font-semibold text-ink">{t.label}</span>
                      <span className="mt-0.5 block text-label text-muted-foreground">{t.line}</span>
                    </span>
                    <ThinArrow />
                  </Link>
                </StaggerItem>
              ))}
            </StaggerList>
          </div>
        </section>

        {/* Closing card */}
        <section className="px-5 pt-4 pb-16 sm:px-6 sm:py-32 lg:px-8">
          <Reveal className="relative mx-auto max-w-[1120px] overflow-hidden rounded-[36px] bg-ink px-6 py-14 text-center sm:py-24">
            <div className="relative mx-auto max-w-2xl">
              <h2 className="font-display text-[32px] leading-[1.1] font-semibold tracking-[-0.025em] text-balance text-white sm:text-[56px]">
                <WordReveal text="Build your college list today." />
              </h2>
              <p className="mt-4 text-lead text-white/70">No credit card required.</p>
              <Button asChild size="lg" variant="secondary" className="mt-8 h-auto min-h-12 rounded-lg px-5 py-3 font-medium">
                <Link href="/sign-in">Start free</Link>
              </Button>
            </div>
          </Reveal>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
