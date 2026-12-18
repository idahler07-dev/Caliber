import * as React from "react";
import { RefreshCw } from "./icons";
import { Button } from "./button";
import { Card } from "./controls";
import { Illustration, type IllustrationName } from "./illustration";
import { cn } from "@/lib/utils";

export function EmptyState({
  icon,
  art,
  title,
  description,
  action,
  className,
}: {
  icon?: React.ReactNode;
  /** A spot illustration in place of the icon tile (design/illustrations). */
  art?: IllustrationName;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <Card
      className={cn(
        "items-center justify-center rounded-[20px] bg-white py-12 text-center shadow-[0_0_0_1px_var(--border)]",
        className,
      )}
    >
      {art ? (
        <Illustration name={art} />
      ) : icon ? (
        <div className="grid size-11 place-items-center rounded-xl bg-tile text-ink-2">{icon}</div>
      ) : null}
      <div className="max-w-md space-y-1.5">
        <h2 className="text-base font-semibold tracking-[-0.01em] text-ink">{title}</h2>
        <p className="text-sm leading-relaxed text-ink-2">{description}</p>
      </div>
      {action ? <div className="pt-1">{action}</div> : null}
    </Card>
  );
}

export function ErrorState({
  title = "Something went wrong",
  description = "We couldn't load this right now. Your saved work is safe.",
  onRetry,
  action,
  className,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <Card
      role="alert"
      className={cn(
        "items-center justify-center rounded-[20px] bg-white py-12 text-center shadow-[0_0_0_1px_var(--border)]",
        className,
      )}
    >
      <Illustration name="error" />
      <div className="max-w-md space-y-1.5">
        <h2 className="text-base font-semibold tracking-[-0.01em] text-ink">{title}</h2>
        <p className="text-sm leading-relaxed text-ink-2">{description}</p>
      </div>
      {onRetry ? (
        <Button variant="secondary" onClick={onRetry}>
          <RefreshCw className="size-4" aria-hidden="true" />
          Try again
        </Button>
      ) : (
        action
      )}
    </Card>
  );
}

export function CardSkeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "animate-pulse rounded-[20px] bg-white p-5 shadow-[0_0_0_1px_var(--border)]",
        className,
      )}
    >
      <div className="h-3 w-24 rounded-full bg-tile" />
      <div className="mt-3 h-6 w-48 rounded-lg bg-tile" />
      <div className="mt-4 space-y-2">
        <div className="h-4 w-full rounded-md bg-subtle" />
        <div className="h-4 w-4/5 rounded-md bg-subtle" />
      </div>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div role="status" aria-label="Loading page" className="space-y-8 py-10">
      <div className="animate-pulse space-y-3 border-b pb-8">
        <div className="h-3 w-20 rounded-full bg-tile" />
        <div className="h-10 w-64 rounded-xl bg-tile" />
        <div className="h-4 w-96 max-w-full rounded-md bg-subtle" />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <CardSkeleton />
        <CardSkeleton />
      </div>
      <CardSkeleton className="h-48" />
    </div>
  );
}

export type FitCategoryKind = "REACH" | "MATCH" | "SAFETY";

/* Signal colours: reach is red (hard), match yellow (in between), safety green (likely). */
const CATEGORY_STYLE: Record<FitCategoryKind, { label: string; on: number; pill: string; bar: string }> = {
  REACH: { label: "Reach", on: 1, pill: "bg-bad-bg text-bad-dark", bar: "bg-bad-dot" },
  MATCH: { label: "Match", on: 2, pill: "bg-warn-bg text-warn", bar: "bg-warn-dot" },
  SAFETY: { label: "Safety", on: 3, pill: "bg-ok-bg text-ok-dark", bar: "bg-ok-dot" },
};

export function CategoryTag({
  category,
  className,
}: {
  category: FitCategoryKind;
  className?: string;
}) {
  const meta = CATEGORY_STYLE[category];
  return (
    <span
      data-slot="category-tag"
      className={cn(
        "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2 text-label leading-5 font-semibold whitespace-nowrap",
        meta.pill,
        className,
      )}
    >
      <span aria-hidden="true" className="flex items-end gap-[2px]">
        {[0, 1, 2].map((n) => (
          <span
            key={n}
            className={cn("w-[3px] rounded-full", n < meta.on ? meta.bar : "bg-black/10")}
            style={{ height: 5 + n * 2.5 }}
          />
        ))}
      </span>
      {meta.label}
    </span>
  );
}

export type AffordabilityRiskKind =
  | "LIKELY_AFFORDABLE"
  | "DEPENDS_ON_FULL_AID"
  | "BUDGET_STRETCH";

const AFFORDABILITY_STYLE: Record<
  AffordabilityRiskKind,
  { label: string; dot: string; textClass: string }
> = {
  LIKELY_AFFORDABLE: {
    label: "Likely affordable",
    dot: "bg-ok-dot",
    textClass: "text-ink-2",
  },
  DEPENDS_ON_FULL_AID: {
    label: "Depends on full aid",
    dot: "bg-warn-dot",
    textClass: "text-ink-2",
  },
  BUDGET_STRETCH: {
    label: "Budget stretch",
    dot: "bg-bad-dot",
    textClass: "text-bad-dark",
  },
};

export function AffordabilityBadge({
  risk,
  className,
}: {
  risk: AffordabilityRiskKind;
  className?: string;
}) {
  const meta = AFFORDABILITY_STYLE[risk];
  return (
    <span
      data-slot="affordability-badge"
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 text-label leading-5 font-medium whitespace-nowrap",
        meta.textClass,
        className,
      )}
    >
      <span aria-hidden="true" className={cn("size-1.5 rounded-full", meta.dot)} />
      {meta.label}
    </span>
  );
}
