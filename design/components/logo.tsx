import * as React from "react";
import { useId } from "react";
import { animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import { BRAND, C_EYES, LOGO_VIEWBOX, MARK_VIEWBOX, appIconInner, logoInner, markInner, type LogoTone } from "@/lib/caliber-brand";
import { cn } from "@/lib/utils";

/*
 * The markup comes from caliber-brand.ts (static artwork, no user input),
 * shared with the icon generator (brand/make-brand.mjs) so the app and the
 * files match.
 */

type Props = { className?: string; title?: string; tone?: LogoTone };

function useSvgId() {
  return useId().replace(/[^a-zA-Z0-9-]/g, "");
}

function Svg({ viewBox, className, title, html, style }: { viewBox: string; className?: string; title?: string; html: string; style?: React.CSSProperties }) {
  return (
    <svg
      viewBox={viewBox}
      className={cn("shrink-0", className)}
      style={style}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/** The mark: the logo's cyan c with Cal's eyes, on its own. */
export function CaliberMark({ className, title, tone = "light" }: Props) {
  const id = useSvgId();
  return <Svg viewBox={MARK_VIEWBOX} className={cn("h-8 w-auto", className)} title={title} html={markInner(tone, id)} />;
}

/* Cal's eyes appear once per visit (the first logo on the page), never with reduced motion. */
const INTRO_KEY = "caliber-logo-eyes";
let introduced = false;
function claimIntro() {
  if (introduced) return false;
  introduced = true;
  try {
    if (sessionStorage.getItem(INTRO_KEY)) return false;
    sessionStorage.setItem(INTRO_KEY, "1");
  } catch {
    /* storage blocked: once per page load is fine */
  }
  return true;
}

const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

/**
 * The logo: "caliber" in SemiBold, its c in cyan with Cal's eyes. Its box is
 * the word itself (ascender to baseline), so `h-5` (20 px) is the header size.
 * `height` (px) sets the height inline. The one motion: Cal's eyes pop in once
 * per visit and blink now and then (`motion={false}` keeps them still; `replay`
 * changes replay the pop, kit only).
 */
export function CaliberLogo({ className, title = "Caliber", tone = "light", height, motion: moves = true, replay = 0 }: Props & { height?: number; motion?: boolean; replay?: number }) {
  const html = React.useMemo(() => logoInner(tone, undefined, { eyes: false }), [tone]);
  return (
    <svg
      viewBox={LOGO_VIEWBOX}
      className={cn("h-5 w-auto shrink-0", className)}
      style={height ? { height } : undefined}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <g dangerouslySetInnerHTML={{ __html: html }} />
      <CalEyes tone={tone} moves={moves} replay={replay} />
    </svg>
  );
}

/*
 * Cal's eyes in the c. On first load they appear out of nothing: each scales
 * from zero to a hair past full size and settles (about 0.3 s), the second
 * 70 ms after the first. Then a quick blink every 6 to 10 s while the tab is
 * visible. With reduced motion the eyes are simply there.
 */
function CalEyes({ tone, moves, replay }: { tone: LogoTone; moves: boolean; replay: number }) {
  const still = useReducedMotion();
  const pop = [useMotionValue(1), useMotionValue(1)] as const;
  const blink = useMotionValue(1);
  const live = moves && !still;
  const [intro, setIntro] = React.useState(false);
  useIsoLayoutEffect(() => {
    if (!live || !(replay > 0 || claimIntro())) return;
    pop.forEach((p) => p.set(0)); // hidden before the first paint, so they never flash
    setIntro(true);
  }, [live, replay]);
  React.useEffect(() => {
    if (!intro) return;
    let on = true;
    const one = async (p: (typeof pop)[number], wait: number) => {
      await new Promise((r) => setTimeout(r, wait));
      if (!on) return;
      await animate(p, 1.12, { duration: 0.17, ease: [0.2, 0.9, 0.3, 1] }); // pop
      if (on) await animate(p, 1, { duration: 0.13, ease: "easeOut" }); // settle
    };
    Promise.all([one(pop[0], 380), one(pop[1], 450)]).then(() => on && setIntro(false));
    return () => {
      on = false;
      pop.forEach((p) => p.set(1));
    };
  }, [intro]);
  React.useEffect(() => {
    if (!live || intro) return;
    let t = 0;
    const loop = () => {
      t = window.setTimeout(async () => {
        if (!document.hidden) await animate(blink, [1, 0.1, 1], { duration: 0.2, times: [0, 0.4, 1], ease: ["easeIn", "easeOut"] });
        loop();
      }, 6000 + Math.random() * 4000);
    };
    loop();
    return () => clearTimeout(t);
  }, [live, intro]);
  const fill = tone === "dark" ? BRAND.white : tone === "mono" ? "currentColor" : BRAND.ink;
  return (
    <g>
      {C_EYES.map((e, k) => (
        // each eye grows from, and blinks toward, its own middle
        <motion.g key={k} style={{ scale: pop[k], transformBox: "fill-box", originX: 0.5, originY: 0.5 }}>
          <motion.ellipse cx={e.cx} cy={e.cy} rx={e.rx} ry={e.ry} fill={fill} style={{ scaleY: blink, transformBox: "fill-box", originY: 0.5 }} />
        </motion.g>
      ))}
    </g>
  );
}

/** The app icon tile (cyan squircle, white C). */
export function CaliberAppIcon({ className, title }: { className?: string; title?: string }) {
  const id = useSvgId();
  return <Svg viewBox="0 0 120 120" className={cn("size-10", className)} title={title} html={appIconInner(id)} />;
}
