"use client";
/*
 * Form controls and small parts (spec 02 sections 3 to 9, 16, 22).
 * Older export names are kept so pages not yet rebuilt still compile.
 */
import * as React from "react";
import { Checkbox as CheckboxPrimitive, Label as LabelPrimitive, Progress as ProgressPrimitive, RadioGroup as RadioGroupPrimitive, Switch as SwitchPrimitive, Toggle as TogglePrimitive, ToggleGroup as ToggleGroupPrimitive } from "radix-ui";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, ChevronDown } from "./icons";
import { cn } from "@/lib/utils";

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

/* Springs (spec 01 section 5) */
export const SNAPPY = { type: "spring", stiffness: 520, damping: 40, mass: 1 } as const;
export const GENTLE = { type: "spring", stiffness: 220, damping: 30 } as const;
export const CAL_SPRING = { type: "spring", stiffness: 380, damping: 16 } as const;
export const TOGGLE_SPRING = SNAPPY;

/* Field box shared by input, select and textarea (spec 02 section 3). */
const FIELD = [
  "w-full min-w-0 rounded-md border border-line bg-surface text-field text-ink outline-none placeholder:text-ink-faint",
  "transition-[border-color,box-shadow,background-color] duration-(--dur-fast) ease-standard",
  "hover:border-line-strong focus-visible:border-action focus-visible:outline-none focus-visible:shadow-(--focus-halo)",
  "aria-invalid:border-bad-ink aria-invalid:focus-visible:border-bad-ink",
  "disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-ink-faint disabled:hover:border-line",
].join(" ");

/* ---------- Text input ---------- */
export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input data-slot="input" className={cn(FIELD, "num h-11 px-3 md:h-10 file:border-0 file:bg-transparent", className)} {...props} />;
}

/* Native select drawn as the field: used on phone and where a short list is enough. */
export function NativeSelect({ className, wrapperClassName, ...props }: React.ComponentProps<"select"> & { wrapperClassName?: string }) {
  return (
    <span className={cn("relative inline-flex w-full min-w-0", wrapperClassName)}>
      <select data-slot="native-select" className={cn(FIELD, "h-11 cursor-pointer appearance-none pr-9 pl-3 md:h-10", className)} {...props} />
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-ink-muted" />
    </span>
  );
}

/* Textarea: min 96, grows to 320 then scrolls; optional character count. */
export function Textarea({ className, maxLength, showCount, value, defaultValue, onChange, ...props }: React.ComponentProps<"textarea"> & { showCount?: boolean }) {
  const [len, setLen] = React.useState(String(value ?? defaultValue ?? "").length);
  React.useEffect(() => {
    if (value != null) setLen(String(value).length);
  }, [value]);
  const box = (
    <textarea
      data-slot="textarea"
      maxLength={showCount ? undefined : maxLength}
      value={value}
      defaultValue={defaultValue}
      onChange={(e) => {
        setLen(e.target.value.length);
        onChange?.(e);
      }}
      className={cn(FIELD, "field-sizing-content block max-h-80 min-h-24 resize-y p-3", showCount && "pb-7", className)}
      {...props}
    />
  );
  if (!showCount || !maxLength) return box;
  const tone = len > maxLength ? "text-bad-ink" : len >= maxLength * 0.9 ? "text-warn-ink" : "text-ink-muted";
  return (
    <div className="relative">
      {box}
      <span className={cn("num pointer-events-none absolute right-3 bottom-2 text-caption", tone)}>
        {len}/{maxLength}
      </span>
    </div>
  );
}

/* Search field (pages, filters): 36 tall, pill, surface-2, no border, ⌘K hint when empty on desktop. */
export function SearchField({ className, value, hint = true, ...props }: React.ComponentProps<"input"> & { hint?: boolean }) {
  return (
    <span className={cn("relative inline-flex w-full min-w-0 items-center", className)}>
      <svg viewBox="0 0 16 16" className="pointer-events-none absolute left-3 size-4 text-ink-muted" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" aria-hidden="true">
        <circle cx="7" cy="7" r="4.75" />
        <path d="m10.5 10.5 3.25 3.25" />
      </svg>
      <input
        type="search"
        value={value}
        className="h-11 w-full rounded-full bg-surface-2 pr-12 pl-9 text-field text-ink outline-none placeholder:text-ink-faint focus-visible:bg-surface focus-visible:shadow-[inset_0_0_0_1px_var(--action),var(--focus-halo)] md:h-9 md:text-body-sm [&::-webkit-search-cancel-button]:hidden"
        {...props}
      />
      {hint && !value ? (
        <span className="pointer-events-none absolute right-2 hidden md:inline-flex">
          <Kbd>⌘K</Kbd>
        </span>
      ) : null}
    </span>
  );
}

export function Label({ className, ...props }: React.ComponentProps<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn("flex select-none items-center gap-2 text-label text-ink peer-disabled:cursor-not-allowed peer-disabled:text-ink-faint", className)}
      {...props}
    />
  );
}

/** Label above (6 gap), helper or error below (6 gap). */
export function Field({ label, htmlFor, helper, error, children, className }: { label: string; htmlFor: string; helper?: React.ReactNode; error?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {error ? <FieldError msg={error} id={`${htmlFor}-error`} /> : helper ? <p className="text-caption text-ink-muted">{helper}</p> : null}
    </div>
  );
}

export function FieldError({ id, msg }: { id?: string; msg?: string }) {
  return (
    <AnimatePresence initial={false}>
      {msg && (
        <motion.p
          id={id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.12 }}
          role="alert"
          className="flex items-center gap-1.5 text-caption text-bad-ink"
        >
          <AlertCircle className="size-3.5 shrink-0" />
          {msg}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

/* ---------- Checkbox: 18, radius 5, the check draws in 120 ms ---------- */
export function Checkbox({ className, ...props }: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer group/cb relative grid size-[18px] shrink-0 cursor-pointer place-items-center rounded-[5px] border-[1.5px] border-line-strong bg-surface text-on-action after:absolute after:-inset-[11px]",
        "transition-[background-color,border-color] duration-(--dur-fast) ease-standard hover:border-ink-muted",
        "data-[state=checked]:border-transparent data-[state=checked]:bg-action data-[state=indeterminate]:border-transparent data-[state=indeterminate]:bg-action",
        "disabled:cursor-not-allowed disabled:bg-surface-2 disabled:border-line",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator forceMount className="grid place-content-center">
        {props.checked === "indeterminate" ? (
          <span className="h-0.5 w-2.5 rounded-full bg-on-action" />
        ) : (
          <svg viewBox="0 0 12 12" className="size-3" aria-hidden="true">
            <path
              d="M2.5 6.25 5 8.75l4.5-5"
              pathLength={1}
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="[stroke-dasharray:1] [stroke-dashoffset:1] transition-[stroke-dashoffset] duration-(--dur-fast) group-data-[state=checked]/cb:[stroke-dashoffset:0]"
            />
          </svg>
        )}
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

/* ---------- Radio: 18 circle, selected = 5 px action ring ---------- */
export function RadioGroup({ className, ...props }: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return <RadioGroupPrimitive.Root className={cn("grid gap-3", className)} {...props} />;
}
export function Radio({ className, children, ...props }: React.ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <label className="inline-flex min-h-10 cursor-pointer items-center gap-2.5 text-body-sm text-ink">
      <RadioGroupPrimitive.Item
        className={cn(
          "size-[18px] shrink-0 rounded-full border-[1.5px] border-line-strong bg-surface transition-[border] duration-(--dur-fast) ease-standard hover:border-ink-muted",
          "data-[state=checked]:border-[5px] data-[state=checked]:border-action disabled:bg-surface-2",
          className,
        )}
        {...props}
      />
      {children}
    </label>
  );
}

/* ---------- Switch: track 36 x 20, thumb 16, snappy spring ---------- */
export function Switch({ className, ...props }: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "peer relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center justify-start rounded-full bg-line-strong p-0.5 after:absolute after:-inset-x-1 after:-inset-y-3",
        "transition-colors duration-(--dur-fast) ease-standard data-[state=checked]:justify-end data-[state=checked]:bg-action",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb asChild>
        <motion.span layout transition={SNAPPY} className="pointer-events-none block size-4 rounded-full bg-surface shadow-[0_1px_2px_rgba(0,0,0,.2)]" />
      </SwitchPrimitive.Thumb>
    </SwitchPrimitive.Root>
  );
}

/* ---------- Linear progress: track 6, fill ink (or action) ---------- */
export function Progress({ className, value, tone = "ink", ...props }: React.ComponentProps<typeof ProgressPrimitive.Root> & { tone?: "ink" | "action" }) {
  return (
    <ProgressPrimitive.Root data-slot="progress" className={cn("relative h-1.5 w-full overflow-hidden rounded-full bg-surface-3", className)} value={value} {...props}>
      <ProgressPrimitive.Indicator
        className={cn("h-full rounded-full transition-[width] duration-600 ease-out", tone === "action" ? "bg-action" : "bg-ink")}
        style={{ width: `${Math.max(0, Math.min(100, value || 0))}%` }}
      />
    </ProgressPrimitive.Root>
  );
}

/** Progress with label left and "12 of 20" right. */
export function LabeledProgress({ label, done, total, tone }: { label: string; done: number; total: number; tone?: "ink" | "action" }) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between text-body-sm">
        <span className="text-ink-2">{label}</span>
        <span className="num text-ink-muted">
          {done} of {total}
        </span>
      </div>
      <Progress value={total ? (done / total) * 100 : 0} tone={tone} aria-label={label} />
    </div>
  );
}

/* ---------- Segmented control: track 36 (40 phone), thumb slides with snappy ---------- */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: { value: T; label: React.ReactNode }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  className?: string;
}) {
  const id = React.useId();
  return (
    <ToggleGroupPrimitive.Root
      type="single"
      value={value}
      onValueChange={(v: string) => v && onChange(v as T)}
      aria-label={label}
      className={cn("inline-flex h-10 rounded-md bg-surface-2 p-[3px] md:h-9", className)}
    >
      {options.map((o) => (
        <ToggleGroupPrimitive.Item
          key={o.value}
          value={o.value}
          className="relative flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-sm px-3.5 text-label whitespace-nowrap text-ink-muted transition-colors duration-(--dur-fast) hover:text-ink-2 data-[state=on]:text-ink [&_svg]:size-4"
        >
          {value === o.value && (
            <motion.span
              layoutId={id}
              className="absolute inset-0 rounded-sm bg-surface shadow-[0_1px_2px_rgba(20,20,20,.08),0_0_0_1px_rgba(20,20,20,.04)]"
              transition={SNAPPY}
            />
          )}
          <span className="relative inline-flex items-center gap-1.5">{o.label}</span>
        </ToggleGroupPrimitive.Item>
      ))}
    </ToggleGroupPrimitive.Root>
  );
}

/* ---------- Filter chip (spec 7.1) ---------- */
export function FilterChip({
  label,
  value,
  onClick,
  onClear,
  icon,
  className,
}: {
  label: string;
  value?: string | null;
  onClick?: () => void;
  onClear?: () => void;
  icon?: React.ReactNode;
  className?: string;
}) {
  const active = value != null && value !== "";
  return (
    <span
      className={cn(
        "group/fc relative inline-flex h-8 shrink-0 items-center rounded-full border text-label transition-colors duration-(--dur-fast) ease-standard",
        active ? "border-action-line bg-action-tint text-ink" : "border-line bg-surface text-ink-2 hover:bg-surface-2",
        className,
      )}
    >
      <button type="button" onClick={onClick} className={cn("inline-flex h-full items-center gap-2 rounded-full after:absolute after:-inset-y-1.5 after:inset-x-0", icon ? "pl-2.5" : "pl-3", active && onClear ? "pr-1" : "pr-2.5")}>
        {icon ? <span className="[&_svg]:size-3.5">{icon}</span> : null}
        <span>{active ? `${label}: ${value}` : label}</span>
        {!active ? <ChevronDown className="size-3.5 text-ink-muted" aria-hidden="true" /> : null}
      </button>
      {active && onClear ? (
        <button type="button" onClick={onClear} aria-label={`Clear ${label}`} className="relative z-10 mr-1.5 grid size-5 place-items-center rounded-full text-ink-muted hover:bg-surface hover:text-ink">
          <svg viewBox="0 0 14 14" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" aria-hidden="true">
            <path d="m4 4 6 6m0-6-6 6" />
          </svg>
        </button>
      ) : null}
    </span>
  );
}

/* Older toggle chip: on = action tint, same box as the filter chip. */
export function Chip({
  pressed,
  onPressedChange,
  children,
  count,
}: {
  pressed: boolean;
  onPressedChange: (p: boolean) => void;
  children: React.ReactNode;
  count?: number;
}) {
  return (
    <TogglePrimitive.Root
      pressed={pressed}
      onPressedChange={onPressedChange}
      className={cn(
        "relative inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-label after:absolute after:-inset-y-1.5 after:inset-x-0 transition-colors duration-(--dur-fast) ease-standard",
        pressed ? "border-action-line bg-action-tint text-ink" : "border-line bg-surface text-ink-2 hover:bg-surface-2",
      )}
    >
      {children}
      {count != null && <span className="num text-caption text-ink-muted">{count}</span>}
    </TogglePrimitive.Root>
  );
}

/* ---------- Status chip (spec 7.2) ---------- */
const STATUS = {
  neutral: "bg-surface-2 text-ink-2 [--dot:var(--ink-faint)]",
  ok: "bg-ok-bg text-ok-ink [--dot:var(--ok)]",
  warn: "bg-warn-bg text-warn-ink [--dot:var(--warn)]",
  bad: "bg-bad-bg text-bad-ink [--dot:var(--bad)]",
  action: "bg-action-tint text-action [--dot:var(--action)]",
  win: "bg-win-tint text-win-ink [--dot:var(--win)]",
} as const;
export type StatusTone = keyof typeof STATUS;

export function StatusChip({ tone = "neutral", dot, className, children, ...props }: React.ComponentProps<"span"> & { tone?: StatusTone; dot?: boolean }) {
  return (
    <span className={cn("inline-flex h-[22px] shrink-0 items-center gap-1.5 rounded-sm px-2 text-caption font-medium whitespace-nowrap", STATUS[tone], className)} {...props}>
      {dot ? <span aria-hidden="true" className="size-1.5 rounded-full bg-(--dot)" /> : null}
      {children}
    </span>
  );
}

/* ---------- Round chip (spec 7.3) ---------- */
const ROUND: Record<string, string> = {
  ED: "bg-action-tint text-action",
  EA: "bg-tint-mist text-ink-2",
  REA: "bg-tint-blush text-ink-2",
  SCEA: "bg-tint-blush text-ink-2",
  RD: "bg-surface-2 text-ink-2",
  ED2: "bg-tint-sand text-ink-2",
  EDII: "bg-tint-sand text-ink-2",
  Rolling: "bg-tint-sage text-ink-2",
};
export function RoundChip({ round, className }: { round: string; className?: string }) {
  const label = round === "EDII" ? "ED2" : round;
  return (
    <span className={cn("inline-flex h-[22px] shrink-0 items-center rounded-sm px-2 text-caption font-semibold tracking-[0.02em]", ROUND[round] ?? ROUND.RD, className)}>
      {label}
    </span>
  );
}

/* Older status tag names, mapped onto status chips. */
const BADGE: Record<string, StatusTone> = { ok: "ok", bad: "bad", warn: "warn", cal: "action", muted: "neutral", streak: "neutral", solid: "bad" };
export function Badge({
  variant = "muted",
  dot,
  className,
  children,
  ...props
}: React.ComponentProps<"span"> & { variant?: "ok" | "bad" | "warn" | "cal" | "muted" | "streak" | "solid"; dot?: boolean }) {
  return (
    <StatusChip tone={BADGE[variant]} dot={dot ?? variant !== "muted"} className={className} {...props}>
      {children}
    </StatusChip>
  );
}

/* ---------- Kbd (spec 22) ---------- */
export function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] border border-b-2 border-line bg-surface px-[5px] font-mono text-[11px] leading-4 font-medium text-ink-muted [&>svg]:size-3",
        className,
      )}
      {...props}
    />
  );
}

/* ---------- Card (spec 8) ---------- */
export function Card({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card" className={cn("flex flex-col gap-4 rounded-2xl border border-line-subtle bg-surface shadow-[0_2px_4px_#132d5405,0_10px_26px_#132d5409] p-5 md:p-6", className)} {...props} />;
}

export function CardHeader({ title, action, dense, className }: { title: React.ReactNode; action?: React.ReactNode; dense?: boolean; className?: string }) {
  return (
    <div className={cn("flex min-h-8 items-center justify-between gap-4", className)}>
      <h3 className={dense ? "text-title text-ink" : "text-h3 text-ink"}>{title}</h3>
      {action}
    </div>
  );
}

/** Stat card: label, big number, context line, optional delta chip. No icon. */
export function StatCard({ label, value, context, delta, className }: { label: string; value: React.ReactNode; context?: React.ReactNode; delta?: { text: string; tone: "ok" | "bad" }; className?: string }) {
  return (
    <div className={cn("rounded-lg border border-line bg-surface p-5 md:p-6", className)}>
      <p className="text-body-sm text-ink-muted">{label}</p>
      <div className="mt-2 flex items-baseline gap-2">
        <span className="num text-num-l text-ink">{value}</span>
        {delta ? <StatusChip tone={delta.tone}>{delta.text}</StatusChip> : null}
      </div>
      {context ? <p className="mt-1 text-caption text-ink-muted">{context}</p> : null}
    </div>
  );
}

/** Tinted feature panel (landing and empty states): one tint, radius 24, no border. */
export function TintPanel({ tint = "sage", className, ...props }: React.ComponentProps<"div"> & { tint?: "sage" | "sand" | "mist" | "blush" | "stone" }) {
  const bg = { sage: "bg-tint-sage", sand: "bg-tint-sand", mist: "bg-tint-mist", blush: "bg-tint-blush", stone: "bg-tint-stone" }[tint];
  return <div className={cn("rounded-xl p-5 md:p-8", bg, className)} {...props} />;
}

/* Older names */
export function Tile({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("rounded-lg bg-surface-2 transition-colors duration-(--dur-fast) ease-standard hover:bg-surface-3", className)} {...props} />;
}
export function Overline({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("mb-3 text-label text-ink-muted", className)} {...props} />;
}

/* ---------- List row (spec 9) ---------- */
export function ListRow({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("flex min-h-14 items-center gap-3 rounded-md px-4 transition-colors duration-(--dur-fast) ease-standard hover:bg-surface-2", className)} {...props} />;
}

/* ---------- Result mark: check-circle or x-circle in the macOS colours ---------- */
export function ResultMark({ result, className }: { result: "right" | "wrong"; className?: string }) {
  const right = result === "right";
  return (
    <svg viewBox="0 0 20 20" className={cn("size-5 shrink-0", right ? "text-ok" : "text-bad", className)} aria-hidden="true">
      <circle cx="10" cy="10" r="9" fill="currentColor" />
      {right ? (
        <path d="m6.3 10.2 2.5 2.5 5-5.2" fill="none" stroke="#fff" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="m7 7 6 6m0-6-6 6" fill="none" stroke="#fff" strokeWidth="1.75" strokeLinecap="round" />
      )}
    </svg>
  );
}

/* ---------- Answer choices for the Focus player (spec 07 section 4) ---------- */
export function AnswerGroup({ className, ...props }: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return <RadioGroupPrimitive.Root data-slot="radio-group" className={cn("grid gap-3", className)} {...props} />;
}

export function AnswerChoice({
  letter,
  result,
  resultLabel,
  dimmed,
  crossed,
  className,
  children,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Item> & { letter: string; result?: "right" | "wrong"; resultLabel?: string; dimmed?: boolean; crossed?: boolean }) {
  const label = resultLabel ?? (result === "right" ? "Correct answer" : "Your answer");
  return (
    <RadioGroupPrimitive.Item
      data-slot="answer-choice"
      data-result={result}
      className={cn(
        "group/ac flex min-h-14 w-full cursor-pointer items-center gap-4 rounded-md border border-line-strong bg-surface px-4 py-3 text-left text-[16px] leading-6 text-ink",
        "transition-[background-color,border-color,opacity] duration-(--dur-fast) ease-standard hover:bg-surface-2 disabled:cursor-default disabled:hover:bg-surface",
        "data-[state=checked]:border-action data-[state=checked]:bg-action-tint data-[state=checked]:shadow-[inset_0_0_0_1px_var(--action)]",
        "data-[result=right]:border-ok data-[result=right]:bg-ok-bg data-[result=right]:shadow-[inset_0_0_0_1px_var(--ok)]",
        "data-[result=wrong]:border-bad data-[result=wrong]:bg-bad-bg data-[result=wrong]:shadow-[inset_0_0_0_1px_var(--bad)]",
        dimmed && "opacity-60",
        crossed && "text-ink-faint",
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          "grid size-7 shrink-0 place-items-center rounded-full border-[1.5px] border-ink-2 text-body-sm font-semibold text-ink-2 transition-colors duration-(--dur-fast)",
          "group-data-[state=checked]/ac:border-action group-data-[state=checked]/ac:bg-action group-data-[state=checked]/ac:text-on-action",
          "group-data-[result=right]/ac:border-ok group-data-[result=right]/ac:bg-ok group-data-[result=right]/ac:text-on-action",
          "group-data-[result=wrong]/ac:border-bad-ink group-data-[result=wrong]/ac:bg-surface group-data-[result=wrong]/ac:text-bad-ink",
          crossed && "border-ink-faint text-ink-faint",
        )}
      >
        {letter}
      </span>
      <span className="min-w-0 flex-1">{children}</span>
      {result ? (
        <span className="ml-2 inline-flex shrink-0 items-center gap-1.5">
          <ResultMark result={result} />
          <span className="sr-only">{label}</span>
        </span>
      ) : null}
    </RadioGroupPrimitive.Item>
  );
}

export { EASE_OUT };
