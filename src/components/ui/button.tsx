import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/*
 * Caliber button (shadcn/ui Button, themed). One anatomy for every primary
 * action (round 6 design audit): 46px tall (lg), label centred, an optional arrow
 * 8px after it that nudges 2px on hover, a crisp 1px top highlight instead of
 * a blurred drop shadow. Never wider than 400px on desktop unless it sits in
 * a narrow sidebar card.
 * - One primary (default) button per screen; everything else steps down.
 * - "tactile" is the lesson key: Check answer, Continue. It sits on a 4px ink
 *   edge and sinks when pressed. Once per lesson screen, never in menus.
 * - Labels: a verb, one to three words, sentence case.
 * - Sizes: sm 32px / md 40px / lg 46px (the 44px target with a safe margin). Every button keeps a 44x44 tap area.
 */
const buttonVariants = cva(
  [
    "group/btn relative inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-2 whitespace-nowrap font-semibold",
    "outline-2 outline-offset-2 outline-transparent focus-visible:outline-ring",
    "transition-[background-color,color,transform,box-shadow] duration-150 ease-out active:scale-[.985] active:duration-100",
    "[&>svg:last-child:not(:first-child)]:transition-transform [&>svg:last-child:not(:first-child)]:duration-150 hover:[&>svg:last-child:not(:first-child)]:translate-x-0.5",
    "disabled:pointer-events-none disabled:cursor-not-allowed aria-busy:cursor-progress",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ],
  {
    variants: {
      variant: {
        default: [
          "bg-ink text-white hover:bg-ink-hover",
          "shadow-[inset_0_1px_0_rgba(255,255,255,.16),0_0_0_1px_var(--ink),0_1px_2px_rgba(22,21,19,.14)]",
          "hover:shadow-[inset_0_1px_0_rgba(255,255,255,.2),0_0_0_1px_var(--ink-hover),0_1px_2px_rgba(22,21,19,.18)]",
          "active:shadow-[inset_0_1px_2px_rgba(0,0,0,.4),0_0_0_1px_var(--ink)]",
          "disabled:bg-border disabled:text-dis disabled:shadow-none",
        ],
        secondary: [
          "bg-white text-ink shadow-[0_0_0_1px_var(--border),0_1px_2px_rgba(22,21,19,.05),inset_0_-1px_0_rgba(22,21,19,.04)]",
          "hover:bg-subtle hover:shadow-[0_0_0_1px_var(--input),0_1px_2px_rgba(22,21,19,.06)] active:bg-muted active:shadow-[0_0_0_1px_var(--input)]",
          "disabled:text-dis disabled:shadow-[0_0_0_1px_var(--border)]",
        ],
        soft: "bg-soft text-ink hover:bg-soft-hover active:bg-soft-press disabled:bg-muted disabled:text-dis",
        ghost: "bg-transparent font-medium text-ink-2 hover:bg-soft hover:text-ink active:bg-soft-hover disabled:text-dis",
        destructive: [
          "bg-bad text-white hover:bg-bad-hover active:bg-bad-dark focus-visible:outline-bad",
          "shadow-[inset_0_1px_0_rgba(255,255,255,.2),inset_0_-1px_0_rgba(0,0,0,.2),0_0_0_1px_var(--bad-dark),0_1px_2px_rgba(23,23,23,.25)]",
          "disabled:bg-border disabled:text-dis disabled:shadow-none",
        ],
        link: "h-auto! px-0! text-ink underline decoration-ink/25 decoration-[1.5px] underline-offset-4 hover:text-brand-text hover:decoration-current active:scale-100",
        tactile: [
          "[--lip:4px] bg-ink text-white hover:bg-ink-hover",
          "shadow-[inset_0_1px_0_rgba(255,255,255,.14),0_var(--lip)_0_var(--ink),0_calc(var(--lip)+3px)_10px_-3px_rgba(23,23,23,.4)]",
          "mb-[var(--lip)] duration-150 ease-out active:scale-100 active:translate-y-(--lip) active:duration-[34ms]",
          "active:shadow-[inset_0_1px_0_rgba(255,255,255,.1),0_0_0_var(--ink)]",
          "disabled:translate-y-0 disabled:bg-muted disabled:text-dis disabled:shadow-[0_var(--lip)_0_var(--input)]",
        ],
      },
      size: {
        sm: "h-8 rounded-[10px] px-3 text-label after:absolute after:-inset-y-1.5 after:inset-x-0 [&_svg:not([class*='size-'])]:size-3.5",
        default: "h-10 rounded-[12px] px-4 text-sm",
        lg: "h-[46px] rounded-[12px] px-5 text-body [--lip:5px] [&_svg:not([class*='size-'])]:size-[18px]",
        icon: "size-10 rounded-[12px]",
        "icon-sm": "size-8 rounded-[10px] after:absolute after:-inset-1.5",
      },
      shape: {
        default: "",
        round: "rounded-full!",
      },
    },
    defaultVariants: { variant: "default", size: "default", shape: "default" },
  },
);

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean };

function Button({ className, variant, size, shape, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      data-slot="button"
      data-variant={variant ?? "default"}
      className={cn(buttonVariants({ variant, size, shape }), className)}
      {...props}
    />
  );
}

export { Button, buttonVariants };
export type { ButtonProps };
