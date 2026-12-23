import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import styles from "./subject.module.css";

export function BankCard({ href, title, solved, total, art, subject }: {
  subject: "reading" | "math"; href: string; title: string; solved: number; total: number; art: ReactNode;
}) {
  const light = subject === "reading";
  const pct = total ? (solved / total) * 100 : 0;
  return (
    <Link href={href} className={cn(
      "@container group relative isolate flex min-h-[184px] overflow-hidden rounded-[20px] p-4 no-underline sm:min-h-[196px] sm:p-6",
      light ? "text-ink" : "text-white", styles[subject],
    )}>
      <span aria-hidden="true" className={cn(
        "pointer-events-none absolute inset-y-0 -z-10",
        light ? "right-0 w-[51%]" : "right-[2%] w-[49%] py-3",
      )}>
        {art}
      </span>
      <span className="flex w-1/2 flex-col">
        <span className="min-h-12 text-balance text-[19px] leading-6 font-semibold tracking-tight @min-[375px]:text-[20px]">{title}</span>
        <span className={cn("num mt-1 flex flex-wrap items-baseline justify-between gap-x-2 text-[13px]", light ? "text-ink-2" : "text-white/85")}>
          <span>{solved.toLocaleString("en-US")} of {total.toLocaleString("en-US")} solved</span>
          <span className="hidden @min-[385px]:inline">{Math.floor(pct)}%</span>
        </span>
        <span aria-hidden="true" className={cn("mt-2 mb-4 block h-1.5 overflow-hidden rounded-full", light ? "bg-ink/10" : "bg-white/20")}>
          <span className={cn("block h-full rounded-full", light ? "bg-brand-deep" : "bg-brand")} style={{ width: `${pct}%` }} />
        </span>
        <span className={cn("mt-auto inline-flex min-h-11 w-fit items-center gap-1 rounded-full px-3 text-sm font-medium", light ? "bg-ink text-white" : "bg-white text-ink")}>
          <span>Browse<span className="hidden @min-[350px]:inline"> topics</span></span>
          <ChevronRight className="size-4 shrink-0 motion-safe:transition-transform motion-safe:group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
      </span>
    </Link>
  );
}
