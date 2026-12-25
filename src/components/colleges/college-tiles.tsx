"use client";

import Link from "next/link";
import * as React from "react";
import { motion } from "motion/react";
import { CollegeLogo } from "@/components/ui/data";
import { ArrowRight, Plus } from "@/components/ui/icons";
import type { FitCategoryKind } from "@/components/ui/states";
import { useReducedMotion } from "@/components/ui/use-reduced-motion";
import { EASE_EDITORIAL } from "@/lib/motion";
import { cn } from "@/lib/utils";

export type TileCollege = {
  slug: string;
  name: string;
  shortName: string | null;
  location: string;
  category: FitCategoryKind | null;
  /** 0 to 1. */
  admitRate: number | null;
  tile: { bg: string; fg: string; logo: [zoom: number, x: number, y: number] };
};

const FIT = { SAFETY: "Safety", MATCH: "Match", REACH: "Reach" } as const;
const WANTED = ["SAFETY", "MATCH", "REACH"] as const;

/** Most tiles that stay easy to read; past this the last one stands for the rest. */
const MOST = 8;
const GAP = 10;
const WIDE = { height: 392, rows: { 1: [1], 2: [1, 1], 3: [1, 2], 4: [2, 2], 5: [2, 3], 6: [2, 4], 7: [3, 4] } } as const;
const SLIM = { big: 316, small: 124, rows: { 1: [1], 2: [2], 3: [3], 4: [2, 2], 5: [2, 3], 6: [3, 3], 7: [3, 4] } } as const;

type Rect = { x: number; y: number; width: number; height: number };

const slimHeight = (count: number) => {
  const rows = count > 1 ? SLIM.rows[(count - 1) as 1].length : 0;
  return SLIM.big + rows * (SLIM.small + GAP);
};

/** Slot 0 is the big tile; the rest fill the space beside it, or under it on a phone. */
function slots(count: number, width: number): Rect[] {
  const slim = width < 680;
  const rest = count - 1;
  const height = slim ? SLIM.big : WIDE.height;
  if (rest < 1) return [{ x: 0, y: 0, width, height }];
  const big = slim ? width : Math.round((width - GAP) * (rest < 3 ? 0.5 : 0.385));
  const left = slim ? 0 : big + GAP;
  const top = slim ? SLIM.big + GAP : 0;
  const rows: readonly number[] = (slim ? SLIM.rows : WIDE.rows)[rest as 1];
  const tall = slim ? SLIM.small : (WIDE.height - GAP * (rows.length - 1)) / rows.length;
  const out: Rect[] = [{ x: 0, y: 0, width: big, height }];
  rows.forEach((n, r) => {
    const w = (width - left - GAP * (n - 1)) / n;
    for (let i = 0; i < n; i++) out.push({ x: left + i * (w + GAP), y: top + r * (tall + GAP), width: w, height: tall });
  });
  return out;
}

const percent = (rate: number) => `${rate < 0.1 ? Number((rate * 100).toFixed(1)) : Math.round(rate * 100)}%`;

/** The student's colleges in their own colours. Tap one and it opens into the big tile. */
export function CollegeTiles({
  colleges,
  active = null,
  onActive,
}: {
  colleges: TileCollege[];
  active?: string | null;
  onActive?: (slug: string | null) => void;
}) {
  const box = React.useRef<HTMLElement>(null);
  const [width, setWidth] = React.useState(0);
  const [order, setOrder] = React.useState<string[]>([]);
  const [opened, setOpened] = React.useState<string | null>(null);
  const reduced = useReducedMotion();

  React.useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    setWidth(el.clientWidth);
    const seen = new ResizeObserver(() => setWidth(el.clientWidth));
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  /* Keep the places the student has swapped, then add whatever is new. */
  const bySlug = new Map(colleges.map((c) => [c.slug, c]));
  const kept = order.filter((s) => bySlug.has(s));
  const all = [...kept, ...colleges.map((c) => c.slug).filter((s) => !kept.includes(s))];

  /* Say which kind is missing only once the colleges have been judged at all. */
  const judged = colleges.some((c) => c.category);
  const missing = judged ? WANTED.find((k) => !colleges.some((c) => c.category === k)) : undefined;
  const room = MOST - (missing ? 1 : 0);
  const shown = all.length > room ? all.slice(0, room - 1) : all;
  const hidden = all.slice(shown.length);
  const count = shown.length + (missing ? 1 : 0) + (hidden.length ? 1 : 0);
  const place = slots(count, width);

  function open(slug: string) {
    const next = [...all];
    const at = next.indexOf(slug);
    [next[0], next[at]] = [next[at], next[0]];
    setOrder(next);
    setOpened(slug);
  }

  function toList(slug: string) {
    document.getElementById(`college-${slug}`)?.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
    onActive?.(slug);
  }

  const tile = (i: number) => ({
    initial: { ...place[i], opacity: 0 },
    animate: { ...place[i], opacity: 1 },
    transition: reduced
      ? { duration: 0 }
      : { type: "spring" as const, stiffness: 340, damping: 36, mass: 0.9, opacity: { duration: 0.35, delay: i * 0.035, ease: EASE_EDITORIAL } },
  });

  return (
    <section
      ref={box}
      aria-label="Your colleges, tap one to open it"
      className="@container relative"
      onPointerLeave={() => onActive?.(null)}
    >
      <div className="h-(--slim) @min-[680px]:h-(--wide)" style={{ "--slim": `${slimHeight(count)}px`, "--wide": `${WIDE.height}px` } as React.CSSProperties} />
      {width > 0 ? (
        <>
          {/* Drawn in list order, so keyboard order holds still while tiles trade places. */}
          {colleges.filter((c) => shown.includes(c.slug)).map((c) => {
            const i = shown.indexOf(c.slug);
            return (
              <motion.div key={c.slug} {...tile(i)} className="absolute top-0 left-0" style={{ zIndex: i === 0 ? 2 : 1 }}>
                {i === 0 ? (
                  <BigTile college={c} narrow={width < 680} focus={opened === c.slug} reduced={reduced} onActive={onActive} />
                ) : (
                  <SmallTile college={c} rect={place[i]} lit={active === c.slug} onOpen={() => open(c.slug)} onActive={onActive} />
                )}
              </motion.div>
            );
          })}
          {missing ? (
            <motion.div {...tile(shown.length)} className="absolute top-0 left-0">
              <Link
                href="/colleges/explore"
                className="group flex size-full flex-col justify-between rounded-[20px] border-[1.5px] border-dashed border-[#bdb7ab] p-3.5 text-ink transition-colors duration-200 hover:border-brand hover:bg-brand-tint @min-[680px]:p-[18px]"
              >
                <span className="grid size-9 place-items-center rounded-full bg-ink text-white transition-transform duration-300 ease-(--ease-app) group-hover:rotate-90 group-hover:bg-brand-deep">
                  <Plus size={18} />
                </span>
                <span className="text-[15px] leading-5 font-semibold text-balance">Add a {FIT[missing]}</span>
              </Link>
            </motion.div>
          ) : null}
          {hidden.length ? (
            <motion.div {...tile(count - 1)} className="absolute top-0 left-0">
              <button
                type="button"
                onClick={() => toList(hidden[0])}
                aria-label={`${hidden.length} more, see them in the list`}
                className="group flex size-full cursor-pointer flex-col items-start justify-between rounded-[20px] bg-surface-3 p-3 text-left text-ink transition-colors duration-200 hover:bg-[#ddd8cc] @min-[680px]:p-[18px]"
              >
                <span className="flex gap-1.5">
                  {hidden.slice(0, 2).map((s) => (
                    <span key={s} className="overflow-hidden rounded-[10px] bg-white">
                      <CollegeLogo name={bySlug.get(s)!.name} slug={s} size={place[count - 1].width < 90 ? 26 : 32} className="!bg-white" />
                    </span>
                  ))}
                </span>
                <span className="text-[26px] leading-none font-semibold tracking-[-0.03em] tabular-nums @min-[680px]:text-[30px]">+{hidden.length}</span>
              </button>
            </motion.div>
          ) : null}
        </>
      ) : null}
    </section>
  );
}

/** Glass always moves away from the text colour, so words on it get easier to read, never harder. */
const isDark = (fg: string) => fg.toLowerCase().startsWith("#fff");
const RIM = "inset 0 1px 0 rgb(255 255 255 / .38), inset 0 0 0 1px rgb(255 255 255 / .12)";
const glass = (fg: string): React.CSSProperties => ({
  background: isDark(fg)
    ? "linear-gradient(135deg, rgb(0 0 0 / .14), rgb(0 0 0 / .26))"
    : "linear-gradient(135deg, rgb(255 255 255 / .42), rgb(255 255 255 / .2))",
  boxShadow: isDark(fg)
    ? "inset 0 1px 0 rgb(255 255 255 / .3), inset 0 0 0 1px rgb(255 255 255 / .14)"
    : "inset 0 1px 0 rgb(255 255 255 / .75), inset 0 0 0 1px rgb(255 255 255 / .28)",
});
/** Light from the top right, shade at the bottom left: the tile's own colour, with depth. */
const surface = (bg: string, fg: string): React.CSSProperties => ({
  color: fg,
  backgroundColor: bg,
  backgroundImage: isDark(fg)
    ? "radial-gradient(120% 110% at 100% 0%, rgb(255 255 255 / .1), transparent 55%), linear-gradient(200deg, transparent 35%, rgb(0 0 0 / .26))"
    : "radial-gradient(120% 110% at 100% 0%, rgb(255 255 255 / .34), transparent 60%), linear-gradient(200deg, transparent 60%, rgb(0 0 0 / .05))",
});

/** Clear glass that leans a little toward the pointer. The low pane sits in the space beside the number, clear of the dots. */
function Panes({ fg, low = false }: { fg: string; low?: boolean }) {
  const a = isDark(fg) ? 0.13 : 0.3;
  const pane = (from: number): React.CSSProperties => ({
    background: `linear-gradient(215deg, rgb(255 255 255 / ${from}), rgb(255 255 255 / 0) 62%)`,
    boxShadow: `inset -1px 1px 0 rgb(255 255 255 / ${from * 1.3})`,
  });
  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
      <span className="absolute -top-[34%] -right-[22%] aspect-square w-[92%] rounded-full transition-transform duration-700 ease-(--ease-app)" style={{ ...pane(a), transform: "translate(calc(var(--px, 0) * 14px), calc(var(--py, 0) * 14px))" }} />
      {low ? <span className="absolute top-[55%] -right-[12%] aspect-square w-[54%] rounded-full transition-transform duration-700 ease-(--ease-app)" style={{ ...pane(a * 0.8), transform: "translate(calc(var(--px, 0) * -20px), calc(var(--py, 0) * -8px))" }} /> : null}
    </span>
  );
}

function BigTile({
  college: c,
  narrow,
  focus,
  reduced,
  onActive,
}: {
  college: TileCollege;
  narrow: boolean;
  focus: boolean;
  reduced: boolean;
  onActive?: (slug: string | null) => void;
}) {
  const link = React.useRef<HTMLAnchorElement>(null);
  React.useEffect(() => {
    if (focus) link.current?.focus({ preventScroll: true });
  }, [focus]);

  return (
    <Link
      ref={link}
      href={`/colleges/${c.slug}`}
      onPointerEnter={(e) => e.pointerType === "mouse" && onActive?.(c.slug)}
      onFocus={() => onActive?.(c.slug)}
      onBlur={() => onActive?.(null)}
      aria-label={[c.name, c.category ? FIT[c.category] : null, c.admitRate == null ? null : `${percent(c.admitRate)} get in`, "open"].filter(Boolean).join(", ")}
      onPointerMove={(e) => {
        if (reduced || e.pointerType !== "mouse") return;
        const box = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--px", String(((e.clientX - box.left) / box.width - 0.5) * 2));
        e.currentTarget.style.setProperty("--py", String(((e.clientY - box.top) / box.height - 0.5) * 2));
      }}
      onPointerLeave={(e) => {
        e.currentTarget.style.removeProperty("--px");
        e.currentTarget.style.removeProperty("--py");
      }}
      className="group relative isolate block size-full overflow-hidden rounded-[24px] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ink"
      style={{ ...surface(c.tile.bg, c.tile.fg), boxShadow: RIM }}
    >
      <Panes fg={c.tile.fg} low />
      <motion.span
        className="relative flex size-full flex-col p-2.5 @min-[680px]:p-3"
        initial={reduced ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.08 }}
      >
        <span className="flex items-start justify-between gap-3 p-2.5 pb-0 @min-[680px]:p-3 @min-[680px]:pb-0">
          <Mark college={c} size={narrow ? 52 : 60} />
          <Fit category={c.category} fg={c.tile.fg} />
        </span>
        {c.admitRate == null ? null : <Dots rate={c.admitRate} total={100} rows={narrow ? 4 : 5} size={narrow ? 9 : 11} reduced={reduced} className="mx-2.5 mt-5 @min-[680px]:mx-3 @min-[680px]:mt-7" />}
        {c.admitRate == null ? null : (
          <span className="mt-auto flex items-baseline gap-2 px-2.5 @min-[680px]:px-3">
            <span className="text-[52px] leading-none font-semibold tracking-[-0.045em] tabular-nums @min-[680px]:text-[68px]">{percent(c.admitRate)}</span>
            <span className="text-[16px] font-medium">get in</span>
          </span>
        )}
        <span className={cn("flex items-center justify-between gap-3 rounded-[16px] py-2.5 pr-2.5 pl-3.5 backdrop-blur-[10px] backdrop-saturate-150", c.admitRate == null ? "mt-auto" : "mt-3")} style={glass(c.tile.fg)}>
          <span className="min-w-0">
            <span className="line-clamp-2 block text-[16px] leading-5 font-semibold tracking-[-0.01em] text-balance">{c.name}</span>
            <span className="mt-0.5 block truncate text-[14px] leading-5">{c.location}</span>
          </span>
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-[#191816] shadow-[0_6px_14px_-6px_rgb(25_24_22/.45)] transition-transform duration-300 ease-(--ease-app) group-hover:scale-105">
            <ArrowRight size={20} className="transition-transform duration-300 ease-(--ease-app) group-hover:translate-x-0.5" />
          </span>
        </span>
      </motion.span>
    </Link>
  );
}

function SmallTile({
  college: c,
  rect,
  lit,
  onOpen,
  onActive,
}: {
  college: TileCollege;
  rect: Rect;
  lit: boolean;
  onOpen: () => void;
  onActive?: (slug: string | null) => void;
}) {
  const tiny = rect.width < 104;
  const low = rect.height < 140;
  return (
    <button
      type="button"
      onClick={onOpen}
      onPointerEnter={(e) => e.pointerType === "mouse" && onActive?.(c.slug)}
      onFocus={() => onActive?.(c.slug)}
      onBlur={() => onActive?.(null)}
      aria-label={["Show " + c.name, c.category ? FIT[c.category] : null, c.admitRate == null ? null : `${percent(c.admitRate)} get in`].filter(Boolean).join(", ")}
      className={cn(
        "flex size-full cursor-pointer flex-col overflow-hidden rounded-[20px] text-left transition-[translate,scale,box-shadow] duration-300 ease-(--ease-app) hover:-translate-y-1 active:scale-[.97] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ink",
        low ? "px-2 py-3" : "p-4",
        lit && "-translate-y-1",
      )}
      style={{ ...surface(c.tile.bg, c.tile.fg), boxShadow: lit ? `${RIM}, 0 14px 24px -14px rgb(25 24 22 / .55)` : RIM }}
    >
      <span className="flex w-full items-start justify-between gap-2">
        <Mark college={c} size={low ? 36 : 44} />
        {tiny ? null : <Fit category={c.category} fg={c.tile.fg} small bare={low} />}
      </span>
      <span className="mt-auto block w-full min-w-0">
        <span className={cn("block font-medium", low ? "mb-1 truncate text-[13px] leading-4 tracking-[-0.02em]" : "mb-1.5 line-clamp-2 text-[14px] leading-[18px] text-balance")}>{c.shortName ?? c.name}</span>
        {c.admitRate == null ? null : (
          <>
            <span className={cn("block leading-none font-semibold tracking-[-0.035em] tabular-nums", low ? "text-[26px]" : "text-[36px]")}>{percent(c.admitRate)}</span>
            {low ? null : <Dots rate={c.admitRate} total={10} rows={1} size={7} reduced className="mt-3 w-[106px]" />}
          </>
        )}
      </span>
    </button>
  );
}

/** Logo on white, cropped to the drawing where the file has a wide empty margin. */
function Mark({ college: c, size }: { college: TileCollege; size: number }) {
  const [zoom, x, y] = c.tile.logo;
  return (
    <span className="grid shrink-0 place-items-center overflow-hidden bg-white" style={{ width: size, height: size, borderRadius: Math.round(size * 0.27) }}>
      <span style={{ scale: zoom * 0.94, translate: `${x * zoom}% ${y * zoom}%` }}>
        <CollegeLogo name={c.name} slug={c.slug} size={size} className="!bg-white" />
      </span>
    </span>
  );
}

/** The logo on its college's colour, for the rows under the tiles. */
export function LogoTile({ college, lit }: { college: TileCollege; lit: boolean }) {
  return (
    <span
      className={cn("grid size-14 shrink-0 place-items-center rounded-[16px] transition-[scale] duration-200 ease-[var(--ease-app)]", lit && "scale-[1.07]")}
      style={{ ...surface(college.tile.bg, college.tile.fg), boxShadow: `${RIM}, 0 4px 10px -5px rgb(25 24 22 / .4)` }}
    >
      <Mark college={college} size={40} />
    </span>
  );
}

function Fit({ category, fg, small, bare }: { category: FitCategoryKind | null; fg: string; small?: boolean; bare?: boolean }) {
  if (!category) return null;
  return (
    <span
      className={cn("shrink-0 font-semibold", small ? "text-[13px] leading-5" : "px-3 py-1 text-[14px] leading-5", !bare && "rounded-full backdrop-blur-[10px]", small && !bare && "px-2 py-0.5")}
      style={bare ? undefined : glass(fg)}
    >
      {FIT[category]}
    </span>
  );
}

/** Applicants as dots; the solid ones get in. Fills column by column, so it reads as a share of the width. */
function Dots({ rate, total, rows, size, reduced, className }: { rate: number; total: 10 | 100; rows: number; size: number; reduced: boolean; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("grid grid-flow-col justify-between", className)}
      style={{ gridTemplateRows: `repeat(${rows}, ${size}px)`, gridAutoColumns: size, rowGap: Math.round(size * 0.7) }}
    >
      {Array.from({ length: total }, (_, n) => {
        const part = Math.max(0, Math.min(1, rate * total - n));
        return (
          <span key={n} className="relative overflow-hidden rounded-full">
            <span className="absolute inset-0 bg-current opacity-25" />
            {part > 0 ? (
              <motion.span
                className="absolute inset-y-0 left-0 bg-current"
                style={{ width: `${part * 100}%` }}
                initial={reduced ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2, delay: 0.2 + n * 0.006 }}
              />
            ) : null}
          </span>
        );
      })}
    </span>
  );
}

const KNOWN = ["Harvard University", "Yale University", "Stanford University", "Princeton University", "Duke University"];

const KINDS = [
  { fit: "Safety", line: "You should get in", bg: "#17663f", fg: "#ffffff" },
  { fit: "Match", line: "You have a fair shot", bg: "#ffc93d", fg: "#191816" },
  { fit: "Reach", line: "Hard, worth a try", bg: "#c2301f", fg: "#ffffff" },
];

/** Before the first college: one tile to start, and the three kinds a good list needs. */
export function EmptyTiles({ children }: { children: React.ReactNode }) {
  return (
    <section aria-label="Start your list" className="@container">
      <div className="grid gap-[10px] @min-[680px]:h-[392px] @min-[680px]:grid-cols-[1.25fr_1fr]">
        <div className="flex min-h-[316px] flex-col items-start justify-between gap-8 overflow-hidden rounded-[24px] p-6 @min-[680px]:p-8 relative isolate" style={{ ...surface("#1b1a18", "#ffffff"), boxShadow: RIM }}>
          <Panes fg="#ffffff" />
          <div aria-hidden="true" className="relative flex gap-2 @min-[680px]:gap-2.5">
            {KNOWN.map((name) => (
              <span key={name} className="grid size-[52px] place-items-center overflow-hidden rounded-[14px] bg-white @min-[680px]:size-[60px]">
                <CollegeLogo name={name} size={48} className="!bg-white" />
              </span>
            ))}
          </div>
          <div className="relative">{children}</div>
        </div>
        <ul className="grid grid-cols-3 gap-[10px] @min-[680px]:grid-cols-1">
          {KINDS.map((k) => (
            <li key={k.fit} className="flex min-h-[132px] flex-col justify-between gap-3 rounded-[20px] p-3.5 @min-[680px]:min-h-0 @min-[680px]:p-5" style={{ ...surface(k.bg, k.fg), boxShadow: RIM }}>
              <span className="text-[20px] leading-none font-semibold tracking-[-0.02em] @min-[680px]:text-[28px]">{k.fit}</span>
              <span className="text-[14px] leading-5">{k.line}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
