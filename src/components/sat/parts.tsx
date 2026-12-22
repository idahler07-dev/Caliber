"use client";
/*
 * Small parts the SAT screens share, drawn from the Quiet kit (design/SAT-SUITE-PLAN.md):
 * square grey icon buttons with a tooltip (the Bluebook tool bar), a plain tabular timer,
 * the cross-out key that sits beside a choice (outside the radio, so arrow keys still move
 * between answers), a skeleton shaped like a question, and a labelled field for filter rows.
 */
import * as React from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/controls";
import { Skeleton, Loading } from "@/components/ui/feedback";
import { Close, Undo, type Icon } from "@/components/ui/icons";
import { Tooltip } from "@/components/ui/overlays";
import { cn } from "@/lib/utils";

export function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

/* Square icon button with a tooltip. `pressed` makes it a toggle (filled soft background). */
export function ToolButton({
  icon: I,
  label,
  pressed,
  onClick,
  disabled,
  filled,
  className,
}: {
  icon: Icon;
  label: string;
  pressed?: boolean;
  onClick: () => void;
  disabled?: boolean;
  filled?: boolean;
  className?: string;
}) {
  return (
    <Tooltip content={label}>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={label}
        aria-pressed={pressed}
        onClick={onClick}
        disabled={disabled}
        className={cn("text-ink-2", pressed && "bg-soft text-ink hover:bg-soft-hover", className)}
      >
        <I className="size-[18px]" filled={filled} aria-hidden="true" />
      </Button>
    </Tooltip>
  );
}

/* The timer as plain tabular text; red only when time is nearly out (status, not decoration). */
export function TimerReadout({ sec, low, label }: { sec: number; low?: boolean; label: string }) {
  return (
    <span
      role="timer"
      aria-label={label}
      className={cn(
        "inline-flex h-8 min-w-[58px] items-center justify-center gap-1.5 px-1 text-sm font-medium tabular-nums",
        low ? "text-bad-dark" : "text-ink",
      )}
    >
      {low ? <span aria-hidden="true" className="size-1.5 rounded-full bg-bad-dot" /> : null}
      {formatClock(sec)}
    </span>
  );
}

/* A thin upright line between groups in a tool bar. */
export function BarDivider() {
  return <span aria-hidden="true" className="mx-1 h-5 w-px shrink-0 bg-border" />;
}

/* The cross-out key beside a choice: the letter struck through; once used it turns to Undo. */
export function CrossOutKey({
  letter,
  struck,
  onToggle,
  label,
  className,
}: {
  letter: string;
  struck: boolean;
  onToggle: () => void;
  label: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={struck}
      aria-label={label}
      className={cn(
        "relative flex w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl text-[12.5px] font-semibold outline-2 outline-offset-2 outline-transparent transition-colors duration-150 focus-visible:outline-ring",
        struck ? "bg-soft text-ink hover:bg-soft-hover" : "text-muted-foreground hover:bg-soft hover:text-ink",
        className,
      )}
    >
      {struck ? <Undo className="size-4" aria-hidden="true" /> : <span aria-hidden="true" className="line-through decoration-[1.5px]">{letter}</span>}
    </button>
  );
}

/* Loading: shaped like the question it replaces. */
export function QuestionSkeleton({ label = "Loading questions" }: { label?: string }) {
  return (
    <Loading label={label}>
      <div className="space-y-5" data-testid="player-loading">
        <div className="flex items-center justify-between border-b pb-3">
          <div className="space-y-2">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-3 w-40" />
          </div>
          <Skeleton className="h-8 w-40" />
        </div>
        <div className="max-w-3xl space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
        </div>
        <div className="grid max-w-3xl gap-2">
          {[0, 1, 2, 3].map((k) => (
            <Skeleton key={k} className="h-[52px] rounded-xl" />
          ))}
        </div>
      </div>
    </Loading>
  );
}

/* A panel that opens beside the work (calculator, reference, notes), with a title and a close key. */
export function ToolPanel({ title, onClose, children, className }: { title: string; onClose: () => void; children: React.ReactNode; className?: string }) {
  return (
    <section aria-label={title} className={cn("flex min-w-0 flex-col gap-3 rounded-[12px] bg-white p-4 shadow-[0_0_0_1px_var(--border)]", className)}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-medium text-ink-2">{title}</h2>
        <Button type="button" variant="ghost" size="icon-sm" onClick={onClose} aria-label={`Close ${title.toLowerCase()}`}>
          <Close className="size-4" aria-hidden="true" />
        </Button>
      </div>
      {children}
    </section>
  );
}

/* Label above a control, as every kit form. */
export function FilterField({ id, label, className, children }: { id: string; label: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <Label htmlFor={id} className="text-label font-medium text-muted-foreground">
        {label}
      </Label>
      {children}
    </div>
  );
}
