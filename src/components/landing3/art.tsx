"use client";
import * as React from "react";
import { motion, useInView } from "motion/react";
import { Print } from "@/components/icons/print";
import { cn } from "@/lib/utils";
import { ART_FOR } from "@/components/icons/CaliberIcons";
import { IconArt } from "@/components/icons/icon-art";
import { EASE, useReducedMotion } from "./motion";

const chapters = ["list", "essay", "sat", "compare", "cost", "gpa", "english", "rounds", "grader"] as const;
export type ArtId = (typeof chapters)[number];

export function ChapterArt({ id, on, className }: { id: string; on: boolean; className?: string }) {
  const reduced = useReducedMotion();
  const name = chapters.find((key) => key === id) ?? "list";
  return (
    <motion.span
      aria-hidden="true"
      className={cn("inline-flex size-9 shrink-0 items-center justify-center md:size-10", className)}
      initial={false}
      animate={{ y: on || reduced ? 0 : 3 }}
      transition={{ duration: reduced ? 0 : 0.35, ease: EASE }}
    >
      <IconArt name={name === "rounds" ? ART_FOR.rounds : name === "sat" ? "book" : name} className="size-full" />
    </motion.span>
  );
}

/** An icon that plays its entrance when it scrolls into view. */
export function ArtInView({ id, className }: { id: ArtId; className?: string }) {
  const reduced = useReducedMotion();
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  return (
    <span ref={ref} className="inline-flex">
      <motion.span initial={false} animate={{ y: inView ? 0 : 5 }} transition={{duration: reduced ? 0 : .35}}>
        <Print name={id === "cost" ? "aid" : id === "sat" ? "book" : id === "essay" ? "essay" : "campus"} className={className} />
      </motion.span>
    </span>
  );
}
