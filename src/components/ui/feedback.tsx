"use client";
/*
 * States every page needs (PLAN 11.6): loading skeletons, empty, error,
 * offline, plus the toast. Copy follows PLAN 12: say what happened and what
 * to do next, never blame the student.
 * - Skeleton: shaped like the content it replaces; a soft sheen, still for reduced motion.
 * - EmptyState: icon tile or a spot illustration (`art`), title, one line, one button (never a cartoon).
 * - Toast: Sonner, bottom right on desktop and above the tabs on phone; "Undo" where it can be undone.
 */
import * as React from "react";
import { Toaster as Sonner, toast } from "sonner";
import { Offline, Undo, type Icon } from "./icons";
import { Button } from "./button";
import { Illustration, type IllustrationName } from "./illustration";
import { cn } from "@/lib/utils";
import { IconChip } from "./icon-chip";

export function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      aria-hidden="true"
      data-slot="skeleton"
      className={cn(
        "rounded-lg bg-[linear-gradient(90deg,var(--tile)_0%,var(--tile)_40%,var(--subtle)_50%,var(--tile)_60%,var(--tile)_100%)] bg-size-[200%_100%] animate-[shimmer_1.6s_linear_infinite] motion-reduce:animate-none",
        className,
      )}
      {...props}
    />
  );
}

/* A loading region: announces once, hides the shapes from screen readers. */
export function Loading({ label = "Loading", children }: { label?: string; children: React.ReactNode }) {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  art,
  artSize = "md",
  title,
  line,
  action,
  className,
}: {
  icon?: Icon;
  /** A spot illustration in place of the icon tile (design/illustrations). */
  art?: IllustrationName;
  artSize?: "sm" | "md";
  title: string;
  line: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center px-6 py-10 text-center", className)}>
      {art ? (
        <Illustration name={art} size={artSize} className="-mb-1" />
      ) : Icon ? (
        <IconChip icon={Icon} size="lg" className="size-12 rounded-[14px]" />
      ) : null}
      <h3 className="mt-4 text-base font-semibold leading-6 tracking-[-.01em] text-ink">{title}</h3>
      <p className="mt-1 max-w-[36ch] text-sm leading-[22px] text-muted-foreground">{line}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({
  onRetry,
  line = "We couldn't load this. Your work is safe.",
  art = true,
}: {
  onRetry?: () => void;
  line?: string;
  art?: boolean;
}) {
  return (
    <div role="alert" className="flex flex-col items-center px-6 py-10 text-center">
      {art && <Illustration name="error" size="sm" className="mb-3" />}
      <h3 className="text-base font-semibold leading-6 text-ink">Something went wrong</h3>
      <p className="mt-1 max-w-[40ch] text-sm leading-[22px] text-muted-foreground">{line}</p>
      {onRetry && (
        <Button variant="secondary" className="mt-5" onClick={onRetry}>
          <Undo />
          Try again
        </Button>
      )}
    </div>
  );
}

function subscribeToConnection(notify: () => void) {
  window.addEventListener("online", notify);
  window.addEventListener("offline", notify);
  return () => {
    window.removeEventListener("online", notify);
    window.removeEventListener("offline", notify);
  };
}

export function OfflineBanner() {
  const offline = React.useSyncExternalStore(subscribeToConnection, () => !navigator.onLine, () => false);
  return (
    <div role="status" className="bg-warn-bg text-warn-ink">
      {offline && (
        <div className="mx-auto flex min-h-9 max-w-[1200px] items-center gap-2 px-5 py-1.5 text-body-sm md:px-6 xl:px-10">
          <Offline className="size-4 shrink-0" aria-hidden="true" />
          You’re offline. Changes may not save.
        </div>
      )}
    </div>
  );
}

/* Mount once at the app root. Call toast("Added to your list", { action: { label: "Undo", onClick } }). */
export function Toaster() {
  return (
    <Sonner
      position="bottom-right"
      offset={24}
      mobileOffset={{ bottom: 80 }}
      gap={8}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "flex w-[356px] max-w-[calc(100vw-32px)] items-center gap-3 rounded-[14px] bg-ink px-4 py-3 text-sm font-medium text-white shadow-[var(--sh-lg)]",
          title: "flex-1",
          description: "text-white/70",
          actionButton:
            "ml-auto h-8 shrink-0 cursor-pointer rounded-lg bg-white/12 px-3 text-label font-semibold text-white outline-2 outline-offset-2 outline-transparent hover:bg-white/20 focus-visible:outline-white",
          icon: "text-white",
        },
      }}
    />
  );
}

export { toast };
