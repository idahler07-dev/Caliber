import Link from "next/link";
import { CaliberLogo } from "@/components/ui/logo";
import { en } from "@/messages/en";
import { FREE_TOOLS } from "@/lib/free-tools";

export function PublicFooter() {
  return (
    <footer className="border-t bg-white">
      <div className="mx-auto max-w-6xl px-4 pt-12 pb-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-x-6 gap-y-9 md:grid-cols-4">
          <div className="col-span-2 space-y-3 md:col-span-1">
            <CaliberLogo size={24} />
            <p className="max-w-xs text-sm text-ink-2">
              College lists, financial aid and SAT prep for US college applicants.
            </p>
          </div>

          <div className="text-sm">
            <div className="mb-3 text-[12px] leading-4 font-semibold tracking-[0.04em] text-ink uppercase">
              Product
            </div>
            <ul className="space-y-2">
              <li>
                <Link href="/colleges/explore" className="text-muted-foreground transition-colors duration-150 hover:text-ink">
                  Explore colleges
                </Link>
              </li>
              <li>
                <Link href="/sat-prep" className="text-muted-foreground transition-colors duration-150 hover:text-ink">
                  SAT prep
                </Link>
              </li>
              <li>
                <Link href="/sign-in" className="text-muted-foreground transition-colors duration-150 hover:text-ink">
                  Sign in
                </Link>
              </li>
            </ul>
          </div>

          <div className="text-sm">
            <div className="mb-3 text-[12px] leading-4 font-semibold tracking-[0.04em] text-ink uppercase">
              Free tools
            </div>
            <ul className="space-y-2">
              {FREE_TOOLS.map((t) => (
                <li key={t.href}>
                  <Link href={t.href} className="text-muted-foreground transition-colors duration-150 hover:text-ink">
                    {t.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="text-sm">
            <div className="mb-3 text-[12px] leading-4 font-semibold tracking-[0.04em] text-ink uppercase">
              Legal &amp; privacy
            </div>
            <ul className="space-y-2">
              <li>
                <Link href="/terms" className="text-muted-foreground transition-colors duration-150 hover:text-ink">
                  Terms of service
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-muted-foreground transition-colors duration-150 hover:text-ink">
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
