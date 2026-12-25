"use client";

import Link from "next/link";
import * as React from "react";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { CollegeLogo } from "@/components/ui/data";
import { ArrowDown, Plus } from "@/components/ui/icons";
import type { FitCategoryKind } from "@/components/ui/states";
import { useReducedMotion } from "@/components/ui/use-reduced-motion";
import { makeRidge, TrailArt } from "@/components/colleges/trail-art";
import { DURATION, EASE_EDITORIAL, SPRING_TACTILE } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type TrailStop = { slug: string; name: string; category: FitCategoryKind | null; admitRate: number | null };

/* Left to right is easiest to hardest: the meadow, the hills, the summit. */
const ZONES = [
  { key: "SAFETY", label: "Safety", tone: "bg-ok-dot", one: "Safety" },
  { key: "MATCH", label: "Match", tone: "bg-warn-dot", one: "Match" },
  { key: "REACH", label: "Reach", tone: "bg-bad-dot", one: "Reach" },
] as const;

const percent = (rate: number) => `${rate < 0.1 ? Number((rate * 100).toFixed(1)) : Math.round(rate * 100)}%`;

/** The student's colleges as flags on a mountain trail. Point at one, or tap it, to meet it. */
export function CollegeTrail({
  stops,
  active = null,
  onActive,
  children,
}: {
  stops: TrailStop[];
  active?: string | null;
  onActive?: (slug: string | null) => void;
  /** Words in the sky before the first college is added. */
  children?: React.ReactNode;
}) {
  const box = React.useRef<HTMLElement>(null);
  const [width, setWidth] = React.useState(0);
  const [zone, setZone] = React.useState<string | null>(null);
  const reduced = useReducedMotion();

  React.useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    setWidth(el.clientWidth);
    const seen = new ResizeObserver(() => setWidth(el.clientWidth));
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  /* The layers drift apart a few pixels as the pointer crosses the scene. */
  const pointer = useMotionValue(0);
  const drift = useSpring(pointer, { stiffness: 60, damping: 18, mass: 0.8 });
  const back = useTransform(drift, (v) => v * -5);
  const mid = useTransform(drift, (v) => v * -10);
  const front = useTransform(drift, (v) => v * 9);

  const narrow = width < 600;
  const height = children ? (narrow ? 470 : 400) : narrow ? 330 : 348;
  const ridge = React.useMemo(() => makeRidge(width || 1024, height), [width, height]);

  /* Every zone keeps room for its name; the rest of the trail is shared out by how many colleges stand in it. */
  const zones = ZONES.map((z) => ({ ...z, stops: stops.filter((s) => s.category === z.key).sort((a, b) => (b.admitRate ?? 0) - (a.admitRate ?? 0)) }));
  const from = narrow ? 0.04 : 0.045;
  const span = narrow ? 0.96 - from : 0.95 - from;
  const least = narrow ? 0.22 : 0.25;
  const total = stops.filter((s) => s.category).length;
  const share = zones.map((z) => least + (1 - least * 3) * (total ? z.stops.length / total : 1 / 3));
  const placed = zones.map((z, i) => {
    const start = from + span * share.slice(0, i).reduce((a, b) => a + b, 0);
    return { ...z, start, size: span * share[i] };
  });

  /* A long list never crowds the trail: a zone plants the flags it has room for, first in the student's order, and one "+5" flag stands for the rest. */
  const room = narrow ? 23 : 42;
  const planted = placed.map((z) => {
    const fits = Math.max(2, Math.floor((z.size * width) / room));
    const first = new Set(stops.filter((s) => s.category === z.key).slice(0, z.stops.length > fits ? fits - 1 : fits).map((s) => s.slug));
    const kept = z.stops.filter((s) => first.has(s.slug));
    return { ...z, kept, rest: z.stops.length - kept.length, slots: kept.length + (kept.length < z.stops.length ? 1 : 0) };
  });

  const gap = Math.min(...planted.map((z) => (z.size * width) / Math.max(1, z.slots)));
  const tile = Math.round(Math.min(narrow ? 38 : 48, Math.max(narrow ? 28 : 34, gap - 8)));
  const levels = gap < tile + 3 ? 2 : 1;
  const plant = (z: (typeof planted)[number], slot: number) => {
    const x = (z.start + (z.size * (slot + 0.5)) / z.slots) * width - tile / 2;
    return { x, y: ridge.y(x) + 4, pole: tile + (narrow ? 18 : 24) + (slot % levels) * (tile + 6) };
  };
  /* the "+5" flag stands first, so the summit always belongs to a college */
  const flags = planted.flatMap((z) => z.kept.map((stop, i) => ({ stop, zone: z, ...plant(z, i + (z.rest ? 1 : 0)) })));
  const extras = planted.filter((z) => z.rest).map((z) => ({ zone: z, ...plant(z, 0) }));
  const shown = flags.find((f) => f.stop.slug === active);
  const missing = zones.filter((z) => !z.stops.length);

  const goTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });

  return (
    <section
      ref={box}
      aria-label="Your colleges, easiest to hardest"
      onPointerMove={(e) => {
        if (reduced || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        pointer.set(((e.clientX - r.left) / r.width) * 2 - 1);
      }}
      onPointerLeave={() => pointer.set(0)}
      onClick={(e) => (e.target as Element).closest("button, a") || onActive?.(null)}
      className={cn("trail relative isolate overflow-hidden bg-[#e9ece2]", children ? "h-[400px] max-[648px]:h-[470px]" : "h-[348px] max-[648px]:h-[330px]")}
      style={width ? { height } : undefined}
    >
      {width ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: DURATION.ui }} className="absolute inset-0 -z-10">
          <TrailArt ridge={ridge} back={back} mid={mid} front={front} />
        </motion.div>
      ) : null}

      {/* the sky: how the list stands, or the college being pointed at */}
      {children ? (
        <div className="absolute top-6 left-6 w-[400px] max-w-[calc(100%-48px)] md:top-8 md:left-8">{children}</div>
      ) : (
        <div className="absolute top-5 left-5 w-[420px] max-w-[calc(100%-40px)] md:top-6 md:left-6">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={shown?.stop.slug ?? "all"} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: DURATION.micro, ease: EASE_EDITORIAL }}>
              <p className="text-[20px] leading-7 font-semibold tracking-[-0.015em] text-balance text-ink md:text-[28px] md:leading-9 md:tracking-[-0.02em]">
                {shown ? shown.stop.name : `${total} ${total === 1 ? "college" : "colleges"} on your climb`}
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-[14px] leading-6 text-ink-2 tabular-nums md:text-[16px]">
                {shown ? (
                  <>
                    <span aria-hidden="true" className={cn("size-2 rounded-full", shown.zone.tone)} />
                    {shown.zone.one}
                    {shown.stop.admitRate != null ? ` · ${percent(shown.stop.admitRate)} accepted` : ""}
                    <ArrowDown className="size-4 text-ink-muted" aria-hidden="true" />
                  </>
                ) : missing.length ? (
                  `Add a ${missing.map((z) => z.one).join(" and a ")} to balance it.`
                ) : (
                  "A mix of all three."
                )}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      )}

      {width
        ? placed.map((z) => {
            if (z.stops.length) return null;
            const x = (z.start + z.size / 2) * width - tile / 2;
            const y = ridge.y(x) + 4;
            return (
              <Link
                key={z.key}
                href="/colleges/explore"
                aria-label={`Add a ${z.one}`}
                className="group absolute top-0 left-0 rounded-[10px]"
                style={{ transform: `translate(${x}px, ${y - tile - 24}px)`, width: tile + 4, height: tile + 24 }}
              >
                <Pole />
                <span className="absolute top-0 left-[3px] grid place-items-center rounded-r-[10px] rounded-l-[3px] border-2 border-dashed border-white bg-white/45 text-ink transition-colors duration-200 group-hover:bg-white" style={{ width: tile, height: tile }}>
                  <Plus className="size-5" aria-hidden="true" />
                </span>
              </Link>
            );
          })
        : null}

      {width
        ? extras.map(({ zone: z, x, y, pole }) => (
            <button
              key={z.key}
              type="button"
              aria-label={`${z.rest} more in ${z.label}, see them in the list`}
              onPointerEnter={(e) => e.pointerType === "mouse" && setZone(z.key)}
              onPointerLeave={() => setZone(null)}
              onClick={() => goTo(`college-${stops.find((s) => s.category === z.key)?.slug}`)}
              className="group absolute top-0 left-0 cursor-pointer rounded-[10px] transition-opacity duration-200"
              style={{ width: tile + 4, height: pole, transform: `translate(${x}px, ${y - pole}px)`, opacity: (zone && zone !== z.key) || active ? 0.55 : 1 }}
            >
              <Pole />
              <span
                className={cn("absolute top-0 left-[3px] grid origin-left place-items-center rounded-r-[10px] rounded-l-[3px] font-semibold text-white tabular-nums shadow-[0_6px_14px_-4px_rgb(15_51_47/.45)] transition-transform duration-200 group-hover:scale-110", narrow ? "text-[13px]" : "text-[16px]", z.tone)}
                style={{ width: tile, height: tile }}
              >
                +{z.rest}
              </span>
            </button>
          ))
        : null}

      <AnimatePresence>
        {width
          ? flags.map(({ stop, zone: z, x, y, pole }, i) => {
              const on = stop.slug === active;
              const quiet = zone ? zone !== z.key : active != null && !on;
              return (
                <motion.button
                  key={stop.slug}
                  type="button"
                  aria-label={`${stop.name}, ${z.one}${stop.admitRate != null ? `, ${percent(stop.admitRate)} accepted` : ""}`}
                  onPointerEnter={(e) => e.pointerType === "mouse" && onActive?.(stop.slug)}
                  onPointerLeave={(e) => e.pointerType === "mouse" && onActive?.(null)}
                  onFocus={(e) => e.currentTarget.matches(":focus-visible") && onActive?.(stop.slug)}
                  /* the first tap on a phone shows the college, the next one goes to its row */
                  onClick={() => (on ? goTo(`college-${stop.slug}`) : onActive?.(stop.slug))}
                  className="absolute top-0 left-0 cursor-pointer rounded-[10px]"
                  style={{ width: tile + 4, height: pole, zIndex: on ? 2 : 1 }}
                  initial={{ x, y: y - pole, opacity: 0 }}
                  animate={{ x, y: y - pole, opacity: quiet ? 0.55 : 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ default: { duration: DURATION.structural, ease: EASE_EDITORIAL }, opacity: { duration: DURATION.ui, delay: active || zone ? 0 : i * 0.07 } }}
                >
                  <motion.span className="absolute inset-0 origin-bottom" initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.35, delay: 0.1 + i * 0.07, ease: EASE_EDITORIAL }}>
                    <Pole />
                  </motion.span>
                  <motion.span
                    className="absolute top-0 left-[3px] block origin-left"
                    style={{ width: tile, height: tile }}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1, scale: on ? 1.16 : 1 }}
                    transition={{ scale: SPRING_TACTILE, scaleX: { duration: 0.4, delay: 0.32 + i * 0.07, ease: EASE_EDITORIAL } }}
                  >
                    <span
                      className={cn("trail-flag relative block size-full overflow-hidden rounded-r-[10px] rounded-l-[3px] bg-white shadow-[0_6px_14px_-4px_rgb(15_51_47/.45)]", on && "trail-flag-on")}
                      style={{ animationDelay: `${-(i % 5) * 0.9}s` }}
                    >
                      <CollegeLogo name={stop.name} slug={stop.slug} size={tile} />
                      <span aria-hidden="true" className={cn("absolute inset-x-0 bottom-0 h-1", z.tone)} />
                    </span>
                  </motion.span>
                </motion.button>
              );
            })
          : null}
      </AnimatePresence>

      {/* the ground carries the three names */}
      {width
        ? placed.map((z) => {
            const words = (
              <>
                <span aria-hidden="true" className={cn("size-2 rounded-full", z.tone)} />
                {z.label}
                {children ? null : <span className="text-white/75 tabular-nums">{z.stops.length}</span>}
              </>
            );
            const at = { left: (z.start + z.size / 2) * width };
            const look = "absolute bottom-0 flex h-11 -translate-x-1/2 items-center gap-2 rounded-full px-1 text-[14px] md:px-3 leading-5 font-semibold text-white";
            return z.stops.length ? (
              <button
                key={z.key}
                type="button"
                aria-label={`Go to ${z.label}, ${z.stops.length}`}
                onPointerEnter={(e) => e.pointerType === "mouse" && setZone(z.key)}
                onPointerLeave={() => setZone(null)}
                onClick={() => goTo(`college-${z.stops[0].slug}`)}
                className={cn(look, "cursor-pointer underline-offset-4 hover:underline")}
                style={at}
              >
                {words}
              </button>
            ) : (
              <span key={z.key} className={look} style={at}>
                {words}
              </span>
            );
          })
        : null}
    </section>
  );
}

function Pole() {
  return (
    <>
      <span aria-hidden="true" className="absolute bottom-0 left-0 h-[5px] w-3 -translate-x-1 rounded-full bg-[#0f332f]/35" />
      <span aria-hidden="true" className="absolute -top-1 bottom-0.5 left-0 w-[3px] rounded-full bg-gradient-to-r from-[#fff8ee] to-[#b98a5f]" />
    </>
  );
}
