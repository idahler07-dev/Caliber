"use client";

import { useRef, useState, type PointerEvent, type FormEvent } from "react";
import { useMotionValueEvent, useSpring } from "motion/react";
import { useRouter } from "next/navigation";
import { Gauge } from "./gauge";
import styles from "./tool-cards.module.css";

const reduced = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v: number) => Math.max(400, Math.min(1600, v));

function RollingScore({ value }: { value: number }) {
  const lower = Math.floor(value / 10) * 10;
  const a = String(lower).padStart(4, " "),
    b = String(lower + 10).padStart(4, " ");
  const fraction = (value - lower) / 10;
  const progress = fraction * fraction * (3 - 2 * fraction);
  return (
    <div aria-hidden="true" className={styles.number}>
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          style={{
            width:
              a[i] === " "
                ? b[i] === " "
                  ? 0
                  : progress * 0.6 + "em"
                : ".6em",
          }}
        >
          <span
            style={{
              transform: `translateY(-${a[i] === b[i] ? 0 : progress * 50}%)`,
            }}
          >
            {a[i]}
            <br />
            {b[i]}
          </span>
        </span>
      ))}
    </div>
  );
}

export function ScoreGoal({
  target,
  testDate,
}: {
  target: number | null;
  testDate: string;
}) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const small = useRef<HTMLSpanElement>(null);
  const large = useRef<HTMLDivElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const drag = useRef<{
    id: number;
    arc: boolean;
    x: number;
    score: number;
  } | null>(null);
  const [saved, setSaved] = useState(target);
  const [savedDate, setSavedDate] = useState(testDate);
  const [date, setDate] = useState(testDate);
  const [score, setScore] = useState(target ?? 1300);
  const [display, setDisplay] = useState(score);
  const spring = useSpring(score, { stiffness: 850, damping: 45, mass: 0.65 });
  useMotionValueEvent(spring, "change", (v) => setDisplay(clamp(v)));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [opened, setOpened] = useState(false);
  const closing = useRef(false);

  function pick(value: number, instant = false) {
    const next = Math.round(clamp(value) / 10) * 10;
    setScore(next);
    if (instant || reduced()) {
      spring.jump(next);
      setDisplay(next);
    } else spring.set(next);
  }

  function move(e: PointerEvent<HTMLDivElement>) {
    const active = drag.current;
    if (!active || active.id !== e.pointerId) return;
    const box = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - box.left) * 420) / box.width;
    const y = ((e.clientY - box.top) * 244) / box.height;
    pick(
      active.arc
        ? 1000 +
            (Math.atan2(x - 210, Math.max(0.01, 202 - y)) * 180) /
              Math.PI /
              0.15
        : active.score + ((x - active.x) * 1200) / 356,
    );
  }
  function begin(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0 || drag.current || busy) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    range.current?.focus({ preventScroll: true });
    const box = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - box.left) * 420) / box.width;
    const y = ((e.clientY - box.top) * 244) / box.height;
    drag.current = {
      id: e.pointerId,
      arc: Math.hypot(x - 210, y - 202) > 99 && y <= 221,
      x,
      score,
    };
    move(e);
  }
  // Move the dial from its exact position on the card to the dialog and back.
  async function animate(reverse: boolean) {
    const panel = dialog.current!;
    if (reduced() || !panel.animate) return;
    panel.getAnimations().forEach((a) => a.cancel());
    const from = small.current!.getBoundingClientRect(),
      to = large.current!.getBoundingClientRect(),
      box = panel.getBoundingClientRect();
    const k = from.width / to.width;
    const start = {
      transform: `translate(${from.left - box.left - (to.left - box.left) * k}px,${from.top - box.top - (to.top - box.top) * k}px) scale(${k})`,
      clipPath: `inset(${to.top - box.top}px ${box.right - to.right}px ${Math.max(0, box.bottom - to.bottom)}px ${to.left - box.left}px round 16px)`,
    };
    const end = {
      transform: "translate(0px,0px) scale(1)",
      clipPath: "inset(0px round 26px)",
    };
    const frames = reverse
      ? [end, start]
      : [
          start,
          {
            ...end,
            transform: "translate(-3px,-4px) scale(1.014)",
            offset: 0.78,
          },
          end,
        ];
    await panel
      .animate(frames, {
        duration: reverse ? 310 : 510,
        easing: reverse ? "ease-in" : "cubic-bezier(.23,.68,.34,1)",
      })
      .finished.catch(() => {});
  }
  function open() {
    setError("");
    pick(saved ?? 1300, true);
    setDate(savedDate);
    setOpened(true);
    dialog.current!.showModal();
    dialog.current!.scrollTop = 0;
    range.current?.focus({ preventScroll: true });
    void animate(false);
  }
  async function close() {
    if (closing.current) return;
    closing.current = true;
    drag.current = null;
    await animate(true);
    dialog.current?.close();
    setOpened(false);
    closing.current = false;
  }
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy || closing.current) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: "academics",
          satTargetScore: score,
          ...(date !== savedDate && { satTestDate: date || null }),
        }),
      });
      if (!response.ok || !(await response.json()).ok) {
        setError(
          response.status === 401
            ? "Sign in again to save your goal."
            : "Could not save your goal. Check your date and try again.",
        );
        return;
      }
      setSaved(score);
      setSavedDate(date);
      await close();
      router.refresh();
    } catch {
      setError(
        "Could not save your goal. Check your connection and try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <button
        type="button"
        id="sat-goal"
        className={styles.card}
        aria-haspopup="dialog"
        onClick={open}
      >
        <span className={styles.title}>Score goal</span>
        {saved == null ? (
          <span className={styles.description}>Set your SAT target.</span>
        ) : (
          <span className={styles.score}>{saved}</span>
        )}
        <span className={styles.pill}>
          {saved == null ? "Set goal" : "Edit goal"}
        </span>
        <span
          ref={small}
          className={styles.small}
          style={{ visibility: opened ? "hidden" : "visible" }}
        >
          <Gauge value={saved ?? 400} />
        </span>
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="sat-goal-title"
        className={styles.dialog}
        onCancel={(e) => {
          e.preventDefault();
          if (!busy) void close();
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget && !busy) void close();
        }}
      >
        <form onSubmit={submit}>
          <header>
            <h2 id="sat-goal-title">SAT score goal</h2>
            <button type="button" disabled={busy} onClick={() => void close()}>
              Cancel
            </button>
          </header>
          <RollingScore value={display} />
          <div
            ref={large}
            className={styles.large}
            onPointerDown={begin}
            onPointerMove={move}
            onLostPointerCapture={() => {
              drag.current = null;
            }}
          >
            <Gauge value={display} expanded />
            <input
              ref={range}
              className={styles.range}
              type="range"
              min={400}
              max={1600}
              step={10}
              value={score}
              disabled={busy}
              aria-label="SAT target score"
              onChange={(e) => pick(+e.target.value)}
            />
          </div>
          <p>Drag the dial or use the arrow keys.</p>
          <label>
            Test date (optional)
            <input
              type="date"
              value={date}
              disabled={busy}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
          {error && <p role="alert">{error}</p>}
          <button className={styles.pill} type="submit" disabled={busy}>
            {busy ? "Saving…" : "Save goal"}
          </button>
        </form>
      </dialog>
    </>
  );
}
