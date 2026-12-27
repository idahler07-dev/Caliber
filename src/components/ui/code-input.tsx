"use client";

import * as React from "react";
import { OTPInput, type SlotProps } from "input-otp";
import { cn } from "@/lib/utils";

export type CodeState = "idle" | "checking" | "error" | "success";

function Slot({ char, hasFakeCaret, isActive, state }: SlotProps & { state: CodeState }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative grid h-14 min-w-0 place-items-center rounded-[12px] border border-line bg-surface text-h3 tabular-nums",
        isActive && "border-ink shadow-(--focus-halo)",
        state === "error" && "border-bad-ink",
        state === "success" && "border-ok-ink",
        state === "checking" && "opacity-60",
      )}
    >
      {char}
      {hasFakeCaret && <span className="absolute h-6 w-0.5 bg-ink motion-safe:animate-[blink-caret_1s_step-end_infinite]" />}
    </div>
  );
}

export function CodeInput({
  value,
  onChange,
  onComplete,
  state = "idle",
  invalid,
  disabled,
  autoFocus,
  "aria-describedby": describedBy,
}: {
  value: string;
  onChange: (v: string) => void;
  onComplete?: (v: string) => void;
  state?: CodeState;
  invalid?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  "aria-describedby"?: string;
}) {
  const s: CodeState = invalid ? "error" : state;
  const input = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => {
    if (!disabled && (s === "error" || (autoFocus && s === "idle"))) input.current?.focus();
  }, [s, autoFocus, disabled]);

  return (
    <OTPInput
      ref={input}
      maxLength={6}
      value={value}
      pasteTransformer={(pasted) => pasted.replace(/\D/g, "")}
      onChange={(v) => onChange(v.replace(/\D/g, "").slice(0, 6))}
      onComplete={onComplete}
      disabled={disabled || s === "checking" || s === "success"}
      autoFocus={autoFocus}
      inputMode="numeric"
      pattern="^[0-9]*$"
      autoComplete="one-time-code"
      aria-label="6-digit code"
      aria-invalid={s === "error" || undefined}
      aria-describedby={describedBy}
      containerClassName="grid w-full max-w-[328px] grid-cols-6 gap-2 max-[360px]:gap-1"
      render={({ slots }) => slots.map((slot, i) => <Slot key={i} {...slot} state={s} />)}
    />
  );
}
