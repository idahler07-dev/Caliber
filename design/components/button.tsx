import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/*
 * Caliber button (shadcn/ui Button, themed). Rules from the kit:
 * - One primary (default) button per screen; everything else steps down.
 * - "tactile" is the lesson key: Check answer, Continue. It sits on a 2px ink
 *   edge and sinks when pressed. Once per lesson screen, never in menus.
 * - Labels: a verb, one to three words, sentence case.
 * - Sizes: sm 32px / md 36px / lg 44px, radius 6 / 8 / 8. Every button keeps a 44x44 tap area.
 * - Depth (calm restyle, Dec 15): flat. Primary is a plain ink fill; secondary is
 *   a white button with a hairline border; ghost has no edge until hovered. All
 *   press the same way: down 1px, quickly.
 */
const buttonVariants = cva(
  [
    "group/btn relative inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-2 whitespace-nowrap font-medium",
    "outline-2 outline-offset-2 outline-transparent focus-visible:outline-ring",
    "transition-[background-color,background-image,box-shadow,color,transform,outline-offset] duration-150 ease-out active:translate-y-px active:duration-75",
    "disabled:pointer-events-none disabled:cursor-not-allowed aria-busy:cursor-progress",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ],
  {
    variants: {
      variant: {
        default: [
          "bg-ink text-white hover:bg-ink-hover",
          "disabled:bg-border disabled:text-dis disabled:shadow-none",
        ],
        secondary: [
          "bg-white text-ink shadow-[inset_0_0_0_1px_var(--input)] hover:bg-subtle active:bg-muted",
          "disabled:text-dis disabled:shadow-[0_0_0_1px_var(--border)]",
        ],
        soft: "bg-soft text-ink hover:bg-soft-hover active:bg-soft-press disabled:bg-muted disabled:text-dis",
        ghost: "bg-transparent font-medium text-ink-2 hover:bg-soft hover:text-ink active:bg-soft-hover disabled:text-dis",
        destructive: [
          "bg-bad text-white hover:bg-bad-hover active:bg-bad-dark focus-visible:outline-bad",
          "disabled:bg-border disabled:text-dis disabled:shadow-none",
        ],
        link: "h-auto! px-0! text-ink underline decoration-ink/25 decoration-[1.5px] underline-offset-4 hover:decoration-current active:scale-100",
        tactile: [
          "[--lip:2px] bg-ink text-white hover:bg-ink-hover",
          "shadow-[0_var(--lip)_0_var(--ink)]",
          "mb-[var(--lip)] duration-200 ease-out active:scale-100 active:translate-y-(--lip) active:duration-[34ms]",
          "active:shadow-[0_0_0_var(--ink)]",
          "disabled:translate-y-0 disabled:bg-muted disabled:text-dis disabled:shadow-[0_var(--lip)_0_var(--input)]",
        ],
        "tactile-ok": [
          "[--lip:2px] bg-ok text-white hover:bg-ok-hover",
          "shadow-[0_var(--lip)_0_var(--ok-dark)]",
          "mb-[var(--lip)] duration-200 ease-out active:scale-100 active:translate-y-(--lip) active:shadow-none active:duration-[34ms]",
        ],
        "tactile-bad": [
          "[--lip:2px] bg-bad text-white hover:bg-bad-hover focus-visible:outline-bad",
          "shadow-[0_var(--lip)_0_var(--bad-dark)]",
          "mb-[var(--lip)] duration-200 ease-out active:scale-100 active:translate-y-(--lip) active:shadow-none active:duration-[34ms]",
        ],
      },
      size: {
        sm: "h-8 rounded-md px-3 text-label after:absolute after:-inset-y-1.5 after:inset-x-0 [&_svg:not([class*='size-'])]:size-3.5",
        default: "h-9 rounded-lg px-3.5 text-sm after:absolute after:-inset-y-1 after:inset-x-0",
        lg: "h-11 rounded-lg px-5 text-body [&_svg:not([class*='size-'])]:size-[18px]",
        icon: "size-9 rounded-lg after:absolute after:-inset-1",
        "icon-sm": "size-8 rounded-md after:absolute after:-inset-1.5",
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
