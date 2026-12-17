import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  CalendarClock,
  Chalkboard,
  FileText,
  Globe,
  type Icon,
} from "@/components/ui/icons";
import { CollegeRibbon } from "@/components/landing/college-ribbon";
import {
  AidPreview,
  CostPreview,
  DeadlinePreview,
  EssayPreview,
  EssayReviewPreview,
  FitPreview,
  GoalPreview,
  HeroShowcase,
  SkillsPreview,
  SupplementsPreview,
  TrendPreview,
} from "@/components/landing/previews";
import { PublicFooter } from "@/components/public-footer";
import { PublicHeader } from "@/components/public-header";
import { Button } from "@/components/ui/button";
import { CalSeat } from "@/components/ui/cal-seat";
import { cn } from "@/lib/utils";
import { en } from "@/messages/en";

/* Landing page. Layout plan: design/PUBLIC-PAGES-PLAN.md, round 3. */

type Tint = "peach" | "sky" | "mint";
const TINT: Record<Tint, { panel: string; kicker: string }> = {
  peach: { panel: "bg-peach-bg shadow-[0_0_0_1px_var(--peach-line)]", kicker: "text-cal-text" },
  sky: { panel: "bg-sky-bg shadow-[0_0_0_1px_var(--sky-line)]", kicker: "text-sky-text" },
  mint: { panel: "bg-mint-bg shadow-[0_0_0_1px_var(--mint-line)]", kicker: "text-ok-dark" },
};

function SectionHead({ id, kicker, tint, title, lede, cta }: { id: string; kicker?: string; tint?: Tint; title: string; lede?: string; cta?: { href: string; label: string } }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      {kicker && <div className={cn("mb-3 text-label font-semibold", tint ? TINT[tint].kicker : "text-cal-text")}>{kicker}</div>}
      <h2 id={id} className="text-[30px] leading-9 font-semibold tracking-[-0.03em] text-balance text-ink sm:text-[42px] sm:leading-[48px]">
        {title}
      </h2>
      {lede && <p className="mt-4 text-lead text-balance text-ink-2">{lede}</p>}
      {cta && (
        <Button asChild size="lg" className="mt-8">
          <Link href={cta.href}>
            {cta.label}
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      )}
    </div>
  );
}

function TextLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-ink underline-offset-4 outline-2 outline-offset-2 outline-transparent hover:underline focus-visible:outline-ring",
        className,
      )}
    >
      {children}
      <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
    </Link>
  );
}

/* Overview: one product, a three-word line, a mock on its tint, a link. */
function ProductCard({ title, line, tint, href, cta, children }: { title: string; line: string; tint: Tint; href: string; cta: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col p-6 sm:p-8">
      <h3 className="text-title font-semibold tracking-[-0.01em] text-ink">{title}</h3>
      <p className="mt-1 text-body-sm text-muted-foreground">{line}</p>
      <div className={cn("mt-5 flex flex-1 items-center rounded-[18px] p-4 sm:p-5", TINT[tint].panel)}>
        <div className="w-full">{children}</div>
      </div>
      <div className="mt-4">
        <TextLink href={href}>{cta}</TextLink>
      </div>
    </div>
  );
}

/* One job inside a product block: headline, one line, the mock, a link. */
function FeaturePanel({ title, body, href, cta, tint, flip, children }: { title: string; body: string; href: string; cta: string; tint: Tint; flip?: boolean; children: React.ReactNode }) {
  return (
    <div className={cn("grid items-center gap-8 rounded-[28px] p-6 sm:p-10 lg:grid-cols-2 lg:gap-16 lg:p-14", TINT[tint].panel)}>
      <div className={flip ? "lg:order-2" : undefined}>
        <h3 className="text-[26px] leading-8 font-semibold tracking-[-0.025em] text-ink sm:text-[32px] sm:leading-[38px]">{title}</h3>
        <p className="mt-3 max-w-[42ch] text-lead text-ink-2">{body}</p>
        <div className="mt-4">
          <TextLink href={href}>{cta}</TextLink>
        </div>
      </div>
      <div className={flip ? "lg:order-1" : undefined}>{children}</div>
    </div>
  );
}

const TOOLS: { href: string; title: string; line: string; icon: Icon }[] = [
  { href: "/free-sat-test", title: "Free SAT check", line: "24 questions and a score range in about 25 minutes.", icon: Chalkboard },
  { href: "/tools/gpa-converter", title: "GPA converter", line: "Your school's grades on the US 4.0 scale.", icon: Calculator },
  { href: "/tools/english-converter", title: "English score converter", line: "IELTS, TOEFL and Duolingo, side by side.", icon: Globe },
  { href: "/tools/round-checker", title: "Early round checker", line: "Which Early Decision and Early Action plans mix.", icon: CalendarClock },
  { href: "/tools/essay-grader", title: "Essay grader", line: "A score out of 100 in six parts.", icon: FileText },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-ink">
      <PublicHeader />

      <main>
        {/* Hero: one promise, two buttons, then the product itself */}
        <section className="relative overflow-hidden">
          <div aria-hidden="true" className="hero-dots pointer-events-none absolute inset-0" />
          <div className="relative mx-auto max-w-6xl px-4 pt-14 pb-20 sm:px-6 sm:pt-20 lg:px-8 lg:pb-28">
            <div className="mx-auto max-w-3xl text-center">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-label font-medium text-ink-2 shadow-[0_0_0_1px_var(--border),var(--sh-xs)]">
                <Globe className="size-4 text-cal" aria-hidden="true" />
                For students applying from outside the US
              </div>
              <h1 className="text-[40px] leading-[44px] font-semibold tracking-[-0.04em] text-balance text-ink sm:text-[64px] sm:leading-[68px]">
                {en.brand.tagline}
              </h1>
              <p className="mx-auto mt-5 max-w-[46ch] text-lead text-balance text-ink-2 sm:text-[19px] sm:leading-[30px]">{en.brand.subtitle}</p>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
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

            <div className="mx-auto mt-8 max-w-5xl sm:mt-12">
              <HeroShowcase />
            </div>
          </div>
        </section>

        <CollegeRibbon count="1,500+" />

        {/* Overview: the three products */}
        <section aria-labelledby="products-title" className="py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <SectionHead id="products-title" title="Everything your application needs." />
            <div className="mt-12 grid overflow-hidden rounded-[24px] bg-white shadow-[0_0_0_1px_var(--border),var(--sh-sm)] md:grid-cols-3 md:divide-x max-md:divide-y">
              <ProductCard title="College list and aid" line="Fit, cost and aid for every college." tint="peach" href="/colleges/explore" cta="Explore colleges">
                <FitPreview />
              </ProductCard>
              <ProductCard title="SAT prep" line="Practice that tracks your score." tint="sky" href="/sat-prep" cta="See SAT prep">
                <TrendPreview />
              </ProductCard>
              <ProductCard title="Essays" line="Scored feedback. Your own words." tint="mint" href="/tools/essay-grader" cta="Try the essay grader">
                <EssayPreview />
              </ProductCard>
            </div>
          </div>
        </section>

        {/* Colleges */}
        <section aria-labelledby="colleges-title" className="pb-16 sm:pb-24">
          <div className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6 lg:px-8">
            <div className="pb-6">
              <SectionHead
                id="colleges-title"
                kicker="Colleges"
                tint="peach"
                title="Build a list you can get into and afford."
                lede="Aid rules, yearly cost and deadlines for every college on your list."
                cta={{ href: "/sign-in", label: "Start your list" }}
              />
            </div>
            <FeaturePanel
              tint="peach"
              title="See which colleges fund international students"
              body="Need-blind or need-aware, full need or not, and the forms each college requires. Every fact links to its source."
              href="/colleges/explore"
              cta="Browse colleges"
            >
              <AidPreview />
            </FeaturePanel>
            <FeaturePanel
              tint="peach"
              flip
              title="Know what a year really costs"
              body="The full price, the college's grant and what your family pays."
              href="/sign-in"
              cta="See your costs"
            >
              <CostPreview />
            </FeaturePanel>
            <FeaturePanel
              tint="peach"
              title="Every deadline in your time zone"
              body="Early and regular rounds in your local time, with a reminder before each."
              href="/tools/round-checker"
              cta="Check your early rounds"
            >
              <DeadlinePreview />
            </FeaturePanel>
          </div>
        </section>

        {/* SAT */}
        <section aria-labelledby="sat-title" className="border-y border-sky-line bg-sky-bg py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <SectionHead
              id="sat-title"
              kicker="SAT prep"
              tint="sky"
              title="Raise your SAT, skill by skill."
              lede="Practise in the Digital SAT layout and focus on the questions you miss."
              cta={{ href: "/free-sat-test", label: "Take the free SAT check" }}
            />
            <div className="mx-auto mt-12 grid max-w-4xl gap-6 md:grid-cols-2">
              <GoalPreview />
              <SkillsPreview />
            </div>
            <div className="mt-6 text-center">
              <TextLink href="/sat-prep">See how SAT prep works</TextLink>
            </div>
          </div>
        </section>

        {/* Essays */}
        <section aria-labelledby="essays-title" className="py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <SectionHead
              id="essays-title"
              kicker="Essays"
              tint="mint"
              title="Essays that sound like you."
              lede="A six-part score and questions that sharpen your draft. Caliber never writes it for you."
              cta={{ href: "/tools/essay-grader", label: "Review an essay" }}
            />
            <div className={cn("mt-12 grid items-start gap-6 rounded-[28px] p-6 sm:p-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:p-14", TINT.mint.panel)}>
              <EssayReviewPreview />
              <SupplementsPreview />
            </div>
          </div>
        </section>

        {/* Free tools */}
        <section aria-labelledby="tools-title" className="border-t bg-subtle py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <SectionHead id="tools-title" kicker="Free tools" title="Try it without an account." />
            <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {TOOLS.map((t, i) => {
                const I = t.icon;
                const lead = i === 0; // the free SAT check leads: a tall card beside the other four
                return (
                  <li key={t.href} className={lead ? "sm:col-span-2 lg:col-span-1 lg:row-span-2" : undefined}>
                    <Link
                      href={t.href}
                      className={cn(
                        "group flex h-full gap-4 rounded-[20px] bg-white p-5 shadow-[0_0_0_1px_var(--border)] outline-2 outline-offset-2 outline-transparent transition-shadow duration-150 hover:shadow-[0_0_0_1px_rgba(23,23,23,.2),var(--sh-md)] focus-visible:outline-ring sm:p-6",
                        lead ? "flex-col bg-sky-bg shadow-[0_0_0_1px_var(--sky-line)]" : "items-center",
                      )}
                    >
                      <span aria-hidden="true" className={cn("grid size-11 shrink-0 place-items-center rounded-[12px] text-ink", lead ? "bg-white text-sky-text" : "bg-tile")}>
                        <I className="size-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={cn("block font-semibold text-ink", lead ? "text-title" : "text-body")}>{t.title}</span>
                        <span className={cn("block text-muted-foreground", lead ? "mt-1 text-body" : "text-label")}>{t.line}</span>
                      </span>
                      {lead ? (
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink">
                          Start the check
                          <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                        </span>
                      ) : (
                        <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-ink" aria-hidden="true" />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* Closing call to action */}
        <section className="px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <CalSeat size={80} side="center" className="mx-auto max-w-4xl">
          <div className="flex flex-col items-center rounded-[28px] bg-ink px-6 py-16 text-center">
            <h2 className="text-[30px] leading-9 font-semibold tracking-[-0.03em] text-white sm:text-[40px] sm:leading-[46px]">Start your college list today.</h2>
            <p className="mt-3 text-lead text-white/70">Free to start, with Cal at every step.</p>
            <Button asChild variant="secondary" size="lg" className="mt-8">
              <Link href="/sign-in">
                Start free
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
          </CalSeat>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
