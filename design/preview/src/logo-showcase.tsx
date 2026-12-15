/*
 * The polished wordmark (Dec 15): ruler ticks under the word, in three cuts
 * by size, with the plain, still coral i-dot; Cal's eyes open in the C. Shows each cut, every size on light and dark,
 * and before and after. Everything here is the real CaliberLogo.
 */
import * as React from "react";
import { LOGO_CUTS, LOGO_VIEWBOX, logoCut, logoInner } from "@/lib/caliber-brand";
import { CaliberLogo } from "../../components/logo";

const CUT_NAME = { small: "Small", medium: "Medium", large: "Large" } as const;
const SIZES = [16, 24, 28, 32, 40, 44, 56, 72, 96];

/** The logo as it shipped before this pass (the plain cut at any size). */
function BeforeLogo({ height, dark }: { height: number; dark?: boolean }) {
  const [, , vw, vh] = LOGO_VIEWBOX.split(" ").map(Number) as [number, number, number, number];
  return (
    <svg viewBox={LOGO_VIEWBOX} height={height} width={(vw * height) / vh} role="img" aria-label="Caliber, before" className="block shrink-0" dangerouslySetInnerHTML={{ __html: logoInner(dark ? "dark" : "light", "b", 0) }} />
  );
}

function ReplayButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="h-8 cursor-pointer rounded-full bg-white px-3 text-label font-semibold text-ink shadow-[0_0_0_1px_var(--input),var(--sh-xs)] outline-2 outline-offset-2 outline-transparent hover:bg-subtle focus-visible:outline-ring"
    >
      Replay the eyes
    </button>
  );
}

export function WordmarkShowcase() {
  const [replay, setReplay] = React.useState(0);
  const again = () => setReplay((n) => n + 1);
  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-[62ch] text-label text-muted-foreground">
          One logo, three cuts by size. Small (under {LOGO_CUTS.medium} px) is the C and the plain word. Medium ({LOGO_CUTS.medium} to {LOGO_CUTS.large - 1} px) adds a ruler with 11 ticks. Large ({LOGO_CUTS.large} px and up) has a finer ruler with 21 ticks. A long tick sits under the i and the long ticks end level with the bottom of the C. The logo has one motion: from 28 px up, Cal's eyes open in the C once per visit, then he blinks now and then. The coral dot never moves. With reduced motion the eyes are simply open.
        </p>
        <ReplayButton onClick={again} />
      </div>

      <section aria-label="The three cuts" className="grid gap-3 md:grid-cols-3">
        {([24, 32, 64] as const).map((h) => (
          <div key={h} className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-[0_0_0_1px_var(--border)]">
            <div className="text-label font-semibold text-ink">
              {CUT_NAME[logoCut(h)]} <span className="font-normal text-muted-foreground">· shown at {h} px</span>
            </div>
            <div className="flex min-h-[72px] items-center">
              <CaliberLogo height={h} replay={replay} />
            </div>
            <p className="text-label text-muted-foreground">
              {h === 24 ? "Footer, small files, favicon row. No ticks, no motion." : h === 32 ? "App header and sign-in. Ruler with 11 ticks; Cal's eyes open once on load." : "Landing hero, emails, social image. Finer ruler, 21 ticks spaced about one i-stem apart."}
            </p>
          </div>
        ))}
      </section>

      <section aria-label="Every size" className="grid gap-3 lg:grid-cols-2">
        {[false, true].map((dark) => (
          <div key={String(dark)} className={"flex flex-col gap-3 rounded-2xl p-4 " + (dark ? "bg-ink" : "bg-white shadow-[0_0_0_1px_var(--border)]")}>
            {SIZES.map((h) => (
              <div key={h} className="flex items-center gap-3">
                <span className={"w-16 shrink-0 text-label tabular-nums " + (dark ? "text-white/70" : "text-muted-foreground")}>
                  {h} px <span className="opacity-70">{logoCut(h)[0]!.toUpperCase()}</span>
                </span>
                <CaliberLogo height={h} tone={dark ? "dark" : "light"} replay={replay} />
              </div>
            ))}
          </div>
        ))}
      </section>

      <section aria-label="Before and after" className="flex flex-col gap-4 rounded-2xl bg-white p-4 shadow-[0_0_0_1px_var(--border)]">
        {[32, 64].map((h) => (
          <div key={h} className="grid items-center gap-3 md:grid-cols-[88px_minmax(0,1fr)_minmax(0,1fr)]">
            <span className="text-label text-muted-foreground">{h} px</span>
            <div className="flex flex-col gap-1">
              <span className="text-label text-muted-foreground">Before</span>
              <BeforeLogo height={h} />
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-label text-muted-foreground">After</span>
              <CaliberLogo height={h} replay={replay} />
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
