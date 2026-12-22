"use client";
import * as React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check } from "@/components/ui/icons";
import { CalStage, useCalStage } from "@/components/ui/cal-stage";
import { cn } from "@/lib/utils";

type Step = { id: string; title: string; href: string; done: boolean; minutes?: number };
const EASE = [0.16, 1, 0.3, 1] as const;

export function HomeHero({ title, steps, cta, say }: { title: string; steps: Step[]; cta: { label: string; href: string }; say: string }) {
  const cal = useCalStage(68);
  const reduced = useReducedMotion();
  const [expanded, setExpanded] = React.useState(false);
  const current = steps.find((s) => !s.done);
  const next = current?.id;

  return (
    <section
      aria-label="Next steps"
      className="group/flight relative overflow-hidden rounded-[20px] bg-surface"
    >
      <div className="@container">
        <div className="relative isolate flex flex-wrap items-center gap-4 bg-linear-to-r from-[#e8f1ff] to-[#afcfff] p-5 @min-[620px]:p-7">
          <div aria-hidden="true" className="absolute inset-y-3 right-5 motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover/flight:translate-x-2 motion-safe:group-hover/flight:-translate-y-1 -z-10 hidden w-[36%] bg-[url(/scenes/flight.svg)] bg-contain bg-center bg-no-repeat @min-[620px]:block" />
          <div className="flex items-center gap-4 @min-[620px]:w-[61%]">
            <button type="button" aria-label="Say hello to Cal" className="shrink-0 rounded-full" onClick={() => void cal.play("wiggle")}>
              <CalStage stage={cal} title="Cal" place="home" />
            </button>
            <div className="min-w-0">
            {current && <p className="mb-2 text-[13px] font-medium text-ink-2">{title}{current.minutes ? ` · ${current.minutes} min` : ""}</p>}
            {steps.length > 1 && <div aria-hidden="true" className="mb-3 flex max-w-44 gap-1">
              {steps.map(s => <span key={s.id} className={cn("h-1 flex-1 rounded-full", s.done ? "bg-action" : s.id === next ? "ring-1 ring-inset ring-brand-deep" : "bg-[#b0c8e7]")} />)}
            </div>}
            <h2 className="text-[21px] leading-tight font-semibold tracking-tight text-balance text-ink @min-[820px]:text-[28px]">{current?.title ?? title}</h2>
            </div>
          </div>
          <div className="w-full @min-[620px]:w-[61%] @min-[620px]:pl-[84px]">
            <p className="max-w-[40ch] text-[15px] leading-[22px] text-ink-2">{say}</p>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1" onPointerEnter={e => cal.lookAt(e.currentTarget)} onPointerLeave={() => cal.lookAt(null)}>
                <Link
                  href={cta.href}
                  className="group inline-flex h-11 items-center gap-2 rounded-full bg-brand-deep px-5 text-[15px] font-semibold text-white no-underline transition-colors hover:bg-action"
                >
                  {cta.label === "Continue" ? ({gpa:"Add GPA",sat:"Set up SAT",english:"Add test details",activities:"Add activities",list:"Find colleges"} as Record<string,string>)[current?.id ?? ""] ?? "Open profile" : cta.label}
                  <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
                {steps.length > 1 && <button aria-expanded={expanded} className="min-h-11 text-sm font-medium text-ink hover:underline" onClick={() => {
                  setExpanded(!expanded);
                  void cal.play(expanded ? "nod" : "wiggle");
                }}>{expanded ? "Show less" : "All steps"}</button>}
              <span aria-hidden="true" className="ml-auto hidden h-12 w-24 bg-[url(/scenes/flight.svg)] bg-contain bg-center bg-no-repeat @min-[380px]:block @min-[620px]:hidden" />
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
                <Link href={s.href} className="group flex items-center gap-3 text-[15px] leading-6 no-underline">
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
