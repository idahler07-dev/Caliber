import * as React from "react";
import { animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import { BRAND, C_EYES, LOGO_VIEWBOX, MARK_VIEWBOX, appIconInner, eyeGeom, eyeGrow, logoCut, logoInner, markInner, type LogoCut, type LogoTone } from "@/lib/caliber-brand";
import { cn } from "@/lib/utils";

/*
 * The markup comes from caliber-brand.ts (static artwork, no user input),
 * shared with the icon generator (brand/make-brand.mjs) so the app and the
 * files match. The full logo has three cuts by rendered height (see
 * logoCut). The logo is the word "caliber" with Cal's blue C as its first
 * letter. Small (under 28 px) shows the C without eyes; medium adds the eyes
 * and a ruler with 11 ticks; large a finer ruler with 21. The coral i-dot never moves; the eyes
 * appearing is the logo's one motion.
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

/** Cal: the cyan C with ink eyes, on its own. */
export function CaliberMark({ className, title, tone = "light" }: Props) {
  const id = useSvgId();
  return <Svg viewBox={MARK_VIEWBOX} className={cn("h-8 w-auto", className)} title={title} html={markInner(tone, id)} />;
}

/* Cal's eyes appear once per visit (the first logo big enough to show it), never with reduced motion. */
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
 * The one motion: on the medium and large cuts, Cal's eyes pop into the C once
 * per visit, then blink now and then. `motion={false}` keeps it still; `replay`
 * changes replay the eyes appearing (kit only).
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
      {cut !== "small" && <CalEyes tone={tone} cut={cut} moves={moves && px > 0} replay={replay} />}
    </svg>
  );
}

/*
 * Cal's eyes in the C of the word. On first load they appear out of nothing:
 * each pops from zero to a hair past full size and settles (about 0.3 s),
 * the second 70 ms after the first. Afterwards a blink every 5 to 9 s while
 * the tab is visible. None of it with reduced motion: the eyes are just there.
 */
function CalEyes({ tone, cut, moves, replay }: { tone: LogoTone; cut: LogoCut; moves: boolean; replay: number }) {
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
      await animate(p, 1.14, { duration: 0.17, ease: [0.2, 0.9, 0.3, 1] }); // pop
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
      }, 5000 + Math.random() * 4000);
    };
    loop();
    return () => clearTimeout(t);
  }, [live, intro]);
  const fill = tone === "dark" ? BRAND.white : tone === "mono" ? "currentColor" : BRAND.ink;
  return (
    <g>
      {C_EYES.map((e, k) => {
        const g = eyeGeom(e, eyeGrow(cut));
        return (
          // each eye grows from, and blinks toward, its own middle
          <motion.g key={k} style={{ scale: pop[k], transformBox: "fill-box", originX: 0.5, originY: 0.5 }}>
            <motion.ellipse cx={g.cx} cy={g.cy} rx={g.rx} ry={g.ry} fill={fill} style={{ scaleY: blink, transformBox: "fill-box", originY: 0.5 }} />
          </motion.g>
        );
      })}
    </g>
  );
}

/** The app icon tile (cyan squircle, white C). */
export function CaliberAppIcon({ className, title }: { className?: string; title?: string }) {
  const id = useSvgId();
  return <Svg viewBox="0 0 120 120" className={cn("size-10", className)} title={title} html={appIconInner(id)} />;
}
