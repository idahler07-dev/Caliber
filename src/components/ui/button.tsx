import * as React from "react";
import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/*
 * Button (spec 02 section 1).
 * Sizes: sm 32 / default 40 (44 on phone) / lg 48 / xl 56. Text buttons are pills on every
 * page, as on the landing and Home (polish round 7); icon buttons keep their square.
 * Variants: main (tangerine, the one action that starts the page's work), default
 * (graphite: save, add, dialogs), secondary, ghost (quiet), link, danger, night.
 * "destructive", "soft" and "tactile" are older names kept so pages not yet
 * rebuilt still compile; they render as danger, secondary and primary.
 * Loading: label keeps its width, a 16 px spinner sits before it, aria-busy.
 */
const buttonVariants = cva(
  [
    "group/btn relative inline-flex shrink-0 cursor-pointer select-none items-center justify-center whitespace-nowrap font-medium",
    "transition-[background-color,border-color,color,transform,opacity] duration-(--dur-fast) ease-standard",
    "active:not-disabled:scale-[.98] active:duration-(--dur-instant)",
    "disabled:pointer-events-none disabled:cursor-not-allowed aria-busy:pointer-events-none",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ],
  {
    variants: {
      variant: {
        default:
          "bg-action text-on-action hover:bg-action-hover active:bg-action-press disabled:bg-surface-3 disabled:text-ink-faint",
        /* The page's one main action (SYS-10): tangerine, at most one per screen. */
        main: "bg-brand-deep text-white hover:bg-brand-deep-hover active:bg-brand-deep-hover disabled:bg-surface-3 disabled:text-ink-faint",
        secondary:
          "border border-line bg-surface text-ink hover:border-line-strong hover:bg-surface-2 active:bg-surface-3 disabled:border-line-subtle disabled:text-ink-faint",
        ghost: "bg-transparent text-ink-2 hover:bg-surface-2 hover:text-ink active:bg-surface-3 disabled:text-ink-faint",
        link: "h-auto! px-0! text-action underline-offset-[3px] decoration-1 hover:underline active:scale-100 active:opacity-80 disabled:text-ink-faint",
        danger:
          "border border-bad-line bg-surface text-bad-ink hover:bg-bad-bg active:bg-[color-mix(in_srgb,var(--bad-bg),var(--bad-ink)_4%)] disabled:border-line-subtle disabled:text-ink-faint",
        night: "bg-on-night text-night hover:opacity-92 disabled:opacity-40",
        /* older names */
        destructive:
          "border border-bad-line bg-surface text-bad-ink hover:bg-bad-bg disabled:border-line-subtle disabled:text-ink-faint",
        soft: "border border-line bg-surface text-ink hover:border-line-strong hover:bg-surface-2 active:bg-surface-3 disabled:text-ink-faint",
        tactile:
          "bg-action text-on-action hover:bg-action-hover active:bg-action-press disabled:bg-surface-3 disabled:text-ink-faint",
      },
      size: {
        sm: "h-8 gap-1.5 rounded-full px-3.5 text-[13px] leading-[18px] after:absolute after:-inset-y-1.5 after:inset-x-0",
        default: "h-11 gap-2 rounded-full px-5 text-body-sm md:h-10",
        lg: "h-12 gap-2 rounded-full px-6 text-[15px] leading-6 [&_svg:not([class*='size-'])]:size-5",
        xl: "h-14 gap-2.5 rounded-full px-7 text-[16px] leading-6 [&_svg:not([class*='size-'])]:size-5",
        icon: "size-11 rounded-full md:size-10 [&_svg:not([class*='size-'])]:size-5",
        "icon-md": "size-11 rounded-full md:size-10 [&_svg:not([class*='size-'])]:size-5",
        "icon-sm": "size-8 rounded-full after:absolute after:-inset-1.5",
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
  VariantProps<typeof buttonVariants> & { asChild?: boolean; loading?: boolean };

function Spinner({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={cn("csp size-4", className)} fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
      <path d="M8 1.75A6.25 6.25 0 0 1 14.25 8 6.25 6.25 0 0 1 8 14.25 6.25 6.25 0 0 1 1.75 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function Button({ className, variant, size, shape, asChild = false, loading = false, children, ...props }: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";
  return (
    <Comp
      data-slot="button"
      data-variant={variant ?? "default"}
      aria-busy={loading || undefined}
      className={cn(buttonVariants({ variant, size, shape }), className)}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {loading ? <Spinner /> : null}
          {children}
        </>
      )}
    </Comp>
  );
}

/** Trailing arrow that nudges 2 px on hover (landing CTAs and "Start" buttons only). */
function ButtonArrow() {
  return (
    <svg
      viewBox="0 0 16 16"
      className="size-4 transition-transform duration-(--dur-base) ease-standard group-hover/btn:translate-x-0.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  );
}

export { Button, ButtonArrow, Spinner, buttonVariants };
export type { ButtonProps };
