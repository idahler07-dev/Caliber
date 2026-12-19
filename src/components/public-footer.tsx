import Link from "next/link";
import { CaliberLogo } from "@/components/ui/logo";
import { en } from "@/messages/en";
import { FREE_TOOLS } from "@/lib/free-tools";

export function PublicFooter() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto max-w-[1120px] px-5 py-8 sm:px-6 sm:py-12 lg:px-8">
        <div className="grid grid-cols-2 gap-x-6 gap-y-6 md:grid-cols-4 md:gap-8">
          <div className="col-span-2 space-y-3 md:col-span-1">
            <CaliberLogo size={24} />
            <p className="max-w-xs text-sm text-ink-2">
              College lists, financial aid and SAT prep for US college applicants.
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

          <div className="hidden space-y-2 text-sm md:block">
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

        <div className="mt-6 flex items-center gap-4 border-t border-line pt-4 text-[13px] md:hidden">
          <Link href="/terms" className="text-ink-2 hover:text-ink">Terms</Link>
          <Link href="/privacy" className="text-ink-2 hover:text-ink">Privacy</Link>
          <span className="ml-auto text-muted-foreground">© {new Date().getFullYear()} {en.brand.name}</span>
        </div>
        <p className="mt-4 border-t border-line pt-4 text-[12px] leading-5 text-muted-foreground md:mt-10 md:pt-6">
          {en.brand.collegeBoardDisclaimer} College and test names and logos belong to their owners, who are not affiliated with Caliber.{" "}
          {en.brand.nonAdmissionDisclaimer} © {new Date().getFullYear()} {en.brand.name}.
        </p>
      </div>
    </footer>
  );
}
