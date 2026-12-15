/*
 * The logo (Dec 15): the word "caliber" with Cal's blue C, eyes and all, as
 * its first letter, ruler ticks under the word and the still coral i-dot, in
 * three cuts by size. Shows each cut, every size on light and dark,
 * and before and after. Everything here is the real CaliberLogo.
 */
import * as React from "react";
import { BRAND, CAL_C, CAL_EYES, LOGO_CUTS, WORDMARK, WORDMARK_DOT, logoCut } from "@/lib/caliber-brand";
import { CaliberLogo } from "../../components/logo";

const CUT_NAME = { small: "Small", medium: "Medium", large: "Large" } as const;
const SIZES = [16, 24, 28, 32, 40, 44, 56, 72, 96];

/** The logo as it shipped before this pass: the separate cyan C with eyes, then the word. */
function BeforeLogo({ height }: { height: number }) {
  const inner = `<g transform="translate(-25 -20)"><path d="${CAL_C}" fill="${BRAND.cyan}" fill-rule="evenodd"/>${CAL_EYES.map((e) => `<ellipse cx="${e.cx}" cy="${e.cy}" rx="${e.rx}" ry="${e.ry}" fill="${BRAND.ink}"/>`).join("")}<path d="${WORDMARK}" fill="${BRAND.ink}"/><path d="${WORDMARK_DOT}" fill="${BRAND.coral}"/></g>`;
  return <svg viewBox="0 0 343.47 80" height={height} width={(343.47 * height) / 80} role="img" aria-label="Caliber, before" className="block shrink-0" dangerouslySetInnerHTML={{ __html: inner }} />;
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
          The logo is the word, with Cal's blue C as its first letter: the C sits on the baseline, a touch taller than the other letters, with his two eyes in it. Three cuts by size: small (under {LOGO_CUTS.medium} px) shows the blue C without eyes; medium ({LOGO_CUTS.medium} to {LOGO_CUTS.large - 1} px) adds the eyes and a ruler with 11 ticks; large ({LOGO_CUTS.large} px and up) has a finer ruler with 21. The one motion: on first load the eyes pop into the C, then blink now and then. The coral dot never moves. With reduced motion the eyes are simply there.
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
              {h === 24 ? "Footer and small files: blue C, no eyes, no ticks." : h === 32 ? "App header and sign-in. Eyes a touch bigger so they read; ruler with 11 ticks." : "Landing hero, emails, social image. Finer ruler, 21 ticks about one i-stem apart."}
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
