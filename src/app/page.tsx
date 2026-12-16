import Link from "next/link";
import {
  ArrowRight,
  Calculator,
  CalendarClock,
  Chalkboard,
  FileText,
  Globe,
  Target,
  type Icon,
} from "@/components/ui/icons";
import { CollegeRibbon } from "@/components/landing/college-ribbon";
import {
  AidPreview,
  CostPreview,
  DeadlinePreview,
  EssayPreview,
  FitPreview,
  ListPreview,
  SatPreview,
} from "@/components/landing/previews";
import { PublicFooter } from "@/components/public-footer";
import { PublicHeader } from "@/components/public-header";
import { Button } from "@/components/ui/button";
import { Cal } from "@/components/ui/cal";
import { CalPeek } from "@/components/ui/cal-peek";
import { en } from "@/messages/en";

/* Landing page. Layout plan: design/PUBLIC-PAGES-PLAN.md. */

function SectionHead({ kicker, title, lede }: { kicker?: string; title: string; lede?: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      {kicker && <div className="mb-3 text-label font-medium text-cal-text">{kicker}</div>}
      <h2 className="text-[30px] leading-9 font-semibold tracking-[-0.03em] text-balance text-ink sm:text-[40px] sm:leading-[46px]">{title}</h2>
      {lede && <p className="mt-4 text-lead text-balance text-ink-2">{lede}</p>}
    </div>
  );
}

function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="group inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-ink underline-offset-4 outline-2 outline-offset-2 outline-transparent hover:underline focus-visible:outline-ring"
    >
      {children}
      <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
    </Link>
  );
}

/* One product: title, one line, a small preview on the dotted canvas, a link. */
function ProductCard({ title, line, href, cta, children }: { title: string; line: string; href: string; cta: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col p-6 sm:p-8">
      <h3 className="text-title font-semibold tracking-[-0.01em] text-ink">{title}</h3>
      <p className="mt-1 text-body-sm text-muted-foreground">{line}</p>
      <div className="dots mt-4 flex flex-1 items-center rounded-[16px] p-4 sm:p-6">
        <div className="w-full">{children}</div>
      </div>
      <div className="mt-4">
        <TextLink href={href}>{cta}</TextLink>
      </div>
    </div>
  );
}

/* One job, on its own soft panel: text on one side, the preview on the other. */
function FeaturePanel({
  title,
  body,
  href,
  cta,
  flip,
  children,
}: {
  title: string;
  body: string;
  href: string;
  cta: string;
  flip?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="grid items-center gap-8 rounded-[28px] bg-subtle p-6 shadow-[0_0_0_1px_var(--border)] sm:p-12 lg:grid-cols-2 lg:gap-16 lg:p-16">
      <div className={flip ? "lg:order-2" : undefined}>
        <h3 className="text-[26px] leading-8 font-semibold tracking-[-0.025em] text-ink sm:text-[32px] sm:leading-[38px]">{title}</h3>
        <p className="mt-3 max-w-[44ch] text-lead text-ink-2">{body}</p>
        <div className="mt-4">
          <TextLink href={href}>{cta}</TextLink>
        </div>
      </div>
      <div className={flip ? "lg:order-1" : undefined}>{children}</div>
    </div>
  );
}

const TOOLS: { href: string; title: string; line: string; icon: Icon }[] = [
  { href: "/free-sat-test", title: "Free SAT check", line: "A short timed check and a score range.", icon: Chalkboard },
  { href: "/tools/sat-target", title: "SAT target", line: "The score each of your colleges asks for.", icon: Target },
  { href: "/tools/gpa-converter", title: "GPA converter", line: "Your grades on the US 4.0 scale.", icon: Calculator },
  { href: "/tools/english-converter", title: "English score converter", line: "IELTS, TOEFL and Duolingo side by side.", icon: Globe },
  { href: "/tools/round-checker", title: "Early round checker", line: "Which ED and EA picks can go together.", icon: CalendarClock },
  { href: "/tools/essay-grader", title: "Essay grader", line: "A 0 to 100 score in six parts.", icon: FileText },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-ink">
      <PublicHeader />

      <main>
        {/* Hero: one message, one button, then the product itself */}
        <section className="relative overflow-hidden">
          <div aria-hidden="true" className="hero-dots pointer-events-none absolute inset-0" />
          <div className="relative mx-auto max-w-6xl px-4 pt-16 pb-16 sm:px-6 sm:pt-24 lg:px-8 lg:pb-24">
            <div className="mx-auto max-w-3xl text-center">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-label font-medium text-ink-2 shadow-[0_0_0_1px_var(--border),var(--sh-xs)]">
                <Globe className="size-4 text-cal" aria-hidden="true" />
                For students applying from outside the US
              </div>
              <h1 className="text-[40px] leading-[44px] font-semibold tracking-[-0.04em] text-ink sm:text-[60px] sm:leading-[64px]">
                {en.brand.tagline}
              </h1>
              <p className="mx-auto mt-4 max-w-[52ch] text-lead text-ink-2 sm:text-[19px] sm:leading-[30px]">{en.brand.subtitle}</p>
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

            <div className="mx-auto mt-16 max-w-3xl sm:mt-16">
              <CalPeek size={64}>
                <ListPreview />
              </CalPeek>
            </div>
          </div>
        </section>

        <CollegeRibbon count="1,500+" />

        {/* The three products */}
        <section aria-labelledby="products-title" className="py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <h2 id="products-title" className="sr-only">
              What Caliber does
            </h2>
            <SectionHead title="Your whole application, in one place." />
            <div className="mt-12 grid overflow-hidden rounded-[24px] bg-white shadow-[0_0_0_1px_var(--border)] md:grid-cols-3 md:divide-x max-md:divide-y">
              <ProductCard title="College list and aid" line="Fit, cost and aid for every college." href="/colleges/explore" cta="Explore colleges">
                <FitPreview />
              </ProductCard>
              <ProductCard title="SAT prep" line="Practice in the real test's layout." href="/sat-prep" cta="See SAT prep">
                <SatPreview compact />
              </ProductCard>
              <ProductCard title="Essays" line="A rubric score, never a rewrite." href="/tools/essay-grader" cta="Try the essay grader">
                <EssayPreview />
              </ProductCard>
            </div>
          </div>
        </section>

        {/* One panel per job */}
        <section aria-labelledby="admissions-title" className="pb-16 sm:pb-24">
          <div className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6 lg:px-8">
            <div className="pb-6">
              <h2 id="admissions-title" className="sr-only">
                College admissions
              </h2>
              <SectionHead
                kicker="College admissions"
                title="Apply with the facts that matter abroad."
                lede="Aid rules, real costs and deadlines in your own time zone, for every college on your list."
              />
            </div>
            <FeaturePanel
              title="Know which colleges give aid"
              body="Need-blind or need-aware, full need or not, which forms each college takes. Every fact links to where it came from."
              href="/colleges/explore"
              cta="Browse colleges"
            >
              <AidPreview />
            </FeaturePanel>
            <FeaturePanel
              flip
              title="See what you would really pay"
              body="The full cost of a year, what aid could cover and the part left for your family."
              href="/sign-in"
              cta="Build your list"
            >
              <CostPreview />
            </FeaturePanel>
            <FeaturePanel
              title="Every deadline, in your time"
              body="Early and regular rounds for each college, converted to where you live, with reminders before each one."
              href="/tools/round-checker"
              cta="Check your early rounds"
            >
              <DeadlinePreview />
            </FeaturePanel>
          </div>
        </section>

        {/* Free tools */}
        <section aria-labelledby="tools-title" className="border-t bg-subtle py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <SectionHead kicker="Free tools" title="Start without an account." />
            <h2 id="tools-title" className="sr-only">
              Free tools
            </h2>
            <ul className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {TOOLS.map((t) => {
                const I = t.icon;
                return (
                  <li key={t.href}>
                    <Link
                      href={t.href}
                      className="group flex h-full items-center gap-4 rounded-[20px] bg-white p-6 shadow-[0_0_0_1px_var(--border)] outline-2 outline-offset-2 outline-transparent transition-shadow duration-150 hover:shadow-[0_0_0_1px_rgba(23,23,23,.2),var(--sh-md)] focus-visible:outline-ring"
                    >
                      <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-[12px] bg-tile text-ink">
                        <I className="size-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-body font-semibold text-ink">{t.title}</span>
                        <span className="block text-label text-muted-foreground">{t.line}</span>
                      </span>
                      <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-ink" aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* Closing call to action */}
        <section className="px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="mx-auto flex max-w-4xl flex-col items-center rounded-[28px] bg-ink px-6 py-16 text-center sm:py-16">
            <Cal size={72} follow={false} alive title="Cal, your Caliber counselor and tutor" />
            <h2 className="mt-6 text-[30px] leading-9 font-semibold tracking-[-0.03em] text-white sm:text-[40px] sm:leading-[46px]">
              Start your college list today.
            </h2>
            <p className="mt-3 text-lead text-white/70">Free to start. Cal helps at every step.</p>
            <Button asChild variant="secondary" size="lg" className="mt-8">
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

