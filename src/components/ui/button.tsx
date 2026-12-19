import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/*
 * Caliber button (shadcn/ui Button, themed). Rules from the kit:
 * - One primary (default) button per screen; everything else steps down.
 * - "tactile" is the lesson key: Check answer, Continue. It sits on a 4px ink
 *   edge (5px on lg) and sinks when pressed. Once per lesson screen, never in menus.
 * - Labels: a verb, one to three words, sentence case.
 * - Sizes: sm 32px / md 40px / lg 48px, radius 10 / 12 / 14. Every button keeps a 44x44 tap area.
 * - Depth (Dec 19 overhaul): flat. Primary is solid ink, secondary a white
 *   button on a 1px hairline, ghost has no edge until hovered. No drop
 *   shadows. All press the same way: scale 0.98 in 120ms.
 */
const buttonVariants = cva(
  [
    "group/btn relative inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-2 whitespace-nowrap font-semibold",
    "outline-2 outline-offset-2 outline-transparent focus-visible:outline-ring",
    "transition-[background-color,color,transform,box-shadow] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:not-disabled:scale-[.98] active:duration-[120ms]",
    "disabled:pointer-events-none disabled:cursor-not-allowed aria-busy:cursor-progress",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ],
  {
    variants: {
      variant: {
        default: "bg-ink text-white hover:bg-ink-hover active:bg-black disabled:bg-soft disabled:text-dis",
        secondary: [
          "bg-white text-ink shadow-[inset_0_0_0_1px_var(--border-default)]",
          "hover:bg-subtle hover:shadow-[inset_0_0_0_1px_var(--border-strong)] active:bg-pressed",
          "disabled:text-dis",
        ],
        soft: "bg-soft text-ink hover:bg-soft-hover active:bg-soft-press disabled:bg-muted disabled:text-dis",
        ghost: "bg-transparent font-medium text-ink-2 hover:bg-soft hover:text-ink active:bg-soft-hover disabled:text-dis",
        destructive: "bg-bad text-white hover:bg-bad-hover active:bg-bad-dark disabled:bg-soft disabled:text-dis",
        link: "h-auto! px-0! text-ink underline decoration-ink/25 decoration-[1.5px] underline-offset-4 hover:decoration-current active:scale-100",
        tactile: [
          "[--lip:4px] bg-ink text-white hover:bg-ink-hover",
          "shadow-[inset_0_1px_0_rgba(255,255,255,.14),0_var(--lip)_0_var(--ink),0_calc(var(--lip)+3px)_10px_-3px_rgba(23,23,23,.4)]",
          "mb-[var(--lip)] duration-150 ease-out active:scale-100 active:translate-y-(--lip) active:duration-[34ms]",
          "active:shadow-[inset_0_1px_0_rgba(255,255,255,.1),0_0_0_var(--ink)]",
          "disabled:translate-y-0 disabled:bg-muted disabled:text-dis disabled:shadow-[0_var(--lip)_0_var(--input)]",
        ],
      },
      size: {
        sm: "h-8 rounded-[8px] px-3 text-label after:absolute after:-inset-y-1.5 after:inset-x-0 [&_svg:not([class*='size-'])]:size-3.5",
        default: "h-10 rounded-[8px] px-4 text-sm",
        lg: "h-12 rounded-[10px] px-5 text-body [--lip:5px] [&_svg:not([class*='size-'])]:size-[18px]",
        icon: "size-10 rounded-[8px] after:absolute after:-inset-0.5",
        "icon-sm": "size-8 rounded-[8px] after:absolute after:-inset-1.5",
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
