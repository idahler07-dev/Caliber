import * as React from "react";
import { animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import { BRAND, CAL_EYES, LOGO_VIEWBOX, MARK_VIEWBOX, appIconInner, logoCut, logoInner, markInner, type LogoTone } from "@/lib/caliber-brand";
import { cn } from "@/lib/utils";

/*
 * The markup comes from caliber-brand.ts (static artwork, no user input),
 * shared with the icon generator (brand/make-brand.mjs) so the app and the
 * files match. The full logo has three cuts by rendered height (see
 * logoCut): small is plain, medium adds a ruler with 11 ticks, large a finer one
 * with 21. The i-dot is the plain coral dot and never moves; Cal's eyes, only in
 * the C, are the logo's one motion.
 */

type Props = { className?: string; title?: string; tone?: LogoTone };

function useSvgId() {
  return React.useId().replace(/[^a-zA-Z0-9-]/g, "");
}

const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

function Svg({ viewBox, className, title, html }: { viewBox: string; className?: string; title?: string; html: string }) {
  return (
    <svg
      viewBox={viewBox}
      className={cn("shrink-0", className)}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/** Cal: the cyan C with ink eyes. */
export function CaliberMark({ className, title, tone = "light" }: Props) {
  const id = useSvgId();
  return <Svg viewBox={MARK_VIEWBOX} className={cn("h-8 w-auto", className)} title={title} html={markInner(tone, id)} />;
}

/* Cal opens his eyes once per visit (the first logo big enough to show it), never with reduced motion. */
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

/**
 * Full logo: Cal + "caliber" with the coral i-dot.
 * Pass `height` (px) where you can: it picks the cut on the server too. Without
 * it the logo measures itself (set its height with a class, as before).
 * The one motion: on the medium and large cuts, Cal's eyes open once per visit,
 * then he blinks now and then. `motion={false}` keeps it still; `replay` changes
 * replay the eyes opening (kit only).
 */
export function CaliberLogo({ className, title = "Caliber", tone = "light", height, motion: moves = true, replay = 0 }: Props & { height?: number; motion?: boolean; replay?: number }) {
  const id = useSvgId();
  const ref = React.useRef<SVGSVGElement>(null);
  const [measured, setMeasured] = React.useState(0);
  useIsoLayoutEffect(() => {
    if (height || !ref.current) return;
    const el = ref.current;
    const read = () => setMeasured(Math.round(el.getBoundingClientRect().height));
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [height]);
  const px = height ?? measured;
  const cut = logoCut(px);
  const html = React.useMemo(() => logoInner(tone, id, px, { eyes: false }), [tone, id, px]);
  return (
    <svg
      ref={ref}
      viewBox={LOGO_VIEWBOX}
      className={cn("h-7 w-auto shrink-0", className)}
      style={height ? { height } : undefined}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <g dangerouslySetInnerHTML={{ __html: html }} />
      <CalEyes tone={tone} moves={moves && px > 0 && cut !== "small"} replay={replay} />
    </svg>
  );
}

/*
 * Cal's eyes in the C. Opening: shut for a beat, then a quick open that
 * slightly overshoots and settles (about 0.45 s in all). Afterwards a blink
 * every 5 to 9 s while the tab is visible. Shut = 15% of the eye's height, a
 * soft line rather than nothing, so the face never looks empty.
 */
export const EYES_SHUT = 0.15;
function CalEyes({ tone, moves, replay }: { tone: LogoTone; moves: boolean; replay: number }) {
  const still = useReducedMotion();
  const open = useMotionValue(1);
  const live = moves && !still;
  const [intro, setIntro] = React.useState(false);
  useIsoLayoutEffect(() => {
    if (!live || !(replay > 0 || claimIntro())) return;
    open.set(EYES_SHUT); // shut before the first paint, so they never flash open
    setIntro(true);
  }, [live, replay]);
  React.useEffect(() => {
    if (!intro) return;
    let on = true;
    const run = async () => {
      await new Promise((r) => setTimeout(r, 320)); // a beat with eyes shut, after the page settles
      if (!on) return;
      await animate(open, 1.06, { duration: 0.16, ease: [0.2, 0.8, 0.3, 1] }); // quick open, a hair past round
      if (!on) return;
      await animate(open, 1, { duration: 0.14, ease: "easeOut" });
      setIntro(false);
    };
    run();
    return () => {
      on = false;
      open.set(1);
    };
  }, [intro]);
  React.useEffect(() => {
    if (!live || intro) return;
    let t = 0;
    const loop = () => {
      t = window.setTimeout(async () => {
        if (!document.hidden) await animate(open, [1, EYES_SHUT, 1], { duration: 0.2, times: [0, 0.4, 1], ease: ["easeIn", "easeOut"] });
        loop();
      }, 5000 + Math.random() * 4000);
    };
    loop();
    return () => clearTimeout(t);
  }, [live, intro]);
  const fill = tone === "dark" ? BRAND.white : tone === "mono" ? "currentColor" : BRAND.ink;
  return (
    <g transform="translate(-25 -20)">
      {CAL_EYES.map((e, k) => (
        // each eye closes toward its own middle
        <motion.ellipse key={k} cx={e.cx} cy={e.cy} rx={e.rx} ry={e.ry} fill={fill} style={{ scaleY: open, transformBox: "fill-box", originY: 0.5 }} />
      ))}
    </g>
  );
}

/** The app icon tile (cyan squircle, white C). */
export function CaliberAppIcon({ className, title }: { className?: string; title?: string }) {
  const id = useSvgId();
  return <Svg viewBox="0 0 120 120" className={cn("size-10", className)} title={title} html={appIconInner(id)} />;
}
