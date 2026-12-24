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
import { desmosKey, loadDesmos, mountDesmos, type CalcMode, type DesmosInstance } from "@/lib/sat/desmos";
import { EASE_EDITORIAL } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type { CalcMode };

const W = 480;
const H = 440;
const MIN_W = 360;
const MIN_H = 320;
const HEADER = 40;
/* Desmos's own Digital SAT calculators, the ones Bluebook embeds. */
const SAT_URL: Record<CalcMode, string> = {
  graphing: "https://www.desmos.com/testing/cb-digital-sat/graphing",
  scientific: "https://www.desmos.com/testing/cb-digital-sat/scientific",
};

/** The calculator body. Parents never change when the Desmos key is added. */
export function DesmosSlot({ mode }: { mode: CalcMode }) {
  const key = desmosKey();
  const host = React.useRef<HTMLDivElement>(null);
  const [state, setState] = React.useState<"loading" | "ready" | "failed">("loading");

  React.useEffect(() => {
    if (!key || !host.current) return;
    let instance: DesmosInstance | null = null;
    let cancelled = false;
    setState("loading");
    loadDesmos(key)
      .then((D) => {
        if (cancelled || !host.current) return;
        instance = mountDesmos(D, host.current, mode);
        setState("ready");
      })
      .catch(() => !cancelled && setState("failed"));
    return () => {
      cancelled = true;
      instance?.destroy();
    };
  }, [key, mode]);

  if (!key || state === "failed") return <DesmosPlaceholder mode={mode} reason={key ? "failed" : "missing"} />;
  return (
    <div className="relative h-full w-full">
      <div ref={host} className="h-full w-full" data-testid="desmos" aria-label={`Desmos ${mode} calculator`} />
      {state === "loading" ? (
        <div className="absolute inset-0 grid place-items-center bg-white text-sm text-muted-foreground" role="status">
          Loading the calculator…
        </div>
      ) : null}
    </div>
  );
}

function GraphIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6 text-ink" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 4v16h16" />
      <path d="M7 16c2.5-6 5-8 7-5s3 1 5-4" />
    </svg>
  );
}

/** Shown when no Desmos key is set, or Desmos didn't load: never a blank box or a dead button. */
export function DesmosPlaceholder({ mode, reason = "missing" }: { mode: CalcMode; reason?: "missing" | "failed" }) {
  const [expr, setExpr] = React.useState("");
  const value = expr.trim() ? calc(expr) : null;
  const open = () => window.open(SAT_URL[mode], "caliber-desmos", "width=540,height=640,noopener");
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-white px-6 py-8" data-testid="desmos-placeholder">
      <svg aria-hidden="true" className="absolute inset-0 size-full opacity-35">
        <defs>
          <pattern id="calc-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M24 0H0V24" fill="none" stroke="#dedbd4" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#calc-grid)" />
        <line x1="50%" y1="0" x2="50%" y2="100%" stroke="#827c73" strokeWidth="1.25" />
        <line x1="0" y1="50%" x2="100%" y2="50%" stroke="#827c73" strokeWidth="1.25" />
      </svg>
      <div className="relative flex max-w-[320px] flex-col items-center gap-3 rounded-[16px] bg-white/90 p-5 text-center shadow-[0_0_0_1px_var(--border)]">
        <GraphIcon />
        {reason === "failed" ? (
          <>
            <p className="text-base font-semibold text-ink">The calculator didn&apos;t load</p>
            <p className="text-label text-ink-2">Check your connection and open it again, or use Desmos&apos;s SAT calculator in a new window.</p>
          </>
        ) : (
          <>
            <p className="text-base font-semibold text-ink">Built-in Desmos calculator coming soon</p>
            <p className="text-label text-ink-2">We&apos;re adding the official SAT graphing and scientific calculator to this panel.</p>
          </>
        )}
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
              inputMode="text"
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
export function DesmosWindow({ onClose, exam = false }: { onClose: () => void; /** Bluebook placement: over the passage, 480 x 600 */ exam?: boolean }) {
  const [mode, setMode] = React.useState<CalcMode>("graphing");
  const [docked, setDocked] = React.useState(false);
  const [pos, setPos] = React.useState<{ x: number; y: number } | null>(null);
  const [size, setSize] = React.useState({ w: W, h: exam ? 600 : H });
  const [dragging, setDragging] = React.useState(false);
  const sizeRef = React.useRef(size);
  sizeRef.current = size;
  const resize = React.useRef<{ x: number; y: number; w: number; h: number } | null>(null);
  const phone = useIsPhone();
  const drag = React.useRef<{ dx: number; dy: number } | null>(null);
  const [mounted, setMounted] = React.useState(false);
  const closeRef = React.useRef(onClose);
  closeRef.current = onClose;

  React.useEffect(() => {
    setMounted(true);
    if (exam) {
      setSize((sz) => ({ w: sz.w, h: Math.min(sz.h, window.innerHeight - 88 - 80) }));
      setPos({ x: 24, y: 88 });
    } else setPos({ x: Math.max(16, window.innerWidth - W - 24), y: 88 });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeRef.current();
    const onResize = () => {
      setSize((s) => ({ w: clamp(s.w, MIN_W, window.innerWidth), h: clamp(s.h, MIN_H, window.innerHeight) }));
      setPos((p) => (p ? { x: clamp(p.x, 0, window.innerWidth - sizeRef.current.w), y: clamp(p.y, 0, window.innerHeight - HEADER) } : p));
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [exam]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (phone || docked || !pos) return;
    drag.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y };
    setDragging(true);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    // the title bar can never leave the viewport
    setPos({ x: clamp(e.clientX - drag.current.dx, 0, window.innerWidth - size.w), y: clamp(e.clientY - drag.current.dy, 0, window.innerHeight - HEADER) });
  };
  const onPointerUp = () => {
    drag.current = null;
    setDragging(false);
  };

  /* Resize from the bottom-right grip: never smaller than 360 x 320, never past the window. */
  const onResizeDown = (e: React.PointerEvent) => {
    resize.current = { x: e.clientX, y: e.clientY, w: size.w, h: size.h };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onResizeMove = (e: React.PointerEvent) => {
    const r = resize.current;
    if (!r || !pos) return;
    setSize({ w: clamp(r.w + e.clientX - r.x, MIN_W, window.innerWidth - pos.x), h: clamp(r.h + e.clientY - r.y, MIN_H, window.innerHeight - pos.y) });
  };
  const onResizeUp = () => {
    resize.current = null;
  };
  const onResizeKey = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 40 : 10;
    const d = { ArrowRight: [step, 0], ArrowLeft: [-step, 0], ArrowDown: [0, step], ArrowUp: [0, -step] }[e.key];
    if (!d || !pos) return;
    e.preventDefault();
    setSize((s) => ({ w: clamp(s.w + d[0], MIN_W, window.innerWidth - pos.x), h: clamp(s.h + d[1], MIN_H, window.innerHeight - pos.y) }));
  };

  if (!mounted || !pos) return null;

  const frame = phone
    ? "inset-x-0 bottom-0 h-[65dvh] rounded-t-[20px] pb-[env(safe-area-inset-bottom)]"
    : docked
      ? "top-0 left-0 h-dvh w-1/2 rounded-none"
      : "rounded-[12px]";
  const style = phone || docked ? undefined : { left: pos.x, top: pos.y, width: size.w, height: size.h };

  return createPortal(
    <motion.section
      role="dialog"
      aria-modal={phone ? "true" : undefined}
      aria-label="Calculator"
      initial={{ opacity: 0, y: phone ? 24 : 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: EASE_EDITORIAL }}
      style={style}
      className={cn("fixed z-[110] flex flex-col overflow-hidden bg-white shadow-[0_0_0_1px_rgba(0,0,0,.12),0_12px_40px_-8px_rgba(0,0,0,.35)]", frame)}
      data-testid="calculator-window"
    >
      <header
        className={cn("relative flex h-10 shrink-0 items-center justify-between bg-[#252421] pr-1 pl-2 text-white select-none", !phone && !docked && (dragging ? "cursor-grabbing" : "cursor-grab"))}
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
              className={cn("rounded-[5px] px-2.5 text-[13px] font-medium capitalize transition-colors duration-150", mode === m ? "bg-white text-[#252421]" : "text-white/80 hover:text-white")}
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
      {phone || docked ? null : (
        <button
          type="button"
          aria-label="Resize calculator. Use the arrow keys."
          title="Drag to resize"
          data-testid="calculator-resize"
          onPointerDown={onResizeDown}
          onPointerMove={onResizeMove}
          onPointerUp={onResizeUp}
          onPointerCancel={onResizeUp}
          onKeyDown={onResizeKey}
          className="absolute right-0 bottom-0 z-10 grid size-5 cursor-nwse-resize touch-none place-items-end rounded-tl-md p-[3px] text-muted-foreground outline-2 outline-offset-[-2px] outline-transparent focus-visible:outline-ring"
        >
          <svg viewBox="0 0 10 10" className="size-2.5" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" aria-hidden="true">
            <path d="M9 3 3 9M9 6.5 6.5 9" />
          </svg>
        </button>
      )}
    </motion.section>,
    document.body,
  );
}
