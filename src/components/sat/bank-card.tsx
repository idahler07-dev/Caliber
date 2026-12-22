import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";
import styles from "./subject.module.css";

export function BankCard({ href, title, line, solved, total, art, subject }: { subject?: "reading" | "math"; href: string; title: string; line?: string; solved: number; total: number; art: ReactNode }) {
  const light = subject === "reading";
  const pct = total ? Math.round((solved / total) * 100) : 0;
  return (
    <Link
      href={href}
      className={cn(
        "group relative isolate flex min-h-[184px] overflow-hidden rounded-[20px] p-5 no-underline motion-safe:transition-transform motion-safe:duration-200 motion-safe:hover:-translate-y-0.5 md:min-h-[196px] md:p-6",
        light ? "text-ink" : "text-white",
        subject ? styles[subject] : "bg-linear-to-br from-ink to-action-hover shadow-[0_1px_0_rgba(255,255,255,.06)_inset,0_10px_30px_-18px_rgba(17,17,17,.6)]",
      )}
    >
      <span aria-hidden="true" className={cn(
        "pointer-events-none absolute inset-y-0 right-0 -z-10 motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-[1.03]",
        subject === "math" ? "w-[51%] right-[1.5%] py-2" : subject ? "w-[51%]" : "w-[52%]",
      )}>
        {art}
      </span>
      <span className={cn("flex flex-col", subject === "math" ? "w-[46%]" : subject ? "w-[50%]" : "w-[58%] md:w-[54%]")}>
        <span className={cn("text-balance text-[20px] leading-6 font-semibold tracking-[-0.02em]", subject && "min-h-12")}>{title}</span>
        {line ? <span className="text-[13px] leading-5 opacity-80">{line}</span> : null}
        <span className={cn("num mt-3 flex flex-wrap items-baseline justify-between gap-x-1 text-[12px] sm:text-[13px]", light ? "text-ink-2" : "text-white/80")}>
          <span>
            {solved.toLocaleString("en-US")} of {total.toLocaleString("en-US")} solved
          </span>
          <span>{pct}%</span>
        </span>
        <span className={cn("mt-2 mb-4 block h-1.5 overflow-hidden rounded-full", light ? "bg-ink/10" : "bg-white/15")}>
          <span className={cn("block h-full rounded-full", light ? "bg-brand-deep" : "bg-brand")} style={{ width: `${Math.max(pct, solved ? 2 : 0)}%` }} />
        </span>
        <span className={cn("mt-auto inline-flex min-h-11 w-fit items-center gap-1 rounded-full pr-3 pl-4 text-[14px] font-medium shadow-sm", light ? "bg-ink text-white" : "bg-white text-ink")}>
          Open
          <ChevronRight className="size-4 motion-safe:transition-transform duration-150 motion-safe:group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
      </span>
    </Link>
  );
}
