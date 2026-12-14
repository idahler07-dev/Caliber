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
 * - Depth: primary has a lit top edge and a soft drop; secondary is a crisp
 *   outline with a hairline shadow; ghost has no edge until hovered. All press
 *   the same way: down 1px and a touch smaller, quickly.
 */
const buttonVariants = cva(
  [
    "group/btn relative inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-2 whitespace-nowrap font-semibold",
    "outline-2 outline-offset-2 outline-transparent focus-visible:outline-ring",
    "transition-[background-color,background-image,box-shadow,color,transform,outline-offset] duration-150 ease-out active:translate-y-px active:scale-[.985] active:duration-75",
    "disabled:pointer-events-none disabled:cursor-not-allowed aria-busy:cursor-progress",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ],
  {
    variants: {
      variant: {
        default: [
          "bg-ink bg-[linear-gradient(180deg,rgba(255,255,255,.1),rgba(255,255,255,0)_55%)] text-white hover:bg-ink-hover",
          "shadow-[inset_0_1px_0_rgba(255,255,255,.2),inset_0_-1px_0_rgba(0,0,0,.3),0_0_0_1px_var(--ink),0_1px_2px_rgba(11,27,43,.28),0_4px_12px_-4px_rgba(11,27,43,.35)]",
          "hover:shadow-[inset_0_1px_0_rgba(255,255,255,.22),inset_0_-1px_0_rgba(0,0,0,.3),0_0_0_1px_var(--ink),0_2px_4px_rgba(11,27,43,.26),0_8px_18px_-6px_rgba(11,27,43,.4)]",
          "active:bg-none active:shadow-[inset_0_1px_3px_rgba(0,0,0,.45),0_0_0_1px_var(--ink)]",
          "disabled:bg-border disabled:text-dis disabled:shadow-none",
        ],
        secondary: [
          "bg-white text-ink shadow-[0_0_0_1px_rgba(11,27,43,.12),0_1px_2px_rgba(11,27,43,.06),inset_0_-1.5px_0_rgba(11,27,43,.05)]",
          "hover:bg-subtle hover:shadow-[0_0_0_1px_rgba(11,27,43,.2),0_2px_4px_rgba(11,27,43,.07),inset_0_-1.5px_0_rgba(11,27,43,.05)] active:bg-muted active:shadow-[0_0_0_1px_rgba(11,27,43,.2)]",
          "disabled:text-dis disabled:shadow-[0_0_0_1px_var(--border)]",
        ],
        soft: "bg-soft text-ink hover:bg-soft-hover active:bg-soft-press disabled:bg-muted disabled:text-dis",
        ghost: "bg-transparent font-medium text-ink-2 hover:bg-soft hover:text-ink active:bg-soft-hover disabled:text-dis",
        destructive: [
          "bg-bad text-white hover:bg-bad-hover active:bg-bad-dark focus-visible:outline-bad",
          "shadow-[inset_0_1px_0_rgba(255,255,255,.2),inset_0_-1px_0_rgba(0,0,0,.2),0_0_0_1px_var(--bad-dark),0_1px_2px_rgba(11,27,43,.25)]",
          "disabled:bg-border disabled:text-dis disabled:shadow-none",
        ],
        link: "h-auto! px-0! text-ink underline decoration-ink/25 decoration-[1.5px] underline-offset-4 hover:decoration-current active:scale-100",
        tactile: [
          "[--lip:4px] bg-ink text-white hover:bg-ink-hover",
          "shadow-[inset_0_1px_0_rgba(255,255,255,.14),0_var(--lip)_0_var(--ink),0_calc(var(--lip)+3px)_10px_-3px_rgba(11,27,43,.4)]",
          "mb-[var(--lip)] duration-300 ease-spring active:scale-100 active:translate-y-(--lip) active:duration-[34ms]",
          "active:shadow-[inset_0_1px_0_rgba(255,255,255,.1),0_0_0_var(--ink)]",
          "disabled:translate-y-0 disabled:bg-muted disabled:text-dis disabled:shadow-[0_var(--lip)_0_var(--input)]",
        ],
        "tactile-ok": [
          "[--lip:4px] bg-ok text-white hover:bg-ok-hover",
          "shadow-[inset_0_1px_0_rgba(255,255,255,.18),0_var(--lip)_0_var(--ok-dark),0_calc(var(--lip)+3px)_10px_-3px_rgba(11,27,43,.22)]",
          "mb-[var(--lip)] duration-300 ease-spring active:scale-100 active:translate-y-(--lip) active:shadow-none active:duration-[34ms]",
        ],
        "tactile-bad": [
          "[--lip:4px] bg-bad text-white hover:bg-bad-hover focus-visible:outline-bad",
          "shadow-[inset_0_1px_0_rgba(255,255,255,.18),0_var(--lip)_0_var(--bad-dark),0_calc(var(--lip)+3px)_10px_-3px_rgba(11,27,43,.22)]",
          "mb-[var(--lip)] duration-300 ease-spring active:scale-100 active:translate-y-(--lip) active:shadow-none active:duration-[34ms]",
        ],
      },
      size: {
        sm: "h-8 rounded-[10px] px-3 text-label after:absolute after:-inset-y-1.5 after:inset-x-0 [&_svg:not([class*='size-'])]:size-3.5",
        default: "h-10 rounded-[12px] px-4 text-sm",
        lg: "h-12 rounded-[14px] px-5 text-body [--lip:5px] [&_svg:not([class*='size-'])]:size-[18px]",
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
