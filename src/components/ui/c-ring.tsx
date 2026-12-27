"use client";
/*
 * C-ring: Caliber's one brand shape, for progress, mastery and loading.
 * - Not started: grey track only.
 * - In progress: graphite draws in clockwise and the % counts up when it scrolls into view.
 * - Mastered (done): full ring, then the check draws itself.
 * Sizes used in the kit: 16, 24, 32, 40, 56, 72.
 */
import * as React from "react";
import { cn } from "@/lib/utils";

const pt = (r: number, deg: number): [number, number] => {
  const a = (deg * Math.PI) / 180;
  return [12 + r * Math.cos(a), 12 + r * Math.sin(a)];
};
const arc = (r: number, from: number, to: number) => {
  const [x1, y1] = pt(r, from);
  const [x2, y2] = pt(r, to);
  return `M${x1.toFixed(2)} ${y1.toFixed(2)}A${r} ${r} 0 ${+(to - from > 180)} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
};
/* The fill starts at the C's top tip and runs round the left, the way the letter is written. */
const arcBack = (r: number, from: number, to: number) => {
  const [x1, y1] = pt(r, from);
  const [x2, y2] = pt(r, to);
  return `M${x1.toFixed(2)} ${y1.toFixed(2)}A${r} ${r} 0 ${+(from - to > 180)} 0 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
};

export function CRing({
  value = 0,
  size = 40,
  done = false,
  label = false,
  title,
  className,
}: {
  value?: number; // 0..1
  size?: number;
  done?: boolean;
  label?: boolean; // show % inside
  title?: string; // e.g. "62% mastered"; without it the ring is decorative
  className?: string;
}) {
  const sw = size >= 32 ? 3.6 : 4.2;
  const r = 12 - sw / 2;
  const ref = React.useRef<SVGSVGElement>(null);
  const [pct, setPct] = React.useState(label ? 0 : Math.round(value * 100));

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!window.matchMedia || matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      setPct(Math.round(value * 100));
      return;
    }
    let raf = 0;
    let alive = true;
    el.classList.remove("in");
    el.classList.add("arm");
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e?.isIntersecting) return;
        io.disconnect();
        raf = requestAnimationFrame(() => {
          if (!alive) return;
          el.classList.add("in");
          const target = Math.round(value * 100);
          const start = performance.now();
          const tick = (t: number) => {
            if (!alive) return;
            const k = Math.min(1, (t - start) / 1000);
            setPct(Math.round(target * (1 - (1 - k) ** 3)));
            if (k < 1) raf = requestAnimationFrame(tick);
          };
          raf = requestAnimationFrame(tick);
        });
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [value]);

  const v = done ? 1 : value;
  return (
    <svg ref={ref} width={size} height={size} viewBox="0 0 24 24" role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true} className={cn("overflow-visible text-ink", className)}>
      <path d={arc(r, 40, 320)} fill="none" stroke="var(--track)" strokeWidth={sw} strokeLinecap="round" />
      {v > 0 && <path className="draw" pathLength={1} d={arcBack(r, 320, 320 - 280 * Math.max(v, 0.02))} fill="none" stroke="var(--cal-strong)" strokeWidth={sw} strokeLinecap="round" />}
      {done && (
        <path className="draw late" pathLength={1} d="M8 12.4l2.7 2.7 5.3-5.6" fill="none" stroke="var(--cal-strong)" strokeWidth={size >= 40 ? 2.6 : 3} strokeLinecap="round" strokeLinejoin="round" />
      )}
      {!done && label && (
        <text x="12" y="12" dy=".36em" textAnchor="middle" fontSize={size >= 48 ? 5.6 : 6.6} fontWeight={800} letterSpacing="-.25" fill="currentColor">
          {pct}%
        </text>
      )}
    </svg>
  );
}

/* Loading: the C grows, shrinks and turns. Inherits text colour (use text-cal on its own). */
export function Spinner({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("csp size-[17px]", className)}>
      <circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
