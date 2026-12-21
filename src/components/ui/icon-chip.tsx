import * as React from "react";
import type { Icon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

export const ICON_CHIP = "icon-chip grid shrink-0 place-items-center text-ink";

export function IconChip({ icon: I, size = "md", className }: { icon: Icon; size?: "sm" | "md" | "lg"; className?: string }) {
  const box = size === "lg" ? "size-11 rounded-[12px]" : size === "sm" ? "size-7 rounded-[8px]" : "size-8 rounded-[9px]";
  const glyph = size === "lg" ? "size-7" : size === "sm" ? "size-4" : "size-[22px]";
  return (
    <span aria-hidden="true" className={cn(ICON_CHIP, box, className)}>
      <I className={glyph} />
    </span>
  );
}
