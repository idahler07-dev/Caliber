"use client";
/* Small shared pieces of the Applications pages: the logo tile and the steps ring. */
import { CollegeLogo } from "@/components/ui/data";
import { cn } from "@/lib/utils";

/* A square seal saved in the middle of a wide empty canvas: crop the empty sides so it fills its tile. */
const PADDED_SEAL = /university of alabama$/i;

/* Every logo sits in the same tile, so wide marks, round seals and initials line up. */
export function LogoTile({ name, slug, size = 44, className }: { name: string; slug?: string; size?: 44 | 48 | 56; className?: string }) {
  const inner = { 44: 34, 48: 38, 56: 46 }[size];
  return (
    <span
      className={cn("grid shrink-0 place-items-center overflow-hidden rounded-[12px] border border-line-subtle bg-surface-2 has-[img]:bg-white", PADDED_SEAL.test(name) && "[&_img]:object-cover", className)}
      style={{ width: size, height: size }}
    >
      <CollegeLogo name={name} slug={slug} size={inner} />
    </span>
  );
}

/* The C, drawn from its top tip round the left: 280 degrees at radius 10 in a 24 box. */
const C = "M19.66 5.57A10 10 0 1 0 19.66 18.43";
const TICK = "M7.9 12.3l2.8 2.8 5.4-5.8";

/*
 * Same shape as CRing. This one keeps its path and moves the dash, so ticking a step
 * fills the ring from where it was instead of redrawing it.
 */
export function StepRing({ value, done = false, size = 32, title }: { value: number; done?: boolean; size?: number; title: string }) {
  const v = done ? 1 : Math.min(1, Math.max(0, value));
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label={title} className="shrink-0">
      <path d={C} stroke="var(--line)" strokeWidth={3} />
      <path
        d={C}
        pathLength={1}
        stroke="var(--ink)"
        strokeWidth={3}
        strokeDasharray="1 2"
        strokeDashoffset={1 - v}
        className="transition-[stroke-dashoffset,opacity] duration-(--t-slide) ease-(--ease-app)"
        style={{ opacity: v ? 1 : 0 }}
      />
      {done ? <path d={TICK} stroke="var(--ink)" strokeWidth={2.6} /> : null}
    </svg>
  );
}
