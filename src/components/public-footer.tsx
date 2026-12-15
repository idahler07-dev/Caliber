import Link from "next/link";
import { CaliberLogo } from "@/components/ui/logo";
import { en } from "@/messages/en";

const FREE_TOOLS = [
  { href: "/free-sat-test", label: "Free SAT check" },
  { href: "/tools/gpa-converter", label: "GPA converter" },
  { href: "/tools/sat-target", label: "SAT target calculator" },
  { href: "/tools/english-converter", label: "English score converter" },
  { href: "/tools/round-checker", label: "Early round checker" },
  { href: "/tools/essay-grader", label: "Essay rubric grader" },
];

export function PublicFooter() {
  return (
    <footer className="border-t bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-4">
          <div className="space-y-3">
            <CaliberLogo className="h-6" />
            <p className="max-w-xs text-sm text-ink-2">
              US college admissions, international aid clarity, and SAT prep built for students outside the US.
            </p>
          </div>

          <div className="space-y-2 text-sm">
            <div className="text-label font-medium text-muted-foreground">
              Product
            </div>
            <ul className="space-y-1.5">
              <li>
                <Link href="/colleges/explore" className="text-ink-2 hover:text-ink">
                  Explore colleges
                </Link>
              </li>
              <li>
                <Link href="/sat-prep" className="text-ink-2 hover:text-ink">
                  SAT prep
                </Link>
              </li>
              <li>
                <Link href="/sign-in" className="text-ink-2 hover:text-ink">
                  Sign in
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2 text-sm">
            <div className="text-label font-medium text-muted-foreground">
              Free tools
            </div>
            <ul className="space-y-1.5">
              {FREE_TOOLS.map((t) => (
                <li key={t.href}>
                  <Link href={t.href} className="text-ink-2 hover:text-ink">
                    {t.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2 text-sm">
            <div className="text-label font-medium text-muted-foreground">
              Legal &amp; privacy
            </div>
            <ul className="space-y-1.5">
              <li>
                <Link href="/terms" className="text-ink-2 hover:text-ink">
                  Terms of service
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-ink-2 hover:text-ink">
                  Privacy policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <p className="mt-10 border-t pt-6 text-caption leading-5 text-muted-foreground">
          {en.brand.collegeBoardDisclaimer} College and test names and logos belong to their owners, who are not affiliated with Caliber.{" "}
          {en.brand.nonAdmissionDisclaimer} © {new Date().getFullYear()} {en.brand.name}.
        </p>
      </div>
    </footer>
  );
}
