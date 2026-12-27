import { LegalPage } from "@/components/legal-page";
import { en } from "@/messages/en";

export const metadata = {
  title: "Terms of Service",
};

export default function TermsPage() {
  return (
    <LegalPage
      title={metadata.title}
      description="Plain-language rules for using Caliber safely and honestly."
      summary={[
        "You must be 13 or older to create or use a Caliber account.",
        "Caliber never writes college application essays for you.",
        "Fit scores and SAT estimates are guidance, not guarantees of admission or test scores.",
        en.brand.collegeBoardDisclaimer,
      ]}
      sections={[
        {
          id: "eligibility",
          heading: "1. Eligibility",
          body: "Caliber is open to users aged 13 and older worldwide. Accounts that do not pass the 13+ age confirmation during onboarding cannot access student features.",
        },
        {
          id: "data-sources",
          heading: "2. Data sources & disclaimers",
          body: "Institutional facts cite their original source (such as College Scorecard, Common Data Sets, or college admissions pages). Missing facts are marked “Not verified.” Admissions decisions belong exclusively to each university.",
        },
      ]}
    />
  );
}
