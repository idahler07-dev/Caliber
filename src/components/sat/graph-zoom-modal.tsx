"use client";
/*
 * Interactive zoom & pan modal for SAT graphs, charts, and geometry figures.
 * Scales SVGs natively via explicit container dimensions so vector lines stay
 * razor-sharp up to 350% zoom, with pointer drag-to-pan, Ctrl/Cmd+wheel zoom,
 * mobile pinch-to-zoom, and keyboard controls (+, -, 0, Esc).
 */
import * as React from "react";
import { createPortal } from "react-dom";
import { Close } from "@/components/ui/icons";
import { useDialogFocus, useEscapeLayer } from "./escape-stack";

const MIN_ZOOM = 100;
const MAX_ZOOM = 350;
const STEP_ZOOM = 25;
const DEFAULT_ZOOM = 150;

function clampZoom(z: number) {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(z)));
}

export function GraphZoomModal({
  open,
  svgHtml,
  imgSrc,
  imgAlt,
  baseWidth,
  baseHeight,
  onClose,
}: {
  open: boolean;
  svgHtml?: string | null;
  imgSrc?: string | null;
  imgAlt?: string;
  baseWidth: number;
  baseHeight: number;
  onClose: () => void;
}) {
  const [zoom, setZoom] = React.useState(DEFAULT_ZOOM);
  const [mounted, setMounted] = React.useState(false);
  const dialogRef = React.useRef<HTMLElement>(null);
  const scrollerRef = React.useRef<HTMLDivElement>(null);
  const dragRef = React.useRef<{ x: number; y: number; sl: number; st: number } | null>(null);
  const pinchRef = React.useRef<{ dist: number; zoom: number } | null>(null);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    if (open) setZoom(DEFAULT_ZOOM);
  }, [open, svgHtml, imgSrc]);

  useEscapeLayer(open, onClose, 20);
  useDialogFocus(open, dialogRef);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "+" || e.key === "=") {
        e.preventDefault();
        setZoom((z) => clampZoom(z + STEP_ZOOM));
      } else if (e.key === "-" || e.key === "_") {
        e.preventDefault();
        setZoom((z) => clampZoom(z - STEP_ZOOM));
      } else if (e.key === "0") {
        e.preventDefault();
        setZoom(100);
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open]);

  React.useEffect(() => {
    if (!open) return;
    const el = scrollerRef.current;
    if (!el) return;
    const handlePinchMove = (e: TouchEvent) => {
      if (e.touches.length !== 2 || !pinchRef.current) return;
      e.preventDefault();
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      if (pinchRef.current.dist <= 0) return;
      setZoom(clampZoom((pinchRef.current.zoom * dist) / pinchRef.current.dist));
    };
    el.addEventListener("touchmove", handlePinchMove, { passive: false });
    return () => el.removeEventListener("touchmove", handlePinchMove);
  }, [open]);

  if (!mounted || !open || (!svgHtml && !imgSrc)) return null;

  const safeW = Math.max(180, Math.min(900, Math.round(baseWidth || 320)));
  const ratio = baseWidth > 0 && baseHeight > 0 ? baseHeight / baseWidth : 0.75;
  const safeH = Math.max(120, Math.round(safeW * ratio));
  const scaledW = Math.round((safeW * zoom) / 100);
  const scaledH = Math.round((safeH * zoom) / 100);

  function onWheel(e: React.WheelEvent<HTMLDivElement>) {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? STEP_ZOOM : -STEP_ZOOM;
    setZoom((z) => clampZoom(z + delta));
  }

  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "touch" || e.button !== 0) return;
    const el = scrollerRef.current;
    if (!el) return;
    dragRef.current = { x: e.clientX, y: e.clientY, sl: el.scrollLeft, st: el.scrollTop };
    el.setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragRef.current || !scrollerRef.current) return;
    scrollerRef.current.scrollLeft = dragRef.current.sl - (e.clientX - dragRef.current.x);
    scrollerRef.current.scrollTop = dragRef.current.st - (e.clientY - dragRef.current.y);
  }

  function onPointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragRef.current) return;
    dragRef.current = null;
    try {
      scrollerRef.current?.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture already released.
    }
  }

  function touchDist(touches: React.TouchList) {
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.hypot(dx, dy);
  }

  function onTouchStart(e: React.TouchEvent<HTMLDivElement>) {
    if (e.touches.length === 2) {
      pinchRef.current = { dist: touchDist(e.touches), zoom };
    }
  }

  function onTouchEnd() {
    pinchRef.current = null;
  }

  return createPortal(
    <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-6">
      <div aria-hidden="true" className="absolute inset-0 bg-[rgba(17,17,17,0.52)]" onClick={onClose} />
      <section
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        data-escape-managed="true"
        aria-label="Zoomed graph"
        aria-modal="true"
        className="relative z-10 flex max-h-[90dvh] w-full max-w-[960px] flex-col overflow-hidden rounded-[16px] border border-line bg-surface shadow-[var(--shadow-lg)]"
      >
        <header className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-line-subtle bg-surface-2/85 pr-2.5 pl-4">
          <h2 className="text-[14px] font-semibold text-ink">Graph</h2>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setZoom((z) => clampZoom(z - STEP_ZOOM))}
              disabled={zoom <= MIN_ZOOM}
              aria-label="Zoom out"
              className="grid size-8 cursor-pointer place-items-center rounded-[8px] border border-line bg-surface text-[16px] font-medium text-ink transition-colors hover:bg-surface-2 disabled:cursor-default disabled:opacity-40"
            >
              −
            </button>
            <span
              data-testid="zoom-percent"
              className="min-w-[52px] text-center text-[13px] font-medium text-ink tabular-nums"
              aria-live="polite"
            >
              {zoom}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => clampZoom(z + STEP_ZOOM))}
              disabled={zoom >= MAX_ZOOM}
              aria-label="Zoom in"
              className="grid size-8 cursor-pointer place-items-center rounded-[8px] border border-line bg-surface text-[16px] font-medium text-ink transition-colors hover:bg-surface-2 disabled:cursor-default disabled:opacity-40"
            >
              +
            </button>
            <button
              type="button"
              onClick={() => setZoom(100)}
              className="ml-1 inline-flex h-8 cursor-pointer items-center rounded-[8px] border border-line bg-surface px-2.5 text-[12px] font-medium text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink"
            >
              Reset
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close zoomed graph"
              className="ml-1 grid size-8 cursor-pointer place-items-center rounded-[8px] text-ink-2 transition-colors hover:bg-surface hover:text-ink"
            >
              <Close className="size-4" aria-hidden="true" />
            </button>
          </div>
        </header>

        <div
          ref={scrollerRef}
          tabIndex={0}
          onWheel={onWheel}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          className="min-h-[260px] flex-1 cursor-grab overflow-auto bg-paper p-4 outline-none active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-action/30 sm:p-6"
        >
          <div className="flex min-h-full min-w-full items-center justify-center">
            <div
              className="sat-zoom-stage box-content shrink-0 rounded-[12px] border border-line-subtle bg-white p-3 shadow-[var(--shadow-xs)]"
              style={{ width: scaledW, height: scaledH }}
            >
              {svgHtml ? (
                <div
                  className="h-full w-full"
                  dangerouslySetInnerHTML={{ __html: svgHtml }}
                />
              ) : imgSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imgSrc} alt={imgAlt || "Zoomed graph"} className="h-full w-full object-contain" />
              ) : null}
            </div>
          </div>
        </div>
      </section>
    </div>,
    document.body,
  );
}
