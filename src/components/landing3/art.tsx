"use client";
/* Landing icon illustrations: the shared set (icons/art-data.ts), settling in once when `on` turns true. */
import * as React from "react";
import { motion, useInView } from "motion/react";
import { IconArt, type IconArtName } from "@/components/icons/icon-art";
import { cn } from "@/lib/utils";
import { EASE, useReducedMotion } from "./motion";

export type ArtId = "list" | "essay" | "sat" | "compare" | "cost" | "gpa" | "english" | "rounds" | "grader";
const IDS: readonly string[] = ["list", "essay", "sat", "compare", "cost", "gpa", "english", "rounds", "grader"] satisfies ArtId[];

export function ChapterArt({ id, on, className }: { id: ArtId | string; on: boolean; className?: string }) {
  const reduced = useReducedMotion();
  const [seen, setSeen] = React.useState(false);
  React.useEffect(() => {
    if (on) setSeen(true);
  }, [on]);
  const live = on || seen || reduced;
  return (
    <motion.span
      className={cn("inline-block size-11 shrink-0 md:size-12", className)}
      initial={false}
      animate={{ opacity: live ? 1 : 0.4, y: live ? 0 : 4, scale: live ? 1 : 0.92 }}
      transition={{ duration: reduced ? 0 : 0.5, ease: EASE }}
    >
      <IconArt name={(IDS.includes(id) ? id : "list") as IconArtName} className="size-full" />
    </motion.span>
  );
}

/** The same, played when it scrolls into view. */
export function ArtInView({ id, className }: { id: ArtId; className?: string }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  return (
    <span ref={ref} className="inline-flex">
      <ChapterArt id={id} on={inView} className={className} />
    </span>
  );
}
