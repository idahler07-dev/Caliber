"use client";

import * as React from "react";
import { Dialog as D, DropdownMenu } from "radix-ui";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Check, ChevronDown } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

export type PickOption<T extends string> = {
  value: T;
  /** What the trigger and the row show: a short label or a logo. */
  view: React.ReactNode;
  /** A bigger view for the trigger, when it differs from the row. */
  bigView?: React.ReactNode;
  /** Plain name for screen readers. */
  text: string;
};

const EO = [0.16, 1, 0.3, 1] as const;

/** True below 768px. False on the server and the first render, so the dropdown is the default. */
function usePhone() {
  const [phone, setPhone] = React.useState(false);
  React.useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const on = () => setPhone(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return phone;
}

const TRIGGER =
  "group flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 rounded-[14px] bg-white px-4 text-left text-body font-semibold text-ink shadow-[0_0_0_1px_var(--border)] outline-2 outline-offset-2 outline-transparent transition-shadow duration-150 hover:shadow-[0_0_0_1px_rgba(23,23,23,.28)] focus-visible:outline-ring data-[state=open]:shadow-[0_0_0_1.5px_var(--ink)]";

/*
 * One chosen value shown large; tap to switch from a short list (Daler, Dec 18:
 * "dropdown like choosing"). Laptop: a dropdown under the trigger.
 * Phone: a bottom sheet with 56px rows, so the list sits under the thumb.
 */
export function PickMenu<T extends string>({
  label,
  value,
  options,
  onChange,
  className,
  rowClassName,
}: {
  label: string;
  value: T;
  options: PickOption<T>[];
  onChange: (v: T) => void;
  /** Replaces the trigger's look (size, radius, open ring). */
  className?: string;
  rowClassName?: string;
}) {
  const phone = usePhone();
  const [open, setOpen] = React.useState(false);
  const still = useReducedMotion();
  const current = options.find((o) => o.value === value) ?? options[0];
  const triggerInner = (
    <>
      <span className="min-w-0 truncate">{current.bigView ?? current.view}</span>
      <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-data-[state=open]:rotate-180" aria-hidden="true" />
    </>
  );
  const triggerClass = cn(TRIGGER, className);

  if (phone) {
    return (
      <D.Root open={open} onOpenChange={setOpen}>
        <D.Trigger aria-label={`${label}: ${current.text}`} className={triggerClass}>
          {triggerInner}
        </D.Trigger>
        <AnimatePresence>
          {open && (
            <D.Portal forceMount>
              <D.Overlay forceMount asChild>
                <motion.div
                  className="fixed inset-0 z-[70] bg-ink/40"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1, transition: { duration: 0.2, ease: EO } }}
                  exit={{ opacity: 0, transition: { duration: 0.15 } }}
                />
              </D.Overlay>
              <D.Content forceMount asChild aria-describedby={undefined}>
                <motion.div
                  data-testid="pick-sheet"
                  className="fixed inset-x-0 bottom-0 z-[70] max-h-[80dvh] overflow-y-auto rounded-t-[24px] bg-white px-3 pt-2.5 pb-[calc(12px+env(safe-area-inset-bottom))] shadow-[var(--sh-lg)] outline-none"
                  initial={still ? { opacity: 0 } : { y: "100%" }}
                  animate={{ y: 0, opacity: 1, transition: { duration: 0.28, ease: EO } }}
                  exit={still ? { opacity: 0 } : { y: "100%", transition: { duration: 0.18, ease: [0.7, 0, 0.84, 0] } }}
                >
                  <div className="mx-auto h-1 w-9 rounded-full bg-soft-press" aria-hidden="true" />
                  <D.Title className="px-3 pt-4 pb-2 text-label font-semibold text-muted-foreground">{label}</D.Title>
                  <div role="radiogroup" aria-label={label}>
                    {options.map((o, i) => {
                      const on = o.value === value;
                      return (
                        <React.Fragment key={o.value}>
                          {i > 0 ? <div className="mx-3 h-px bg-border" aria-hidden="true" /> : null}
                          <button
                            type="button"
                            role="radio"
                            aria-checked={on}
                            aria-label={o.text}
                            onClick={() => {
                              onChange(o.value);
                              setOpen(false);
                            }}
                            className={cn(
                              "flex min-h-14 w-full cursor-pointer items-center justify-between gap-6 rounded-[12px] px-3 text-left text-body font-medium text-ink outline-none active:bg-subtle focus-visible:bg-subtle",
                              on && "font-semibold",
                              rowClassName,
                            )}
                          >
                            {o.view}
                            {on ? <Check className="size-4 shrink-0 text-ink" aria-hidden="true" /> : null}
                          </button>
                        </React.Fragment>
                      );
                    })}
                  </div>
                </motion.div>
              </D.Content>
            </D.Portal>
          )}
        </AnimatePresence>
      </D.Root>
    );
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger aria-label={`${label}: ${current.text}`} className={triggerClass}>
        {triggerInner}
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
                  className={cn(
                    "flex min-h-14 cursor-pointer items-center justify-between gap-6 rounded-[10px] px-3 text-body font-medium text-ink outline-none data-highlighted:bg-subtle data-[state=checked]:font-semibold",
                    rowClassName,
                  )}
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
