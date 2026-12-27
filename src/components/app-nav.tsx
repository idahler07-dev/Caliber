"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

const COLLEGE = [
  { href: "/colleges/explore", label: "Explore" },
  { href: "/colleges/list", label: "My list" },
  { href: "/colleges/compare", label: "Compare" },
];
const APPLY = [
  { href: "/applications", label: "Tracker" },
  { href: "/essays", label: "Essays" },
  { href: "/deadlines", label: "Deadlines" },
  { href: "/money", label: "Money" },
];
const SAT = [
  { href: "/sat", label: "Overview" },
  { href: "/sat/bank", label: "Bank" },
  { href: "/sat/progress", label: "Progress" },
];
const EXTRA = [
  { href: "/sat/practice", label: "Focus" },
  { href: "/sat/tests", label: "Tests" },
  { href: "/sat/review", label: "Review" },
  { href: "/sat/vocab", label: "Vocab" },
  { href: "/sat#scores", label: "Scores" },
];

/** Keep navigation independent of page headers, which some pages replace entirely. */
export function SectionSwitcher({ pathname }: { pathname: string }) {
  const router = useRouter();
  const still = useReducedMotion();
  const current = pathname === "/sat/official" ? "/sat/bank" : pathname;
  const extra = EXTRA.find((tab) => tab.href === current);
  const tabs = [COLLEGE, APPLY, SAT].find((group) => group.some((tab) => tab.href === current))
    ?? (extra ? SAT : null);
  if (!tabs) return null;

  return (
    <nav aria-label="Section" className="isolate mb-4 flex items-stretch rounded-full bg-surface-2 p-1 md:hidden">
      {tabs.map(({ href, label }) => (
        <Link key={href} href={href} aria-current={current === href ? "page" : undefined}
          className={cn("relative flex min-h-10 flex-auto items-center justify-center rounded-full px-1 text-[12px] leading-4 font-medium no-underline min-[380px]:text-[13px]",
            current === href ? "font-semibold text-ink" : "text-ink-2 hover:text-ink")}>
          {current === href && (
            <motion.span layoutId="section-pill" aria-hidden="true" transition={still ? { duration: 0 } : { type: "spring", stiffness: 470, damping: 38 }}
              className="absolute inset-0 -z-10 rounded-full bg-surface shadow-sm" />
          )}
          {label}
        </Link>
      ))}
      {tabs === SAT && (
        <label className={cn("relative flex min-h-10 flex-auto items-center justify-center gap-0.5 rounded-full px-1 text-[12px] font-medium has-[:focus-visible]:ring-2 min-[380px]:text-[13px]",
          extra ? "bg-surface font-semibold text-ink shadow-sm" : "text-ink-2")}>
          <span aria-hidden="true">{extra?.label ?? "More"}</span>
          <ChevronDown className="size-3.5" aria-hidden="true" />
          <select aria-label="More SAT pages" value={extra?.href ?? ""} onChange={(event) => router.push(event.target.value)}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0">
            <option value="" disabled>More</option>
            {EXTRA.map(({ href, label }) => <option key={href} value={href}>{label}</option>)}
          </select>
        </label>
      )}
    </nav>
  );
}
