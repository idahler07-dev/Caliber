"use client";
/*
 * Home's hero card (Home round 2, after OnePrep's banner and 1609's Plusy bubble):
 * the next steps on the left, Cal on the right on his own warm stage with one
 * line in a speech bubble. He waves once when the page opens, then idles and
 * follows the pointer. Never more than one Cal on the page.
 */
import * as React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check } from "@/components/ui/icons";
import { CalStage, useCalStage } from "@/components/ui/cal-stage";
import { cn } from "@/lib/utils";

type Step = { id: string; title: string; href: string; done: boolean; minutes?: number };
const EASE = [0.16, 1, 0.3, 1] as const;

export function HomeHero({ title, steps, cta, say }: { title: string; steps: Step[]; cta: { label: string; href: string }; say: string }) {
  const cal = useCalStage(132);
  const reduced = useReducedMotion();
  const waveRef = React.useRef(cal.wave);
  waveRef.current = cal.wave;
  React.useEffect(() => {
    const t = window.setTimeout(() => void waveRef.current(-1), 900);
    return () => window.clearTimeout(t);
  }, []);
  const next = steps.find((s) => !s.done)?.id;

  return (
    <section
      aria-label="Next steps"
      className="relative overflow-hidden rounded-[20px] border border-brand-tint-line bg-[linear-gradient(115deg,#fff_0%,#fff_44%,var(--color-brand-tint)_100%)]"
    >
      <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_340px]">
        <div className="relative z-10 p-7 max-sm:p-5">
          <h2 className="text-[22px] leading-[30px] font-semibold tracking-[-0.015em] text-balance text-ink max-sm:text-[19px] max-sm:leading-7">{title}</h2>
          <ul className="mt-4 flex flex-col gap-2.5">
            {steps.map((s, i) => (
              <motion.li
                key={s.id}
                initial={reduced ? false : { opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.35, ease: EASE, delay: 0.15 + i * 0.06 }}
              >
                <Link href={s.href} className="group flex items-center gap-3 text-[15px] leading-6 no-underline">
                  {s.done ? (
                    <span className="grid size-5 shrink-0 place-items-center rounded-full bg-ok text-white">
                      <Check className="size-3" aria-hidden="true" />
                    </span>
                  ) : (
                    <span aria-hidden="true" className={cn("grid size-5 shrink-0 place-items-center rounded-full border-[1.5px] bg-surface", s.id === next ? "border-brand" : "border-line-strong")}>
                      {s.id === next ? <span className="size-2 rounded-full bg-brand" /> : null}
                    </span>
                  )}
                  <span className={cn("min-w-0 flex-1", s.done ? "text-ink-muted line-through decoration-line-strong" : s.id === next ? "font-medium text-ink group-hover:underline group-hover:underline-offset-4" : "text-ink-2 group-hover:text-ink")}>
                    {s.title}
                  </span>
                  {!s.done && s.minutes ? <span className="num shrink-0 text-[13px] text-ink-muted">{s.minutes} min</span> : null}
                  <span className="sr-only">{s.done ? "Done" : s.id === next ? "Next" : ""}</span>
                </Link>
              </motion.li>
            ))}
          </ul>
          <Link
            href={cta.href}
            className="group mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-brand-deep px-5 text-[15px] font-semibold text-white no-underline shadow-[0_1px_0_rgba(255,255,255,0.25)_inset,0_6px_16px_-8px_rgba(234,88,12,0.7)] transition-colors hover:bg-[#9a3412]"
          >
            {cta.label}
            <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Cal's stage: warm light, a soft floor, one line from him */}
        <div className="relative flex min-h-[272px] items-end justify-center pb-6 max-md:min-h-0 max-md:flex-row-reverse max-md:items-center max-md:justify-end max-md:gap-1 max-md:border-t max-md:border-brand-tint-line max-md:py-3 max-md:pr-5 max-md:pl-1">
          <span aria-hidden="true" className="absolute top-1/2 left-1/2 size-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,163,102,0.35),rgba(253,241,232,0)_70%)]" />
          <span aria-hidden="true" className="absolute bottom-6 left-1/2 h-6 w-[200px] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(168,67,0,0.14),transparent)]" />
          <motion.p
            className="relative z-10 min-w-0 flex-1 rounded-[14px] border border-line bg-surface px-3.5 py-2.5 text-[14px] leading-5 text-ink shadow-[0_8px_20px_-12px_rgba(17,17,17,0.25)] after:absolute after:size-3 after:border-r after:border-b after:border-line after:bg-surface max-md:after:top-1/2 max-md:after:-left-[7px] max-md:after:-translate-y-1/2 max-md:after:rotate-[135deg] md:absolute md:top-6 md:right-6 md:left-6 md:mx-auto md:max-w-[260px] md:flex-none md:after:-bottom-[7px] md:after:left-1/2 md:after:-translate-x-1/2 md:after:rotate-45"
            initial={reduced ? false : { opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.35, ease: EASE, delay: 0.6 }}
          >
            {say}
          </motion.p>
          <div className="relative shrink-0 max-md:-my-6 max-md:-mr-4 max-md:-ml-2 max-md:scale-[0.62]">
            <CalStage stage={cal} title="Cal" />
          </div>
        </div>
      </div>
    </section>
  );
}
