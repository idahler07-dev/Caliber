import Link from "next/link";
import { ArrowRight, BookOpenText, Calculator, RotateCcw, Target } from "@/components/ui/icons";
import { PublicFooter } from "@/components/public-footer";
import { PublicHeader } from "@/components/public-header";
import { Button } from "@/components/ui/button";
import { Card, Overline } from "@/components/ui/controls";
import { en } from "@/messages/en";

export const metadata = {
  title: "SAT Prep",
  description:
    "Digital SAT prep tied directly to your US college list, target scores, and application deadlines.",
};

export default function SatPrepPublicPage() {
  return (
    <div className="min-h-screen bg-background text-ink">
      <PublicHeader />

      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="max-w-2xl space-y-4">
          <Overline className="mb-0">Digital SAT prep</Overline>
          <h1 className="text-3xl font-semibold tracking-[-0.03em] text-ink sm:text-[40px] sm:leading-[46px]">
            SAT prep connected directly to your college list
          </h1>
          <p className="text-base leading-[26px] text-ink-2">
            Import official Bluebook scores, see how every +50 points reshapes your Reach, Match, and Safety tiers, and practice with error-cause review.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button asChild size="lg">
              <Link href="/sign-in">
                Start free SAT prep
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="secondary" size="lg">
              <Link href="/colleges/explore">See colleges &amp; SAT ranges</Link>
            </Button>
          </div>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {[
            {
              icon: Target,
              title: "Score-to-list impact",
              body: "Know the exact score that moves your target colleges from Reach to Match.",
            },
            {
              icon: BookOpenText,
              title: "Official Bluebook score import",
              body: "Track official practice and test-day results alongside Reading & Writing and Math mastery.",
            },
            {
              icon: RotateCcw,
              title: "Spaced review & error causes",
              body: "Tag mistakes as concept gaps, misreads, arithmetic slips, or pacing—and revisit them on days 1, 3, 7, and 21.",
            },
            {
              icon: Calculator,
              title: "Built-in Math tools",
              body: "Practice Math questions with a clean built-in calculator and reference formulas.",
            },
          ].map((feature) => {
            const Icon = feature.icon;
            return (
              <Card key={feature.title} className="gap-3 p-5">
                <div className="grid size-10 place-items-center rounded-xl bg-tile text-ink-2">
                  <Icon className="size-5" aria-hidden="true" />
                </div>
                <h2 className="text-base font-semibold text-ink">{feature.title}</h2>
                <p className="text-sm leading-relaxed text-ink-2">{feature.body}</p>
              </Card>
            );
          })}
        </div>

        <Card className="mt-10 bg-subtle/70 p-5 text-xs leading-relaxed text-muted-foreground shadow-none">
          {en.brand.collegeBoardDisclaimer}
        </Card>
      </main>

      <PublicFooter />
    </div>
  );
}
