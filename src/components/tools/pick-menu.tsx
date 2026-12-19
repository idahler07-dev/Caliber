"use client";

import * as React from "react";
import { DropdownMenu } from "radix-ui";
import { Check, ChevronDown } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

export type PickOption<T extends string> = {
  value: T;
  /** What the trigger and the row show: a short label or a logo. */
  view: React.ReactNode;
  /** Plain name for screen readers. */
  text: string;
};

/*
 * One chosen value shown large; tap to switch from a short list (Daler, Dec 18:
 * "dropdown like choosing", same pattern as the essay grader's picker).
 */
export function PickMenu<T extends string>({
  label,
  value,
  options,
  onChange,
  className,
}: {
  label: string;
  value: T;
  options: PickOption<T>[];
  onChange: (v: T) => void;
  className?: string;
}) {
  const current = options.find((o) => o.value === value) ?? options[0];
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        aria-label={`${label}: ${current.text}`}
        className={cn(
          "group flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 rounded-[14px] bg-white px-4 text-left text-body font-semibold text-ink shadow-[0_0_0_1px_var(--border)] outline-2 outline-offset-2 outline-transparent transition-shadow duration-150 hover:shadow-[0_0_0_1px_rgba(23,23,23,.28)] focus-visible:outline-ring data-[state=open]:shadow-[0_0_0_1.5px_var(--ink)]",
          className,
        )}
      >
        <span className="min-w-0 truncate">{current.view}</span>
        <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-data-[state=open]:rotate-180" aria-hidden="true" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={6}
          className="z-50 min-w-[var(--radix-dropdown-menu-trigger-width)] rounded-[16px] bg-white p-1.5 shadow-[0_0_0_1px_var(--border),var(--sh-lg)] origin-[var(--radix-dropdown-menu-content-transform-origin)] data-[state=open]:animate-[menu-in_140ms_cubic-bezier(0.16,1,0.3,1)]"
        >
          <DropdownMenu.RadioGroup value={value} onValueChange={(v) => onChange(v as T)}>
            {options.map((o, i) => (
              <React.Fragment key={o.value}>
              {i > 0 ? <DropdownMenu.Separator className="mx-3 h-px bg-border" /> : null}
              <DropdownMenu.RadioItem
                value={o.value}
                aria-label={o.text}
                className="flex min-h-14 cursor-pointer items-center justify-between gap-6 rounded-[10px] px-3 text-body font-medium text-ink outline-none data-highlighted:bg-subtle data-[state=checked]:font-semibold"
              >
                {o.view}
                <DropdownMenu.ItemIndicator>
                  <Check className="size-4 text-ink" aria-hidden="true" />
                </DropdownMenu.ItemIndicator>
              </DropdownMenu.RadioItem>
              </React.Fragment>
            ))}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
