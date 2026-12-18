"use client";

import * as P from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/*
 * Tool icons (Dec 18 round 3): one drawn Phosphor duotone icon per tool, each
 * showing what the tool does, on a tile in its area's colour. Blue SAT, green
 * grades, amber time, violet essays (design/REDESIGN.md).
 */
import type { ToolId } from "@/lib/free-tools";

const TOOL: Record<ToolId, { icon: P.Icon; tile: string }> = {
  "sat-check": { icon: P.Exam, tile: "bg-sky-bg text-sky-text" },
  gpa: { icon: P.Calculator, tile: "bg-ok-bg text-ok-dark" },
  english: { icon: P.Translate, tile: "bg-ok-bg text-ok-dark" },
  rounds: { icon: P.CalendarCheck, tile: "bg-warn-bg text-warn" },
  essay: { icon: P.PenNib, tile: "bg-violet-bg text-violet-text" },
};

export function ToolTile({ id, size = "md", className }: { id: ToolId; size?: "sm" | "md" | "lg"; className?: string }) {
  const t = TOOL[id];
  const I = t.icon;
  const box = size === "lg" ? "size-14 rounded-[16px]" : size === "sm" ? "size-9 rounded-[10px]" : "size-11 rounded-[13px]";
  const icon = size === "lg" ? 30 : size === "sm" ? 20 : 24;
  return (
    <span aria-hidden="true" className={cn("grid shrink-0 place-items-center shadow-[inset_0_0_0_1px_rgba(0,0,0,.05)]", box, t.tile, className)}>
      <I size={icon} weight="duotone" />
    </span>
  );
}
