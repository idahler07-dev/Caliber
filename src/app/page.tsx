import Link from "next/link";
import {
  ArrowRight,
  Bank,
  CalendarClock,
  Chalkboard,
  CheckCircle2,
  Compass,
  FileText,
  GraduationCap,
} from "@/components/ui/icons";
import { CollegeStrip, LandingShowcase } from "@/components/landing-showcase";
import { PublicFooter } from "@/components/public-footer";
import { PublicHeader } from "@/components/public-header";
import { Button } from "@/components/ui/button";
import { CalHero } from "@/components/ui/cal";
import { Card, Overline } from "@/components/ui/controls";
import { CollegeLogo } from "@/components/ui/data";
import { AffordabilityBadge, CategoryTag } from "@/components/ui/states";
import { en } from "@/messages/en";

const SAMPLE_PREVIEW_LIST = [
  {
    name: "Amherst College",
    meta: "Need-blind · Meets full need",
    category: "REACH" as const,
    risk: "LIKELY_AFFORDABLE" as const,
    deadline: "Nov 1 ED",
  },
  {
    name: "University of Rochester",
    meta: "Need-aware · ISFAA accepted",
    category: "MATCH" as const,
    risk: "DEPENDS_ON_FULL_AID" as const,
    deadline: "Jan 5 RD",
  },
  {
    name: "DePauw University",
    meta: "Merit aid · CSS fee waiver",
    category: "SAFETY" as const,
    risk: "DEPENDS_ON_FULL_AID" as const,
    deadline: "Nov 15 EA",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-ink">
      <PublicHeader />

      <main>
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-4 pt-12 pb-16 sm:px-6 lg:px-8 lg:pt-20 lg:pb-24">
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_440px]">
            <div className="space-y-6">
              <Overline className="mb-0">For international students</Overline>
              <h1 className="text-[34px] leading-[1.12] font-semibold tracking-[-0.03em] text-ink sm:text-[44px] sm:leading-[48px]">
                {en.brand.tagline}
              </h1>
              <p className="max-w-[54ch] text-base leading-[26px] text-ink-2 sm:text-lg">
                {en.brand.subtitle}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button asChild size="lg">
                  <Link href="/sign-in">
                    Start free
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild variant="secondary" size="lg">
                  <Link href="/colleges/explore">Explore colleges</Link>
                </Button>
                <Button asChild variant="ghost" size="lg">
                  <Link href="/free-sat-test">Free SAT check</Link>
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                College data from College Scorecard and each college&apos;s published pages, with sources cited.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex justify-center lg:justify-end">
                <CalHero title="Cal, your Caliber counselor and tutor" />
              </div>

              <Card className="gap-4 p-5">
                <div className="flex items-center justify-between gap-2 border-b pb-3">
                  <div>
                    <div className="text-label font-medium text-muted-foreground">
                      Your list
                    </div>
                    <div className="text-sm font-semibold text-ink">
                      Balanced with international aid
                    </div>
                  </div>
                  <span className="text-label font-medium text-cal-text">Sample preview</span>
                </div>

                <div className="divide-y">
                  {SAMPLE_PREVIEW_LIST.map((item) => (
                    <div
                      key={item.name}
                      className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <CollegeLogo name={item.name} size={32} />
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-ink">
                            {item.name}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {item.meta} · {item.deadline}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <CategoryTag category={item.category} />
                        <AffordabilityBadge risk={item.risk} />
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          </div>
        </section>

        <CollegeStrip />

        {/* Problem */}
        <section className="border-t bg-subtle/60 py-14 lg:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl space-y-2">
              <Overline className="mb-0">Why Caliber exists</Overline>
              <h2 className="text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-[32px] sm:leading-[38px]">
                Most US admissions tools ignore international rules
              </h2>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {[
                {
                  icon: Bank,
                  title: "Guessing which colleges give aid",
                  body: "Every college clearly lists need-blind vs need-aware status, ISFAA acceptance, CSS Profile fee waivers, and affordability risk.",
                },
                {
                  icon: CalendarClock,
                  title: "Missing deadlines across time zones",
                  body: "Deadlines track Applicant Local, College Local, and US Eastern rules—handling November US clock changes automatically.",
                },
                {
                  icon: Compass,
                  title: "Studying for the SAT without a list",
                  body: "Your SAT progress dynamically updates your Reach, Match, and Safety colleges so study goals match reality.",
                },
              ].map((card) => {
                const Icon = card.icon;
                return (
                  <Card key={card.title} className="gap-3 p-5">
                    <div className="grid size-10 place-items-center rounded-xl bg-tile text-ink-2">
                      <Icon className="size-5" aria-hidden="true" />
                    </div>
                    <h3 className="text-base font-semibold text-ink">{card.title}</h3>
                    <p className="text-sm leading-relaxed text-ink-2">{card.body}</p>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        <LandingShowcase />

        {/* Core pillars */}
        <section className="border-t py-14 lg:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  icon: CheckCircle2,
                  title: "45-second matching",
                  body: "Answer 5 core questions once to see 9 balanced colleges with plain-English fit reasons.",
                },
                {
                  icon: GraduationCap,
                  title: "Need-aware honesty",
                  body: "Automatic tier adjustment when substantial international aid changes admission odds.",
                },
                {
                  icon: FileText,
                  title: "Essays that stay yours",
                  body: "Structured reflection and sentence-level feedback—Cal never writes your essay.",
                },
                {
                  icon: Chalkboard,
                  title: "Built-in SAT prep",
                  body: "Targeted drills, error-cause review, and full-length practice tied to your list.",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Card key={item.title} className="gap-3 p-5">
                    <Icon className="size-5 text-ink-2" aria-hidden="true" />
                    <h3 className="text-base font-semibold text-ink">{item.title}</h3>
                    <p className="text-sm leading-relaxed text-ink-2">{item.body}</p>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="border-t bg-subtle/40 py-14">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
            <div className="space-y-1">
              <h2 className="text-2xl font-semibold tracking-[-0.02em] text-ink">
                Start with your college list. It&apos;s free.
              </h2>
              <p className="text-sm text-ink-2">
                Built equally for laptop and phone. You must be 13 or older.
              </p>
            </div>
            <Button asChild size="lg">
              <Link href="/sign-in">
                Start free
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
