import * as React from "react";
import { RefreshCw } from "./icons";
import { Button } from "./button";
import { CaliberMark } from "./logo";
import { Card } from "./controls";
import { Illustration, type IllustrationName } from "./illustration";
import { cn } from "@/lib/utils";
import { ICON_CHIP } from "@/components/ui/icon-chip";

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
  art?: IllustrationName | React.ReactElement;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <Card
      className={cn(
        "items-center justify-center rounded-[16px] bg-white py-12 text-center",
        React.isValidElement(art) && "isolate overflow-hidden",
        className,
      )}
    >
      {React.isValidElement(art) ? art : art ? (
        <Illustration name={art} />
      ) : icon ? (
        <div className={cn(ICON_CHIP, "size-11 rounded-[12px]")}>{icon}</div>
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
        "items-center justify-center rounded-[16px] bg-white py-12 text-center",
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
    <div aria-hidden="true" className={cn("rounded-[12px] border border-line bg-white p-5", className)}>
      <span className="skeleton h-3 w-24" />
      <span className="skeleton mt-3 h-6 w-48" />
      <div className="mt-4 space-y-2">
        <span className="skeleton h-4 w-full" />
        <span className="skeleton h-4 w-4/5" />
      </div>
    </div>
  );
}

/* Keep one live status while the signed-in route streams into the shell. */
export function PageSkeleton() {
  return (
    <div role="status" aria-label="Loading page" className="space-y-7 pt-5 md:pt-8">
      <div aria-hidden="true" className="flex items-center gap-3">
        <CaliberMark size={28} />
        <span className="text-sm font-medium text-ink-muted">Loading…</span>
      </div>
      <div aria-hidden="true" className="space-y-6">
        <div className="space-y-3">
          <span className="skeleton h-8 w-3/5 max-w-72" />
          <span className="skeleton h-4 w-4/5 max-w-md" />
        </div>
        <div className="grid gap-4 md:grid-cols-[3fr_2fr]">
          {[0, 1].map((i) => (
            <div key={i} className="space-y-4 rounded-2xl border border-line p-5 md:p-6">
              <span className="skeleton h-4 w-2/5 max-w-40" />
              <span className="skeleton h-6 w-3/4 max-w-64" />
              <span className="skeleton h-2 w-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export type FitCategoryKind = "REACH" | "MATCH" | "SAFETY";

/* Fit as a compact muted chip: neutral fill, one small warm dot, a short label. */
const CATEGORY_STYLE: Record<FitCategoryKind, { label: string; on: number; pill: string; bar: string }> = {
  REACH: { label: "Reach", on: 1, pill: "bg-tile text-ink-2", bar: "bg-bad-dot" },
  MATCH: { label: "Match", on: 2, pill: "bg-tile text-ink-2", bar: "bg-warn-dot" },
  SAFETY: { label: "Safety", on: 3, pill: "bg-tile text-ink-2", bar: "bg-ok-dot" },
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
        "inline-flex h-6 shrink-0 items-center gap-1.5 rounded-[8px] bg-white px-2 text-label leading-5 font-semibold whitespace-nowrap text-ink shadow-[0_0_0_1px_var(--border)]",
        className,
      )}
    >
      <span aria-hidden="true" className={cn("size-2 rounded-full", meta.bar)} />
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

/** The words alone, for rows where a coloured dot would compete with the fit colours. */
export const affordabilityLabel = (risk: AffordabilityRiskKind) => AFFORDABILITY_STYLE[risk].label;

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
