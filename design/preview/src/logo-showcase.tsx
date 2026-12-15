/*
 * The logo (Dec 15, grown-up pass): "caliber" in SemiBold with a cyan i-dot,
 * in a real header next to nav links, at every size on light and dark, and
 * before and after. Cal stays as the app icon and in the product.
 */
import { CaliberAppIcon, CaliberLogo } from "../../components/logo";

const SIZES = [14, 16, 20, 24, 32, 48, 72];

function HeaderMock({ before }: { before?: boolean }) {
  return (
    <div className="flex h-16 items-center gap-6 rounded-xl bg-white px-5 shadow-[0_0_0_1px_var(--border)]">
      {before ? <img src="./logo-before.svg" alt="The logo before" className="h-7 w-auto" /> : <CaliberLogo height={20} />}
      <nav className="flex gap-5 text-[15px] font-medium text-muted-foreground max-sm:hidden">
        <span>How it works</span>
        <span>Pricing</span>
      </nav>
      <span className="ml-auto rounded-full bg-ink px-4 py-1.5 text-[14px] font-semibold text-white">Open app</span>
    </div>
  );
}

export function WordmarkShowcase() {
  return (
    <div className="flex w-full flex-col gap-4">
      <p className="max-w-[64ch] text-label text-muted-foreground">
        A calmer logo: the word in SemiBold (was ExtraBold) with one accent, the cyan i-dot. No mascot, ruler or motion in the logo; Cal stays as the app icon and inside the product. Its box is the word itself, so the header size is 20 px.
      </p>
      <section aria-label="In a header, before and after" className="flex flex-col gap-2">
        <span className="text-label text-muted-foreground">Before</span>
        <HeaderMock before />
        <span className="mt-2 text-label text-muted-foreground">After</span>
        <HeaderMock />
      </section>
      <section aria-label="Every size" className="grid gap-3 lg:grid-cols-2">
        {[false, true].map((dark) => (
          <div key={String(dark)} className={"flex flex-col gap-4 rounded-2xl p-5 " + (dark ? "bg-ink" : "bg-white shadow-[0_0_0_1px_var(--border)]")}>
            {SIZES.map((h) => (
              <div key={h} className="flex items-center gap-3">
                <span className={"w-12 shrink-0 text-label tabular-nums " + (dark ? "text-white/70" : "text-muted-foreground")}>{h} px</span>
                <CaliberLogo height={h} tone={dark ? "dark" : "light"} />
              </div>
            ))}
          </div>
        ))}
      </section>
      <section aria-label="With the app icon" className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-[0_0_0_1px_var(--border)]">
        <CaliberAppIcon className="size-12" />
        <CaliberLogo height={24} />
        <span className="text-label text-muted-foreground">Cal is the app icon and favicon; the logo is the word.</span>
      </section>
    </div>
  );
}
