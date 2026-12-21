import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

/** The dark card used across the question bank: title, solved count and progress, Open, and drawn art on the right. */
export function BankCard({ href, title, line, solved, total, art }: { href: string; title: string; line?: string; solved: number; total: number; art: ReactNode }) {
  const pct = total ? Math.round((solved / total) * 100) : 0;
  return (
    <Link
      href={href}
      className="group relative isolate flex min-h-[184px] overflow-hidden rounded-[20px] bg-[linear-gradient(135deg,#1b1a18_0%,#2a2825_100%)] p-5 text-white no-underline shadow-[0_1px_0_rgba(255,255,255,.06)_inset,0_10px_30px_-18px_rgba(17,17,17,.6)] transition-transform duration-200 hover:-translate-y-0.5 md:min-h-[196px] md:p-6"
    >
      <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 -z-10 w-[60%] transition-transform duration-300 group-hover:scale-[1.03]">
        {art}
      </span>
      <span className="flex w-[58%] flex-col md:w-[54%]">
        <span className="text-[20px] leading-7 font-semibold tracking-[-0.01em]">{title}</span>
        {line ? <span className="text-[13px] leading-5 text-white/75">{line}</span> : null}
        <span className="num mt-3 flex items-baseline justify-between gap-2 text-[13px] text-white/80">
          <span>
            {solved.toLocaleString("en-US")} of {total.toLocaleString("en-US")} solved
          </span>
          <span>{pct}%</span>
        </span>
        <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-white/15">
          <span className="block h-full rounded-full bg-brand" style={{ width: `${Math.max(pct, solved ? 2 : 0)}%` }} />
        </span>
        <span className="mt-auto inline-flex h-9 w-fit items-center gap-1 rounded-full bg-white pr-3 pl-4 text-[14px] font-medium text-ink shadow-[0_1px_2px_rgba(0,0,0,.2)] max-md:mt-5">
          Open
          <ChevronRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
      </span>
    </Link>
  );
}
