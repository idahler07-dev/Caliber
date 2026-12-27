"use client";
/*
 * Official Digital SAT Math Reference Sheet (all 10 geometry figures + 3 arc/angle facts)
 * with crisp uniform SVG linework, italicized Georgia math variables, true stacked fractions,
 * and responsive desktop floating window + phone bottom sheet.
 */
import * as React from "react";
import { Close } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { useDialogFocus, useEscapeLayer } from "./escape-stack";

function Frac({ num, den }: { num: string; den: string }) {
  return (
    <span className="mx-0.5 inline-flex flex-col items-center align-middle text-[0.78em] leading-[1.08]" aria-label={`${num}/${den}`}>
      <span className="border-b border-current px-0.5">{num}</span>
      <span className="px-0.5">{den}</span>
    </span>
  );
}

function ShapeCard({
  className,
  label,
  children,
  formula,
  compact,
}: {
  className?: string;
  label: string;
  children: React.ReactNode;
  formula: React.ReactNode;
  compact?: boolean;
}) {
  return (
    <figure
      aria-label={label}
      className={cn(
        "m-0 flex flex-col items-center justify-between gap-2 rounded-[12px] border border-line-subtle bg-surface px-2.5 py-3 text-center",
        compact && "px-2 py-2.5",
        className,
      )}
    >
      <div className="flex w-full flex-1 items-center justify-center text-ink">{children}</div>
      <figcaption className="font-passage text-[13.5px] leading-[1.35] text-ink tabular-nums">{formula}</figcaption>
    </figure>
  );
}

export function SatReferenceArtwork({
  variant = "app",
  compact = false,
}: {
  variant?: "app" | "bluebook";
  compact?: boolean;
}) {
  const isBb = variant === "bluebook";
  return (
    <div className="space-y-4" aria-label="Math reference sheet">
      {/* Row 1: 2D Geometry (Circle, Rectangle, Triangle, Right Triangle, Special Right Triangles) */}
      <div className={cn("grid grid-cols-2 gap-2.5", !compact && "md:grid-cols-6")}>
        {/* 1. Circle */}
        <ShapeCard
          label="Circle: area equals pi r squared, circumference equals 2 pi r"
          compact={compact}
          className={cn(!compact && "md:col-span-1")}
          formula={
            <>
              <div>
                <i className="italic">A</i> = π<i className="italic">r</i>
                <sup>2</sup>
              </div>
              <div>
                <i className="italic">C</i> = 2π<i className="italic">r</i>
              </div>
            </>
          }
        >
          <svg viewBox="0 0 100 76" className="h-[68px] w-full max-w-[96px]" fill="none" aria-hidden="true">
            <circle cx="50" cy="38" r="28" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="50" cy="38" r="2.2" fill="currentColor" />
            <line x1="50" y1="38" x2="78" y2="38" stroke="currentColor" strokeWidth="1.4" />
            <text x="61" y="33" fontSize="13" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">
              r
            </text>
          </svg>
        </ShapeCard>

        {/* 2. Rectangle */}
        <ShapeCard
          label="Rectangle: area equals length times width"
          compact={compact}
          className={cn(!compact && "md:col-span-1")}
          formula={
            <>
              <i className="italic">A</i> = <i className="italic">ℓw</i>
            </>
          }
        >
          <svg viewBox="0 0 100 76" className="h-[68px] w-full max-w-[96px]" fill="none" aria-hidden="true">
            <rect x="14" y="21" width="64" height="36" stroke="currentColor" strokeWidth="1.5" />
            <text x="43" y="15" fontSize="13" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">
              ℓ
            </text>
            <text x="83" y="43" fontSize="13" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">
              w
            </text>
          </svg>
        </ShapeCard>

        {/* 3. Triangle */}
        <ShapeCard
          label="Triangle: area equals one half base times height"
          compact={compact}
          className={cn(!compact && "md:col-span-1")}
          formula={
            <>
              <i className="italic">A</i> = <Frac num="1" den="2" />
              <i className="italic">bh</i>
            </>
          }
        >
          <svg viewBox="0 0 100 76" className="h-[68px] w-full max-w-[96px]" fill="none" aria-hidden="true">
            <polygon points="12,60 88,60 40,14" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
            <line x1="40" y1="14" x2="40" y2="60" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 2.5" />
            <polyline points="40,51 49,51 49,60" stroke="currentColor" strokeWidth="1.2" fill="none" />
            <text x="44" y="42" fontSize="13" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">
              h
            </text>
            <text x="47" y="73" fontSize="13" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">
              b
            </text>
          </svg>
        </ShapeCard>

        {/* 4. Right Triangle */}
        <ShapeCard
          label="Right triangle: c squared equals a squared plus b squared"
          compact={compact}
          className={cn(!compact && "md:col-span-1")}
          formula={
            <>
              <i className="italic">c</i>
              <sup>2</sup> = <i className="italic">a</i>
              <sup>2</sup> + <i className="italic">b</i>
              <sup>2</sup>
            </>
          }
        >
          <svg viewBox="0 0 100 76" className="h-[68px] w-full max-w-[96px]" fill="none" aria-hidden="true">
            <polygon points="22,60 84,60 22,16" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
            <polyline points="22,50 32,50 32,60" stroke="currentColor" strokeWidth="1.2" fill="none" />
            <text x="10" y="42" fontSize="13" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">
              a
            </text>
            <text x="49" y="73" fontSize="13" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">
              b
            </text>
            <text x="57" y="34" fontSize="13" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">
              c
            </text>
          </svg>
        </ShapeCard>

        {/* 5. Special Right Triangles */}
        <ShapeCard
          label="Special right triangles: 30-60-90 with sides x, x root 3, 2x and 45-45-90 with sides s, s, s root 2"
          compact={compact}
          className={cn("col-span-2", !compact && "md:col-span-2")}
          formula={<span className="font-sans text-[12px] font-medium text-ink-2">Special Right Triangles</span>}
        >
          <svg viewBox="0 0 228 80" className="h-[72px] w-full max-w-[228px]" fill="none" aria-hidden="true">
            {/* 30-60-90 */}
            <polygon points="20,62 102,62 20,15" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
            <polyline points="20,53 29,53 29,62" stroke="currentColor" strokeWidth="1.2" fill="none" />
            <text x="23" y="34" fontSize="9.5" fontFamily="system-ui, sans-serif" fill="currentColor">
              60°
            </text>
            <text x="69" y="57" fontSize="9.5" fontFamily="system-ui, sans-serif" fill="currentColor">
              30°
            </text>
            <text x="7" y="43" fontSize="12.5" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">
              x
            </text>
            <text x="48" y="76" fontSize="12.5" fontFamily="Georgia, serif" fill="currentColor">
              <tspan fontStyle="italic">x</tspan>√3
            </text>
            <text x="61" y="32" fontSize="12.5" fontFamily="Georgia, serif" fill="currentColor">
              2<tspan fontStyle="italic">x</tspan>
            </text>

            {/* 45-45-90 */}
            <polygon points="140,62 192,62 140,10" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
            <polyline points="140,53 149,53 149,62" stroke="currentColor" strokeWidth="1.2" fill="none" />
            <text x="143" y="35" fontSize="9.5" fontFamily="system-ui, sans-serif" fill="currentColor">
              45°
            </text>
            <text x="163" y="57" fontSize="9.5" fontFamily="system-ui, sans-serif" fill="currentColor">
              45°
            </text>
            <text x="129" y="42" fontSize="12.5" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">
              s
            </text>
            <text x="162" y="76" fontSize="12.5" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">
              s
            </text>
            <text x="171" y="32" fontSize="12.5" fontFamily="Georgia, serif" fill="currentColor">
              <tspan fontStyle="italic">s</tspan>√2
            </text>
          </svg>
        </ShapeCard>
      </div>

      {/* Row 2: 3D Solids (Prism, Cylinder, Sphere, Cone, Pyramid) */}
      <div className={cn("grid grid-cols-2 gap-2.5", !compact && "md:grid-cols-5")}>
        {/* 6. Rectangular Solid */}
        <ShapeCard
          label="Rectangular solid: volume equals length times width times height"
          compact={compact}
          formula={
            <>
              <i className="italic">V</i> = <i className="italic">ℓwh</i>
            </>
          }
        >
          <svg viewBox="0 0 100 76" className="h-[68px] w-full max-w-[96px]" fill="none" aria-hidden="true">
            <rect x="14" y="28" width="48" height="32" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
            <polyline points="14,28 31,14 79,14 79,46 62,60" stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinejoin="round" />
            <line x1="62" y1="28" x2="79" y2="14" stroke="currentColor" strokeWidth="1.4" />
            <line x1="31" y1="14" x2="31" y2="46" stroke="currentColor" strokeWidth="1.1" strokeDasharray="3 2.5" />
            <line x1="14" y1="60" x2="31" y2="46" stroke="currentColor" strokeWidth="1.1" strokeDasharray="3 2.5" />
            <line x1="31" y1="46" x2="79" y2="46" stroke="currentColor" strokeWidth="1.1" strokeDasharray="3 2.5" />
            <text x="35" y="73" fontSize="12.5" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">
              ℓ
            </text>
            <text x="73" y="61" fontSize="12.5" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">
              w
            </text>
            <text x="84" y="34" fontSize="12.5" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">
              h
            </text>
          </svg>
        </ShapeCard>

        {/* 7. Right Circular Cylinder */}
        <ShapeCard
          label="Cylinder: volume equals pi r squared h"
          compact={compact}
          formula={
            <>
              <i className="italic">V</i> = π<i className="italic">r</i>
              <sup>2</sup>
              <i className="italic">h</i>
            </>
          }
        >
          <svg viewBox="0 0 100 76" className="h-[68px] w-full max-w-[96px]" fill="none" aria-hidden="true">
            <ellipse cx="48" cy="18" rx="25" ry="8.5" stroke="currentColor" strokeWidth="1.4" />
            <path d="M23 18v38c0 4.7 11.2 8.5 25 8.5s25-3.8 25-8.5V18" stroke="currentColor" strokeWidth="1.4" />
            <path d="M23 56c0-4.7 11.2-8.5 25-8.5s25 3.8 25 8.5" stroke="currentColor" strokeWidth="1.1" strokeDasharray="3 2.5" />
            <line x1="48" y1="18" x2="73" y2="18" stroke="currentColor" strokeWidth="1.25" />
            <circle cx="48" cy="18" r="1.8" fill="currentColor" />
            <text x="58" y="14" fontSize="12" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">
              r
            </text>
            <text x="78" y="42" fontSize="12.5" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">
              h
            </text>
          </svg>
        </ShapeCard>

        {/* 8. Sphere */}
        <ShapeCard
          label="Sphere: volume equals four thirds pi r cubed"
          compact={compact}
          formula={
            <>
              <i className="italic">V</i> = <Frac num="4" den="3" />π<i className="italic">r</i>
              <sup>3</sup>
            </>
          }
        >
          <svg viewBox="0 0 100 76" className="h-[68px] w-full max-w-[96px]" fill="none" aria-hidden="true">
            <circle cx="50" cy="38" r="27" stroke="currentColor" strokeWidth="1.5" />
            <path d="M23 38c0 5.5 12.1 10 27 10s27-4.5 27-10" stroke="currentColor" strokeWidth="1.2" />
            <path d="M23 38c0-5.5 12.1-10 27-10s27 4.5 27 10" stroke="currentColor" strokeWidth="1.1" strokeDasharray="3 2.5" />
            <circle cx="50" cy="38" r="2" fill="currentColor" />
            <line x1="50" y1="38" x2="73" y2="25" stroke="currentColor" strokeWidth="1.3" />
            <text x="55" y="28" fontSize="12" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">
              r
            </text>
          </svg>
        </ShapeCard>

        {/* 9. Right Circular Cone */}
        <ShapeCard
          label="Cone: volume equals one third pi r squared h"
          compact={compact}
          formula={
            <>
              <i className="italic">V</i> = <Frac num="1" den="3" />π<i className="italic">r</i>
              <sup>2</sup>
              <i className="italic">h</i>
            </>
          }
        >
          <svg viewBox="0 0 100 76" className="h-[68px] w-full max-w-[96px]" fill="none" aria-hidden="true">
            <path d="M50 11L23 56c0 4.6 12.1 8.5 27 8.5s27-3.9 27-8.5L50 11z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
            <path d="M23 56c0-4.6 12.1-8.5 27-8.5s27 3.9 27 8.5" stroke="currentColor" strokeWidth="1.1" strokeDasharray="3 2.5" />
            <line x1="50" y1="11" x2="50" y2="56" stroke="currentColor" strokeWidth="1.1" strokeDasharray="3 2.5" />
            <line x1="50" y1="56" x2="77" y2="56" stroke="currentColor" strokeWidth="1.2" />
            <polyline points="50,49 57,49 57,56" stroke="currentColor" strokeWidth="1" fill="none" />
            <text x="40" y="39" fontSize="12.5" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">
              h
            </text>
            <text x="61" y="52" fontSize="12" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">
              r
            </text>
          </svg>
        </ShapeCard>

        {/* 10. Rectangular Pyramid */}
        <ShapeCard
          label="Pyramid: volume equals one third length times width times height"
          compact={compact}
          className={cn("max-md:col-span-2", !compact && "md:col-span-1")}
          formula={
            <>
              <i className="italic">V</i> = <Frac num="1" den="3" />
              <i className="italic">ℓwh</i>
            </>
          }
        >
          <svg viewBox="0 0 100 76" className="h-[68px] w-full max-w-[96px]" fill="none" aria-hidden="true">
            <line x1="16" y1="60" x2="36" y2="45" stroke="currentColor" strokeWidth="1.1" strokeDasharray="3 2.5" />
            <line x1="36" y1="45" x2="84" y2="45" stroke="currentColor" strokeWidth="1.1" strokeDasharray="3 2.5" />
            <polyline points="16,60 64,60 84,45" stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinejoin="round" />
            <line x1="50" y1="10" x2="16" y2="60" stroke="currentColor" strokeWidth="1.4" />
            <line x1="50" y1="10" x2="64" y2="60" stroke="currentColor" strokeWidth="1.4" />
            <line x1="50" y1="10" x2="84" y2="45" stroke="currentColor" strokeWidth="1.4" />
            <line x1="50" y1="10" x2="36" y2="45" stroke="currentColor" strokeWidth="1.1" strokeDasharray="3 2.5" />
            <line x1="50" y1="10" x2="50" y2="52" stroke="currentColor" strokeWidth="1.1" strokeDasharray="3 2.5" />
            <polyline points="50,46 56,46 56,52" stroke="currentColor" strokeWidth="1" fill="none" />
            <text x="40" y="38" fontSize="12.5" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">
              h
            </text>
            <text x="38" y="73" fontSize="12.5" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">
              ℓ
            </text>
            <text x="77" y="61" fontSize="12.5" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">
              w
            </text>
          </svg>
        </ShapeCard>
      </div>

      {/* Exact 3 official arc & angle facts */}
      <ul
        className={cn(
          "m-0 space-y-1.5 rounded-[12px] px-4 py-3 text-[13.5px] leading-[1.45] text-ink list-disc pl-8",
          isBb ? "border border-[var(--bb-border)] bg-[#f4f6fa]" : "border border-line-subtle bg-surface-2/70",
        )}
      >
        <li>The number of degrees of arc in a circle is 360.</li>
        <li>The number of radians of arc in a circle is 2π.</li>
        <li>The sum of the measures in degrees of the angles of a triangle is 180.</li>
      </ul>
    </div>
  );
}

/**
 * Floating draggable reference sheet window on desktop; clean bottom sheet on phone.
 * Used in the Focus Practice player so students can inspect all 10 shapes without losing context.
 */
export function ReferenceSheetWindow({ open, onClose }: { open: boolean; onClose: () => void }) {
  const windowRef = React.useRef<HTMLElement>(null);
  const [pos, setPos] = React.useState({ x: 80, y: 88 });
  const [isDesktop, setIsDesktop] = React.useState(false);
  const [dragging, setDragging] = React.useState(false);
  const dragOffset = React.useRef<{ dx: number; dy: number } | null>(null);

  useEscapeLayer(open, onClose, 10);
  useDialogFocus(open, windowRef);

  const clampPos = React.useCallback((x: number, y: number) => {
    const rect = windowRef.current?.getBoundingClientRect();
    const w = rect?.width ?? Math.min(680, window.innerWidth - 32);
    const maxX = Math.max(16, window.innerWidth - w - 16);
    const maxY = Math.max(72, window.innerHeight - 80);
    return {
      x: Math.min(maxX, Math.max(16, x)),
      y: Math.min(maxY, Math.max(72, y)),
    };
  }, []);

  React.useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  React.useEffect(() => {
    if (!open || typeof window === "undefined") return;
    const width = Math.min(680, window.innerWidth - 32);
    setPos({
      x: Math.max(16, Math.round((window.innerWidth - width) / 2)),
      y: 88,
    });
    const onResize = () => setPos((prev) => clampPos(prev.x, prev.y));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [open, clampPos]);

  React.useEffect(() => {
    if (!dragging) return;
    const handleMove = (ev: PointerEvent) => {
      if (!dragOffset.current) return;
      setPos(clampPos(ev.clientX - dragOffset.current.dx, ev.clientY - dragOffset.current.dy));
    };
    const handleUp = () => {
      dragOffset.current = null;
      setDragging(false);
    };
    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleUp);
    return () => {
      dragOffset.current = null;
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleUp);
    };
  }, [dragging, clampPos]);

  function handlePointerDown(e: React.PointerEvent) {
    if (!isDesktop || e.button !== 0) return;
    if ((e.target as HTMLElement).closest("button")) return;
    e.preventDefault();
    dragOffset.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y };
    setDragging(true);
  }

  if (!open) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[68]">
      {/* Subtle scrim on phone only so desktop stays interactive and draggable */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className="pointer-events-auto absolute inset-0 bg-[rgba(17,17,17,0.28)] md:hidden"
      />
      <section
        ref={windowRef}
        tabIndex={-1}
        role="dialog"
        data-escape-managed="true"
        aria-modal={!isDesktop ? "true" : undefined}
        aria-label="Reference Sheet"
        style={isDesktop ? { left: pos.x, top: pos.y } : undefined}
        className={cn(
          "pointer-events-auto fixed flex flex-col overflow-hidden border border-line bg-surface shadow-[var(--shadow-lg)]",
          "md:max-h-[calc(100dvh-112px)] md:w-[min(680px,calc(100vw-32px))] md:rounded-[16px]",
          "max-md:inset-x-0 max-md:bottom-0 max-md:max-h-[84dvh] max-md:rounded-t-[20px] max-md:border-x-0 max-md:border-b-0",
        )}
      >
        {/* Drag handle pill (phone) */}
        <div aria-hidden="true" className="flex justify-center pt-2.5 md:hidden">
          <span className="h-1 w-9 rounded-full bg-line-strong/50" />
        </div>
        <header
          onPointerDown={handlePointerDown}
          className="flex h-12 shrink-0 select-none items-center justify-between gap-3 border-b border-line-subtle bg-surface-2/80 pr-2.5 pl-4 md:cursor-grab md:active:cursor-grabbing"
        >
          <div className="flex items-center gap-2">
            <h2 className="text-[14px] font-semibold text-ink">Reference Sheet</h2>
            <span className="text-[12px] text-ink-muted max-sm:hidden">Formulas &amp; figures</span>
          </div>
          <svg width="20" height="10" viewBox="0 0 20 10" fill="currentColor" className="text-ink-muted/60 max-md:hidden" aria-hidden="true">
            <circle cx="4" cy="3" r="1.2" />
            <circle cx="10" cy="3" r="1.2" />
            <circle cx="16" cy="3" r="1.2" />
            <circle cx="4" cy="7" r="1.2" />
            <circle cx="10" cy="7" r="1.2" />
            <circle cx="16" cy="7" r="1.2" />
          </svg>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reference sheet"
            className="grid size-8 cursor-pointer place-items-center rounded-[8px] text-ink-2 transition-colors hover:bg-surface hover:text-ink"
          >
            <Close className="size-4" aria-hidden="true" />
          </button>
        </header>
        <div
          tabIndex={0}
          className="min-h-0 flex-1 overflow-y-auto p-4 pb-[calc(20px+env(safe-area-inset-bottom))] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-action/30"
        >
          <SatReferenceArtwork />
        </div>
      </section>
    </div>
  );
}
