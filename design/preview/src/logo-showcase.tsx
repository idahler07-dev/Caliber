/*
 * The logo (Dec 15): "caliber" in SemiBold, its c in cyan with Cal's eyes,
 * in a real header next to nav links, at every size on light and dark, and
 * before and after.
 */
import * as React from "react";
import { CaliberAppIcon, CaliberLogo } from "../../components/logo";

const SIZES = [14, 16, 20, 24, 32, 48, 72];

function HeaderMock({ before, replay }: { before?: boolean; replay?: number }) {
  return (
    <div className="flex h-16 items-center gap-6 rounded-xl bg-white px-5 shadow-[0_0_0_1px_var(--border)]">
      {before ? <img src="./logo-before.svg" alt="The logo before" className="h-7 w-auto" /> : <CaliberLogo height={20} replay={replay} />}
      <nav className="flex gap-5 text-[15px] font-medium text-muted-foreground max-sm:hidden">
        <span>How it works</span>
        <span>Pricing</span>
      </nav>
      <span className="ml-auto rounded-full bg-ink px-4 py-1.5 text-[14px] font-semibold text-white">Open app</span>
    </div>
  );
}

export function WordmarkShowcase() {
  const [replay, setReplay] = React.useState(0);
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-[64ch] text-label text-muted-foreground">
          The word in SemiBold, the same weight as the app's headings, with Cal living in its c: the c is drawn from the word itself, in cyan, with his two eyes. No separate C, no ruler. The one motion: his eyes pop in once per visit and he blinks now and then; with reduced motion they're simply there. The header size is 20 px.
        </p>
        <button
          type="button"
          onClick={() => setReplay((n) => n + 1)}
          className="h-8 cursor-pointer rounded-full bg-white px-3 text-label font-semibold text-ink shadow-[0_0_0_1px_var(--input),var(--sh-xs)] outline-2 outline-offset-2 outline-transparent hover:bg-subtle focus-visible:outline-ring"
        >
          Replay the eyes
        </button>
      </div>

      <section aria-label="In a header, before and after" className="flex flex-col gap-2">
        <span className="text-label text-muted-foreground">Before</span>
        <HeaderMock before />
        <span className="mt-2 text-label text-muted-foreground">After</span>
        <HeaderMock replay={replay} />
      </section>
      <section aria-label="Every size" className="grid gap-3 lg:grid-cols-2">
        {[false, true].map((dark) => (
          <div key={String(dark)} className={"flex flex-col gap-4 rounded-2xl p-5 " + (dark ? "bg-ink" : "bg-white shadow-[0_0_0_1px_var(--border)]")}>
            {SIZES.map((h) => (
              <div key={h} className="flex items-center gap-3">
                <span className={"w-12 shrink-0 text-label tabular-nums " + (dark ? "text-white/70" : "text-muted-foreground")}>{h} px</span>
                <CaliberLogo height={h} tone={dark ? "dark" : "light"} replay={replay} />
              </div>
            ))}
          </div>
        ))}
      </section>
      <section aria-label="With the app icon" className="flex items-center gap-4 rounded-2xl bg-white p-5 shadow-[0_0_0_1px_var(--border)]">
        <CaliberAppIcon className="size-12" />
        <CaliberLogo height={24} />
        <span className="text-label text-muted-foreground">The app icon and favicon are the same c with Cal's eyes, white on the cyan tile.</span>
      </section>
    </div>
  );
}
