"use client";
import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";
import { Search, Close, Plus } from "./icons";

/*
 * Search-and-pick: a search field that opens a short list of matches under it (a combobox to
 * screen readers). Up and Down move, Enter picks, Escape clears. When `free` is set, the last row
 * lets you use exactly what you typed, so an answer we didn't list never blocks anyone.
 * Rows sit in one card with hairlines between them, not a box per row.
 */
export type PickItem = { value: string; label: string; icon?: React.ReactNode; line?: string };

export function SearchPick({
  label,
  placeholder,
  search,
  onPick,
  free,
  empty,
  onLook,
  onQuery,
  autoFocus,
  maxLength,
  className,
}: {
  label: string;
  placeholder: string;
  search: (q: string) => PickItem[];
  onPick: (item: PickItem) => void;
  /** the words on the "use what I typed" row, or leave out to allow only listed answers */
  free?: (q: string) => string;
  /** what to say when nothing matches (only used without `free`) */
  empty?: (q: string) => string;
  onLook?: (el: Element | null) => void;
  /** told what's typed, so the page can hide its quick picks while you search */
  onQuery?: (q: string) => void;
  autoFocus?: boolean;
  maxLength?: number;
  className?: string;
}) {
  const id = React.useId();
  const [q, setQ] = React.useState("");
  const [at, setAt] = React.useState(0);
  const input = React.useRef<HTMLInputElement>(null);
  const t = q.trim();
  const hits = t ? search(t) : [];
  const exact = hits.some((h) => h.label.toLowerCase() === t.toLowerCase());
  const rows: PickItem[] = t && free && !exact ? [...hits, { value: t, label: free(t), icon: <Plus /> }] : hits;
  const open = t.length > 0;
  React.useEffect(() => {
    setAt(0);
    onQuery?.(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t]);

  const pick = (r: PickItem | undefined) => {
    if (!r) return;
    onPick(r);
  };
  const key = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      if (!rows.length) return;
      setAt((n) => Math.min(rows.length - 1, n + 1));
    } else if (e.key === "ArrowUp") {
      if (!rows.length) return;
      setAt((n) => Math.max(0, n - 1));
    } else if (e.key === "Enter") {
      if (e.nativeEvent.isComposing) return;
      pick(rows[at]);
    } else if (e.key === "Escape" && q) {
      e.stopPropagation();
      setQ("");
    } else return;
    e.preventDefault();
  };

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="relative">
        <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-muted-foreground" />
        <input
          ref={input}
          role="combobox"
          aria-label={label}
          aria-expanded={open}
          aria-controls={id + "-list"}
          aria-autocomplete="list"
          aria-activedescendant={open && rows[at] ? `${id}-${at}` : undefined}
          autoFocus={autoFocus}
          autoComplete="off"
          spellCheck={false}
          maxLength={maxLength}
          value={q}
          placeholder={placeholder}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={key}
          onFocus={(e) => onLook?.(e.currentTarget)}
          onBlur={() => onLook?.(null)}
          className={cn(
            "h-12 w-full rounded-[14px] bg-white pr-10 pl-10 text-field text-ink outline-none placeholder:text-muted-foreground",
            "shadow-[0_0_0_1px_var(--input)] transition-shadow duration-150 hover:shadow-[0_0_0_1px_var(--dis)] focus-visible:shadow-[0_0_0_2px_var(--ink),0_0_0_5px_rgba(23,23,23,.08)]",
          )}
        />
        {q && (
          <button type="button" aria-label="Clear search" onClick={() => (setQ(""), input.current?.focus())} className="absolute top-1/2 right-2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-muted-foreground outline-none hover:bg-muted focus-visible:shadow-[0_0_0_2px_var(--ink)]">
            <Close className="size-4" />
          </button>
        )}
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.ul
            id={id + "-list"}
            role="listbox"
            aria-label={label}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4, transition: { duration: 0.1 } }}
            transition={{ type: "spring", stiffness: 520, damping: 36 }}
            className="overflow-hidden rounded-[18px] bg-white shadow-[0_0_0_1px_var(--border)]"
          >
            {rows.length === 0 && <li className="px-4 py-3.5 text-body text-muted-foreground">{empty?.(t) ?? "No matches"}</li>}
            {rows.map((r, n) => (
              <li
                key={r.value + n}
                id={`${id}-${n}`}
                role="option"
                aria-selected={n === at}
                data-choice={r.value}
                onPointerMove={() => setAt(n)}
                onPointerDown={(e) => e.preventDefault() /* keep focus in the field */}
                onClick={() => pick(r)}
                className={cn(
                  "flex min-h-[52px] cursor-pointer items-center gap-3 px-4 py-2 text-field text-ink [&+&]:border-t [&+&]:border-border",
                  n === at && "bg-muted",
                  "[&>svg]:size-[18px] [&>svg]:text-ink-2",
                )}
              >
                {r.icon}
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-medium">{r.label}</span>
                  {r.line && <span className="text-label text-muted-foreground">{r.line}</span>}
                </span>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
