"use client";

/*
 * The one date field (SYS-20): shows "Dec 22, 2026", opens a month grid.
 * Laptop: a popover. Phone: a bottom sheet. Values are plain "YYYY-MM-DD".
 * Arrows move a day or week, Page Up and Page Down a month, Enter picks.
 */
import * as React from "react";
import { Dialog as D, Popover as P } from "radix-ui";
import { addDays, addMonths, format, getDaysInMonth, isValid, parse, startOfMonth, startOfWeek } from "date-fns";
import { Calendar, ChevronLeft, ChevronRight } from "./icons";
import { usePhone, SELECT_TRIGGER } from "./SelectSheet";
import { Button } from "./button";
import { cn } from "@/lib/utils";

const ISO = "yyyy-MM-dd";
const read = (v?: string | null) => {
  if (!v) return null;
  const d = parse(v.slice(0, 10), ISO, new Date());
  return isValid(d) ? d : null;
};

function Month({ value, min, max, onPick, onClear }: { value: Date | null; min?: string; max?: string; onPick: (v: string) => void; onClear?: () => void }) {
  const today = format(new Date(), ISO);
  const chosen = value ? format(value, ISO) : null;
  const first = chosen ?? (min && today < min ? min : max && today > max ? max : today);
  const [focus, setFocus] = React.useState(() => read(first)!);
  const grid = React.useRef<HTMLDivElement>(null);
  const moved = React.useRef(true);
  const month = startOfMonth(focus);
  const start = startOfWeek(month);
  const cells = Math.ceil((month.getDay() + getDaysInMonth(month)) / 7) * 7;
  const off = (iso: string) => (min != null && iso < min) || (max != null && iso > max);
  const at = format(focus, ISO);
  React.useEffect(() => {
    if (moved.current) grid.current?.querySelector<HTMLElement>(`[data-day="${at}"]`)?.focus();
    moved.current = false;
  }, [at]);
  const go = (d: Date, keys = false) => {
    moved.current = keys;
    setFocus(d);
  };
  const key = (e: React.KeyboardEvent) => {
    const step: Record<string, () => Date> = {
      ArrowLeft: () => addDays(focus, -1),
      ArrowRight: () => addDays(focus, 1),
      ArrowUp: () => addDays(focus, -7),
      ArrowDown: () => addDays(focus, 7),
      PageUp: () => addMonths(focus, -1),
      PageDown: () => addMonths(focus, 1),
    };
    if (!step[e.key]) return;
    e.preventDefault();
    go(step[e.key](), true);
  };
  return (
    <div className="p-3 max-md:px-5">
      <div className="mb-1 flex items-center justify-between">
        <Button type="button" variant="ghost" size="icon" aria-label="Previous month" onClick={() => go(addMonths(focus, -1))}>
          <ChevronLeft />
        </Button>
        <p aria-live="polite" className="text-ui text-ink">{format(month, "MMMM yyyy")}</p>
        <Button type="button" variant="ghost" size="icon" aria-label="Next month" onClick={() => go(addMonths(focus, 1))}>
          <ChevronRight />
        </Button>
      </div>
      <div aria-hidden="true" className="grid grid-cols-7 text-center text-meta text-ink-muted">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <span key={i} className="py-1.5">{d}</span>
        ))}
      </div>
      <div ref={grid} role="group" aria-label={format(month, "MMMM yyyy")} onKeyDown={key} className="grid grid-cols-7 justify-items-center">
        {Array.from({ length: cells }, (_, i) => {
          const day = addDays(start, i);
          const iso = format(day, ISO);
          if (day.getMonth() !== month.getMonth()) return <span key={iso} />;
          return (
            <button
              key={iso}
              type="button"
              data-day={iso}
              tabIndex={iso === at ? 0 : -1}
              disabled={off(iso)}
              aria-label={format(day, "EEEE, MMMM d, yyyy")}
              aria-pressed={iso === chosen}
              aria-current={iso === today ? "date" : undefined}
              onClick={() => onPick(iso)}
              className={cn(
                "num grid size-10 cursor-pointer place-items-center rounded-full text-ui text-ink hover:bg-surface-2 disabled:cursor-default disabled:text-ink-faint disabled:hover:bg-transparent max-md:size-11",
                iso === today && "shadow-[inset_0_0_0_1px_var(--line-strong)]",
                iso === chosen && "bg-action text-on-action hover:bg-action",
              )}
            >
              {day.getDate()}
            </button>
          );
        })}
      </div>
      {onClear && value ? (
        <div className="mt-2 flex justify-end">
          <Button type="button" variant="ghost" size="sm" onClick={onClear}>Clear date</Button>
        </div>
      ) : null}
    </div>
  );
}

export function DateField({
  id,
  label,
  value,
  onChange,
  min,
  max,
  placeholder = "Choose a date",
  clearable = false,
  disabled,
  className,
  ...rest
}: {
  id?: string;
  /** Read out with the date; the visible label stays with the caller. */
  label: string;
  value?: string | null;
  onChange: (v: string) => void;
  min?: string;
  max?: string;
  placeholder?: string;
  clearable?: boolean;
  disabled?: boolean;
  className?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}) {
  const phone = usePhone();
  const [open, setOpen] = React.useState(false);
  const date = read(value);
  const text = date ? format(date, "MMM d, yyyy") : placeholder;
  const face = (
    <>
      <span className={cn("num min-w-0 truncate", !date && "text-ink-muted")}>{text}</span>
      <Calendar className="size-4 shrink-0 text-ink-muted" aria-hidden="true" />
    </>
  );
  const trigger = { id, disabled, "aria-label": `${label}: ${date ? format(date, "MMMM d, yyyy") : "no date"}`, className: cn(SELECT_TRIGGER, "disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-ink-faint aria-invalid:shadow-[inset_0_0_0_1px_var(--bad-ink)]", className), ...rest };
  const month = (
    <Month
      value={date}
      min={min}
      max={max}
      onPick={(v) => { onChange(v); setOpen(false); }}
      onClear={clearable ? () => { onChange(""); setOpen(false); } : undefined}
    />
  );
  if (phone)
    return (
      <D.Root open={open} onOpenChange={setOpen}>
        <D.Trigger type="button" {...trigger}>{face}</D.Trigger>
        <D.Portal>
          <D.Overlay className="fixed inset-0 z-[90] bg-scrim" />
          <D.Content aria-describedby={undefined} onOpenAutoFocus={(e) => e.preventDefault()} className="fixed inset-x-0 bottom-0 z-[90] rounded-t-[20px] bg-white pt-5 pb-[max(16px,env(safe-area-inset-bottom))] outline-none">
            <D.Title className="px-5 text-section text-ink">{label}</D.Title>
            {month}
          </D.Content>
        </D.Portal>
      </D.Root>
    );
  return (
    <P.Root open={open} onOpenChange={setOpen}>
      <P.Trigger type="button" {...trigger}>{face}</P.Trigger>
      <P.Portal>
        <P.Content align="start" sideOffset={6} collisionPadding={12} aria-label={label} onOpenAutoFocus={(e) => e.preventDefault()} className="z-[90] rounded-md border border-line bg-white shadow-[var(--sh-lg)] outline-none data-[state=open]:animate-[menu-in_140ms_var(--ease-out)]">
          {month}
        </P.Content>
      </P.Portal>
    </P.Root>
  );
}
