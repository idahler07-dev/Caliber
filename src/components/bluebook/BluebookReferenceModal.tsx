"use client";

import React, { useEffect, useRef, useState } from "react";
import { SatReferenceArtwork } from "@/components/sat/reference-sheet";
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
  const dragOffset = useRef<{ dx: number; dy: number } | null>(null);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  // Center horizontally on initial open
  useEffect(() => {
    if (!open) return;
    const width = Math.min(680, window.innerWidth - 24);
    setPos({
      x: Math.max(12, Math.round((window.innerWidth - width) / 2)),
      y: 78,
    });
  }, [open]);

  const handlePointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("button")) return;
    e.preventDefault();
    dragOffset.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y };

    const handleMove = (ev: PointerEvent) => {
      if (!dragOffset.current || !windowRef.current) return;
      const rect = windowRef.current.getBoundingClientRect();
      const maxX = Math.max(12, window.innerWidth - rect.width - 12);
      const maxY = Math.max(66, window.innerHeight - 64);

      setPos({
        x: Math.min(maxX, Math.max(12, ev.clientX - dragOffset.current.dx)),
        y: Math.min(maxY, Math.max(66, ev.clientY - dragOffset.current.dy)),
      });
    };

    const handleUp = () => {
      dragOffset.current = null;
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
    };

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
  };

  if (!open) return null;

  return (
    <section
      ref={windowRef}
      className="bb-ref-window"
      style={{ left: `${pos.x}px`, top: `${pos.y}px` }}
      role="dialog"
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
