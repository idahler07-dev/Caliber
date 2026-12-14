"use client";
/*
 * Sign-in code box (PLAN 5.1): six digits, moves to the next digit by itself,
 * accepts paste and the phone's one-time-code autofill. Built on input-otp,
 * the library behind shadcn/ui's InputOTP.
 */
import * as React from "react";
import { OTPInput, type SlotProps } from "input-otp";
import { cn } from "@/lib/utils";

function Slot({ char, hasFakeCaret, isActive, invalid }: SlotProps & { invalid?: boolean }) {
  return (
    <div
      className={cn(
        "relative grid h-14 w-12 place-items-center rounded-xl bg-white text-2xl font-bold text-ink tabular-nums transition-[box-shadow] duration-150 max-sm:h-12 max-sm:w-10 max-sm:text-xl",
        "shadow-[0_0_0_1px_var(--input),var(--sh-xs)]",
        isActive && "shadow-[0_0_0_2px_var(--ink),0_0_0_5px_rgba(11,27,43,.08)]",
        invalid && "shadow-[0_0_0_1.5px_var(--bad)]",
        invalid && isActive && "shadow-[0_0_0_2px_var(--bad),0_0_0_5px_rgba(209,52,21,.12)]",
      )}
    >
      {char}
      {hasFakeCaret && <div className="pointer-events-none absolute h-6 w-0.5 animate-[blink-caret_1s_step-end_infinite] rounded-full bg-ink" />}
    </div>
  );
}

export function CodeInput({
  value,
  onChange,
  onComplete,
  invalid,
  disabled,
  "aria-describedby": describedBy,
}: {
  value: string;
  onChange: (v: string) => void;
  onComplete?: (v: string) => void;
  invalid?: boolean;
  disabled?: boolean;
  "aria-describedby"?: string;
}) {
  return (
    <OTPInput
      maxLength={6}
      value={value}
      onChange={onChange}
      onComplete={onComplete}
      disabled={disabled}
      inputMode="numeric"
      pattern="^[0-9]*$"
      autoComplete="one-time-code"
      aria-label="6-digit code"
      aria-invalid={invalid || undefined}
      aria-describedby={describedBy}
      containerClassName={cn("flex items-center gap-2 has-disabled:opacity-50 max-sm:gap-1.5", invalid && "animate-shake")}
      render={({ slots }) => (
        <>
          <div className="flex gap-2 max-sm:gap-1.5">
            {slots.slice(0, 3).map((s, i) => (
              <Slot key={i} {...s} invalid={invalid} />
            ))}
          </div>
          <div className="h-0.5 w-2.5 rounded-full bg-input" aria-hidden="true" />
          <div className="flex gap-2 max-sm:gap-1.5">
            {slots.slice(3).map((s, i) => (
              <Slot key={i} {...s} invalid={invalid} />
            ))}
          </div>
        </>
      )}
    />
  );
}
