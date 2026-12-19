import { cn } from "@/lib/utils";

/*
 * The showcase stage (round 6 design audit, "hardware bezel"): three quiet
 * planes so a product mock never sits flat on a flat page.
 *   1. Stage mat: the recessed warm well with a faint 16px dot grid that
 *      fades out toward the edges.
 *   2. Bezel: a 6px translucent white ring with a hairline.
 *   3. The white app surfaces inside (PreviewCard and friends).
 * `label` shows a small pill (like "Sample report") so a visitor never takes
 * example figures for their own.
 */
export function ShowcaseStage({
  children,
  label,
  className,
  inner,
  note,
  bare,
}: {
  children: React.ReactNode;
  label?: string;
  note?: React.ReactNode;
  /** The children bring their own bezels (the live landing demos). */
  bare?: boolean;
  className?: string;
  inner?: string;
}) {
  return (
    <div className={cn("relative overflow-hidden rounded-[28px] bg-stage p-4 shadow-[inset_0_0_0_1px_var(--stage-line)] sm:p-8 lg:p-10", className)} role={label ? "group" : undefined} aria-label={label}>
      <div aria-hidden="true" className="stage-dots pointer-events-none absolute inset-0" />
      {label ? (
        <span className="relative mb-4 inline-flex items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-1 text-caption font-semibold text-ink-2 shadow-[0_0_0_1px_var(--stage-line)] backdrop-blur-sm">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-brand" />
          {label}
        </span>
      ) : null}
      {bare ? (
        <div className={cn("relative", inner)}>{children}</div>
      ) : (
        <div className="relative rounded-[22px] bg-white/60 p-1.5 shadow-[0_0_0_1px_rgba(22,21,19,.06)]">
          <div className={cn("space-y-1.5", inner)}>{children}</div>
        </div>
      )}
      {note ? <p className="relative mt-4 text-center text-caption text-muted-foreground">{note}</p> : null}
    </div>
  );
}
