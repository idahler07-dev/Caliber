"use client";
/*
 * Spec components (spec 02) that the older ui files did not have, or had in a
 * different shape: tabs, menus, popover, tooltip, modal, sheet and drawer,
 * empty, loading and error blocks, college logo, avatar, rings, range bar,
 * bar chart, mini bar, segmented progress, date tile, countdown, breadcrumb,
 * back link, pagination, table, Ask Cal bar. Tokens only.
 */
import * as React from "react";
import Link from "next/link";
import { Dialog as DialogPrimitive, DropdownMenu as MenuPrimitive, Popover as PopoverPrimitive, Tooltip as TooltipPrimitive } from "radix-ui";
import { AnimatePresence, animate, motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { Button } from "./button";
import { Cal } from "./cal";
import { GENTLE, SNAPPY } from "./controls";

const EASE_OUT = [0.16, 1, 0.3, 1] as const;
const EASE_IN = [0.4, 0, 1, 1] as const;

/* Small inline glyphs used inside these components (16 grid, 1.25 stroke). */
function G({ d, className }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={cn("size-4 shrink-0", className)} fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
const CLOSE = "m4 4 8 8m0-8-8 8";
const CHEV_R = "m6 3.5 4.5 4.5L6 12.5";
const CHEV_L = "M10 3.5 5.5 8l4.5 4.5";
const ALERT = "M8 5v3.5M8 11h.01M14.25 8A6.25 6.25 0 1 1 1.75 8a6.25 6.25 0 0 1 12.5 0Z";

/* ---------- Tabs (underline, spec 6) ---------- */
export function UnderlineTabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
  className,
}: {
  tabs: { value: T; label: string; count?: number }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  className?: string;
}) {
  const id = React.useId();
  const refs = React.useRef<Record<string, HTMLButtonElement | null>>({});
  React.useEffect(() => {
    refs.current[value]?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [value]);
  return (
    <div role="tablist" aria-label={label} className={cn("no-scrollbar -mx-5 flex h-11 gap-6 overflow-x-auto border-b border-line px-5 md:mx-0 md:px-0", className)}>
      {tabs.map((t) => {
        const on = t.value === value;
        return (
          <button
            key={t.value}
            ref={(el) => {
              refs.current[t.value] = el;
            }}
            role="tab"
            aria-selected={on}
            type="button"
            onClick={() => onChange(t.value)}
            className={cn(
              "relative inline-flex shrink-0 items-center gap-1.5 text-body-sm font-medium transition-colors duration-(--dur-fast)",
              on ? "text-ink" : "text-ink-muted hover:text-ink-2",
            )}
          >
            {t.label}
            {t.count != null ? <span className="num text-caption text-ink-muted">{t.count}</span> : null}
            {on ? <motion.span layoutId={id} transition={SNAPPY} className="absolute inset-x-0 -bottom-px h-0.5 bg-ink" /> : null}
          </button>
        );
      })}
    </div>
  );
}

/* ---------- Tooltip (spec 18) ---------- */
export function TooltipProvider({ children }: { children: React.ReactNode }) {
  return (
    <TooltipPrimitive.Provider delayDuration={400} skipDelayDuration={300}>
      {children}
    </TooltipPrimitive.Provider>
  );
}
export function Tip({ label, children, side = "top" }: { label: React.ReactNode; children: React.ReactElement; side?: "top" | "bottom" | "left" | "right" }) {
  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content
          side={side}
          sideOffset={6}
          className="z-80 max-w-60 rounded-sm bg-ink px-2 py-1.5 text-caption font-medium text-on-action data-[state=delayed-open]:animate-[tip-in_120ms_var(--ease-out)]"
        >
          {label}
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}

/* ---------- Icon button (spec 2): ghost, tooltip, aria-label ---------- */
export function IconButton({
  label,
  size = "md",
  className,
  children,
  tooltip = true,
  ...props
}: React.ComponentProps<"button"> & { label: string; size?: "sm" | "md" | "lg"; tooltip?: boolean }) {
  const box = { sm: "size-8 rounded-sm [&_svg]:size-4", md: "size-11 rounded-sm md:size-9 [&_svg]:size-5", lg: "size-11 rounded-md md:size-10 [&_svg]:size-5" }[size];
  const btn = (
    <button
      type="button"
      aria-label={label}
      className={cn(
        "relative inline-grid shrink-0 place-items-center text-ink-2 transition-colors duration-(--dur-fast) ease-standard hover:bg-surface-2 hover:text-ink active:bg-surface-3 disabled:text-ink-faint",
        size === "sm" && "after:absolute after:-inset-1.5",
        box,
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
  return tooltip ? <Tip label={label}>{btn}</Tip> : btn;
}

/* ---------- Menu (spec 13) ---------- */
export const Menu = MenuPrimitive.Root;
export const MenuTrigger = MenuPrimitive.Trigger;
export function MenuContent({ className, align = "start", ...props }: React.ComponentProps<typeof MenuPrimitive.Content>) {
  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Content
        align={align}
        sideOffset={6}
        className={cn(
          "z-40 max-w-80 min-w-50 rounded-md bg-surface p-1.5 shadow-md outline-none",
          "origin-(--radix-dropdown-menu-content-transform-origin) data-[state=open]:animate-[menu-in_160ms_var(--ease-out)]",
          className,
        )}
        {...props}
      />
    </MenuPrimitive.Portal>
  );
}
export function MenuItem({
  icon,
  shortcut,
  danger,
  className,
  children,
  ...props
}: React.ComponentProps<typeof MenuPrimitive.Item> & { icon?: React.ReactNode; shortcut?: string; danger?: boolean }) {
  return (
    <MenuPrimitive.Item
      className={cn(
        "flex h-9 cursor-pointer items-center gap-2.5 rounded-sm px-2.5 text-body-sm outline-none select-none data-highlighted:bg-surface-2 data-disabled:text-ink-faint",
        danger ? "text-bad-ink" : "text-ink",
        className,
      )}
      {...props}
    >
      {icon ? <span className={cn("[&_svg]:size-4", danger ? "text-bad-ink" : "text-ink-muted")}>{icon}</span> : null}
      <span className="flex-1 truncate">{children}</span>
      {shortcut ? <span className="font-mono text-caption text-ink-muted">{shortcut}</span> : null}
    </MenuPrimitive.Item>
  );
}
export function MenuSeparator() {
  return <MenuPrimitive.Separator className="my-1.5 h-px bg-line-subtle" />;
}
export function MenuLabel({ children }: { children: React.ReactNode }) {
  return <MenuPrimitive.Label className="px-2.5 pt-2 pb-1 text-caption font-medium text-ink-muted">{children}</MenuPrimitive.Label>;
}

/* ---------- Popover (spec 13) ---------- */
export const Popover = PopoverPrimitive.Root;
export const PopoverTrigger = PopoverPrimitive.Trigger;
export function PopoverContent({ className, ...props }: React.ComponentProps<typeof PopoverPrimitive.Content>) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        sideOffset={8}
        className={cn("z-40 max-w-90 rounded-lg bg-surface p-4 shadow-md outline-none data-[state=open]:animate-[menu-in_160ms_var(--ease-out)]", className)}
        {...props}
      />
    </PopoverPrimitive.Portal>
  );
}

/* ---------- Modal (spec 14) and sheet / drawer (spec 15) ---------- */
function usePhone() {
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

type OverlayProps = {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  title: string;
  description?: string;
  children?: React.ReactNode;
  footer?: React.ReactNode;
};

function Scrim() {
  return (
    <DialogPrimitive.Overlay asChild forceMount>
      <motion.div className="fixed inset-0 z-50 bg-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { duration: 0.2 } }} exit={{ opacity: 0, transition: { duration: 0.12 } }} />
    </DialogPrimitive.Overlay>
  );
}

function SheetBody({ title, description, children, footer, onClose }: Omit<OverlayProps, "open" | "onOpenChange"> & { onClose: () => void }) {
  return (
    <>
      <div className="mx-auto mt-2 h-1 w-9 rounded-full bg-line-strong" aria-hidden="true" />
      <div className="relative flex h-14 items-center justify-center px-14">
        <DialogPrimitive.Title className="truncate text-title text-ink">{title}</DialogPrimitive.Title>
        <button type="button" onClick={onClose} aria-label="Close" className="absolute right-2 grid size-11 place-items-center rounded-sm text-ink-2 hover:bg-surface-2">
          <G d={CLOSE} />
        </button>
      </div>
      {description ? (
        <DialogPrimitive.Description className="-mt-2 px-5 pb-2 text-center text-body-sm text-ink-muted">{description}</DialogPrimitive.Description>
      ) : (
        <DialogPrimitive.Description className="sr-only">{title}</DialogPrimitive.Description>
      )}
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5" onPointerDownCapture={(e) => e.stopPropagation()}>{children}</div>
      {footer ? <div className="flex gap-2 border-t border-line-subtle px-5 pt-4 pb-[max(16px,env(safe-area-inset-bottom))] [&>*]:flex-1">{footer}</div> : null}
    </>
  );
}

export function Modal({ open, onOpenChange, title, description, children, footer, size = "s" }: OverlayProps & { size?: "s" | "m" | "l" }) {
  const phone = usePhone();
  const reduced = useReducedMotion();
  const width = { s: "w-[480px]", m: "w-[640px]", l: "w-[880px]" }[size];
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open ? (
          <DialogPrimitive.Portal forceMount>
            <Scrim />
            <DialogPrimitive.Content asChild forceMount>
              {phone ? (
                <motion.div
                  className="fixed inset-x-0 bottom-0 z-55 flex max-h-[92vh] flex-col rounded-t-xl bg-surface shadow-lg outline-none"
                  initial={reduced ? { opacity: 0 } : { y: "100%" }}
                  animate={reduced ? { opacity: 1 } : { y: 0, transition: GENTLE }}
                  exit={reduced ? { opacity: 0 } : { y: "100%", transition: { duration: 0.24, ease: EASE_IN } }}
                  drag={reduced ? false : "y"}
                  dragConstraints={{ top: 0, bottom: 0 }}
                  dragElastic={{ top: 0, bottom: 0.6 }}
                  onDragEnd={(_, i) => (i.offset.y > 120 || i.velocity.y > 500) && onOpenChange(false)}
                >
                  <SheetBody title={title} description={description} footer={footer} onClose={() => onOpenChange(false)}>
                    {children}
                  </SheetBody>
                </motion.div>
              ) : (
                <motion.div
                  className={cn("fixed top-1/2 left-1/2 z-60 flex max-h-[85vh] max-w-[calc(100vw-48px)] -translate-x-1/2 -translate-y-1/2 flex-col rounded-xl bg-surface shadow-lg outline-none", width)}
                  initial={{ opacity: 0, scale: reduced ? 1 : 0.97 }}
                  animate={{ opacity: 1, scale: 1, transition: { duration: 0.2, ease: EASE_OUT } }}
                  exit={{ opacity: 0, transition: { duration: 0.12, ease: EASE_IN } }}
                >
                  <div className="relative p-6 pr-14">
                    <DialogPrimitive.Title className="text-h3 text-ink">{title}</DialogPrimitive.Title>
                    {description ? (
                      <DialogPrimitive.Description className="mt-2 text-body text-ink-muted">{description}</DialogPrimitive.Description>
                    ) : (
                      <DialogPrimitive.Description className="sr-only">{title}</DialogPrimitive.Description>
                    )}
                    <DialogPrimitive.Close aria-label="Close" className="absolute top-4 right-4 grid size-8 place-items-center rounded-sm text-ink-2 hover:bg-surface-2">
                      <G d={CLOSE} />
                    </DialogPrimitive.Close>
                  </div>
                  {children ? <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6">{children}</div> : null}
                  {footer ? <div className="flex justify-end gap-2 border-t border-line-subtle px-6 py-4">{footer}</div> : null}
                </motion.div>
              )}
            </DialogPrimitive.Content>
          </DialogPrimitive.Portal>
        ) : null}
      </AnimatePresence>
    </DialogPrimitive.Root>
  );
}

/** Drawer on desktop (right, floating 16 inset, 440 or 520 wide); sheet on phone. */
export function Drawer({ open, onOpenChange, title, description, children, footer, width = 440 }: OverlayProps & { width?: 440 | 520 }) {
  const phone = usePhone();
  const reduced = useReducedMotion();
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open ? (
          <DialogPrimitive.Portal forceMount>
            <Scrim />
            <DialogPrimitive.Content asChild forceMount>
              {phone ? (
                <motion.div
                  className="fixed inset-x-0 bottom-0 z-55 flex max-h-[92vh] flex-col rounded-t-xl bg-surface shadow-lg outline-none"
                  initial={reduced ? { opacity: 0 } : { y: "100%" }}
                  animate={reduced ? { opacity: 1 } : { y: 0, transition: GENTLE }}
                  exit={reduced ? { opacity: 0 } : { y: "100%", transition: { duration: 0.24, ease: EASE_IN } }}
                  drag={reduced ? false : "y"}
                  dragConstraints={{ top: 0, bottom: 0 }}
                  dragElastic={{ top: 0, bottom: 0.6 }}
                  onDragEnd={(_, i) => (i.offset.y > 120 || i.velocity.y > 500) && onOpenChange(false)}
                >
                  <SheetBody title={title} description={description} footer={footer} onClose={() => onOpenChange(false)}>
                    {children}
                  </SheetBody>
                </motion.div>
              ) : (
                <motion.div
                  style={{ width }}
                  className="fixed top-4 right-4 bottom-4 z-55 flex flex-col rounded-xl bg-surface shadow-lg outline-none"
                  initial={reduced ? { opacity: 0 } : { x: "110%" }}
                  animate={reduced ? { opacity: 1 } : { x: 0, transition: GENTLE }}
                  exit={reduced ? { opacity: 0 } : { x: "110%", transition: { duration: 0.24, ease: EASE_IN } }}
                >
                  <div className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-line-subtle px-6">
                    <DialogPrimitive.Title className="truncate text-title text-ink">{title}</DialogPrimitive.Title>
                    <DialogPrimitive.Close aria-label="Close" className="grid size-8 place-items-center rounded-sm text-ink-2 hover:bg-surface-2">
                      <G d={CLOSE} />
                    </DialogPrimitive.Close>
                  </div>
                  {description ? (
                    <DialogPrimitive.Description className="px-6 pt-4 text-body-sm text-ink-muted">{description}</DialogPrimitive.Description>
                  ) : (
                    <DialogPrimitive.Description className="sr-only">{title}</DialogPrimitive.Description>
                  )}
                  <div className="min-h-0 flex-1 overflow-y-auto p-6">{children}</div>
                  {footer ? <div className="flex justify-end gap-2 border-t border-line-subtle px-6 py-4">{footer}</div> : null}
                </motion.div>
              )}
            </DialogPrimitive.Content>
          </DialogPrimitive.Portal>
        ) : null}
      </AnimatePresence>
    </DialogPrimitive.Root>
  );
}

/* ---------- Empty, loading, error (spec 20, 21) ---------- */
export function Empty({
  art,
  title,
  line,
  action,
  inCard = false,
  tint = "sage",
  className,
}: {
  art?: React.ReactNode;
  title: string;
  line?: string;
  action?: React.ReactNode;
  inCard?: boolean;
  tint?: "sage" | "sand" | "mist" | "blush" | "stone" | "none";
  className?: string;
}) {
  const bg = { sage: "bg-tint-sage", sand: "bg-tint-sand", mist: "bg-tint-mist", blush: "bg-tint-blush", stone: "bg-tint-stone", none: "" }[tint];
  if (inCard) {
    return (
      <div className={cn("flex items-center gap-5", className)}>
        <div className={cn("grid h-18 w-24 shrink-0 place-items-center rounded-lg", bg)}>{art ?? <Cal size={40} />}</div>
        <div className="min-w-0">
          <p className="text-title text-ink">{title}</p>
          {line ? <p className="mt-1.5 line-clamp-2 text-body text-ink-muted">{line}</p> : null}
          {action ? <div className="mt-4">{action}</div> : null}
        </div>
      </div>
    );
  }
  return (
    <div className={cn("mx-auto flex max-w-90 flex-col items-center text-center", className)}>
      <div className={cn("grid h-45 w-60 place-items-center rounded-xl", bg)}>
        <div className="grid h-30 w-40 place-items-center">{art ?? <Cal size={64} />}</div>
      </div>
      <p className="mt-4 text-title text-ink">{title}</p>
      {line ? <p className="mt-1.5 line-clamp-2 text-body text-ink-muted">{line}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

/** Skeleton that appears only after 300 ms of loading. */
export function Skel({ className, delay = 300 }: { className?: string; delay?: number }) {
  const [show, setShow] = React.useState(delay === 0);
  React.useEffect(() => {
    if (delay === 0) return;
    const t = setTimeout(() => setShow(true), delay);
    return () => clearTimeout(t);
  }, [delay]);
  return <span aria-hidden="true" className={cn("skeleton", !show && "invisible", className)} />;
}

export function TextSkeleton({ lines = 3, delay }: { lines?: number; delay?: number }) {
  return (
    <div className="flex flex-col gap-3.5" role="status" aria-label="Loading">
      {Array.from({ length: lines }, (_, i) => (
        <Skel key={i} delay={delay} className={cn("h-2.5 rounded-full", i === lines - 1 ? "w-3/5" : "w-full")} />
      ))}
    </div>
  );
}

export function InlineError({ what, onRetry }: { what: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-body-sm text-ink-2" role="alert">
      <G d={ALERT} className="text-bad" />
      <span>Couldn&apos;t load {what}.</span>
      {onRetry ? (
        <Button variant="ghost" size="sm" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </div>
  );
}

/* ---------- College logo (spec 11) ---------- */
export function Logo({ name, shortName, src, size = 32, className }: { name: string; shortName?: string; src?: string | null; size?: 20 | 28 | 32 | 48 | 64; className?: string }) {
  const [broken, setBroken] = React.useState(false);
  React.useEffect(() => {
    setBroken(false);
  }, [src]);
  const radius = size >= 64 ? 16 : size >= 48 ? 12 : 8;
  const pad = size >= 64 ? 8 : size >= 48 ? 6 : 3;
  const letter = (shortName ?? name).replace(/^(The)\s+/i, "").trim()[0]?.toUpperCase() ?? "";
  if (!src || broken) {
    return (
      <span
        aria-hidden="true"
        className={cn("inline-grid shrink-0 place-items-center bg-tint-stone font-semibold text-ink-2 select-none", className)}
        style={{ width: size, height: size, borderRadius: radius, fontSize: Math.round(size * 0.45) }}
      >
        {letter}
      </span>
    );
  }
  return (
    <span className={cn("inline-grid shrink-0 place-items-center border border-line-subtle bg-surface", className)} style={{ width: size, height: size, borderRadius: radius, padding: pad }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className="size-full object-contain" loading="lazy" onError={() => setBroken(true)} />
    </span>
  );
}

/* ---------- Avatar (spec 12) ---------- */
export function Avatar({ name, src, size = 32, className }: { name: string; src?: string | null; size?: 24 | 32 | 40 | 64; className?: string }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
  return (
    <span
      className={cn("inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-tint-sage font-semibold text-ink-2", className)}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.4) }}
      aria-label={name}
      role="img"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {src ? <img src={src} alt="" className="size-full object-cover" /> : initials}
    </span>
  );
}
export function AvatarStack({ people, size = 24 }: { people: { name: string; src?: string | null }[]; size?: 24 | 32 }) {
  return (
    <span className="inline-flex">
      {people.map((p, i) => (
        <Avatar key={p.name + i} name={p.name} src={p.src} size={size} className={cn("ring-2 ring-surface", i > 0 && "-ml-2")} />
      ))}
    </span>
  );
}

/* ---------- Count-up (spec 5): 900 ms, starts at 40% visible, once ---------- */
export function CountUp({ to, from = 0, format = (n: number) => Math.round(n).toLocaleString("en-US"), className }: { to: number; from?: number; format?: (n: number) => string; className?: string }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduced = useReducedMotion();
  const [n, setN] = React.useState(from);
  React.useEffect(() => {
    if (!inView || reduced) {
      if (reduced) setN(to);
      return;
    }
    const c = animate(from, to, { duration: 0.9, ease: EASE_OUT, onUpdate: setN });
    return () => c.stop();
  }, [inView, reduced, from, to]);
  return (
    <span ref={ref} className={cn("num", className)}>
      {format(n)}
    </span>
  );
}

/* ---------- Score ring (spec 16): 120 or 200 ---------- */
export function ScoreRing({ value, max, label, size = 120, display }: { value: number; max: number; label?: string; size?: 120 | 200; display?: React.ReactNode }) {
  const stroke = size === 200 ? 14 : 10;
  const r = (size - stroke) / 2;
  const len = 2 * Math.PI * r;
  const ref = React.useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduced = useReducedMotion();
  const ratio = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0;
  const target = len * (1 - ratio);
  return (
    <div className="relative inline-grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg ref={ref} width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--surface-3)" strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--action)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={len}
          initial={{ strokeDashoffset: reduced ? target : len }}
          animate={{ strokeDashoffset: inView || reduced ? target : len }}
          transition={{ duration: 0.8, ease: EASE_OUT }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={cn("num text-ink", size === 200 ? "text-num-xl" : "text-num-l")}>{display ?? <CountUp to={value} />}</span>
        {label ? <span className="mt-0.5 text-caption text-ink-muted">{label}</span> : null}
      </div>
    </div>
  );
}

/* ---------- Range bar (spec 16): college middle 50% and the student ---------- */
export function RangeBar({ low, high, you, min = 400, max = 1600, className }: { low: number; high: number; you?: number | null; min?: number; max?: number; className?: string }) {
  const span = max - min;
  const pctNum = (v: number) => (span > 0 ? ((Math.max(min, Math.min(max, v)) - min) / span) * 100 : 0);
  const lowPct = pctNum(low);
  const highPct = Math.max(lowPct, pctNum(high));
  const pct = (v: number) => `${pctNum(v)}%`;
  return (
    <div className={cn("min-w-60", className)}>
      <div className="relative h-5">
        {you != null ? (
          <span className="num absolute -translate-x-1/2 text-caption font-medium whitespace-nowrap text-ink" style={{ left: pct(you) }}>
            You {you}
          </span>
        ) : null}
      </div>
      <div className="relative mt-1 h-2 rounded-full bg-surface-2">
        <span className="absolute inset-y-0 rounded-full bg-viz-5" style={{ left: `${lowPct}%`, width: `${highPct - lowPct}%` }} />
        {you != null ? <span className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-action ring-2 ring-surface" style={{ left: pct(you) }} /> : null}
      </div>
      <div className="num mt-1.5 flex justify-between text-caption text-ink-muted">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  );
}

/* ---------- Bar chart (spec 16): horizontal bars 12 thick, radius 4 on the value end ---------- */
export function BarChart({
  rows,
  max,
  format = (v: number) => String(v),
  highlight,
}: {
  rows: { label: string; value: number; tone?: "ink" | "action" | "bench" }[];
  max?: number;
  format?: (v: number) => string;
  highlight?: string;
}) {
  const top = max ?? Math.max(1, ...rows.map((r) => r.value));
  const ref = React.useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const reduced = useReducedMotion();
  return (
    <div ref={ref} className="flex flex-col gap-3">
      {rows.map((r, i) => {
        const tone = r.tone ?? (r.label === highlight ? "action" : "ink");
        const fill = tone === "action" ? "bg-action" : tone === "bench" ? "bg-viz-5" : "bg-viz-1";
        return (
          <div key={r.label} className="grid grid-cols-[minmax(96px,160px)_1fr_auto] items-center gap-3">
            <span className="truncate text-body-sm text-ink-2">{r.label}</span>
            <span className="relative h-3 bg-[repeating-linear-gradient(90deg,var(--line-subtle)_0_2px,transparent_2px_6px)] bg-[length:100%_1px] bg-center bg-no-repeat">
              <motion.span
                className={cn("absolute inset-y-0 left-0 origin-left rounded-r-[4px]", fill)}
                style={{ width: `${top > 0 ? Math.max(0, Math.min(100, (r.value / top) * 100)) : 0}%` }}
                initial={{ scaleX: reduced ? 1 : 0 }}
                animate={{ scaleX: inView || reduced ? 1 : 0 }}
                transition={{ duration: 0.6, ease: EASE_OUT, delay: i * 0.06 }}
              />
            </span>
            <span className="num min-w-10 text-right text-caption font-medium text-ink">{format(r.value)}</span>
          </div>
        );
      })}
    </div>
  );
}

/* ---------- Mini bar (spec 16): 64 x 4 with value ---------- */
export function MiniBar({ value, max, text }: { value: number; max: number; text?: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="relative h-1 w-16 overflow-hidden rounded-full bg-surface-3">
        <span className="absolute inset-y-0 left-0 rounded-full bg-ink" style={{ width: `${max ? (value / max) * 100 : 0}%` }} />
      </span>
      <span className="num text-caption text-ink-2">{text ?? `${value}/${max}`}</span>
    </span>
  );
}

/* ---------- Segmented progress (spec 16, Focus player) ---------- */
export function SegmentedProgress({ states, label = "Progress" }: { states: ("todo" | "done" | "current" | "marked")[]; label?: string }) {
  const tone = { todo: "bg-surface-3", done: "bg-ink-2", current: "bg-action", marked: "bg-warn" };
  if (states.length > 30) {
    const done = states.filter((s) => s !== "todo").length;
    return (
      <div className="relative h-1 overflow-hidden rounded-full bg-surface-3" role="progressbar" aria-label={label} aria-valuenow={done} aria-valuemax={states.length}>
        <span className="absolute inset-y-0 left-0 rounded-full bg-ink-2" style={{ width: `${(done / states.length) * 100}%` }} />
      </div>
    );
  }
  return (
    <div className="flex gap-[3px]" role="img" aria-label={`${label}: ${states.filter((s) => s === "done").length} of ${states.length}`}>
      {states.map((s, i) => (
        <span key={i} className={cn("h-1 flex-1 rounded-full transition-colors duration-(--dur-base)", tone[s])} />
      ))}
    </div>
  );
}

/* ---------- Date tile (spec 17) ---------- */
export function DateTile({ date, state = "normal", timeZone }: { date: Date; state?: "normal" | "soon" | "overdue"; timeZone?: string }) {
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => {
    setMounted(true);
  }, []);
  const tz = timeZone ?? (mounted ? undefined : "UTC");
  const mon = date.toLocaleString("en-US", { month: "short", timeZone: tz }).toUpperCase();
  const day = date.toLocaleString("en-US", { day: "numeric", timeZone: tz });
  const aria = date.toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: tz });
  return (
    <span className="inline-flex h-12 w-11 shrink-0 flex-col overflow-hidden rounded-md border border-line bg-surface md:h-[52px] md:w-12" aria-label={aria} suppressHydrationWarning>
      <span className={cn("grid h-4 place-items-center text-[11px] leading-4 font-semibold", state === "overdue" ? "bg-bad-bg text-bad-ink" : state === "soon" ? "bg-warn-bg text-warn-ink" : "bg-surface-2 text-ink-muted")} suppressHydrationWarning>{mon}</span>
      <span className="num grid flex-1 place-items-center text-num-s text-ink" suppressHydrationWarning>{day}</span>
    </span>
  );
}

/* ---------- Countdown card (spec 17) ---------- */
export function CountdownCard({ label, date, parts, nowMs, timeZone }: { label: string; date: Date; parts?: { done: number; total: number }; nowMs?: number; timeZone?: string }) {
  const [clientNow, setClientNow] = React.useState<number | null>(nowMs ?? null);
  React.useEffect(() => {
    if (nowMs == null) setClientNow(Date.now());
  }, [nowMs]);
  const refNow = nowMs ?? clientNow;
  const days = refNow != null ? Math.max(0, Math.ceil((date.getTime() - refNow) / 86400000)) : 0;
  const tz = timeZone ?? (refNow != null ? undefined : "UTC");
  const when = new Intl.DateTimeFormat(refNow != null ? undefined : "en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: tz,
  }).format(date);
  const pct = parts && parts.total > 0 ? Math.max(0, Math.min(100, (parts.done / parts.total) * 100)) : 0;
  return (
    <div className="rounded-lg border border-line bg-surface p-5 md:p-6">
      <p className="text-body-sm text-ink-muted">{label}</p>
      <p className="mt-2 flex items-baseline gap-2">
        <CountUp to={days} className="text-num-xl text-ink" />
        <span className="text-h3 text-ink">{days === 1 ? "day" : "days"}</span>
      </p>
      <p className="mt-2 text-body text-ink-2" suppressHydrationWarning>{when} your time</p>
      {parts ? (
        <div className="mt-4 flex flex-col gap-2">
          <div className="h-1.5 overflow-hidden rounded-full bg-surface-3">
            <span className="block h-full rounded-full bg-ink" style={{ width: `${pct}%` }} />
          </div>
          <p className="num text-caption text-ink-muted">
            {parts.done} of {parts.total} parts ready
          </p>
        </div>
      ) : null}
    </div>
  );
}

/* ---------- Breadcrumb, back link, pagination (spec 23) ---------- */
export function Breadcrumb({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex h-5 items-center gap-1.5 text-label font-normal text-ink-muted">
      {items.map((it, i) => (
        <React.Fragment key={it.label}>
          {i > 0 ? <G d={CHEV_R} className="size-3 text-ink-faint" /> : null}
          {it.href && i < items.length - 1 ? (
            <Link href={it.href} className="hover:text-ink">
              {it.label}
            </Link>
          ) : (
            <span className={i === items.length - 1 ? "font-medium text-ink" : undefined} aria-current={i === items.length - 1 ? "page" : undefined}>
              {it.label}
            </span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}

export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="-ml-1 inline-flex h-11 items-center gap-1 pr-2 text-body-sm font-medium text-ink-2 hover:text-ink">
      <G d={CHEV_L} />
      {label}
    </Link>
  );
}

export function Pagination({ from, to, total, onPrev, onNext }: { from: number; to: number; total: number; onPrev?: () => void; onNext?: () => void }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <p className="num text-body-sm text-ink-muted">
        Showing {from}–{to} of {total.toLocaleString("en-US")}
      </p>
      <div className="flex gap-2">
        <Button variant="secondary" size="sm" onClick={onPrev} disabled={!onPrev || from <= 1}>
          Previous
        </Button>
        <Button variant="secondary" size="sm" onClick={onNext} disabled={!onNext || to >= total}>
          Next
        </Button>
      </div>
    </div>
  );
}

/* ---------- Table (spec 10) ---------- */
export type Column<T> = { key: string; header: string; align?: "left" | "right"; width?: string; cell: (row: T) => React.ReactNode; sortable?: boolean };

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  dense,
  sort,
  onSort,
  addRow,
  caption,
}: {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  dense?: boolean;
  sort?: { key: string; dir: "asc" | "desc" };
  onSort?: (key: string) => void;
  addRow?: { label: string; onClick: () => void };
  caption?: string;
}) {
  const [scrolled, setScrolled] = React.useState(false);
  return (
    <div className="overflow-hidden rounded-lg border border-line bg-surface">
      <div className="overflow-x-auto" onScroll={(e) => setScrolled(e.currentTarget.scrollLeft > 0)}>
        <table className="w-full border-collapse text-left">
          {caption ? <caption className="sr-only">{caption}</caption> : null}
          <thead>
            <tr className="h-10 bg-surface-2">
              {columns.map((c, i) => {
                const active = sort?.key === c.key;
                return (
                  <th
                    key={c.key}
                    scope="col"
                    style={{ width: c.width }}
                    aria-sort={active ? (sort!.dir === "asc" ? "ascending" : "descending") : undefined}
                    className={cn(
                      "px-4 text-caption font-medium whitespace-nowrap",
                      active ? "text-ink" : "text-ink-muted",
                      c.align === "right" && "text-right",
                      i === 0 && "sticky left-0 z-10 bg-surface-2",
                    )}
                  >
                    {c.sortable && onSort ? (
                      <button type="button" onClick={() => onSort(c.key)} className="inline-flex items-center gap-1 hover:text-ink">
                        {c.header}
                        {active ? <G d={sort!.dir === "asc" ? "M8 12V4M4.5 7.5 8 4l3.5 3.5" : "M8 4v8m-3.5-3.5L8 12l3.5-3.5"} className="size-3" /> : null}
                      </button>
                    ) : (
                      c.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={rowKey(row)} className={cn("group/tr border-t border-line-subtle transition-colors duration-(--dur-fast) hover:bg-surface-2", dense ? "h-11" : "h-[52px]")}>
                {columns.map((c, i) => (
                  <td
                    key={c.key}
                    className={cn(
                      "max-w-80 truncate px-4 text-body-sm",
                      i === 0 ? "sticky left-0 z-10 bg-surface font-medium text-ink group-hover/tr:bg-surface-2" : "text-ink-2",
                      i === 0 && scrolled && "shadow-[4px_0_8px_-4px_rgba(20,20,20,.08)]",
                      c.align === "right" && "num text-right",
                    )}
                  >
                    {c.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
            {addRow ? (
              <tr className="h-11 border-t border-line-subtle">
                <td colSpan={columns.length} className="p-0">
                  <button type="button" onClick={addRow.onClick} className="flex h-11 w-full items-center gap-2 px-4 text-body-sm text-ink-muted hover:bg-surface-2 hover:text-ink">
                    <G d="M8 3.5v9M3.5 8h9" />
                    {addRow.label}
                  </button>
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------- Ask Cal inline bar (spec 25) ---------- */
export function AskCalBar({ placeholder = "Ask Cal about this question", onSend }: { placeholder?: string; onSend?: (text: string) => void }) {
  const [text, setText] = React.useState("");
  const send = () => {
    if (!text.trim()) return;
    onSend?.(text.trim());
    setText("");
  };
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
      className="flex h-12 items-center gap-2.5 rounded-full bg-surface-2 py-1.5 pr-1.5 pl-4 focus-within:shadow-[inset_0_0_0_1px_var(--action),var(--focus-halo)]"
    >
      <Cal size={24} alive={false} />
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="min-w-0 flex-1 bg-transparent text-field text-ink outline-none placeholder:text-ink-faint md:text-body"
      />
      <button
        type="submit"
        aria-label="Send"
        disabled={!text.trim()}
        className="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-on-action transition-colors duration-(--dur-fast) disabled:bg-surface-3 disabled:text-ink-faint"
      >
        <G d="M8 12.5v-9M4.5 7 8 3.5 11.5 7" />
      </button>
    </form>
  );
}

/* ---------- Enter animation (spec 5): opacity + y 8, 240 ms, stagger 40 ms up to 6 ---------- */
export function Enter({ i = 0, className, children }: { i?: number; className?: string; children: React.ReactNode }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: reduced ? 0 : 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduced ? 0.12 : 0.24, ease: EASE_OUT, delay: Math.min(i, 5) * 0.04 }}
    >
      {children}
    </motion.div>
  );
}
