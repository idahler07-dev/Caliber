"use client";

import * as React from "react";
import { PLATFORM_GROUPS, type PlatformId } from "@/lib/essays/library";
import { cn } from "@/lib/utils";

const SIZES = { xs: "h-4 max-w-[64px]", sm: "h-5 max-w-[84px]", md: "h-8 max-w-[132px]" } as const;

/** An application platform's official logo (see public/brand/platforms/SOURCES.md). */
export function PlatformLogo({
  id,
  size = "sm",
  className,
  decorative = false,
}: {
  id: PlatformId;
  size?: keyof typeof SIZES;
  className?: string;
  decorative?: boolean;
}) {
  const g = PLATFORM_GROUPS.find((x) => x.id === id);
  if (!g) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={g.logo.src}
      alt={decorative ? "" : g.logo.alt}
      aria-hidden={decorative || undefined}
      width={g.logo.width}
      height={g.logo.height}
      className={cn("w-auto shrink-0 object-contain grayscale contrast-[1.1]", g.logo.onDark && "rounded-[4px] opacity-80", SIZES[size], className)}
    />
  );
}

/** Stored Essay.platform values that map to a platform logo. */
export function platformIdForStored(platform: string): PlatformId | null {
  if (platform === "COMMON_APP" || platform === "COALITION" || platform === "UC") return platform;
  return null;
}

export const PLATFORM_NOT_AFFILIATED =
  "Logos belong to Common App, Coalition for College, the University of California and ApplyTexas. Caliber is not affiliated with them.";

/** Row of logo buttons for choosing an application platform. */
export function PlatformLogoChoice<T extends string>({
  value,
  onChange,
  label,
  options,
}: {
  value: T | null;
  onChange: (v: T | null) => void;
  label: string;
  options: { value: T; platform?: PlatformId; text: string }[];
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = value === o.value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(on ? null : o.value)}
            className={cn(
              "flex h-10 cursor-pointer items-center gap-2 rounded-[12px] bg-white px-3 text-label font-medium text-ink-2 shadow-[0_0_0_1px_var(--border)] outline-2 outline-offset-2 outline-transparent transition-shadow duration-150 hover:shadow-[0_0_0_1px_rgba(23,23,23,.22)] focus-visible:outline-ring",
              on && "text-ink shadow-[0_0_0_1.5px_var(--ink)] hover:shadow-[0_0_0_1.5px_var(--ink)]",
            )}
          >
            {o.platform ? <PlatformLogo id={o.platform} size="sm" decorative /> : null}
            <span className={o.platform ? "sr-only" : undefined}>{o.text}</span>
          </button>
        );
      })}
    </div>
  );
}
