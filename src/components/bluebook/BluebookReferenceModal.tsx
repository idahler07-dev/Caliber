"use client";

import React, { useEffect, useRef, useState } from "react";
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
        <div className="bb-ref-grid">
          {/* 1. Circle */}
          <div className="bb-ref-card">
            <svg className="bb-ref-svg" viewBox="0 0 100 72" fill="none">
              <circle cx="50" cy="36" r="28" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="50" cy="36" r="2" fill="currentColor" />
              <line x1="50" y1="36" x2="78" y2="36" stroke="currentColor" strokeWidth="1.4" />
              <text x="61" y="32" fontSize="12" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">r</text>
            </svg>
            <div className="bb-ref-formula">
              <i>A</i> = π<i>r</i><sup>2</sup>
              <br />
              <i>C</i> = 2π<i>r</i>
            </div>
          </div>

          {/* 2. Rectangle */}
          <div className="bb-ref-card">
            <svg className="bb-ref-svg" viewBox="0 0 100 72" fill="none">
              <rect x="16" y="20" width="62" height="36" stroke="currentColor" strokeWidth="1.5" />
              <text x="44" y="15" fontSize="12" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">ℓ</text>
              <text x="82" y="42" fontSize="12" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">w</text>
            </svg>
            <div className="bb-ref-formula">
              <i>A</i> = <i>ℓw</i>
            </div>
          </div>

          {/* 3. Triangle */}
          <div className="bb-ref-card">
            <svg className="bb-ref-svg" viewBox="0 0 100 72" fill="none">
              <polygon points="14,58 86,58 42,14" stroke="currentColor" strokeWidth="1.5" fill="none" />
              <line x1="42" y1="14" x2="42" y2="58" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 2" />
              <polyline points="42,50 50,50 50,58" stroke="currentColor" strokeWidth="1.2" fill="none" />
              <text x="45" y="40" fontSize="12" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">h</text>
              <text x="46" y="70" fontSize="12" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">b</text>
            </svg>
            <div className="bb-ref-formula">
              <i>A</i> = ½<i>bh</i>
            </div>
          </div>

          {/* 4. Right Triangle (Pythagorean) */}
          <div className="bb-ref-card">
            <svg className="bb-ref-svg" viewBox="0 0 100 72" fill="none">
              <polygon points="22,58 82,58 22,16" stroke="currentColor" strokeWidth="1.5" fill="none" />
              <polyline points="22,49 31,49 31,58" stroke="currentColor" strokeWidth="1.2" fill="none" />
              <text x="11" y="40" fontSize="12" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">a</text>
              <text x="48" y="70" fontSize="12" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">b</text>
              <text x="55" y="34" fontSize="12" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">c</text>
            </svg>
            <div className="bb-ref-formula">
              <i>c</i><sup>2</sup> = <i>a</i><sup>2</sup> + <i>b</i><sup>2</sup>
            </div>
          </div>

          {/* 5. Special Right Triangles (30-60-90 & 45-45-90) */}
          <div className="bb-ref-card bb-ref-card--wide">
            <svg className="bb-ref-svg bb-ref-svg--wide" viewBox="0 0 210 72" fill="none">
              {/* 30-60-90 */}
              <polygon points="18,58 92,58 18,16" stroke="currentColor" strokeWidth="1.5" fill="none" />
              <polyline points="18,50 26,50 26,58" stroke="currentColor" strokeWidth="1.2" fill="none" />
              <text x="20" y="31" fontSize="9.5" fill="currentColor">60°</text>
              <text x="64" y="54" fontSize="9.5" fill="currentColor">30°</text>
              <text x="6" y="40" fontSize="11.5" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">x</text>
              <text x="45" y="70" fontSize="11.5" fontFamily="Georgia, serif" fill="currentColor">
                <tspan fontStyle="italic">x</tspan>√3
              </text>
              <text x="56" y="32" fontSize="11.5" fontFamily="Georgia, serif" fill="currentColor">
                2<tspan fontStyle="italic">x</tspan>
              </text>

              {/* 45-45-90 */}
              <polygon points="128,58 176,58 128,14" stroke="currentColor" strokeWidth="1.5" fill="none" />
              <polyline points="128,50 136,50 136,58" stroke="currentColor" strokeWidth="1.2" fill="none" />
              <text x="130" y="29" fontSize="9.5" fill="currentColor">45°</text>
              <text x="152" y="54" fontSize="9.5" fill="currentColor">45°</text>
              <text x="118" y="40" fontSize="11.5" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">s</text>
              <text x="148" y="70" fontSize="11.5" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">s</text>
              <text x="155" y="33" fontSize="11.5" fontFamily="Georgia, serif" fill="currentColor">
                <tspan fontStyle="italic">s</tspan>√2
              </text>
            </svg>
            <div className="bb-ref-formula">Special Right Triangles</div>
          </div>

          {/* 6. Rectangular Prism */}
          <div className="bb-ref-card">
            <svg className="bb-ref-svg" viewBox="0 0 100 72" fill="none">
              <rect x="16" y="26" width="48" height="32" stroke="currentColor" strokeWidth="1.4" />
              <polyline points="16,26 32,14 80,14 80,46 64,58" stroke="currentColor" strokeWidth="1.4" fill="none" />
              <line x1="64" y1="26" x2="80" y2="14" stroke="currentColor" strokeWidth="1.4" />
              <line x1="32" y1="14" x2="32" y2="46" stroke="currentColor" strokeWidth="1" strokeDasharray="3 2" />
              <line x1="16" y1="58" x2="32" y2="46" stroke="currentColor" strokeWidth="1" strokeDasharray="3 2" />
              <line x1="32" y1="46" x2="80" y2="46" stroke="currentColor" strokeWidth="1" strokeDasharray="3 2" />
              <text x="36" y="69" fontSize="11.5" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">ℓ</text>
              <text x="74" y="60" fontSize="11.5" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">w</text>
              <text x="84" y="34" fontSize="11.5" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">h</text>
            </svg>
            <div className="bb-ref-formula">
              <i>V</i> = <i>ℓwh</i>
            </div>
          </div>

          {/* 7. Right Circular Cylinder */}
          <div className="bb-ref-card">
            <svg className="bb-ref-svg" viewBox="0 0 100 72" fill="none">
              <ellipse cx="48" cy="18" rx="24" ry="8" stroke="currentColor" strokeWidth="1.4" />
              <path d="M24 18v36c0 4.4 10.7 8 24 8s24-3.6 24-8V18" stroke="currentColor" strokeWidth="1.4" />
              <path d="M24 54c0-4.4 10.7-8 24-8s24 3.6 24 8" stroke="currentColor" strokeWidth="1" strokeDasharray="3 2" />
              <line x1="48" y1="18" x2="72" y2="18" stroke="currentColor" strokeWidth="1.2" />
              <circle cx="48" cy="18" r="1.6" fill="currentColor" />
              <text x="57" y="15" fontSize="11.5" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">r</text>
              <text x="76" y="40" fontSize="11.5" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">h</text>
            </svg>
            <div className="bb-ref-formula">
              <i>V</i> = π<i>r</i><sup>2</sup><i>h</i>
            </div>
          </div>

          {/* 8. Sphere */}
          <div className="bb-ref-card">
            <svg className="bb-ref-svg" viewBox="0 0 100 72" fill="none">
              <circle cx="50" cy="36" r="26" stroke="currentColor" strokeWidth="1.5" />
              <path d="M24 36c0 5 11.6 9 26 9s26-4 26-9" stroke="currentColor" strokeWidth="1.2" />
              <path d="M24 36c0-5 11.6-9 26-9s26 4 26 9" stroke="currentColor" strokeWidth="1" strokeDasharray="3 2" />
              <circle cx="50" cy="36" r="1.8" fill="currentColor" />
              <line x1="50" y1="36" x2="72" y2="24" stroke="currentColor" strokeWidth="1.3" />
              <text x="55" y="27" fontSize="11.5" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">r</text>
            </svg>
            <div className="bb-ref-formula">
              <i>V</i> = <sup>4</sup>&frasl;<sub>3</sub>π<i>r</i><sup>3</sup>
            </div>
          </div>

          {/* 9. Right Circular Cone */}
          <div className="bb-ref-card">
            <svg className="bb-ref-svg" viewBox="0 0 100 72" fill="none">
              <path d="M50 10L24 54c0 4.4 11.6 8 26 8s26-3.6 26-8L50 10z" stroke="currentColor" strokeWidth="1.4" />
              <path d="M24 54c0-4.4 11.6-8 26-8s26 3.6 26 8" stroke="currentColor" strokeWidth="1" strokeDasharray="3 2" />
              <line x1="50" y1="10" x2="50" y2="54" stroke="currentColor" strokeWidth="1.1" strokeDasharray="3 2" />
              <line x1="50" y1="54" x2="76" y2="54" stroke="currentColor" strokeWidth="1.2" />
              <text x="41" y="38" fontSize="11.5" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">h</text>
              <text x="61" y="51" fontSize="11.5" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">r</text>
            </svg>
            <div className="bb-ref-formula">
              <i>V</i> = <sup>1</sup>&frasl;<sub>3</sub>π<i>r</i><sup>2</sup><i>h</i>
            </div>
          </div>

          {/* 10. Rectangular Pyramid */}
          <div className="bb-ref-card">
            <svg className="bb-ref-svg" viewBox="0 0 100 72" fill="none">
              <polygon points="18,58 66,58 84,44 36,44" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 2" fill="none" />
              <polyline points="18,58 66,58 84,44" stroke="currentColor" strokeWidth="1.4" fill="none" />
              <line x1="50" y1="10" x2="18" y2="58" stroke="currentColor" strokeWidth="1.4" />
              <line x1="50" y1="10" x2="66" y2="58" stroke="currentColor" strokeWidth="1.4" />
              <line x1="50" y1="10" x2="84" y2="44" stroke="currentColor" strokeWidth="1.4" />
              <line x1="50" y1="10" x2="36" y2="44" stroke="currentColor" strokeWidth="1" strokeDasharray="3 2" />
              <line x1="50" y1="10" x2="50" y2="51" stroke="currentColor" strokeWidth="1.1" strokeDasharray="3 2" />
              <text x="41" y="38" fontSize="11.5" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">h</text>
              <text x="40" y="69" fontSize="11.5" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">ℓ</text>
              <text x="77" y="58" fontSize="11.5" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">w</text>
            </svg>
            <div className="bb-ref-formula">
              <i>V</i> = <sup>1</sup>&frasl;<sub>3</sub><i>ℓwh</i>
            </div>
          </div>
        </div>

        <ul className="bb-ref-notes">
          <li>The number of degrees of arc in a circle is 360.</li>
          <li>The number of radians of arc in a circle is 2π.</li>
          <li>The sum of the measures in degrees of the angles of a triangle is 180.</li>
        </ul>
      </div>
    </section>
  );
}
