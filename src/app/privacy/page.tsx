import { LegalPage } from "@/components/legal-page";

export const metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title={metadata.title}
      description="What Caliber stores, who can see it, and what stays strictly private to the student."
      summary={[
        "Your annual family budget band is private to you and excluded from parent reports at the database query layer.",
        "Your essays are private and are never used to train AI models.",
        "Parent links are revokable, expiring read-only tokens covering deadlines, application progress, and SAT stats only.",
        "We block disposable email addresses and protect accounts with strict rate limits.",
      ]}
      sections={[
        {
          id: "information-we-collect",
          heading: "1. Information we collect",
          body: "We store only the email, name, time zone (defaulting to UTC until updated), academic profile, preferences, and college list data you choose to save.",
        },
        {
          id: "parent-access-boundaries",
          heading: "2. Parent access boundaries",
          body: "When you share a parent progress link, Caliber queries only deadlines, college list milestones, and SAT progress. Essays and family budget bands are omitted from all parent database queries.",
        },
      ]}
    />
  );
}
