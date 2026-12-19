import * as React from "react";
import { PH } from "@/components/icons/phosphor-data";
import { cn } from "@/lib/utils";

/*
 * Caliber's feature and tool icons (round 6 design audit, design/AUDIT-ROUND-6-PLAN.md).
 * One family for the whole product: Phosphor Duotone (MIT), the same set the
 * utility icons in components/ui/icons.tsx use. The stroke is primary ink;
 * the soft secondary shape is terracotta at low opacity, so every icon reads
 * as Caliber's own and none brings in a cool slate or blue.
 * Each meaning has exactly one icon: SAT prep is always the timer, the round
 * checker the calendar check, deadlines the countdown clock, applications the
 * folders.
 */
export type CaliberIconName =
  | "sat-check"
  | "gpa"
  | "english"
  | "rounds"
  | "essay"
  | "explore"
  | "aid"
  | "college"
  | "timed"
  | "desmos"
  | "reference"
  | "review"
  | "shortlist"
  | "applications"
  | "deadlines";

export function CaliberIcon({ name, size = 24, className }: { name: CaliberIconName; size?: number; className?: string }) {
  const data = PH[`f:${name}`];
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${data.width} ${data.height}`}
      aria-hidden="true"
      className={cn("shrink-0 text-[var(--ci-ink)] [&_[opacity]]:text-[var(--ci-accent)] [&_[opacity]]:opacity-[.16]", className)}
      dangerouslySetInnerHTML={{ __html: data.body }}
    />
  );
}

/*
 * ToolIcon: the one icon container. Warm stone well, 1px hairline and a white
 * top sheen; inside a `group` it warms to the terracotta tint on hover, and it
 * stays there when active.
 */
export function ToolIcon({
  name,
  size = "md",
  active = false,
  className,
}: {
  name: CaliberIconName;
  size?: "sm" | "md" | "lg";
  active?: boolean;
  className?: string;
}) {
  const box = size === "lg" ? "size-11 rounded-[12px]" : size === "sm" ? "size-8 rounded-[9px]" : "size-9 rounded-[10px]";
  const icon = size === "lg" ? 24 : size === "sm" ? 18 : 20;
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid shrink-0 place-items-center border border-icon-tile-line bg-icon-tile shadow-[inset_0_1px_0_#fff] transition-colors duration-150 ease-out group-hover:border-icon-tile-line-on group-hover:bg-icon-tile-on",
        active && "border-icon-tile-line-on bg-icon-tile-on",
        box,
        className,
      )}
    >
      <CaliberIcon name={name} size={icon} />
    </span>
  );
}
