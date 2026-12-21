"use client";
import * as React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { useReducedMotion } from "@/components/ui/use-reduced-motion";
import { ArrowRight, Check } from "@/components/ui/icons";
import { CalStage, useCalStage } from "@/components/ui/cal-stage";
import { cn } from "@/lib/utils";

type Step = { id: string; title: string; href: string; done: boolean; minutes?: number };
const EASE = [0.16, 1, 0.3, 1] as const;

export function HomeHero({ title, steps, cta, say }: { title: string; steps: Step[]; cta: { label: string; href: string }; say: string }) {
  const cal = useCalStage(94);
  const reduced = useReducedMotion();
  const [expanded, setExpanded] = React.useState(false);
  const next = steps.find((s) => !s.done)?.id;

  return (
    <section
      aria-label="Next steps"
      className="relative overflow-hidden rounded-[20px] border border-line bg-surface"
    >
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_38%]">
        <div className="relative z-10 p-7 max-sm:p-4">
          <h2 className="text-[22px] leading-[30px] font-semibold tracking-[-0.015em] text-balance text-ink max-sm:text-[19px] max-sm:leading-7">{title}</h2>
          <ul className="mt-4 flex flex-col gap-2.5">
            {steps.map((s, i) => (
              <motion.li
                key={s.id}
                className={!expanded && s.id !== (next ?? steps[0]?.id) ? "max-lg:hidden" : ""}
                onFocus={(e) => e.target.matches(":focus-visible") && cal.lookAt(e.currentTarget)}
                onBlur={() => cal.lookAt(null)}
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
          <Link
            href={cta.href}
            className="group mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-brand-deep px-5 text-[15px] font-semibold text-white no-underline transition-colors hover:bg-[#9a3412]"
          >
            {cta.label}
            <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
          {steps.length > 1 && <button aria-expanded={expanded} className="ml-3 min-h-11 text-sm font-medium text-ink-2 hover:underline lg:hidden" onClick={() => {
            setExpanded(!expanded);
            void cal.play("nod");
          }}>{expanded ? "Show less" : "All steps"}</button>}
        </div>
        <div className="relative isolate flex items-center justify-center gap-3 px-4 py-4 max-lg:border-t max-lg:border-line-subtle lg:flex-col-reverse lg:gap-8 lg:py-8">
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[url('/campus.webp')] bg-size-[auto_55%] bg-bottom-right bg-no-repeat opacity-90 [mask-image:linear-gradient(to_right,transparent,black_22%)] max-lg:hidden" />
          <button type="button" aria-label="Say hello to Cal" className="grid shrink-0 cursor-pointer rounded-full" onClick={() => void cal.play("greet")}>
            <CalStage stage={cal} title="Cal" place="home" />
          </button>
          <p className="max-w-64 text-sm leading-5 text-ink lg:rounded-2xl lg:border lg:border-line lg:bg-surface lg:px-4 lg:py-3 lg:text-center">{say}</p>
        </div>
      </div>
    </section>
  );
}
