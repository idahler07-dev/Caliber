import Link from "next/link";
import { CaliberLogo } from "@/components/ui/logo";
import { en } from "@/messages/en";

export function PublicFooter() {
  return (
    <footer className="border-t bg-subtle/60">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="space-y-3">
            <CaliberLogo className="h-6" />
            <p className="max-w-xs text-sm text-ink-2">
              US college admissions, international aid clarity, and SAT prep built for students outside the US.
            </p>
          </div>

          <div className="space-y-2 text-sm">
            <div className="text-xs font-semibold uppercase tracking-[0.06em] text-muted-foreground">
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
                <Link href="/tools/gpa-converter" className="text-ink-2 hover:text-ink">
                  GPA converter
                </Link>
              </li>
              <li>
                <Link href="/tools/sat-target" className="text-ink-2 hover:text-ink">
                  SAT target calculator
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
            <div className="text-xs font-semibold uppercase tracking-[0.06em] text-muted-foreground">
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

        <div className="mt-10 space-y-2 border-t pt-6 text-xs text-muted-foreground">
          <p>{en.brand.collegeBoardDisclaimer}</p>
          <p>{en.brand.nonAdmissionDisclaimer}</p>
          <p>© {new Date().getFullYear()} {en.brand.name}.</p>
        </div>
      </div>
    </footer>
  );
}
