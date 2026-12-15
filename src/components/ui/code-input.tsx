"use client";
/*
 * Sign-in code box (PLAN 5.1): six digits that move to the next box by
 * themselves, accept paste and the phone's one-time-code autofill. Built on
 * input-otp, the library behind shadcn/ui's InputOTP.
 *
 * States: idle, checking (boxes dim, input locked), error (red outline on a
 * light red fill, one shake), success (green outline, ticks). Digits pop in on
 * a spring; reduced motion shows them at once.
 */
import * as React from "react";
import { OTPInput, type SlotProps } from "input-otp";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";

export type CodeState = "idle" | "checking" | "error" | "success";

function Slot({ char, hasFakeCaret, isActive, state }: SlotProps & { state: CodeState }) {
  return (
    <div
      className={cn(
        "relative grid h-14 w-12 place-items-center rounded-[14px] bg-white text-[26px] font-semibold text-ink tabular-nums transition-[box-shadow,background-color] duration-150 max-sm:h-[52px] max-sm:w-[42px] max-sm:text-h3",
        char ? "shadow-[0_0_0_1px_var(--dis),var(--sh-xs)]" : "shadow-[0_0_0_1px_var(--input),var(--sh-xs)]",
        isActive && state === "idle" && "shadow-[0_0_0_2px_var(--ink),0_0_0_5px_rgba(23,23,23,.08)]",
        state === "error" && "bg-bad-bg shadow-[0_0_0_1.5px_var(--bad)]",
        state === "success" && "bg-ok-bg shadow-[0_0_0_1.5px_var(--ok)]",
        state === "checking" && "opacity-60",
      )}
    >
      <AnimatePresence initial={false}>
        {char && (
          <motion.span
            key={char}
            initial={{ scale: 0.6, opacity: 0, y: 4 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 700, damping: 30 }}
          >
            {char}
          </motion.span>
        )}
      </AnimatePresence>
      {hasFakeCaret && <div className="pointer-events-none absolute h-6 w-0.5 animate-[blink-caret_1s_step-end_infinite] rounded-full bg-ink" />}
    </div>
  );
}

export function CodeInput({
  value,
  onChange,
  onComplete,
  state = "idle",
  invalid,
  autoFocus,
  "aria-describedby": describedBy,
}: {
  value: string;
  onChange: (v: string) => void;
  onComplete?: (v: string) => void;
  state?: CodeState;
  invalid?: boolean; // same as state="error"
  autoFocus?: boolean;
  "aria-describedby"?: string;
}) {
  const s: CodeState = invalid ? "error" : state;
  return (
    <motion.div
      key={s === "error" ? "err" + value : "ok"}
      animate={s === "error" ? { x: [0, -6, 6, -4, 3, 0] } : { x: 0 }}
      transition={{ duration: 0.36, ease: "easeOut" }}
    >
      <OTPInput
        maxLength={6}
        value={value}
        onChange={onChange}
        onComplete={onComplete}
        disabled={s === "checking" || s === "success"}
        autoFocus={autoFocus}
        inputMode="numeric"
        pattern="^[0-9]*$"
        autoComplete="one-time-code"
        aria-label="6-digit code"
        aria-invalid={s === "error" || undefined}
        aria-describedby={describedBy}
        containerClassName="flex items-center gap-2 max-sm:gap-1.5"
        render={({ slots }) => (
          <>
            <div className="flex gap-2 max-sm:gap-1.5">
              {slots.slice(0, 3).map((x, i) => (
                <Slot key={i} {...x} state={s} />
              ))}
            </div>
            <div className="h-0.5 w-2.5 shrink-0 rounded-full bg-input" aria-hidden="true" />
            <div className="flex gap-2 max-sm:gap-1.5">
              {slots.slice(3).map((x, i) => (
                <Slot key={i} {...x} state={s} />
              ))}
            </div>
          </>
        )}
      />
    </motion.div>
  );
}
