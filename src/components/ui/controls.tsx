"use client";
/*
 * Caliber form controls and small parts, from the UI kit. shadcn/ui on Radix.
 * Rules: the label always sits above the field. Errors show when you leave a
 * field and disappear the moment it is fixed. Disabled fields say why.
 */
import * as React from "react";
import { Checkbox as CheckboxPrimitive, Label as LabelPrimitive, Progress as ProgressPrimitive, RadioGroup as RadioGroupPrimitive, Switch as SwitchPrimitive, Toggle as TogglePrimitive, ToggleGroup as ToggleGroupPrimitive } from "radix-ui";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, ChevronDown } from "./icons";
import { cn } from "@/lib/utils";

const EASE = [0.16, 1, 0.3, 1] as const;

/* ---------- Text input ---------- */
export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      data-slot="input"
      className={cn(
        "h-10 w-full min-w-0 rounded-[10px] bg-white px-3 text-body max-sm:h-11 max-sm:text-field text-ink outline-none placeholder:text-muted-foreground",
        "shadow-[0_0_0_1px_var(--input),var(--sh-xs)] transition-[box-shadow,background-color] duration-150 ease-out",
        "hover:shadow-[0_0_0_1px_var(--dis),var(--sh-xs)] focus-visible:shadow-[0_0_0_1.5px_var(--brand),0_0_0_4px_rgba(217,88,38,.16)]",
        "aria-invalid:shadow-[0_0_0_1.5px_var(--bad)] aria-invalid:focus-visible:shadow-[0_0_0_2px_var(--bad),0_0_0_5px_rgba(200,49,42,.12)]",
        "disabled:cursor-not-allowed disabled:bg-muted disabled:text-dis disabled:shadow-[0_0_0_1px_var(--border)]",
        "[font-feature-settings:'tnum'_1] file:border-0 file:bg-transparent",
        className,
      )}
      {...props}
    />
  );
}

/* A native select drawn as the text field (the shadcn native-select pattern): the phone's own picker, our look. */
export function NativeSelect({ className, wrapperClassName, ...props }: React.ComponentProps<"select"> & { wrapperClassName?: string }) {
  return (
    <span className={cn("relative inline-flex w-full min-w-0", wrapperClassName)}>
      <select
        data-slot="native-select"
        className={cn(
          "h-10 w-full min-w-0 cursor-pointer appearance-none rounded-[10px] bg-white pr-9 pl-3 text-body text-ink outline-none max-sm:h-11 max-sm:text-field",
          "shadow-[0_0_0_1px_var(--input),var(--sh-xs)] transition-[box-shadow] duration-150 ease-out",
          "hover:shadow-[0_0_0_1px_var(--dis),var(--sh-xs)] focus-visible:shadow-[0_0_0_1.5px_var(--brand),0_0_0_4px_rgba(217,88,38,.16)]",
          "aria-invalid:shadow-[0_0_0_1.5px_var(--bad)] disabled:cursor-not-allowed disabled:bg-muted disabled:text-dis disabled:shadow-[0_0_0_1px_var(--border)]",
          className,
        )}
        {...props}
      />
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
    </span>
  );
}

/* Chat composer textarea grows with its text. */
export function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-16 w-full rounded-[10px] bg-white px-3 py-2 text-body max-sm:text-field text-ink outline-none placeholder:text-muted-foreground",
        "shadow-[0_0_0_1px_var(--input),var(--sh-xs)] transition-[box-shadow] duration-150 focus-visible:shadow-[0_0_0_1.5px_var(--brand),0_0_0_4px_rgba(217,88,38,.16)]",
        className,
      )}
      {...props}
    />
  );
}

export function Label({ className, ...props }: React.ComponentProps<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn("flex select-none items-center gap-2 text-sm font-semibold text-ink peer-disabled:cursor-not-allowed peer-disabled:text-dis", className)}
      {...props}
    />
  );
}

/* Field error that slides open under a field. */
export function FieldError({ id, msg }: { id?: string; msg?: string }) {
  return (
    <AnimatePresence initial={false}>
      {msg && (
        <motion.p
          id={id}
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.2, ease: EASE }}
          className="overflow-hidden"
          role="alert"
        >
          <span className="flex items-center gap-1.5 pt-1.5 text-label font-medium text-bad">
            <AlertCircle className="size-3.5 shrink-0" />
            {msg}
          </span>
        </motion.p>
      )}
    </AnimatePresence>
  );
}

/* ---------- Checkbox: the tick draws itself ---------- */
export function Checkbox({ className, ...props }: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer relative grid size-[18px] shrink-0 cursor-pointer place-items-center rounded-[5px] after:absolute after:-inset-[13px] bg-white text-white shadow-[inset_0_0_0_1.5px_var(--input)] outline-2 outline-offset-2 outline-transparent",
        "transition-[background-color,box-shadow,transform] duration-150 ease-out hover:shadow-[inset_0_0_0_1.5px_var(--dis)] focus-visible:outline-ring active:scale-90",
        "data-[state=checked]:bg-ink data-[state=checked]:shadow-none",
        "disabled:cursor-not-allowed disabled:bg-muted disabled:shadow-[inset_0_0_0_1.5px_var(--border)]",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator forceMount className="group grid place-content-center">
        <svg viewBox="0 0 24 24" className="size-3.5" aria-hidden="true">
          <path
            d="M5 12.5l4.5 4.5L19 7.5"
            pathLength={1}
            fill="none"
            stroke="currentColor"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="[stroke-dasharray:1] [stroke-dashoffset:1] transition-[stroke-dashoffset] duration-200 group-data-[state=checked]:[stroke-dashoffset:0]"
          />
        </svg>
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

/* One spring for every toggle-like movement in the kit (switch, segmented, tabs, nav pill). */
/* Tightly damped, no wobble (Dec 18 motion overhaul). */
export const TOGGLE_SPRING = { type: "spring", stiffness: 520, damping: 38, mass: 0.8 } as const;

/* ---------- Switch: the thumb slides on a spring and squeezes slightly while pressed ---------- */
export function Switch({ className, ...props }: React.ComponentProps<typeof SwitchPrimitive.Root>) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "peer group/sw relative inline-flex h-6 w-10 shrink-0 cursor-pointer items-center justify-start rounded-full p-0.5 outline-2 outline-offset-2 outline-transparent after:absolute after:-inset-x-0.5 after:-inset-y-2.5",
        "bg-soft-press shadow-[inset_0_1px_2px_rgba(23,23,23,.12)] transition-colors duration-200 ease-out focus-visible:outline-ring data-[state=checked]:justify-end data-[state=checked]:bg-ink",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb asChild>
        <motion.span
          layout
          transition={TOGGLE_SPRING}
          whileTap={{ scaleX: 1.12, scaleY: 0.94 }}
          data-slot="switch-thumb"
          className="pointer-events-none block size-5 rounded-full bg-white shadow-[0_1px_2px_rgba(23,23,23,.25),0_2px_6px_-2px_rgba(23,23,23,.2)]"
        />
      </SwitchPrimitive.Thumb>
    </SwitchPrimitive.Root>
  );
}

/* ---------- Progress bar: cyan fills mastery ---------- */
export function Progress({ className, value, ...props }: React.ComponentProps<typeof ProgressPrimitive.Root>) {
  return (
    <ProgressPrimitive.Root data-slot="progress" className={cn("relative h-2 w-full overflow-hidden rounded-full bg-track", className)} value={value} {...props}>
      <ProgressPrimitive.Indicator
        className="h-full w-full flex-1 rounded-full bg-cal-strong transition-transform duration-500 ease-out"
        style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
      />
    </ProgressPrimitive.Root>
  );
}

/* ---------- Segmented switch (e.g. Math / Reading and Writing) ---------- */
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
      className={cn("inline-flex rounded-xl bg-muted p-1 shadow-[inset_0_0_0_1px_rgba(23,23,23,.04)]", className)}
    >
      {options.map((o) => (
        <ToggleGroupPrimitive.Item
          key={o.value}
          value={o.value}
          className="relative flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-3.5 after:absolute after:-inset-y-1.5 after:inset-x-0 text-[13.5px] font-semibold text-ink-2 outline-2 outline-offset-1 outline-transparent transition-colors duration-150 hover:text-ink focus-visible:outline-ring data-[state=on]:text-ink [&_svg]:size-4"
        >
          {value === o.value && (
            <motion.span
              layoutId={id}
              className="absolute inset-0 rounded-lg bg-white shadow-[0_0_0_1px_rgba(23,23,23,.06),var(--sh-sm)]"
              transition={TOGGLE_SPRING}
            />
          )}
          <span className="relative inline-flex items-center gap-1.5">{o.label}</span>
        </ToggleGroupPrimitive.Item>
      ))}
    </ToggleGroupPrimitive.Root>
  );
}

/* ---------- Filter chip: shows a tick when on ---------- */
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
        "relative inline-flex h-8 cursor-pointer items-center gap-0 rounded-full px-3 text-label font-semibold after:absolute after:-inset-y-1.5 after:inset-x-0 outline-2 outline-offset-2 outline-transparent transition-[background-color,color,box-shadow] duration-150 ease-out focus-visible:outline-ring active:scale-[.97]",
        pressed ? "bg-ink text-white" : "bg-white text-ink-2 shadow-[inset_0_0_0_1px_var(--input)] hover:bg-subtle hover:text-ink",
      )}
    >
      <AnimatePresence initial={false}>
        {pressed && (
          <motion.span
            key="t"
            aria-hidden="true"
            className="-ml-0.5 inline-flex overflow-hidden"
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 16, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={TOGGLE_SPRING}
          >
            <svg viewBox="0 0 24 24" className="size-3.5 shrink-0">
              <motion.path
                d="M5 12.5l4.5 4.5L19 7.5"
                fill="none"
                stroke="currentColor"
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.22, delay: 0.06, ease: EASE }}
              />
            </svg>
          </motion.span>
        )}
      </AnimatePresence>
      {children}
      {count != null && (
        <span className={cn("ml-1.5 rounded-full px-1.5 text-overline leading-[18px]", pressed ? "bg-white/15" : "bg-muted text-ink-2")}>{count}</span>
      )}
    </TogglePrimitive.Root>
  );
}

/* ---------- Status tag (shows a status only, never filters) ----------
 * Quiet style (Dec 15): no pill, no outline, no fill. A small status dot and
 * plain text, so a status reads as a fact on the line, not a sticker. Text
 * colours pass WCAG AA on white (checked in CI). "solid" (overdue, the one
 * state that needs attention now) is the red text with a red dot.
 */
const TAG = {
  ok: "text-ok-dark [--dot:var(--ok-dot)]",
  bad: "text-bad-dark [--dot:var(--bad-dot)]",
  warn: "text-warn [--dot:var(--warn-dot)]",
  cal: "text-cal-text [--dot:var(--cal)]",
  muted: "text-muted-foreground [--dot:var(--dis)]",
  streak: "text-streak-text [--dot:var(--streak)]",
  solid: "text-bad-dark font-semibold [--dot:var(--bad)]",
} as const;
const DOTTED = new Set<keyof typeof TAG>(["ok", "bad", "warn", "cal", "streak", "solid"]);

export function Badge({
  variant = "muted",
  dot,
  className,
  children,
  ...props
}: React.ComponentProps<"span"> & { variant?: keyof typeof TAG; dot?: boolean }) {
  const showDot = dot ?? DOTTED.has(variant);
  return (
    <span
      data-slot="badge"
      className={cn("inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-label font-medium leading-5 [&>svg]:size-3.5", TAG[variant], className)}
      {...props}
    >
      {showDot && <span aria-hidden="true" className="size-1.5 rounded-full bg-(--dot)" />}
      {children}
    </span>
  );
}

/* ---------- Key cap ---------- */
export function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] bg-muted px-1 font-sans text-overline font-semibold text-ink-2 shadow-[inset_0_0_0_1px_var(--input),inset_0_-1.5px_0_var(--input)] [&>svg]:size-3",
        "[[data-variant=default]_&]:bg-white/13 [[data-variant=default]_&]:text-white/90 [[data-variant=default]_&]:shadow-[inset_0_1px_0_rgba(255,255,255,.12),inset_0_-1.5px_0_rgba(0,0,0,.35)]",
        "[[data-variant=tactile]_&]:bg-white/13 [[data-variant=tactile]_&]:text-white/90 [[data-variant=tactile]_&]:shadow-[inset_0_1px_0_rgba(255,255,255,.12),inset_0_-1.5px_0_rgba(0,0,0,.35)]",
        className,
      )}
      {...props}
    />
  );
}

/* ---------- Cards and tiles ---------- */
/* Card at rest: 20px corners and a hairline, no shadow. Shadows belong only to the one dark
   Next step card and to things that float (menus, dialogs, the chat). Plan update, Dec 15. */
export function Card({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card" className={cn("flex flex-col gap-6 rounded-[20px] bg-white p-5 shadow-[0_0_0_1px_var(--border)]", className)} {...props} />;
}

/* Grey tile that lifts to white on hover. */
export function Tile({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "rounded-[20px] bg-tile transition-[background-color,box-shadow,transform] duration-200 ease-out hover:-translate-y-0.5 hover:bg-white hover:shadow-[0_0_0_1px_rgba(23,23,23,.05),var(--sh-md)]",
        className,
      )}
      {...props}
    />
  );
}

/* Small heading over a group: medium weight, sentence case (no spaced capitals). */
export function Overline({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("mb-3 text-label font-medium text-muted-foreground", className)} {...props} />;
}

/* Row inside a card list: icon/ring, title + meta, optional trailing control. */
export function ListRow({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors duration-100 hover:bg-subtle", className)} {...props} />;
}

/* ---------- Result mark ----------
 * The only place the exact macOS window colours fill a shape: a small circle
 * like the window buttons, with Apple's own dark glyph colours (check on green,
 * cross on red). Used after an answer, on the answer row and the Check button.
 * Calm and test-like on purpose: no big coloured fills, no bounce, no shake.
 */
export function ResultMark({ result, className }: { result: "right" | "wrong"; className?: string }) {
  const right = result === "right";
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-[18px] shrink-0 place-items-center rounded-full",
        right ? "bg-ok-fill text-ok-ink shadow-[inset_0_0_0_.5px_var(--ok-lip)]" : "bg-bad-fill text-bad-ink shadow-[inset_0_0_0_.5px_var(--bad-lip)]",
        className,
      )}
    >
      <svg viewBox="0 0 12 12" className="size-[10px]">
        {right ? (
          <path d="M2.6 6.3 4.9 8.5 9.4 3.6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        ) : (
          <path d="m3.4 3.4 5.2 5.2m0-5.2-5.2 5.2" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        )}
      </svg>
    </span>
  );
}

/* ---------- Answer choices (Radix radio group: arrow keys move) ----------
 * Test-like, after Bluebook: a white row, the letter in an outlined circle,
 * a firm ink outline when chosen. After checking, the right row gets a thin
 * green outline and "Correct answer", a wrong pick a thin red outline and
 * "Your answer", each with a small macOS-colour mark. Rows never fill with
 * colour and never shake.
 */
export function AnswerGroup({ className, ...props }: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return <RadioGroupPrimitive.Root data-slot="radio-group" className={cn("grid gap-2", className)} {...props} />;
}

export function AnswerChoice({
  letter,
  result,
  resultLabel,
  className,
  children,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Item> & { letter: string; result?: "right" | "wrong"; resultLabel?: string }) {
  const label = resultLabel ?? (result === "right" ? "Correct answer" : "Your answer");
  return (
    <RadioGroupPrimitive.Item
      data-slot="answer-choice"
      data-result={result}
      className={cn(
        "group/ac flex w-full cursor-pointer items-center gap-3 rounded-xl bg-white px-3 py-3 text-left text-body font-medium text-ink",
        "shadow-[inset_0_0_0_1px_var(--border)] outline-2 outline-offset-2 outline-transparent focus-visible:outline-ring",
        "transition-[box-shadow,background-color] duration-150 ease-out hover:bg-subtle disabled:cursor-default disabled:hover:bg-white",
        "data-[state=checked]:shadow-[inset_0_0_0_2px_var(--ink)]",
        "data-[result=right]:shadow-[inset_0_0_0_1.5px_var(--ok)] data-[result=wrong]:shadow-[inset_0_0_0_1.5px_var(--bad)]",
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          "grid size-7 shrink-0 place-items-center rounded-full bg-white text-[12.5px] font-semibold text-ink-2 shadow-[inset_0_0_0_1.5px_var(--input)] transition-colors duration-150",
          "group-data-[state=checked]/ac:bg-ink group-data-[state=checked]/ac:text-white group-data-[state=checked]/ac:shadow-none",
          "group-data-[result]/ac:bg-white group-data-[result]/ac:text-ink-2 group-data-[result]/ac:shadow-[inset_0_0_0_1.5px_var(--input)]",
        )}
      >
        {letter}
      </span>
      <span className="min-w-0 flex-1">{children}</span>
      {result && (
        <span className={cn("ml-2 inline-flex shrink-0 items-center gap-1.5 text-label font-semibold", result === "right" ? "text-ok-dark" : "text-bad-dark")}>
          <ResultMark result={result} />
          <span className="max-sm:sr-only">{label}</span>
        </span>
      )}
    </RadioGroupPrimitive.Item>
  );
}
