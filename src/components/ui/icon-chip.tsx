import * as React from "react";
import type { Icon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

/*
 * The small icon tile next to a card or section title (polish round 8). It matches the ToolIcon
 * tiles on the landing and Home: white with a hairline, the glyph in ink and its accent part in
 * the logo orange. It replaces the stone tile with a grey glyph, which read as muddy on white cards.
 */
export const ICON_CHIP = "icon-chip grid shrink-0 place-items-center border border-line bg-surface text-ink shadow-xs";

export function IconChip({ icon: I, size = "md", className }: { icon: Icon; size?: "sm" | "md" | "lg"; className?: string }) {
  const box = size === "lg" ? "size-11 rounded-[12px]" : size === "sm" ? "size-7 rounded-[8px]" : "size-8 rounded-[9px]";
  const glyph = size === "lg" ? "size-[22px]" : size === "sm" ? "size-4" : "size-[18px]";
  return (
    <span aria-hidden="true" className={cn(ICON_CHIP, box, className)}>
      <I className={glyph} />
    </span>
  );
}
