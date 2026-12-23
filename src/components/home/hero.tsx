"use client";
import * as React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check } from "@/components/ui/icons";
import { CalStage, useCalStage } from "@/components/ui/cal-stage";
import { RouteArt } from "./route-art";
import { cn } from "@/lib/utils";

type Step = { id: string; title: string; href: string; done: boolean; minutes?: number };
const EASE = [0.16, 1, 0.3, 1] as const;

export function HomeHero({ title, steps, cta, say }: { title: string; steps: Step[]; cta: { label: string; href: string }; say: string }) {
  const cal = useCalStage(88);
  const reduced = useReducedMotion();
  const [expanded, setExpanded] = React.useState(false);
  const current = steps.find((s) => !s.done);
  const next = current?.id;

  return (
    <section
      aria-label="Next steps"
      className="relative overflow-hidden rounded-[20px] border border-line bg-surface"
    >
      <div className="@container">
        <div className="relative isolate flow-root bg-linear-to-br from-[#18191b] to-[#303237] text-white">
          <div className="absolute right-0 bottom-0 aspect-[500/220] w-full max-w-[470px] @min-[580px]:w-[52%] @min-[580px]:max-w-none">
            <RouteArt />
            <button type="button" aria-label="Say hello to Cal" className="absolute bottom-[14%] left-[24%] -translate-x-1/2 origin-bottom scale-[0.64] focus-visible:outline-2 rounded-full @min-[780px]:scale-100" onClick={() => void cal.play("wiggle")}>
              <CalStage stage={cal} title="Cal" place="home" />
            </button>
          </div>
          <div className="relative mb-[clamp(104px,37cqw,200px)] w-full p-4 pb-0 @min-[580px]:mb-0 @min-[580px]:w-[49%] @min-[580px]:p-6 @min-[820px]:p-8">
            {current && <p className="mb-2 text-[13px] font-medium text-[#c3c6ce]">{title}{current.minutes ? ` · ${current.minutes} min` : ""}</p>}
            <h2 className="text-[24px] leading-tight font-semibold tracking-tight text-balance text-white @min-[820px]:text-[28px]">{current?.title ?? title}</h2>
            <p className="mt-2 max-w-[37ch] text-[15px] leading-[22px] text-[#e1e3e7]">{say}</p>
            <div className="mt-3 @min-[580px]:mt-5 flex flex-wrap items-center gap-x-4" onPointerEnter={e => cal.lookAt(e.currentTarget)} onPointerLeave={() => cal.lookAt(null)}>
                <Link
                  href={cta.href}
                  className="group inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-[15px] font-semibold text-[#18191b] no-underline transition-colors hover:bg-[#ffd8bc]"
                >
                  {cta.label}
                  <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
                {steps.length > 1 && <button aria-expanded={expanded} className="min-h-11 text-sm font-medium text-white hover:underline" onClick={() => {
                  setExpanded(!expanded);
                  void cal.play(expanded ? "nod" : "wiggle");
                }}>{expanded ? "Show less" : "All steps"}</button>}
            </div>
          </div>
        </div>
        {expanded && (
          <ul className="grid gap-x-8 gap-y-3 border-t border-line p-5 @min-[680px]:grid-cols-2">
            {steps.map((s, i) => (
              <motion.li
                key={s.id}
                onFocus={(e) => e.target.matches(":focus-visible") && cal.lookAt(e.currentTarget)}
                onBlur={() => cal.lookAt(null)}
                onPointerEnter={(e) => cal.lookAt(e.currentTarget)}
                onPointerLeave={() => cal.lookAt(null)}
                initial={reduced ? false : { x: -6 }}
                animate={{ x: 0 }}
                transition={{ duration: 0.35, ease: EASE, delay: 0.15 + i * 0.06 }}
              >
                <Link href={s.href} className="group flex min-h-11 items-center gap-3 text-[15px] leading-6 no-underline">
                  {s.done ? (
                    <span className="grid size-5 shrink-0 place-items-center rounded-full bg-ok-ink text-white">
                      <Check className="size-3" aria-hidden="true" />
                    </span>
                  ) : (
                    <span aria-hidden="true" className={cn("grid size-5 shrink-0 place-items-center rounded-full border-[1.5px] bg-surface", s.id === next ? "border-brand" : "border-line-strong")}>
                      {s.id === next ? <span className="size-2 rounded-full bg-brand" /> : null}
                    </span>
                  )}
                  <span className={cn("min-w-0 flex-1", s.done ? "text-ink-muted" : s.id === next ? "font-medium text-ink group-hover:underline group-hover:underline-offset-4" : "text-ink-2 group-hover:text-ink")}>
                    {s.title}
                  </span>
                  {!s.done && s.minutes ? <span className="num shrink-0 text-[13px] text-ink-muted">{s.minutes} min</span> : null}
                  <span className="sr-only">{s.done ? "Done" : s.id === next ? "Next" : ""}</span>
                </Link>
              </motion.li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
