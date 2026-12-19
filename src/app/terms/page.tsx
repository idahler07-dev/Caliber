import { PublicFooter } from "@/components/public-footer";
import { PublicHeader } from "@/components/public-header";
import { Card, Overline } from "@/components/ui/controls";
import { en } from "@/messages/en";

export const metadata = {
  title: "Terms of Service",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-background text-ink">
      <PublicHeader />
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="space-y-3 border-b pb-8">
          <Overline className="mb-0">Legal</Overline>
          <h1 className="font-display text-[34px] leading-10 font-semibold tracking-[-0.02em] text-ink">
            Terms of Service
          </h1>
          <p className="text-sm text-ink-2">
            Plain-language rules for using Caliber safely and honestly.
          </p>
        </div>

        <div className="mt-8 space-y-6">
          <Card className="gap-2 bg-subtle/70 p-5 shadow-none">
            <h2 className="text-base font-semibold text-ink">In plain language</h2>
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-ink-2">
              <li>You must be 13 or older to create or use a Caliber account.</li>
              <li>Caliber never writes college application essays for you.</li>
              <li>Fit scores and SAT estimates are guidance, not guarantees of admission or test scores.</li>
              <li>{en.brand.collegeBoardDisclaimer}</li>
            </ul>
          </Card>

          <section className="space-y-3 text-sm leading-relaxed text-ink-2">
            <h2 className="text-base font-semibold text-ink">1. Eligibility</h2>
            <p>
              Caliber is open to users aged 13 and older worldwide. Accounts that do not pass the 13+ age confirmation during onboarding cannot access student features.
            </p>
            <h2 className="text-base font-semibold text-ink">2. Data sources &amp; disclaimers</h2>
            <p>
              Institutional facts cite their original source (such as College Scorecard, Common Data Sets, or college admissions pages). Missing facts are marked &ldquo;Not verified.&rdquo; Admissions decisions belong exclusively to each university.
            </p>
          </section>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
