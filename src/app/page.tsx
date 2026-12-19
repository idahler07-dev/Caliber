import Link from "next/link";
import { ToolIcon, type CaliberIconName } from "@/components/icons/CaliberIcons";
import { AidShowcase, DeadlineShowcase, EssayShowcase, HeroShowcase, SatShowcase } from "@/components/landing/showcases";
import { CollegeRibbon } from "@/components/landing/college-ribbon";
import { DarkCta } from "@/components/landing/dark-cta";
import { ShowcaseStage } from "@/components/landing/stage";
import { StaggerItem, StaggerList, TiltIn } from "@/components/landing/motion-bits";
import { ToolTile } from "@/components/landing/tool-tile";
import { FREE_TOOLS } from "@/lib/free-tools";
import { Reveal } from "@/components/landing/reveal";
import { PublicFooter } from "@/components/public-footer";
import { PublicHeader } from "@/components/public-header";
import { Button } from "@/components/ui/button";
import { TextLink, ThinArrow } from "@/components/ui/text-link";
import { cn } from "@/lib/utils";
import { en } from "@/messages/en";

/*
 * Landing page (round 6 design audit, design/AUDIT-ROUND-6-PLAN.md).
 * One promise and the live product, a calm monochrome college ribbon, three
 * parts, then four spotlights in an editorial rhythm that never repeats:
 *   aid       copy 5 | live demo 7
 *   deadlines live demo 7 | copy 5
 *   SAT prep  centred header over a full-width 7 + 5 bento
 *   essays    centred header over one wide split mock
 * Every demo is real UI with a one-time pointer story (components/landing/demo.tsx).
 * Warm paper canvas, serif display headings, terracotta only for focus,
 * links and one focal highlight per mock.
 */

const SECTION_H2 = "font-display text-[30px] leading-[1.1] font-semibold tracking-[-0.025em] text-balance text-ink sm:text-[44px]";

function Eyebrow({ icon, children, center }: { icon: CaliberIconName; children: React.ReactNode; center?: boolean }) {
  return (
    <div className={cn("mb-5 flex items-center gap-2.5", center && "justify-center")}>
      <ToolIcon name={icon} size="md" />
      <span className="text-[15px] font-semibold tracking-[-0.01em] text-ink">{children}</span>
    </div>
  );
}

/* A split spotlight: words on one side (5 of 12 columns), the live demo on a stage on the other (7). */
function Split({ id, icon, overline, title, body, href, cta, flip, children }: { id: string; icon: CaliberIconName; overline: string; title: string; body: string; href: string; cta: string; flip?: boolean; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
      <Reveal className={cn("max-w-[30rem] lg:col-span-5", flip && "lg:order-2")}>
        <Eyebrow icon={icon}>{overline}</Eyebrow>
        <h2 id={id} className={SECTION_H2}>
          {title}
        </h2>
        <p className="mt-4 text-lead text-ink-2">{body}</p>
        <TextLink href={href} className="mt-5 [&>span]:text-[15px]">
          {cta}
        </TextLink>
      </Reveal>
      <Reveal delay={0.08} className={cn("min-w-0 lg:col-span-7", flip && "lg:order-1")}>
        <ShowcaseStage bare>{children}</ShowcaseStage>
      </Reveal>
    </section>
  );
}

/* A centred spotlight: header in the middle, then a wide stage for a demo that needs room. */
function Centered({ id, icon, overline, title, body, href, cta, children }: { id: string; icon: CaliberIconName; overline: string; title: string; body: string; href: string; cta: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id}>
      <Reveal className="mx-auto max-w-2xl text-center">
        <Eyebrow icon={icon} center>
          {overline}
        </Eyebrow>
        <h2 id={id} className={SECTION_H2}>
          {title}
        </h2>
        <p className="mx-auto mt-4 max-w-[46ch] text-lead text-ink-2">{body}</p>
        <TextLink href={href} className="mt-4 [&>span]:text-[15px]">
          {cta}
        </TextLink>
      </Reveal>
      <Reveal delay={0.08} className="mt-10 sm:mt-12">
        <ShowcaseStage bare>{children}</ShowcaseStage>
      </Reveal>
    </section>
  );
}

const PARTS: { title: string; line: string; href: string; cta: string; icon: CaliberIconName }[] = [
  { title: "Colleges", line: "Compare fit, aid policies, and net cost.", href: "/colleges/explore", cta: "Explore colleges", icon: "college" },
  { title: "Applications", line: "Track rounds, essays, and required forms.", href: "/sign-in", cta: "Build your list", icon: "applications" },
  { title: "SAT® prep", line: "Targeted practice built from your mistakes.", href: "/sat-prep", cta: "Explore SAT® prep", icon: "timed" },
];

export default function LandingPage() {
  const [featured, compact] = [FREE_TOOLS.slice(0, 2), FREE_TOOLS.slice(2)];
  return (
    <div className="min-h-screen overflow-x-clip bg-background text-ink">
      <PublicHeader />

      <main>
        {/* Hero: one promise, two buttons, then the live product */}
        <section className="relative overflow-hidden">
          <div aria-hidden="true" className="hero-dots pointer-events-none absolute inset-0" />
          <div className="relative mx-auto max-w-6xl px-4 pt-14 pb-16 sm:px-6 sm:pt-24 lg:px-8 lg:pb-24">
            <div className="mx-auto max-w-4xl text-center">
              <p className="inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-label font-semibold text-ink-2 shadow-[0_0_0_1px_var(--border),var(--sh-xs)]">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-brand" />
                Admissions, financial aid, and Digital SAT®
              </p>
              <h1 className="mt-6 font-display text-[40px] leading-[1.06] font-semibold tracking-[-0.025em] text-balance text-ink sm:text-[64px] lg:text-[76px]">
                {en.brand.tagline}
              </h1>
              <p className="mx-auto mt-6 max-w-[40ch] text-lead text-balance text-ink-2 sm:text-[20px] sm:leading-[30px]">{en.brand.subtitle}</p>
              <div className="mx-auto mt-9 flex max-w-sm flex-col items-center justify-center gap-3 sm:max-w-none sm:flex-row">
                <Button asChild size="lg" className="w-full sm:w-auto">
                  <Link href="/sign-in">Start free</Link>
                </Button>
                <Button asChild variant="secondary" size="lg" className="w-full sm:w-auto">
                  <Link href="/colleges/explore">Explore colleges</Link>
                </Button>
              </div>
            </div>

            <TiltIn className="mx-auto mt-12 max-w-5xl sm:mt-16">
              <HeroShowcase />
            </TiltIn>
          </div>
        </section>

        <CollegeRibbon count="1,500+" />

        {/* The three parts */}
        <section aria-labelledby="parts-title">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-28 lg:px-8">
            <Reveal>
              <h2 id="parts-title" className={cn(SECTION_H2, "max-w-2xl sm:text-[48px]")}>
                Your entire application, organized.
              </h2>
            </Reveal>
            <StaggerList as="ol" className="mt-12 grid gap-4 md:grid-cols-3">
              {PARTS.map((p) => (
                <StaggerItem
                  key={p.title}
                  className="group relative overflow-hidden rounded-[20px] bg-white p-6 shadow-[0_0_0_1px_var(--border),var(--sh-xs)] transition-[transform,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[0_0_0_1px_var(--border),var(--sh-md)]"
                >
                  <div className="flex items-center gap-3">
                    <ToolIcon name={p.icon} size="md" />
                    <h3 className="text-title font-semibold tracking-[-0.015em] text-ink">{p.title}</h3>
                  </div>
                  <p className="mt-4 text-body text-ink-2">{p.line}</p>
                  <Link
                    href={p.href}
                    className="mt-5 flex min-h-11 items-center justify-between border-t border-stage-line pt-3.5 text-[14px] font-medium text-ink outline-2 outline-offset-2 outline-transparent after:absolute after:inset-0 after:content-[''] focus-visible:outline-ring"
                  >
                    {p.cta}
                    <ThinArrow />
                  </Link>
                </StaggerItem>
              ))}
            </StaggerList>
          </div>
        </section>

        {/* Spotlights, in an alternating editorial rhythm */}
        <div className="mx-auto max-w-6xl space-y-20 px-4 pb-20 sm:space-y-36 sm:px-6 sm:pb-32 lg:px-8">
          <Split
            id="aid-title"
            icon="aid"
            overline="Financial aid"
            title="Know your true cost before you apply."
            body="Published aid policies, net price estimates, and required forms, for your family's income."
            href="/colleges/explore"
            cta="Browse aid policies"
          >
            <AidShowcase />
          </Split>
          <Split
            id="deadlines-title"
            icon="deadlines"
            overline="Deadlines"
            title="Every deadline, in your local time."
            body="ED, EA, and Regular Decision dates, shown at the minute they close where you live."
            href="/tools/round-checker"
            cta="Check round rules"
            flip
          >
            <DeadlineShowcase />
          </Split>
          <Centered
            id="sat-title"
            icon="timed"
            overline="SAT® prep"
            title="Raise your score, skill by skill."
            body="The real module layout, your weakest skills first, and every miss back for review."
            href="/free-sat-test"
            cta="Take the free score check"
          >
            <SatShowcase />
          </Centered>
          <Centered
            id="essays-title"
            icon="essay"
            overline="Essays"
            title="Feedback that keeps your voice."
            body="A rubric score and one sharp question for each sentence that needs work. Your words, never rewritten."
            href="/tools/essay-grader"
            cta="Review a draft"
          >
            <div className="mx-auto max-w-4xl">
              <EssayShowcase />
            </div>
          </Centered>
        </div>

        {/* Free tools: two featured, three compact, in one 6-column grid with no empty slot */}
        <section aria-labelledby="tools-title" className="border-t bg-white/50">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
            <Reveal>
              <h2 id="tools-title" className={SECTION_H2}>
                Free tools, no account required.
              </h2>
            </Reveal>
            <StaggerList className="mt-10 grid grid-cols-1 gap-3 sm:grid-cols-6">
              {featured.map((t) => (
                <StaggerItem key={t.href} className="h-full sm:col-span-3">
                  <Link
                    href={t.href}
                    className="group flex h-full flex-col rounded-[20px] bg-white p-6 shadow-[0_0_0_1px_var(--border),var(--sh-xs)] outline-2 outline-offset-2 outline-transparent transition-[transform,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[0_0_0_1px_var(--border),var(--sh-md)] focus-visible:outline-ring sm:p-7"
                  >
                    <div className="flex items-center justify-between">
                      <ToolTile id={t.id} size="lg" />
                      <span className="rounded-full bg-stage px-2.5 py-0.5 text-caption font-semibold text-ink-2 shadow-[inset_0_0_0_1px_var(--stage-line)]">Free</span>
                    </div>
                    <span className="mt-6 block text-title font-semibold tracking-[-0.015em] text-ink">{t.label}</span>
                    <span className="mt-1 block text-body text-ink-2">{t.line}</span>
                    <span className="mt-6 flex items-center gap-1.5 text-sm font-medium text-ink">
                      Open the tool
                      <ThinArrow />
                    </span>
                  </Link>
                </StaggerItem>
              ))}
              {compact.map((t) => (
                <StaggerItem key={t.href} className="h-full sm:col-span-2">
                  <Link
                    href={t.href}
                    className="group flex h-full items-start gap-3.5 rounded-[18px] bg-white p-5 shadow-[0_0_0_1px_var(--border),var(--sh-xs)] outline-2 outline-offset-2 outline-transparent transition-[transform,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:shadow-[0_0_0_1px_var(--border),var(--sh-md)] focus-visible:outline-ring"
                  >
                    <ToolTile id={t.id} size="md" />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2 text-body font-semibold text-ink">
                        {t.label}
                        <ThinArrow />
                      </span>
                      <span className="mt-0.5 block text-label text-muted-foreground">{t.line}</span>
                    </span>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerList>
          </div>
        </section>

        {/* Closing card */}
        <section className="px-4 pb-16 sm:px-6 sm:pb-24 lg:px-8">
          <Reveal className="mx-auto max-w-6xl">
            <DarkCta title="Build your college list today." line="No credit card required.">
              <Button asChild size="lg" variant="secondary">
                <Link href="/sign-in">Start free</Link>
              </Button>
            </DarkCta>
          </Reveal>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
