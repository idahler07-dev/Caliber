"use client";

/*
 * SelectSheet: the one dropdown / combobox primitive (Dec 19 overhaul).
 *
 * Laptop (768px+): a portal popover under the trigger that flips and shifts
 *   to stay on screen, max 300px tall, a sticky search field when
 *   `searchable`, 44px rows, arrow keys / Enter / Esc. Opens with opacity,
 *   translateY(-4px) and scale(0.985) over 140ms, expo ease.
 * Phone (under 768px): the same list as a bottom sheet: 20px top corners,
 *   a drag pill, swipe down to dismiss, max 75dvh, a 32% ink backdrop.
 *
 * Geometry is concentric: a 12px popover with 4px padding holds 8px rows.
 */
import * as React from "react";
import { Dialog as D, Popover as P } from "radix-ui";
import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "motion/react";
import { Check, ChevronDown, SearchLine as Search } from "./icons";
import { cn } from "@/lib/utils";

export type SelectOption<T extends string> = {
  value: T;
  /** Plain text: shown in the row unless `view` is given, used for search and screen readers. */
  label: string;
  /** Optional richer row (logo, badge). */
  view?: React.ReactNode;
  /** Optional muted second line or right-hand note. */
  hint?: string;
  /** Extra words to match when searching (e.g. "Tashkent UTC+5"). */
  keywords?: string;
};

const EXPO = [0.16, 1, 0.3, 1] as const;

/** True below 768px. False on the server and the first render. */
export function usePhone() {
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

const norm = (s: string) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export const SELECT_TRIGGER =
  "press group flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-[8px] bg-white px-3 text-left text-sm font-medium text-ink shadow-[inset_0_0_0_1px_var(--border-default)] hover:shadow-[inset_0_0_0_1px_var(--border-strong)] data-[state=open]:shadow-[inset_0_0_0_1.5px_var(--ink)]";

export function SelectSheet<T extends string>({
  label,
  value,
  options,
  onChange,
  searchable = false,
  placeholder = "Choose",
  searchPlaceholder = "Search",
  footer,
  className,
  triggerView,
  hideLabel = true,
  align = "start",
  "data-testid": testId,
}: {
  label: string;
  value: T | null | undefined;
  options: SelectOption<T>[];
  onChange: (v: T) => void;
  searchable?: boolean;
  placeholder?: string;
  searchPlaceholder?: string;
  /** Extra content under the list (e.g. an Auto-detect button). */
  footer?: React.ReactNode;
  className?: string;
  /** Replaces what the trigger shows for the chosen option. */
  triggerView?: React.ReactNode;
  hideLabel?: boolean;
  align?: "start" | "end";
  "data-testid"?: string;
}) {
  const phone = usePhone();
  const still = useReducedMotion();
  const [open, setOpen] = React.useState(false);
  const [q, setQ] = React.useState("");
  const [active, setActive] = React.useState(0);
  const listRef = React.useRef<HTMLDivElement>(null);
  const searchRef = React.useRef<HTMLInputElement>(null);
  const listId = React.useId();

  const current = options.find((o) => o.value === value);
  const shown = React.useMemo(() => {
    const words = norm(q).split(/\s+/).filter(Boolean);
    if (!words.length) return options;
    return options.filter((o) => {
      const hay = norm(`${o.label} ${o.hint ?? ""} ${o.keywords ?? ""}`);
      return words.every((w) => hay.includes(w));
    });
  }, [q, options]);

  React.useEffect(() => {
    if (!open) return;
    setQ("");
    const i = Math.max(0, options.findIndex((o) => o.value === value));
    setActive(i);
    const t = window.setTimeout(() => {
      if (searchable && !phone) searchRef.current?.focus();
      listRef.current?.querySelector<HTMLElement>(`[data-index="${i}"]`)?.scrollIntoView({ block: "nearest" });
    }, 30);
    return () => window.clearTimeout(t);
  }, [open, options, value, searchable, phone]);

  const pick = (o: SelectOption<T> | undefined) => {
    if (!o) return;
    onChange(o.value);
    setOpen(false);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (shown.length === 0) return;
      setActive((a) => {
        const n = Math.min(shown.length - 1, a + 1);
        listRef.current?.querySelector<HTMLElement>(`[data-index="${n}"]`)?.scrollIntoView({ block: "nearest" });
        return n;
      });
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (shown.length === 0) return;
      setActive((a) => {
        const n = Math.max(0, a - 1);
        listRef.current?.querySelector<HTMLElement>(`[data-index="${n}"]`)?.scrollIntoView({ block: "nearest" });
        return n;
      });
    } else if (e.key === "Enter") {
      if (e.nativeEvent.isComposing) return;
      e.preventDefault();
      pick(shown[active]);
    } else if (e.key === "Home") {
      if (e.target instanceof HTMLInputElement || shown.length === 0) return;
      e.preventDefault();
      setActive(0);
      listRef.current?.querySelector<HTMLElement>('[data-index="0"]')?.scrollIntoView({ block: "nearest" });
    } else if (e.key === "End") {
      if (e.target instanceof HTMLInputElement || shown.length === 0) return;
      e.preventDefault();
      const n = shown.length - 1;
      setActive(n);
      listRef.current?.querySelector<HTMLElement>(`[data-index="${n}"]`)?.scrollIntoView({ block: "nearest" });
    }
  };

  const trigger = (
    <>
      <span className={cn("min-w-0 truncate", !current && "text-dis")}>
        {current ? triggerView ?? current.view ?? current.label : placeholder}
      </span>
      <ChevronDown className="size-4 shrink-0 text-ink-muted transition-transform duration-150 group-data-[state=open]:rotate-180" aria-hidden="true" />
    </>
  );

  const searchField = searchable ? (
    <div className="sticky top-0 z-10 bg-white p-1 pb-0">
      <div className="flex h-10 items-center gap-2 rounded-[8px] bg-subtle px-2.5 shadow-[inset_0_0_0_1px_var(--border-subtle)]">
        <Search className="size-4 text-ink-muted" aria-hidden="true" />
        <input
          ref={searchRef}
          role="combobox"
          aria-expanded={open}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          aria-controls={listId}
          aria-activedescendant={shown[active] ? `${listId}-${active}` : undefined}
          className="h-full min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-dis md:text-sm"
        />
      </div>
    </div>
  ) : null;

  const list = (rowClass: string) => (
    <div ref={listRef} id={listId} role="listbox" aria-label={label} tabIndex={searchable ? -1 : 0} onKeyDown={onKeyDown} className="p-1 outline-none">
      {shown.length === 0 ? <p className="px-3 py-6 text-center text-sm text-muted-foreground">No matches</p> : null}
      {shown.map((o, i) => {
        const on = o.value === value;
        return (
          <div
            key={o.value}
            id={`${listId}-${i}`}
            data-index={i}
            role="option"
            aria-selected={on}
            onPointerMove={() => setActive(i)}
            onClick={() => pick(o)}
            className={cn(
              "flex cursor-pointer items-center gap-3 rounded-[8px] px-3 text-left text-ink",
              rowClass,
              i === active && "bg-subtle",
              on && "font-semibold",
            )}
          >
            <span className="min-w-0 flex-1">{o.view ?? o.label}</span>
            {o.hint ? <span className="num shrink-0 text-xs text-muted-foreground">{o.hint}</span> : null}
            <Check className={cn("size-4 shrink-0 text-ink", on ? "opacity-100" : "opacity-0")} aria-hidden="true" />
          </div>
        );
      })}
    </div>
  );

  const labelEl = hideLabel ? null : <span className="mb-1.5 block text-[13px] font-medium text-ink-2">{label}</span>;

  if (phone) {
    const onDragEnd = (_: unknown, info: PanInfo) => {
      if (info.offset.y > 80 || info.velocity.y > 500) setOpen(false);
    };
    return (
      <div>
        {labelEl}
        <D.Root open={open} onOpenChange={setOpen}>
          <D.Trigger aria-label={`${label}: ${current?.label ?? placeholder}`} data-state={open ? "open" : "closed"} data-testid={testId} className={cn(SELECT_TRIGGER, "h-11 text-base", className)}>
            {trigger}
          </D.Trigger>
          <AnimatePresence>
            {open ? (
              <D.Portal forceMount>
                <D.Overlay forceMount asChild>
                  <motion.div
                    className="fixed inset-0 z-[90] bg-[rgba(17,17,17,0.32)]"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, transition: { duration: 0.2, ease: EXPO } }}
                    exit={{ opacity: 0, transition: { duration: 0.15 } }}
                  />
                </D.Overlay>
                <D.Content forceMount asChild aria-describedby={undefined}>
                  <motion.div
                    data-testid="select-sheet"
                    className="fixed inset-x-0 bottom-0 z-[90] flex max-h-[75dvh] flex-col rounded-t-[20px] bg-white pb-[env(safe-area-inset-bottom)] shadow-[var(--sh-lg)] outline-none"
                    initial={still ? { opacity: 0 } : { y: "100%" }}
                    animate={{ y: 0, opacity: 1, transition: { duration: 0.28, ease: EXPO } }}
                    exit={still ? { opacity: 0 } : { y: "100%", transition: { duration: 0.18, ease: [0.7, 0, 0.84, 0] } }}
                    drag={still ? false : "y"}
                    dragConstraints={{ top: 0, bottom: 0 }}
                    dragElastic={{ top: 0, bottom: 0.6 }}
                    onDragEnd={onDragEnd}
                  >
                    <div className="flex shrink-0 cursor-grab justify-center pt-2.5 pb-1" aria-hidden="true">
                      <span className="h-1 w-9 rounded-full bg-soft-press" />
                    </div>
                    <D.Title className="shrink-0 px-4 pt-1 pb-2 text-[13px] font-semibold text-muted-foreground">{label}</D.Title>
                    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain" onPointerDownCapture={(e) => e.stopPropagation()}>
                      {searchField}
                      {list("min-h-12 text-base")}
                      {footer ? <div className="border-t border-line-subtle p-2">{footer}</div> : null}
                    </div>
                  </motion.div>
                </D.Content>
              </D.Portal>
            ) : null}
          </AnimatePresence>
        </D.Root>
      </div>
    );
  }

  return (
    <div>
      {labelEl}
      <P.Root open={open} onOpenChange={setOpen}>
        <P.Trigger aria-label={`${label}: ${current?.label ?? placeholder}`} data-testid={testId} className={cn(SELECT_TRIGGER, className)} onKeyDown={(e) => {
          if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
            e.preventDefault();
            setOpen(true);
          }
        }}>
          {trigger}
        </P.Trigger>
        <P.Portal>
          <P.Content
            align={align}
            sideOffset={6}
            collisionPadding={12}
            avoidCollisions
            onOpenAutoFocus={(e) => {
              e.preventDefault();
              if (!searchable) listRef.current?.focus();
            }}
            className="z-[90] flex max-h-[min(300px,var(--radix-popover-content-available-height))] w-[max(var(--radix-popover-trigger-width),220px)] origin-[var(--radix-popover-content-transform-origin)] flex-col overflow-hidden rounded-[12px] border border-line bg-white shadow-[var(--sh-lg)] outline-none data-[state=open]:animate-[menu-in_140ms_cubic-bezier(0.16,1,0.3,1)]"
          >
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              {searchField}
              {list("min-h-11 text-sm")}
            </div>
            {footer ? <div className="shrink-0 border-t border-line-subtle p-1">{footer}</div> : null}
          </P.Content>
        </P.Portal>
      </P.Root>
    </div>
  );
}
