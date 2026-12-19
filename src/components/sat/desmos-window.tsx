"use client";

/*
 * The test-day calculator window (Daler, Dec 19): a Bluebook-style floating
 * window with a Graphing | Scientific switch, a drag handle, expand (dock to
 * the left half) and close. Under 768px it opens as a 65dvh bottom sheet so
 * the question stays readable above it.
 *
 * The body is DesmosSlot: the official Desmos calculators when
 * NEXT_PUBLIC_DESMOS_API_KEY is set, otherwise a useful placeholder (grid
 * backdrop, a button that opens Desmos's own Digital SAT calculator in a
 * side window, and a small arithmetic bar). Adding the key later needs no
 * other change.
 */
import * as React from "react";
import { createPortal } from "react-dom";
import { motion } from "motion/react";
import { calc } from "@/lib/sat/engine";
import { desmosKey, desmosScriptUrl } from "@/lib/sat/desmos";
import { EASE_EDITORIAL } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type CalcMode = "graphing" | "scientific";

const W = 480;
const H = 440;
const HEADER = 40;
/* Desmos's own Digital SAT calculators, the ones Bluebook embeds. */
const SAT_URL: Record<CalcMode, string> = {
  graphing: "https://www.desmos.com/testing/cb-digital-sat/graphing",
  scientific: "https://www.desmos.com/testing/cb-digital-sat/scientific",
};

type DesmosApi = {
  GraphingCalculator: (el: HTMLElement, opts?: object) => { destroy: () => void };
  ScientificCalculator: (el: HTMLElement, opts?: object) => { destroy: () => void };
};

let scriptPromise: Promise<DesmosApi> | null = null;
function loadDesmos(key: string): Promise<DesmosApi> {
  const w = window as unknown as { Desmos?: DesmosApi };
  if (w.Desmos) return Promise.resolve(w.Desmos);
  scriptPromise ??= new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = desmosScriptUrl(key);
    s.async = true;
    s.onload = () => (w.Desmos ? resolve(w.Desmos) : reject(new Error("Desmos missing")));
    s.onerror = () => {
      scriptPromise = null;
      reject(new Error("Desmos script failed"));
    };
    document.head.appendChild(s);
  });
  return scriptPromise;
}

/** The calculator body. Parents never change when the Desmos key is added. */
export function DesmosSlot({ mode }: { mode: CalcMode }) {
  const key = desmosKey();
  const host = React.useRef<HTMLDivElement>(null);
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    if (!key || !host.current) return;
    let instance: { destroy: () => void } | null = null;
    let cancelled = false;
    loadDesmos(key)
      .then((D) => {
        if (cancelled || !host.current) return;
        // Digital SAT setup: no folders, images or notes.
        instance =
          mode === "graphing"
            ? D.GraphingCalculator(host.current, { keypad: true, expressions: true, settingsMenu: true, zoomButtons: true, border: false, images: false, folders: false, notes: false })
            : D.ScientificCalculator(host.current, { qwertyKeyboard: true, border: false });
      })
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
      instance?.destroy();
    };
  }, [key, mode]);

  if (!key || failed) return <DesmosPlaceholder mode={mode} />;
  return <div ref={host} className="h-full w-full" data-testid="desmos" aria-label={`Desmos ${mode} calculator`} />;
}

function GraphIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6 text-ink" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 4v16h16" />
      <path d="M7 16c2.5-6 5-8 7-5s3 1 5-4" />
    </svg>
  );
}

/** Placeholder until the Desmos key is set: never a blank box or a dead button. */
export function DesmosPlaceholder({ mode }: { mode: CalcMode }) {
  const [expr, setExpr] = React.useState("");
  const value = expr.trim() ? calc(expr) : null;
  const open = () => window.open(SAT_URL[mode], "caliber-desmos", "width=540,height=640,noopener");
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-white px-6 py-8" data-testid="desmos-placeholder">
      <svg aria-hidden="true" className="absolute inset-0 size-full opacity-35">
        <defs>
          <pattern id="calc-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M24 0H0V24" fill="none" stroke="#E2E0DA" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#calc-grid)" />
        <line x1="50%" y1="0" x2="50%" y2="100%" stroke="#B9B5AC" strokeWidth="1.25" />
        <line x1="0" y1="50%" x2="100%" y2="50%" stroke="#B9B5AC" strokeWidth="1.25" />
      </svg>
      <div className="relative flex max-w-[320px] flex-col items-center gap-3 rounded-[16px] bg-white/90 p-5 text-center shadow-[0_0_0_1px_var(--border)]">
        <GraphIcon />
        <p className="text-base font-semibold text-ink">Built-in Desmos calculator coming soon</p>
        <p className="text-label text-ink-2">We&apos;re adding the official SAT graphing and scientific calculator to this panel.</p>
        <button
          type="button"
          onClick={open}
          className="mt-1 inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-ink px-4 text-sm font-medium text-white outline-2 outline-offset-2 outline-transparent transition-transform duration-100 active:scale-[0.985] focus-visible:outline-ring"
        >
          Open Desmos SAT calculator
          <span aria-hidden="true">↗</span>
        </button>
        <label className="mt-2 w-full text-left">
          <span className="sr-only">Quick arithmetic</span>
          <span className="flex min-h-11 items-center gap-2 rounded-lg bg-white px-3 shadow-[0_0_0_1px_var(--border)] focus-within:shadow-[0_0_0_1.5px_var(--ink)]">
            <input
              value={expr}
              onChange={(e) => setExpr(e.target.value.slice(0, 100))}
              placeholder="2 * (14 + 3)"
              inputMode="decimal"
              aria-label="Quick arithmetic"
              className="min-w-0 flex-1 bg-transparent text-base text-ink tabular-nums outline-none placeholder:text-muted-foreground"
            />
            <output className="text-sm font-semibold text-ink tabular-nums" aria-live="polite">
              {value === null ? (expr.trim() ? "—" : "") : `= ${value}`}
            </output>
          </span>
        </label>
      </div>
    </div>
  );
}

function useIsPhone() {
  const [phone, setPhone] = React.useState(false);
  React.useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const on = () => setPhone(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return phone;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), Math.max(lo, hi));

/** The floating calculator window. Rendered in a portal above the test. */
export function DesmosWindow({ onClose }: { onClose: () => void }) {
  const [mode, setMode] = React.useState<CalcMode>("graphing");
  const [docked, setDocked] = React.useState(false);
  const [pos, setPos] = React.useState<{ x: number; y: number } | null>(null);
  const [dragging, setDragging] = React.useState(false);
  const phone = useIsPhone();
  const drag = React.useRef<{ dx: number; dy: number } | null>(null);
  const [mounted, setMounted] = React.useState(false);
  const closeRef = React.useRef(onClose);
  closeRef.current = onClose;

  React.useEffect(() => {
    setMounted(true);
    setPos({ x: Math.max(16, window.innerWidth - W - 24), y: 88 });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeRef.current();
    const onResize = () => setPos((p) => (p ? { x: clamp(p.x, 0, window.innerWidth - W), y: clamp(p.y, 0, window.innerHeight - HEADER) } : p));
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const onPointerDown = (e: React.PointerEvent) => {
    if (phone || docked || !pos) return;
    drag.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y };
    setDragging(true);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    // the title bar can never leave the viewport
    setPos({ x: clamp(e.clientX - drag.current.dx, 0, window.innerWidth - W), y: clamp(e.clientY - drag.current.dy, 0, window.innerHeight - HEADER) });
  };
  const onPointerUp = () => {
    drag.current = null;
    setDragging(false);
  };

  if (!mounted || !pos) return null;

  const frame = phone
    ? "inset-x-0 bottom-0 h-[65dvh] rounded-t-[20px] pb-[env(safe-area-inset-bottom)]"
    : docked
      ? "top-0 left-0 h-dvh w-1/2 rounded-none"
      : "rounded-[12px]";
  const style = phone || docked ? undefined : { left: pos.x, top: pos.y, width: W, height: H };

  return createPortal(
    <motion.section
      role="dialog"
      aria-label="Calculator"
      initial={{ opacity: 0, y: phone ? 24 : 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: EASE_EDITORIAL }}
      style={style}
      className={cn("fixed z-[70] flex flex-col overflow-hidden bg-white shadow-[0_0_0_1px_rgba(0,0,0,.12),0_12px_40px_-8px_rgba(0,0,0,.35)]", frame)}
      data-testid="calculator-window"
    >
      <header
        className={cn("relative flex h-10 shrink-0 items-center justify-between bg-[#1F242D] pr-1 pl-2 text-white select-none", !phone && !docked && (dragging ? "cursor-grabbing" : "cursor-grab"))}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div role="radiogroup" aria-label="Calculator type" className="flex h-7 rounded-md bg-white/10 p-0.5" onPointerDown={(e) => e.stopPropagation()}>
          {(["graphing", "scientific"] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={mode === m}
              onClick={() => setMode(m)}
              className={cn("rounded-[5px] px-2.5 text-[13px] font-medium capitalize transition-colors duration-150", mode === m ? "bg-white text-[#1F242D]" : "text-white/80 hover:text-white")}
            >
              {m}
            </button>
          ))}
        </div>
        {phone ? (
          <span aria-hidden="true" className="absolute top-1.5 left-1/2 h-1 w-9 -translate-x-1/2 rounded-full bg-white/40" />
        ) : (
          <span aria-hidden="true" className="absolute left-1/2 grid -translate-x-1/2 grid-cols-3 gap-[3px]">
            {Array.from({ length: 6 }, (_, i) => (
              <span key={i} className="size-[3px] rounded-full bg-white/60" />
            ))}
          </span>
        )}
        <div className="flex items-center" onPointerDown={(e) => e.stopPropagation()}>
          {phone ? null : (
            <button type="button" onClick={() => setDocked((d) => !d)} aria-label={docked ? "Float calculator" : "Dock calculator to the left"} className="relative grid size-8 place-items-center rounded-md text-white/85 hover:bg-white/10 hover:text-white after:absolute after:-inset-1.5">
              <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {docked ? <path d="M6 3H3v3M10 13h3v-3M3 3l4 4M13 13l-4-4" /> : <path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5 9 7M2.5 13.5 7 9" />}
              </svg>
            </button>
          )}
          <button type="button" onClick={onClose} aria-label="Close calculator" className="relative grid size-8 place-items-center rounded-md text-white/85 hover:bg-white/10 hover:text-white after:absolute after:-inset-1.5">
            <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
              <path d="M4 4l8 8M12 4l-8 8" />
            </svg>
          </button>
        </div>
      </header>
      <div className="min-h-0 flex-1">
        <DesmosSlot mode={mode} />
      </div>
    </motion.section>,
    document.body,
  );
}
