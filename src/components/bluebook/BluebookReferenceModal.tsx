"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { SatReferenceArtwork } from "@/components/sat/reference-sheet";
import { useDialogFocus, useEscapeLayer } from "@/components/sat/escape-stack";
import "./bluebook-math.css";

interface BluebookReferenceModalProps {
  open: boolean;
  onClose: () => void;
}

/* Non-blocking, draggable, viewport-clamped reference window with the 10 official
   Digital SAT geometry figures and the 3 angle/arc facts. */
export function BluebookReferenceModal({ open, onClose }: BluebookReferenceModalProps) {
  const windowRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 80, y: 84 });
  const [dragging, setDragging] = useState(false);
  const dragOffset = useRef<{ dx: number; dy: number } | null>(null);

  useEscapeLayer(open, onClose, 10);
  useDialogFocus(open, windowRef);

  const clampPos = useCallback((x: number, y: number) => {
    const rect = windowRef.current?.getBoundingClientRect();
    const w = rect?.width ?? Math.min(680, window.innerWidth - 24);
    const maxX = Math.max(12, window.innerWidth - w - 12);
    const maxY = Math.max(66, window.innerHeight - 64);
    return {
      x: Math.min(maxX, Math.max(12, x)),
      y: Math.min(maxY, Math.max(66, y)),
    };
  }, []);

  // Center horizontally on initial open and clamp on resize
  useEffect(() => {
    if (!open) return;
    const width = Math.min(680, window.innerWidth - 24);
    setPos({
      x: Math.max(12, Math.round((window.innerWidth - width) / 2)),
      y: 78,
    });
    const onResize = () => setPos((prev) => clampPos(prev.x, prev.y));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [open, clampPos]);

  useEffect(() => {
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

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest("button")) return;
    e.preventDefault();
    dragOffset.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y };
    setDragging(true);
  };

  if (!open) return null;

  return (
    <section
      ref={windowRef}
      tabIndex={-1}
      className="bb-ref-window"
      style={{ left: `${pos.x}px`, top: `${pos.y}px` }}
      role="dialog"
      data-escape-managed="true"
      aria-label="Reference Sheet"
    >
      <header className="bb-ref-header" onPointerDown={handlePointerDown}>
        <h3 className="bb-ref-title">Reference Sheet</h3>
        <div className="bb-ref-grip" aria-hidden="true">
          <svg width="20" height="10" viewBox="0 0 20 10" fill="currentColor">
            <circle cx="4" cy="3" r="1.2" />
            <circle cx="10" cy="3" r="1.2" />
            <circle cx="16" cy="3" r="1.2" />
            <circle cx="4" cy="7" r="1.2" />
            <circle cx="10" cy="7" r="1.2" />
            <circle cx="16" cy="7" r="1.2" />
          </svg>
        </div>
        <button type="button" className="bb-ref-close" aria-label="Close Reference Sheet" onClick={onClose}>
          ×
        </button>
      </header>

      <div className="bb-ref-body">
        <SatReferenceArtwork variant="bluebook" />
      </div>
    </section>
  );
}
