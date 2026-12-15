"use client";

import { cn } from "@/lib/utils";

/** A pressable option in a tool's picker grid (same look as the GPA converter's scale picker). */
export function ChoiceButton({
  selected,
  className,
  ...props
}: React.ComponentProps<"button"> & { selected: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        "min-h-11 cursor-pointer rounded-[12px] bg-white px-3 py-2 text-left text-sm font-medium text-ink outline-none transition-[box-shadow] duration-150 focus-visible:shadow-[0_0_0_2px_var(--ink),0_0_0_5px_rgba(23,23,23,.08)] active:scale-[.98]",
        selected ? "font-semibold shadow-[0_0_0_1.5px_var(--ink)]" : "shadow-[0_0_0_1px_var(--border)] hover:shadow-[0_0_0_1px_rgba(23,23,23,.28)]",
        className,
      )}
      {...props}
    />
  );
}
