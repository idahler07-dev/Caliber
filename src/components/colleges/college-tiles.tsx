"use client";

import Link from "next/link";
import * as React from "react";
import { motion } from "motion/react";
import { CollegeLogo } from "@/components/ui/data";
import { ArrowRight, Plus } from "@/components/ui/icons";
import type { FitCategoryKind } from "@/components/ui/states";
import { useReducedMotion } from "@/components/ui/use-reduced-motion";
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
const MOST = 7;

export const percent = (rate: number) => `${rate < 0.1 ? Number((rate * 100).toFixed(1)) : Math.round(rate * 100)}%`;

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
  const [order, setOrder] = React.useState<string[]>([]);
  const [opened, setOpened] = React.useState<string | null>(null);
  const reduced = useReducedMotion();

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

  function open(slug: string) {
    const next = [...all];
    const at = next.indexOf(slug);
    [next[0], next[at]] = [next[at], next[0]];
    setOrder(next);
    setOpened(slug);
  }

  function toList(slug: string) {
    const row = document.getElementById(`college-${slug}`);
    row?.querySelector<HTMLElement>("input:enabled, a")?.focus({ preventScroll: true });
    row?.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
    onActive?.(slug);
  }

  const featured = bySlug.get(shown[0]);
  if (!featured) return null;
  const rest = count - 1;
  const rail = rest > 2
    ? "@max-[500px]:min-w-[calc(50%_-_24px)] @min-[500px]:@max-[740px]:min-w-[calc(33.333%_-_18px)]"
    : "";
  // Six tracks allow two or three equally sized cards on each row.
  function span(index: number) {
    if (rest <= 2) return "col-span-6";
    if (rest === 3 && index === 0) return "col-span-6";
    if (rest <= 4 || (rest === 5 && index < 2)) return "col-span-3";
    return "col-span-2";
  }

  return (
    <section aria-label="College previews" className="@container" onPointerLeave={() => onActive?.(null)}>
      <div className={cn("grid gap-2.5", rest === 1 ? "@min-[740px]:grid-cols-2" : rest > 1 && "@min-[740px]:grid-cols-[minmax(300px,2fr)_3fr]")}>
        <BigTile key={featured.slug} college={featured} focus={opened === featured.slug} onActive={onActive} />
        {rest > 0 && (
          <div className="flex snap-x gap-2.5 overflow-x-auto overscroll-x-contain @min-[740px]:grid @min-[740px]:grid-cols-6 @min-[740px]:auto-rows-fr @min-[740px]:overflow-visible">
            {shown.slice(1).map((slug, i) => (
              <div key={slug} className={cn(span(i), rail, "min-w-0 flex-1 snap-start")}>
                <SmallTile college={bySlug.get(slug)!} lit={active === slug} onOpen={() => open(slug)} onActive={onActive} />
              </div>
            ))}
            {missing && (
              <Link href="/colleges/explore" className={cn(span(shown.length - 1), rail, "group flex min-w-0 flex-1 snap-start flex-col items-start justify-center gap-3 rounded-[18px] border border-dashed border-ink-muted bg-paper p-4 text-ink transition-colors hover:bg-brand-tint focus-visible:-outline-offset-4 @min-[740px]:items-center")}>
                <span className="grid size-10 place-items-center rounded-full bg-ink text-white shadow-[0_3px_0_#0002] transition-colors group-hover:bg-brand-deep">
                  <Plus size={20} />
                </span>
                <span className="font-heading text-[16px] leading-5 font-semibold">Add a {FIT[missing]}</span>
                {rest === 1 && <span className="max-w-[26ch] text-center text-[14px] leading-5 text-ink-muted @max-[740px]:hidden">Explore schools where your profile looks strong.</span>}
              </Link>
            )}
            {hidden.length > 0 && (
              <button type="button" onClick={() => toList(hidden[0])} aria-label={`${hidden.length} more, see them in the list`}
                className={cn(span(rest - 1), rail, "flex min-w-0 flex-1 snap-start cursor-pointer flex-col justify-between gap-2 rounded-[18px] bg-surface-2 p-4 text-left text-ink hover:bg-surface-3 focus-visible:-outline-offset-4")}>
                <span className="flex -space-x-2">
                  {hidden.slice(0, 3).map((s) => <Mark key={s} college={bySlug.get(s)!} size={32} line />)}
                </span>
                <span className="font-heading text-[18px] font-semibold">+{hidden.length} more</span>
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

/** Glass always moves away from the text colour, so words on it get easier to read, never harder. */
export const isDark = (fg: string) => fg.toLowerCase().startsWith("#fff");
export const RIM = "inset 0 1px 0 rgb(255 255 255 / .38), inset 0 0 0 1px rgb(255 255 255 / .12)";
export const glass = (fg: string): React.CSSProperties => ({
  background: isDark(fg)
    ? "linear-gradient(135deg, rgb(0 0 0 / .14), rgb(0 0 0 / .26))"
    : "linear-gradient(135deg, rgb(255 255 255 / .42), rgb(255 255 255 / .2))",
  boxShadow: isDark(fg)
    ? "inset 0 1px 0 rgb(255 255 255 / .3), inset 0 0 0 1px rgb(255 255 255 / .14)"
    : "inset 0 1px 0 rgb(255 255 255 / .75), inset 0 0 0 1px rgb(255 255 255 / .28)",
});
/** Light from the top right, shade at the bottom left: the tile's own colour, with depth. */
export const surface = (bg: string, fg: string): React.CSSProperties => ({
  color: fg,
  backgroundColor: bg,
  backgroundImage: isDark(fg)
    ? "radial-gradient(120% 110% at 100% 0%, rgb(255 255 255 / .1), transparent 55%), linear-gradient(200deg, transparent 35%, rgb(0 0 0 / .26))"
    : "radial-gradient(120% 110% at 100% 0%, rgb(255 255 255 / .34), transparent 60%), linear-gradient(200deg, transparent 60%, rgb(0 0 0 / .05))",
});

/** Clear glass that leans a little toward the pointer. The low pane sits in the space beside the number, clear of the dots. */
export function Panes({ fg, low = false }: { fg: string; low?: boolean }) {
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

/** Tone-on-tone campus relief, kept above the text. */
function Campus() {
  return (
    <svg aria-hidden="true" viewBox="0 0 156 98" className="pointer-events-none absolute top-3 right-4 w-[30%] max-w-[108px] -rotate-6 opacity-40 drop-shadow-[0_4px_1px_#0004] @min-[940px]:top-4 @min-[940px]:right-6 @min-[940px]:max-w-[122px]">
      <g fill="currentColor">
        <path fill="#000" opacity=".5" d="M12 35h132v7H12zM7 90h142v8H7z" />
        <path d="M9 32 75 4q3-1 6 0l66 28q5 6-3 7H12q-8-1-3-7Z" />
        <path d="M25 30 78 9l53 21Z" fill="#000" opacity=".38" />
        <circle cx="78" cy="22" r="6" fill="#ff792e" />
        <path d="M11 32 76 5q2-1 5 0l64 27" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        {[22, 54, 86, 118].map(x => (
          <g key={x} transform={`translate(${x} 42)`}>
            <rect width="16" height="40" rx="4" />
            <rect width="6" height="40" x="10" rx="3" fill="#000" opacity=".38" />
          </g>
        ))}
        <rect x="12" y="85" width="132" height="6" rx="3" />
        <rect x="4" y="93" width="148" height="5" rx="2" />
      </g>
    </svg>
  );
}

function BigTile({ college: c, focus, onActive }: {
  college: TileCollege;
  focus: boolean;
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
      className="group relative flex min-h-[244px] flex-col items-start justify-between gap-4 overflow-hidden rounded-[24px] p-5 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ink @min-[740px]:min-h-[334px] @min-[740px]:p-6"
      style={{ ...surface(c.tile.bg, c.tile.fg), boxShadow: RIM }}
    >
      <Campus />
      <span className="relative flex items-center gap-3">
        <span className="rounded-[15px] shadow-[0_3px_0_#0002,0_5px_10px_#0002]"><Mark college={c} size={54} /></span>
        <Fit category={c.category} fg={c.tile.fg} />
      </span>
      <span className={cn("relative", focus && "motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200")}>
        <span className="block font-heading text-[21px] @min-[324px]:text-[24px] leading-[1.08] font-semibold tracking-[-0.035em] text-balance [overflow-wrap:anywhere] @min-[940px]:text-[30px]">{c.name}</span>
        <span className="mt-1.5 block text-[14px] leading-5">{c.location}</span>
      </span>
      <span className="flex w-full items-center justify-between gap-2 border-t border-current/20 pt-3">
        <span className="flex flex-col">
          <span className="text-[13px] font-medium">Admit rate</span>
          <span className="font-heading text-[34px] leading-none font-semibold tracking-[-0.035em] @min-[740px]:text-[40px]">{c.admitRate == null ? "—" : percent(c.admitRate)}</span>
        </span>
        {c.admitRate != null && <Dots rate={c.admitRate} total={100} rows={5} size={4} reduced className="w-[39%] max-w-[162px] @max-[308px]:hidden" />}
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-ink shadow-[0_3px_0_#0002] transition-transform motion-safe:group-hover:translate-x-0.5">
          <ArrowRight size={21} />
        </span>
      </span>
    </Link>
  );
}

function SmallTile({ college: c, lit, onOpen, onActive }: {
  college: TileCollege;
  lit: boolean;
  onOpen: () => void;
  onActive?: (slug: string | null) => void;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      onPointerEnter={(e) => e.pointerType === "mouse" && onActive?.(c.slug)}
      onFocus={() => onActive?.(c.slug)}
      onBlur={() => onActive?.(null)}
      aria-label={["Show " + c.name, c.category ? FIT[c.category] : null, c.admitRate == null ? null : `${percent(c.admitRate)} admit rate`].filter(Boolean).join(", ")}
      className={cn("flex size-full cursor-pointer flex-col items-start justify-between gap-2 rounded-[18px] p-3 text-left transition-transform focus-visible:outline-2 focus-visible:-outline-offset-4 motion-safe:active:scale-[.98] @min-[740px]:gap-4 @min-[740px]:p-4 @min-[740px]:motion-safe:hover:-translate-y-0.5", lit && "outline-2 outline-offset-2 outline-ink")}
      style={{ ...surface(c.tile.bg, c.tile.fg), boxShadow: RIM }}
    >
      <span className="rounded-[10px] shadow-[0_2px_0_#0002]"><Mark college={c} size={36} /></span>
      <span className="block w-full">
        <span className="line-clamp-2 [overflow-wrap:anywhere] text-[14px] leading-[17px] font-semibold tracking-[-0.02em] @min-[740px]:text-[16px]">{c.shortName ?? c.name}</span>
        {c.admitRate != null &&
          <span className="mt-1 flex flex-wrap items-baseline gap-x-1 text-[12px] @max-[330px]:text-[11px] font-medium">
            <span className="font-heading text-[20px] leading-none font-semibold tracking-[-0.03em] @min-[740px]:text-[26px]">{percent(c.admitRate)}</span> admitted
          </span>}
      </span>
    </button>
  );
}

/** Logo on white, cropped to the drawing where the file has a wide empty margin. */
export function Mark({ college: c, size, line }: { college: TileCollege; size: number; line?: boolean }) {
  const [zoom, x, y] = c.tile.logo;
  return (
    <span className={cn("relative grid shrink-0 place-items-center overflow-hidden bg-white", line && "after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[inset_0_0_0_1px_var(--line)]")} style={{ width: size, height: size, borderRadius: Math.round(size * 0.27) }}>
      <span style={{ scale: zoom * 0.94, translate: `${x * zoom}% ${y * zoom}%` }}>
        <CollegeLogo name={c.name} slug={c.slug} size={size} className="!bg-white" />
      </span>
    </span>
  );
}

export function Fit({ category, fg }: { category: FitCategoryKind | null; fg: string }) {
  if (!category) return null;
  return (
    <span
      className="shrink-0 rounded-full px-3 py-1 text-[14px] leading-5 font-semibold backdrop-blur-[10px]"
      style={glass(fg)}
    >
      {FIT[category]}
    </span>
  );
}

/** Applicants as dots; the solid ones get in. Fills column by column, so it reads as a share of the width. */
export function Dots({ rate, total, rows, size, reduced, className }: { rate: number; total: 10 | 50 | 100; rows: number; size: number; reduced: boolean; className?: string }) {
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
  { fit: "Safety", line: "Your profile looks strong here", bg: "#17663f", fg: "#ffffff" },
  { fit: "Match", line: "Your profile fits the typical range", bg: "#ffc93d", fg: "#191816" },
  { fit: "Reach", line: "Admission may be a stretch", bg: "#c2301f", fg: "#ffffff" },
];

/** Before the first college: one tile to start, and the three kinds a good list needs. */
export function EmptyTiles({ children }: { children: React.ReactNode }) {
  return (
    <section aria-label="Start your list" className="@container">
      <div className="grid gap-[10px] @min-[680px]:h-[392px] @min-[680px]:grid-cols-[1.25fr_1fr]">
        <div className="flex min-h-[316px] flex-col items-start justify-between gap-8 overflow-hidden rounded-[24px] p-6 @min-[680px]:p-8 relative isolate" style={{ ...surface("#1b1a18", "#ffffff"), boxShadow: RIM }}>
          <Panes fg="#ffffff" />
          <div aria-hidden="true" className="relative flex -space-x-2 @min-[960px]:space-x-2">
            {KNOWN.map((name) => (
              <span key={name} className="grid size-[46px] shadow-[0_3px_10px_#0003] place-items-center overflow-hidden rounded-[14px] bg-white @min-[680px]:size-[60px]">
                <CollegeLogo name={name} size={48} className="!bg-white" />
              </span>
            ))}
          </div>
          <div className="relative">{children}</div>
        </div>
        <ul className="grid gap-[10px]">
          {KINDS.map((k) => (
            <li key={k.fit} className="flex flex-col justify-center gap-1 rounded-[20px] p-3.5 @min-[680px]:min-h-0 @min-[680px]:p-5" style={{ ...surface(k.bg, k.fg), boxShadow: RIM }}>
              <span className="text-[20px] leading-none font-semibold tracking-[-0.02em] @min-[680px]:text-[28px]">{k.fit}</span>
              <span className="text-[14px] leading-5">{k.line}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
