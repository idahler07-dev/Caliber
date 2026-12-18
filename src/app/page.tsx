import Link from "next/link";
import { ArrowRight, Bank, CalendarClock, Chalkboard, GraduationCap, PenNib } from "@/components/ui/icons";
import {
  AidPreview,
  CostPreview,
  DeadlinePreview,
  EssayReviewPreview,
  GoalPreview,
  HeroShowcase,
  SkillsPreview,
} from "@/components/landing/previews";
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
 * that alternate sides, the free tools and one closing card. Each area owns
 * one colour: green colleges and money, yellow time, blue SAT and you, violet
 * essays, red only for what is hard or urgent. Flat tints, no blurred glows.
 * Motion is scroll-led: words rise out of masks, cards stagger in.
 */

type ToneKey = "green" | "yellow" | "blue" | "red" | "violet";
const TONE: Record<ToneKey, { tile: string; stage: string; dot: string; text: string; line: string }> = {
  green: { tile: "bg-ok-bg text-ok-dark", stage: "bg-mint-bg", dot: "bg-ok-dot", text: "text-ok-dark", line: "border-ok-dot" },
  yellow: { tile: "bg-warn-bg text-warn", stage: "bg-sun-bg", dot: "bg-warn-dot", text: "text-warn", line: "border-warn-dot" },
  blue: { tile: "bg-sky-bg text-sky-text", stage: "bg-sky-bg", dot: "bg-sky", text: "text-sky-text", line: "border-sky" },
  red: { tile: "bg-bad-bg text-bad-dark", stage: "bg-rose-bg", dot: "bg-bad-dot", text: "text-bad-dark", line: "border-bad-dot" },
  violet: { tile: "bg-violet-bg text-violet-text", stage: "bg-violet-bg", dot: "bg-violet", text: "text-violet-text", line: "border-violet" },
};

type IconT = React.ComponentType<{ className?: string; duo?: boolean }>;

function IconTile({ icon: I, tone, size = "md" }: { icon: IconT; tone: ToneKey; size?: "md" | "lg" }) {
  return (
    <span aria-hidden="true" className={cn("grid shrink-0 place-items-center rounded-[14px] shadow-[inset_0_0_0_1px_rgba(0,0,0,.04)]", TONE[tone].tile, size === "lg" ? "size-14 rounded-[16px]" : "size-10")}>
      <I duo className={size === "lg" ? "size-7" : "size-5"} />
    </span>
  );
}

function Overline({ children, tone }: { children: React.ReactNode; tone?: ToneKey }) {
  return (
    <div className={cn("mb-4 inline-flex items-center gap-2 text-label font-semibold", tone ? TONE[tone].text : "text-muted-foreground")}>
      {tone ? <span aria-hidden="true" className={cn("size-1.5 rounded-full", TONE[tone].dot)} /> : null}
      {children}
    </div>
  );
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
      <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
    </Link>
  );
}

/* A spotlight: words on one side, the product on a flat stage tinted in the section's colour. */
function Spotlight({ id, tone, icon, overline, title, body, href, cta, flip, children }: { id: string; tone: ToneKey; icon: IconT; overline: string; title: string; body: string; href: string; cta: string; flip?: boolean; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className={cn("grid items-center gap-10 lg:gap-20", flip ? "lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]" : "lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]")}>
      <Reveal className={cn("max-w-[30rem]", flip && "lg:order-2")}>
        <IconTile icon={icon} tone={tone} size="lg" />
        <div className="mt-6">
          <Overline tone={tone}>{overline}</Overline>
        </div>
        <h2 id={id} className="text-[32px] leading-[38px] font-semibold tracking-[-0.035em] text-balance text-ink sm:text-[44px] sm:leading-[48px]">
          <WordReveal text={title} />
        </h2>
        <p className="mt-4 text-lead text-ink-2">{body}</p>
        <div className="mt-7">
          <Button asChild variant="secondary" size="lg" className="group">
            <Link href={href}>
              {cta}
              <ArrowRight className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </Reveal>
      <Reveal delay={0.12} className={cn(flip && "lg:order-1")}>
        <div className={cn("relative overflow-hidden rounded-[32px] p-5 sm:p-10 lg:p-12", TONE[tone].stage)}>
          <div className="relative mx-auto max-w-[480px] space-y-4">{children}</div>
        </div>
      </Reveal>
    </section>
  );
}

const PARTS: { title: string; line: string; href: string; cta: string; icon: IconT; tone: ToneKey }[] = [
  { title: "Colleges", line: "Fit, cost after aid and aid rules for students from abroad.", href: "/colleges/explore", cta: "Explore colleges", icon: GraduationCap, tone: "green" },
  { title: "Applications", line: "Every round, essay and form, in your own time zone.", href: "/sign-in", cta: "Start your list", icon: CalendarClock, tone: "yellow" },
  { title: "SAT prep", line: "The digital test layout, focused on what you miss.", href: "/sat-prep", cta: "See SAT prep", icon: Chalkboard, tone: "blue" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-background text-ink">
      <PublicHeader />

      <main>
        {/* Hero: one promise, two buttons, then the product tilting into view */}
        <section className="relative overflow-hidden">
          <div aria-hidden="true" className="hero-dots pointer-events-none absolute inset-0" />
          <div className="relative mx-auto max-w-6xl px-5 pt-16 pb-20 sm:px-6 sm:pt-28 lg:px-8 lg:pb-32">
            <HeroStagger className="mx-auto max-w-4xl text-center">
              <p className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-label font-semibold text-ink-2 shadow-[0_0_0_1px_var(--border),var(--sh-xs)]">
                <span aria-hidden="true" className="flex gap-1">
                  <span className="size-1.5 rounded-full bg-ok-dot" />
                  <span className="size-1.5 rounded-full bg-warn-dot" />
                  <span className="size-1.5 rounded-full bg-sky" />
                  <span className="size-1.5 rounded-full bg-violet" />
                </span>
                For students applying from abroad
              </p>
              <h1 className="mt-6 text-[44px] leading-[46px] font-semibold tracking-[-0.045em] text-balance text-ink sm:text-[72px] sm:leading-[74px] lg:text-[88px] lg:leading-[88px]">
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
            </HeroStagger>

            <TiltIn className="mx-auto mt-14 max-w-5xl sm:mt-20">
              <HeroShowcase />
            </TiltIn>
          </div>
        </section>

        <CollegeRibbon count="1,500+" />

        {/* The three parts */}
        <section aria-labelledby="parts-title">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-6 sm:py-32 lg:px-8">
            <Reveal>
              <h2 id="parts-title" className="max-w-2xl text-[32px] leading-[38px] font-semibold tracking-[-0.035em] text-balance text-ink sm:text-[52px] sm:leading-[56px]">
                <WordReveal text="The whole application, in one place." />
              </h2>
            </Reveal>
            <StaggerList as="ol" className="mt-14 grid gap-5 md:grid-cols-3">
              {PARTS.map((p) => (
                <StaggerItem
                  key={p.title}
                  className="group relative overflow-hidden rounded-[24px] bg-white p-6 shadow-[0_0_0_1px_var(--border),var(--sh-sm)] transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_0_0_1px_var(--border),var(--sh-lg)] sm:p-7"
                >
                  <span aria-hidden="true" className={cn("absolute inset-x-0 top-0 h-1", TONE[p.tone].dot)} />
                  <IconTile icon={p.icon} tone={p.tone} size="lg" />
                  <h3 className="mt-6 text-title font-semibold tracking-[-0.015em] text-ink">{p.title}</h3>
                  <p className="mt-2 text-body text-ink-2">{p.line}</p>
                  <TextLink href={p.href} className="mt-4">
                    {p.cta}
                  </TextLink>
                </StaggerItem>
              ))}
            </StaggerList>
          </div>
        </section>

        {/* Spotlights */}
        <div className="mx-auto max-w-6xl space-y-24 px-5 pb-24 sm:space-y-40 sm:px-6 sm:pb-40 lg:px-8">
          <Spotlight
            id="aid-title"
            tone="green"
            icon={Bank}
            overline="Aid"
            title="See who funds students from abroad."
            body="Need-blind or need-aware, full need or not, and what a year costs you after aid."
            href="/colleges/explore"
            cta="Browse colleges"
          >
            <AidPreview />
            <CostPreview />
          </Spotlight>
          <Spotlight
            id="deadlines-title"
            tone="yellow"
            icon={CalendarClock}
            overline="Deadlines"
            title="Every deadline, in your time."
            body="Each round converted to your clock, with a reminder before it."
            href="/tools/round-checker"
            cta="Check your rounds"
            flip
          >
            <DeadlinePreview />
          </Spotlight>
          <Spotlight
            id="sat-title"
            tone="blue"
            icon={Chalkboard}
            overline="SAT® prep"
            title="Raise your score, skill by skill."
            body="The digital test layout. Your weakest skills come first."
            href="/free-sat-test"
            cta="Free score check"
          >
            <GoalPreview />
            <SkillsPreview />
          </Spotlight>
          <Spotlight
            id="essays-title"
            tone="violet"
            icon={PenNib}
            overline="Essays"
            title="Essays that sound like you."
            body="A score out of 100 and one question at a time. Caliber never writes it for you."
            href="/tools/essay-grader"
            cta="Review an essay"
            flip
          >
            <EssayReviewPreview />
          </Spotlight>
        </div>

        {/* Free tools: five cards of one size, one icon, one name, one line */}
        <section aria-labelledby="tools-title" className="border-t bg-subtle">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-6 sm:py-32 lg:px-8">
            <Reveal className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <Overline>Free tools</Overline>
                <h2 id="tools-title" className="text-[32px] leading-[38px] font-semibold tracking-[-0.035em] text-balance text-ink sm:text-[44px] sm:leading-[48px]">
                  <WordReveal text="Try it without an account." />
                </h2>
              </div>
            </Reveal>
            <StaggerList className="mt-12 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {FREE_TOOLS.map((t) => (
                <StaggerItem key={t.href} className="h-full">
                  <Link
                    href={t.href}
                    className="group flex h-full items-center gap-4 rounded-[20px] bg-white p-4 shadow-[0_0_0_1px_var(--border)] outline-2 outline-offset-2 outline-transparent transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_0_0_1px_var(--border),var(--sh-md)] focus-visible:outline-ring lg:flex-col lg:items-start lg:gap-0 lg:p-5"
                  >
                    <ToolTile id={t.id} size="lg" className="transition-transform duration-300 ease-out group-hover:scale-105" />
                    <span className="min-w-0 flex-1 lg:mt-8">
                      <span className="block text-body font-semibold text-ink">{t.label}</span>
                      <span className="mt-0.5 block text-label text-muted-foreground">{t.line}</span>
                    </span>
                    <ArrowRight className="size-5 shrink-0 text-muted-foreground transition duration-200 group-hover:translate-x-1 group-hover:text-ink lg:hidden" aria-hidden="true" />
                  </Link>
                </StaggerItem>
              ))}
            </StaggerList>
          </div>
        </section>

        {/* Closing card */}
        <section className="px-5 py-24 sm:px-6 sm:py-32 lg:px-8">
          <Reveal className="relative mx-auto max-w-6xl overflow-hidden rounded-[36px] bg-ink px-6 py-20 text-center sm:py-28">
            <div className="relative mx-auto max-w-2xl">
              <h2 className="text-[36px] leading-[42px] font-semibold tracking-[-0.04em] text-balance text-white sm:text-[60px] sm:leading-[62px]">
                <WordReveal text="Start your college list today." />
              </h2>
              <p className="mt-4 text-lead text-white/70">Free to start.</p>
              <Button asChild size="lg" variant="secondary" className="group mt-9">
                <Link href="/sign-in">
                  Start free
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </div>
          </Reveal>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
