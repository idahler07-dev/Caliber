import { PublicFooter } from "@/components/public-footer";
import { PublicHeader } from "@/components/public-header";
import { Card, Overline } from "@/components/ui/controls";

export const metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background text-ink">
      <PublicHeader />
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="space-y-3 border-b pb-8">
          <Overline className="mb-0">Legal</Overline>
          <h1 className="text-3xl font-semibold tracking-[-0.035em] sm:text-[40px] sm:leading-tight text-ink">
            Privacy Policy
          </h1>
          <p className="text-sm text-ink-2">
            What Caliber stores, who can see it, and what stays strictly private to the student.
          </p>
        </div>

        <div className="mt-8 space-y-6">
          <Card className="gap-3 rounded-2xl bg-surface p-5 shadow-none">
            <h2 className="text-base font-semibold text-ink">In plain language</h2>
            <ul className="list-disc space-y-2 pl-5 text-[15px] leading-6 text-ink-2 marker:text-brand-deep">
              <li>Your annual family budget band is private to you and excluded from parent reports at the database query layer.</li>
              <li>Your essays are private and are never used to train AI models.</li>
              <li>Parent links are revokable, expiring read-only tokens covering deadlines, application progress, and SAT stats only.</li>
              <li>We block disposable email addresses and protect accounts with strict rate limits.</li>
            </ul>
          </Card>

          <section className="space-y-3 text-base leading-7 text-ink-2 [&>h2]:mt-9 [&>h2]:text-xl [&>h2]:tracking-tight">
            <h2 className="text-base font-semibold text-ink">1. Information we collect</h2>
            <p>
              We store only the email, name, time zone (defaulting to UTC until updated), academic profile, preferences, and college list data you choose to save.
            </p>
            <h2 className="text-base font-semibold text-ink">2. Parent access boundaries</h2>
            <p>
              When you share a parent progress link, Caliber queries only deadlines, college list milestones, and SAT progress. Essays and family budget bands are omitted from all parent database queries.
            </p>
          </section>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
