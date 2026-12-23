"use client";
/* Landing sections (PLAN-v3 section 3). Short copy, real components, calm motion. */
import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion, useAnimationFrame, useInView, useMotionValue } from "motion/react";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/controls";
import { CountUp, Logo } from "@/components/ui/kit";
import { Cal } from "@/components/ui/cal";
import { CaliberLogo } from "@/components/ui/logo";
import { ArrowRight, Check } from "@/components/ui/icons";
import { BluebookMini } from "@/components/landing2/previews";
import { MARQUEE_1, MARQUEE_2, TOOLS, type MarqueeCollege } from "@/components/landing2/data";
import { cn } from "@/lib/utils";
import { EASE, useReducedMotion, Reveal, SectionHead, Underlined, useBeats } from "./motion";
import { LivePreview, NoteDot } from "./preview";
import { EditorialArt, TOOL_ART, type ArtId } from "./art";

/* Section tints, the same as the hero preview chapters. */
const TINT = { list: "var(--surface-2)", essay: "var(--surface-2)", sat: "var(--ink)", cost: "var(--surface-2)" } as const;

const WRAP = "mx-auto w-full max-w-[1240px] px-5 md:px-10";
const SECTION = "py-16 md:py-24";

/* ---------- Hero ---------- */
export function Hero({ total }: { total: string }) {
  const reduced = useReducedMotion();
  const enter = (d: number) => ({ initial: { y: reduced ? 0 : 10 }, animate: { y: 0 }, transition: { duration: 0.5, ease: EASE, delay: d } });
  return (
    <section className="relative overflow-clip pt-10 md:pt-16">
      <div className={cn(WRAP, "relative text-center")}>
        <motion.h1 className="mx-auto max-w-[900px] text-l-display-sm text-ink max-[399px]:text-[8.6vw] max-[399px]:leading-[1.18] md:text-l-display" {...enter(0)}>
          Your <Underlined>US college</Underlined> plan,
          <br />
          from search to SAT.
        </motion.h1>
        <motion.p className="mx-auto mt-5 max-w-[560px] text-balance text-l-lead-sm text-ink-muted md:mt-6 md:text-l-lead" {...enter(0.08)}>
          Compare costs, refine your essays and practice for the SAT with Cal.
        </motion.p>
        <motion.div className="mt-7 flex flex-wrap justify-center items-center gap-1 sm:gap-6" {...enter(0.16)}>
          <Button asChild size="lg" shape="round" className="h-12 w-full px-7 text-[16px] sm:w-auto">
            <Link href="/sign-in?start=1">Start free <ArrowRight aria-hidden="true" /></Link>
          </Button>
          <Link href="/colleges/explore" className="inline-flex min-h-11 items-center text-[15px] font-medium text-ink-2 underline-offset-4 transition-colors hover:text-ink hover:underline">
            Explore {total} colleges
          </Link>
        </motion.div>
      </div>
      <div className="mx-auto mt-6 w-full max-w-[1360px] px-4 md:mt-9 md:px-10">
        <LivePreview />
      </div>
    </section>
  );
}

/* ---------- Logo band (the one dark band) ---------- */
function MarkLi({ c, hidden }: { c: MarqueeCollege; hidden?: boolean }) {
  return (
    <li className="flex shrink-0 items-center gap-3" aria-hidden={hidden || undefined}>
      <span className="flex h-[22px] items-center md:h-7">
        {/* eslint-disable-next-line @next/next/no-img-element -- small static marks */}
        <img src={c.logo} alt={hidden ? "" : `${c.name} logo`} className="block h-full w-auto select-none" draggable={false} />
      </span>
      <span className="font-passage text-[18px] leading-none whitespace-nowrap text-on-night md:text-[22px]">{c.name}</span>
    </li>
  );
}
function Row({ items, dir, speed, paused }: { items: MarqueeCollege[]; dir: 1 | -1; speed: number; paused: boolean }) {
  const x = useMotionValue(0);
  const track = React.useRef<HTMLUListElement>(null);
  const v = React.useRef(speed);
  useAnimationFrame((_, delta) => {
    v.current += ((paused ? 0 : speed) - v.current) * Math.min(1, delta / 400);
    const w = (track.current?.scrollWidth ?? 0) / 2;
    if (!w) return;
    let nx = x.get() - (dir * v.current * delta) / 1000;
    if (nx <= -w) nx += w;
    if (nx > 0) nx -= w;
    x.set(nx);
  });
  return (
    <motion.ul ref={track} style={{ x }} className="flex w-max gap-12 pr-12 md:gap-20 md:pr-20">
      {[...items, ...items].map((c, i) => (
        <MarkLi key={i} c={c} hidden={i >= items.length} />
      ))}
    </motion.ul>
  );
}
export function LogoBand({ total }: { total: string }) {
  const [stopped, setStopped] = React.useState(false);
  const [paused, setPaused] = React.useState(false);
  const reduced = useReducedMotion(true);
  return (
    <section aria-label="Colleges in Caliber" className="relative mt-16 bg-night py-14 md:mt-20 md:py-20">
      <p className="text-center text-[15px] text-on-night-muted md:text-[18px]">{total} US colleges, all in one place</p>
      {reduced ? (
        <ul className="mx-auto mt-10 grid max-w-[960px] grid-cols-2 place-items-center gap-x-4 sm:grid-cols-3 gap-y-8 px-5 md:grid-cols-6">
          {[...MARQUEE_1.slice(0, 6), ...MARQUEE_2.slice(0, 6)].map((c) => (
            <MarkLi key={c.name} c={c} />
          ))}
        </ul>
      ) : (
        // Hover (mouse) or press and hold (touch) slows the strip to a stop; letting go resumes it.
        <div
          onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
          onPointerLeave={() => setPaused(false)}
          onPointerDown={() => setPaused(true)}
          onPointerUp={(e) => e.pointerType !== "mouse" && setPaused(false)}
          onPointerCancel={() => setPaused(false)}
          className="mt-10 flex touch-pan-y flex-col gap-10 overflow-hidden select-none [mask-image:linear-gradient(to_right,transparent,#000_80px,#000_calc(100%-80px),transparent)]"
        >
          <Row items={MARQUEE_1} dir={1} speed={36} paused={paused || stopped} />
          <Row items={MARQUEE_2} dir={-1} speed={30} paused={paused || stopped} />
        </div>
      )}
      {!reduced && (
        <button
          type="button"
          aria-label={stopped ? "Play college logos" : "Pause college logos"}
          aria-pressed={stopped}
          onClick={() => setStopped(!stopped)}
          className="absolute right-3 bottom-3 grid size-8 place-items-center rounded-full text-on-night-muted opacity-50 transition-opacity hover:opacity-100 focus-visible:opacity-100 md:right-5 md:bottom-5"
        >
          <svg viewBox="0 0 12 12" className="size-3" fill="currentColor" aria-hidden>
            {stopped ? <path d="M3 1.8v8.4L10 6z" /> : <path d="M3 2h2v8H3zM7 2h2v8H7z" />}
          </svg>
        </button>
      )}
    </section>
  );
}

/* ---------- Three steps ---------- */
function StepCard({ n, title, line, children, delay }: { n: string; title: string; line: string; children: React.ReactNode; delay: number }) {
  return (
    <Reveal delay={delay} className="overflow-hidden rounded-[20px] border border-line bg-surface">
      <div className="relative h-[236px] overflow-hidden bg-tint-mist px-6 pt-7 md:h-[248px] md:px-8 md:pt-8">
        <div className="rounded-2xl border border-line bg-surface shadow-[0_1px_2px_rgba(17,17,17,.04)]">{children}</div>
        {/* The preview is cut by the frame; fade it into the tint so no row stops halfway. */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-linear-to-b from-transparent to-tint-mist" aria-hidden="true" />
      </div>
      <div className="border-t border-line-subtle p-7 md:p-8">
        <p className="num text-l-num text-ink-muted">{n}</p>
        <p className="mt-3 text-[22px] leading-7 font-medium tracking-[-0.015em] text-ink">{title}</p>
        <p className="mt-2 text-[16px] leading-6 text-ink-muted">{line}</p>
      </div>
    </Reveal>
  );
}
function Bar({ label, v }: { label: string; v: number }) {
  return (
    <div>
      <div className="flex justify-between text-[13px]">
        <span className="text-ink-2">{label}</span>
        <span className="num text-ink-muted">{v}%</span>
      </div>
      <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-line-subtle">
        <motion.span className="block h-full rounded-full bg-brand-deep" initial={{ width: 0 }} whileInView={{ width: `${v}%` }} viewport={{ once: true }} transition={{ duration: 0.9, ease: EASE }} />
      </span>
    </div>
  );
}
const KIND_TONE: Record<string, string> = { Reach: "bg-win-tint text-win-ink", Target: "bg-surface-2 text-ink-2", Likely: "bg-surface-2 text-ink-2" };
export function Steps() {
  return (
    <section id="how" className={cn(SECTION, "scroll-mt-16")}>
      <div className={WRAP}>
        <SectionHead title={<>Three steps to your <Underlined>offer</Underlined>.</>} />
        <div className="mt-12 grid gap-4 md:mt-14 lg:grid-cols-3">
          <StepCard n="01" title="Tell us about you" line="Grades, scores, budget and what you want to study." delay={0}>
            <div className="p-5">
              <p className="text-[13px] text-ink-muted">Your profile</p>
              <div className="mt-1 flex items-baseline gap-5">
                <p className="num text-[40px] leading-[44px] font-medium tracking-[-0.03em] text-ink">1450</p>
                <div className="text-[13px] leading-5 text-ink-muted">
                  <p>SAT</p>
                  <p className="num text-ink">GPA 3.8</p>
                </div>
              </div>
              <div className="mt-4 flex flex-col gap-3">
                <Bar label="Grades" v={86} />
                <Bar label="Test scores" v={78} />
                <Bar label="Activities" v={61} />
              </div>
            </div>
          </StepCard>
          <StepCard n="02" title="Get a balanced list" line="Reach, target and likely colleges that fit your budget." delay={0.08}>
            <ul className="divide-y divide-line-subtle">
              {[
                ["Stanford", "/college-logos/stanford-university.png", "Reach", "$18k"],
                ["Michigan", "/college-logos/university-of-michigan-ann-arbor.png", "Target", "$31k"],
                ["Purdue", "/college-logos/purdue-university-main-campus.png", "Likely", "$34k"],
              ].map(([nm, src, k, cost], i) => (
                <li key={nm} className="flex items-center gap-3 px-4 py-3.5">
                  <Logo name={nm} src={src} size={28} />
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] font-medium text-ink">{nm}</p>
                    <p className="num text-[12px] text-ink-muted">{cost} after aid</p>
                  </div>
                  <span className={cn("rounded-md px-2 py-0.5 text-[12px] font-medium", KIND_TONE[k])}>{k}</span>
                  <span className={cn("grid size-7 place-items-center rounded-full", i < 2 ? "bg-ink text-on-night" : "border border-line-strong text-ink-muted")} aria-hidden="true">
                    {i < 2 ? <Check className="size-3.5" /> : <span className="text-[16px] leading-none">+</span>}
                  </span>
                </li>
              ))}
            </ul>
          </StepCard>
          <StepCard n="03" title="Apply on time" line="Every essay, form and deadline, one checklist." delay={0.16}>
            <div className="flex flex-col">
              {[
                { t: "Personal statement", d: "Draft 3 · 612 words", a: "Continue", icon: "grader" as ArtId },
                { t: "Michigan · Early action", d: "Due Nov 1 · 12 days left", a: "Open", icon: "rounds" as ArtId },
              ].map((r, i) => (
                <div key={r.t} className={cn("relative overflow-hidden p-5", i > 0 && "border-t border-line-subtle")}>
                  <p className="text-[15px] font-medium text-ink">{r.t}</p>
                  <p className="mt-0.5 text-[13px] text-ink-muted">{r.d}</p>
                  <span className="mt-3 inline-flex h-7 items-center rounded-full bg-surface-2 px-3 text-[12px] font-medium text-ink-2">{r.a}</span>
                  <span className="absolute right-4 bottom-3 opacity-90" aria-hidden="true">
                    <EditorialArt id={r.icon} className="w-16" />
                  </span>
                </div>
              ))}
            </div>
          </StepCard>
        </div>
      </div>
    </section>
  );
}

/* ---------- Feature rows ---------- */

/* Feature section (OnePrep College page pattern): icon chip + label, big title left,
   short line + small button right, then a full-width real screen with one card overlapping it. */
type Point = { x: number; y: number };
function FeatureSection({ art, label, title, line, cta, href, children, overlap, tint, note, target, noteTitle }: { art: ArtId; label: string; title: React.ReactNode; line: string; cta: string; href: string; children: React.ReactNode; overlap?: React.ReactNode; tint: string; note: string; target: Point; noteTitle?: string }) {
  return (
    <div>
      <Reveal className="flex items-center gap-3">
        <EditorialArt id={art} className="w-20 md:w-24" />
        <p className="text-[20px] text-ink-muted md:text-[22px]">{label}</p>
      </Reveal>
      <div className="mt-6 grid gap-6 lg:grid-cols-2 lg:gap-16">
        <Reveal delay={0.05}>
          <h3 className="text-l-h2-sm text-ink md:text-[52px] md:leading-[58px] md:tracking-[-0.03em] md:font-medium">{title}</h3>
        </Reveal>
        <Reveal delay={0.1} className="lg:pt-2">
          <p className="text-l-lead-sm text-ink-muted md:text-[22px] md:leading-[32px]">{line}</p>
          <Button asChild size="sm" shape="round" className="mt-6 h-10 px-5 text-[14px]">
            <Link href={href}>{cta}</Link>
          </Button>
        </Reveal>
      </div>
      <Reveal delay={0.12} className="mt-10 md:mt-14">
        <Annotated overlap={overlap} note={note} noteTitle={noteTitle} target={target} tint={tint}>
          {children}
        </Annotated>
      </Reveal>
    </div>
  );
}

/* The screen sits in a tinted panel (LumiSource). The strip beside it holds one overlapping card and,
   under it, Cal's note, with a thin drawn line from the note to the spot in the screen it is about. */
function Annotated({ children, overlap, note, noteTitle, target, tint }: { children: React.ReactNode; overlap?: React.ReactNode; note: string; noteTitle?: string; target: Point; tint: string }) {
  const box = React.useRef<HTMLDivElement>(null);
  const frame = React.useRef<HTMLDivElement>(null);
  const anchor = React.useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [link, setLink] = React.useState<{ s: Point; e: Point } | null>(null);
  React.useLayoutEffect(() => {
    const measure = () => {
      const b = box.current?.getBoundingClientRect();
      const f = frame.current?.getBoundingClientRect();
      const n = anchor.current?.getBoundingClientRect();
      if (!b || !f || !n || n.width === 0) return setLink(null);
      setLink({ s: { x: n.left - b.left, y: n.top - b.top + 34 }, e: { x: f.left - b.left + f.width * target.x, y: f.top - b.top + f.height * target.y } });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (box.current) ro.observe(box.current);
    return () => ro.disconnect();
  }, [target.x, target.y]);
  const ref = React.useRef<SVGSVGElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.5 });
  const draw = seen || reduced;
  const d = link ? `M${link.s.x} ${link.s.y} C${link.s.x - 80} ${link.s.y}, ${link.e.x + 60} ${link.e.y}, ${link.e.x} ${link.e.y}` : "";
  return (
    <div ref={box} className="relative">
      <div ref={frame} className={cn("rounded-[28px] p-3 md:p-5", overlap && "lg:mr-[236px]")} style={{ background: tint }}>
        <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">{children}</div>
      </div>
      <div className="absolute top-12 right-0 z-10 hidden w-[280px] flex-col gap-5 lg:flex">
        {overlap}
        <div ref={anchor}>
          <CalNote text={note} title={noteTitle} />
        </div>
      </div>
      <CalNote text={note} title={noteTitle} className="mt-3 lg:hidden" />
      <svg ref={ref} className="pointer-events-none absolute inset-0 z-[5] hidden size-full overflow-visible lg:block" aria-hidden="true">
        {link ? (
          <>
            <motion.path d={d} fill="none" stroke="var(--brand)" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="1 5" initial={false} animate={{ pathLength: draw ? 1 : 0, opacity: draw ? 0.9 : 0 }} transition={{ duration: reduced ? 0 : 0.9, ease: [0.65, 0, 0.35, 1], delay: reduced ? 0 : 0.6 }} />
            <motion.g initial={false} animate={{ scale: draw ? 1 : 0, opacity: draw ? 1 : 0 }} transition={{ duration: 0.35, ease: EASE, delay: reduced ? 0 : 1.35 }} style={{ transformOrigin: `${link.e.x}px ${link.e.y}px` }}>
              <circle cx={link.e.x} cy={link.e.y} r="9" fill="var(--brand)" opacity="0.15" />
              <circle cx={link.e.x} cy={link.e.y} r="4" fill="var(--brand)" stroke="#fff" strokeWidth="1.5" />
            </motion.g>
          </>
        ) : null}
      </svg>
    </div>
  );
}

/* Cal speaks once per section (1609plus mascot bubble): one short, specific line. */
function CalNote({ text, className, title }: { text: string; className?: string; title?: string }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.8 });
  const reduced = useReducedMotion();
  const show = inView || reduced;
  return (
    <motion.div
      ref={ref}
      initial={false}
      animate={{ opacity: show ? 1 : 0, y: show ? 0 : 10, scale: show ? 1 : 0.96 }}
      transition={{ duration: 0.5, ease: EASE, delay: reduced ? 0 : 0.35 }}
      className={cn("flex items-start gap-3 rounded-2xl rounded-bl-md border border-line bg-surface p-3.5 shadow-float", className)}
    >
      {title ? <span className="mt-1 size-2.5 shrink-0 rounded-full bg-brand ring-4 ring-brand/15" aria-hidden="true" /> : <Cal size={30} mood="happy" />}
      <div className="min-w-0">
        <p className="text-[12px] leading-4 font-medium text-ink-muted">{title ?? "Cal"}</p>
        <p className="mt-0.5 text-[14px] leading-5 text-ink">{text}</p>
      </div>
    </motion.div>
  );
}

function FloatCard({ children }: { children: React.ReactNode }) {
  return <div className="rounded-2xl border border-line bg-surface p-5 shadow-float">{children}</div>;
}

function FitBar({ v, delay = 0 }: { v: number; delay?: number }) {
  return (
    <span className="block h-1.5 w-full overflow-hidden rounded-full bg-line-subtle">
      <motion.span className="block h-full rounded-full bg-brand-deep" initial={{ width: 0 }} whileInView={{ width: `${v}%` }} viewport={{ once: true }} transition={{ duration: 0.9, ease: EASE, delay }} />
    </span>
  );
}

/* 01 Compare */
const COMPARE = [
  { name: "Michigan", place: "Ann Arbor, MI", logo: "/college-logos/university-of-michigan-ann-arbor.png", admit: "18%", sat: "1350–1530", cost: "$31k", aid: "Yes", fit: 72 },
  { name: "NYU", place: "New York, NY", logo: "/college-logos/new-york-university.png", admit: "8%", sat: "1470–1570", cost: "$44k", aid: "Limited", fit: 61 },
  { name: "Purdue", place: "West Lafayette, IN", logo: "/college-logos/purdue-university-main-campus.png", admit: "50%", sat: "1190–1430", cost: "$34k", aid: "Merit only", fit: 88 },
];
function CompareScreen() {
  const rows: [string, (c: (typeof COMPARE)[number]) => React.ReactNode][] = [
    ["Admit rate", (c) => c.admit],
    ["SAT middle 50%", (c) => c.sat],
    ["Cost after aid", (c) => c.cost],
    ["Your fit", (c) => (
      <span className="flex items-center gap-2.5">
        <span className="w-16">
          <FitBar v={c.fit} />
        </span>
        <span className="num">{c.fit}%</span>
      </span>
    )],
  ];
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Compare three colleges">
      <div className="min-w-[640px] p-6 md:p-10">
        <div className="flex items-center justify-between">
          <p className="text-[24px] font-medium tracking-[-0.02em] text-ink">Compare</p>
          <span className="rounded-full border border-line px-3 py-1.5 text-[13px] text-ink-2">+ Add college</span>
        </div>
        <div className="mt-6 grid grid-cols-[1.2fr_repeat(3,1fr)] gap-4 border-b border-line-subtle pb-5">
          <span />
          {COMPARE.map((c) => (
            <div key={c.name} className="flex items-center gap-3">
              <Logo name={c.name} src={c.logo} size={32} />
              <div className="min-w-0">
                <p className="text-[15px] font-medium text-ink">{c.name}</p>
                <p className="truncate text-[12px] text-ink-muted">{c.place}</p>
              </div>
            </div>
          ))}
        </div>
        {rows.map(([label, get]) => (
          <div key={label} className="grid grid-cols-[1.2fr_repeat(3,1fr)] items-center gap-4 border-b border-line-subtle py-5 last:border-b-0">
            <p className="text-[14px] text-ink-muted">{label}</p>
            {COMPARE.map((c) => (
              <div key={c.name} className="num text-[15px] text-ink">
                {get(c)}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
function FitCard() {
  return (
    <FloatCard>
      <div className="flex items-center gap-3">
        <Logo name="Michigan" src="/college-logos/university-of-michigan-ann-arbor.png" size={28} />
        <div>
          <p className="text-[14px] font-medium text-ink">Your fit at Michigan</p>
          <p className="text-[12px] text-ink-muted">Target</p>
        </div>
        <p className="num ml-auto text-[28px] font-medium tracking-[-0.02em] text-ink">72%</p>
      </div>
      <div className="mt-4 flex flex-col gap-3">
        {[["Academics", 84], ["Budget", 76], ["Your major", 61]].map(([l, v], i) => (
          <div key={l as string}>
            <div className="flex justify-between text-[12px]">
              <span className="text-ink-2">{l}</span>
              <span className="num text-ink-muted">{v}%</span>
            </div>
            <span className="mt-1 block">
              <FitBar v={v as number} delay={0.2 + i * 0.1} />
            </span>
          </div>
        ))}
      </div>
    </FloatCard>
  );
}

/* 02 Essays */
function EssayScreen() {
  return (
    <div className="grid md:grid-cols-[1.5fr_1fr]">
      <div className="p-6 md:p-8">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[24px] font-medium tracking-[-0.02em] text-ink">Personal statement</p>
            <p className="mt-1 text-[13px] text-ink-muted">Common App · Draft 3 · 612 of 650 words</p>
          </div>
        </div>
        <p className="mt-6 font-passage text-[16px] leading-[30px] text-ink">
          My grandmother sold bread before sunrise, and I sold it with her. <mark className="rounded-[3px] bg-[#fff0b3] px-0.5 text-ink">She knew every customer by the bread they bought, and they came back for her, not the bread.<NoteDot n={1} /></mark> By ten I could count change faster than the adults.{" "}
          <mark className="rounded-[3px] bg-[#dcebff] px-0.5 text-ink">This experience taught me many valuable lessons about life.<NoteDot n={2} /></mark> Now, when our robotics team argues, I think about her counter first.
        </p>
      </div>
      <div className="flex flex-col gap-3 border-t border-line-subtle bg-paper p-6 md:border-t-0 md:border-l lg:pr-16">
        <div className="flex items-center gap-2">
          <Cal size={22} />
          <p className="text-[14px] font-medium text-ink">Cal&apos;s notes</p>
        </div>
        {[
          ["1", "Keep", "A real moment. Build the essay around her.", "bg-[#fff0b3]"],
          ["2", "Cut", "Says nothing new. Show one thing you changed instead.", "bg-[#dcebff]"],
        ].map(([n, k, t, tone], i) => (
          <Reveal key={n} delay={0.2 + i * 0.15} className="rounded-xl border border-line-subtle bg-surface p-3.5">
            <div className="flex items-center gap-2">
              <span className={cn("grid size-5 place-items-center rounded-full text-[11px] font-semibold text-ink", tone)}>{n}</span>
              <span className="text-[13px] font-medium text-ink">{k}</span>
            </div>
            <p className="mt-1.5 text-[14px] leading-5 text-ink-2">{t}</p>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
function ScoreCard() {
  return (
    <FloatCard>
      <p className="text-[13px] text-ink-muted">Draft 3 score</p>
      <p className="num mt-1 text-[36px] leading-10 font-medium tracking-[-0.03em] text-ink">
        7.5<span className="text-[18px] text-ink-muted"> / 10</span>
      </p>
      <div className="mt-4 flex flex-col gap-3">
        {[["Voice", 82], ["Specific detail", 70], ["Structure", 64]].map(([l, v], i) => (
          <div key={l as string}>
            <div className="flex justify-between text-[12px]">
              <span className="text-ink-2">{l}</span>
              <span className="num text-ink-muted">{v}%</span>
            </div>
            <span className="mt-1 block">
              <FitBar v={v as number} delay={0.2 + i * 0.1} />
            </span>
          </div>
        ))}
      </div>
    </FloatCard>
  );
}

/* 03 Mock tests */
function TestScreen() {
  return (
    <div className="relative h-[180px] md:h-[360px] lg:h-[450px]">
      <div className="absolute top-0 left-0 w-[1000px] origin-top-left scale-[0.34] md:scale-[0.68] lg:scale-[0.86] [&>div]:h-[520px]">
        <BluebookMini />
      </div>
    </div>
  );
}
function ReportCard() {
  return (
    <FloatCard>
      <p className="text-[13px] text-ink-muted">Practice test 2 · score</p>
      <p className="num mt-1 text-[40px] leading-[44px] font-medium tracking-[-0.03em] text-ink">
        <CountUp from={1200} to={1450} format={(n) => String(Math.round(n))} />
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {[["Reading and Writing", 720], ["Math", 730]].map(([l, v]) => (
          <div key={l as string} className="flex flex-col justify-between gap-1 rounded-xl bg-surface-2 p-3">
            <p className="text-[12px] leading-4 text-ink-muted">{l}</p>
            <p className="num text-[20px] leading-7 font-medium text-ink">{v}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-[12px] text-ink-muted">
        <span className="font-medium text-win-ink">+90</span> since your last test
      </p>
    </FloatCard>
  );
}

/* 04 Cost: grey panel, copy left, receipt printing right (OnePrep College cost section) */
const RECEIPT = [
  ["Tuition and fees", 62000],
  ["Housing and food", 14500],
  ["Grants", -38000],
  ["Scholarship", -7500],
] as const;
function Receipt() {
  const ref = React.useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduced = useReducedMotion();
  const total = RECEIPT.reduce((s, [, v]) => s + v, 0);
  return (
    <div className="flex flex-col items-center">
      <div aria-hidden="true" className="relative z-10 h-3.5 w-full max-w-[400px] rounded-full bg-night" />
      <div ref={ref} className="-mt-1.5 w-full max-w-[360px] overflow-hidden">
        <motion.div
          initial={false}
          animate={{ y: inView || reduced ? 0 : -300 }}
          transition={{ duration: 1.8, ease: EASE }}
          className="border border-t-0 border-line bg-surface px-6 pt-7 pb-9 [mask-image:linear-gradient(#000_calc(100%-12px),transparent)]"
        >
          <div className="flex items-center justify-between border-b border-dashed border-line pb-4">
            <CaliberLogo size={18} />
            <span className="text-[12px] text-ink-muted">Michigan · first year</span>
          </div>
          <ul className="mt-4 flex flex-col gap-3">
            {RECEIPT.map(([l, v]) => (
              <li key={l} className="flex justify-between text-[14px]">
                <span className="text-ink-2">{l}</span>
                <span className={cn("num", v < 0 ? "text-win-ink" : "text-ink")}>{v < 0 ? `− $${(-v).toLocaleString("en-US")}` : `$${v.toLocaleString("en-US")}`}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 border-t border-dashed border-line pt-4">
            <p className="num text-[40px] leading-[44px] font-medium tracking-[-0.03em] text-ink">
              {inView || reduced ? <CountUp from={76500} to={total} format={(n) => `$${Math.round(n).toLocaleString("en-US")}`} /> : "$76,500"}
            </p>
            <p className="mt-1 text-[13px] text-ink-muted">Example first-year net cost</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
function CostSection() {
  return (
    <Reveal className="grid items-center gap-10 overflow-hidden rounded-[28px] px-6 py-12 md:grid-cols-2 md:px-14 md:py-16" style={{ background: TINT.cost }}>
      <div>
        <div className="flex items-center gap-3">
          <EditorialArt id="cost" className="w-20 md:w-24" />
          <p className="text-[20px] text-ink-muted md:text-[22px]">Cost</p>
        </div>
        <h3 className="mt-6 text-l-h2-sm text-ink md:text-[52px] md:leading-[58px] md:font-medium md:tracking-[-0.03em]">Estimate your college costs</h3>
        <p className="mt-5 max-w-[440px] text-l-lead-sm text-ink-muted md:text-[20px] md:leading-[30px]">Compare the price after grants and scholarships with your family’s budget.</p>
        <Button asChild size="sm" shape="round" className="mt-6 h-10 px-5 text-[14px]">
          <Link href="/colleges/explore">Check a college</Link>
        </Button>
      </div>
      <div className="relative">
        <Receipt />
      </div>
    </Reveal>
  );
}

export function FeatureRows() {
  return (
    <section id="features" className="scroll-mt-16 pb-16 md:pb-24">
      <div className={cn(WRAP, "flex flex-col gap-24 md:gap-36")}>
        <FeatureSection art="compare" tint={TINT.list} noteTitle="Best fit on your list" note="Purdue, 88%. Cheaper than NYU and easier to get into." target={{ x: 0.795, y: 0.8 }} label="Compare" title="Know where you stand before you apply" line="Admit rate, test scores, real cost after aid and your fit, side by side." cta="Compare colleges" href="/colleges/explore" overlap={<FitCard />}>
          <CompareScreen />
        </FeatureSection>
        <FeatureSection art="essay" tint={TINT.essay} note="Your grandmother is the essay. Open with her." target={{ x: 0.9, y: 0.3 }} label="Essays" title="Know exactly what to fix" line="Cal points at the sentence and tells you what to do with it." cta="Try the essay grader" href="/tools/essay-grader" overlap={<ScoreCard />}>
          <EssayScreen />
        </FeatureSection>
        <FeatureSection art="sat" tint={TINT.sat} noteTitle="Marked for review" note="Question 7 took twice your usual time." target={{ x: 0.925, y: 0.42 }} label="SAT" title="Practice tests that feel like test day" line="Work through timed modules with a reference sheet and calculator for Math." cta="Start SAT prep" href="/sat-prep" overlap={<ReportCard />}>
          <TestScreen />
        </FeatureSection>
        <CostSection />
      </div>
    </section>
  );
}

/* ---------- Numbers ---------- */
const destinations = {
  list: "/colleges/explore", sat: "/sat-prep", rounds: "/tools/round-checker", gpa: "#free-tools",
};
type Metric = { value: number; suffix: string; label: string; art: keyof typeof destinations };

export function NumbersBand({ numbers }: { numbers: Metric[] }) {
  if (!numbers.length) return null;
  return (
    <section aria-label="Explore Caliber" className="border-y border-line bg-surface-2">
      <div className={cn(WRAP, "flex items-center justify-between gap-1 py-6 sm:gap-5 md:py-10 lg:py-12")}>
        <div className="grid flex-1 grid-cols-2 gap-5 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none lg:divide-x lg:divide-line-strong">
          {numbers.map(n => (
            <Link key={n.art} href={destinations[n.art]} className="group min-w-0 py-3 no-underline lg:not-first:pl-6">
              <span className="num block text-[clamp(24px,7vw,48px)] leading-none font-semibold tracking-[-.045em] text-ink">
                {n.value.toLocaleString("en-US")}<span className="text-brand-deep">{n.suffix}</span>
              </span>
              <span className="mt-2 inline-flex items-center gap-1.5 text-sm leading-5 font-medium text-pretty text-ink-2 group-hover:underline">
                {n.label}<ArrowRight aria-hidden="true" className="size-4 shrink-0 motion-safe:transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Bento ---------- */
function Bento({ title, line, className, children, delay = 0 }: { title: string; line: string; className?: string; children: React.ReactNode; delay?: number }) {
  return (
    <Reveal delay={delay} className={cn("flex flex-col", className)}>
      <div className="relative h-[220px] overflow-hidden rounded-[20px] bg-surface shadow-[0_2px_4px_#211d1805,0_12px_30px_-16px_#211d1826] ring-1 ring-line-subtle">{children}</div>
      <div className="px-1 pt-4 pb-3">
        <p className="text-[18px] leading-6 font-medium text-ink">{title}</p>
        <p className="mt-1 text-[14px] leading-5 text-ink-muted">{line}</p>
      </div>
    </Reveal>
  );
}

function CalChatDemo() {
  const ref = React.useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const b = useBeats(4, 1600, inView);
  return (
    <div ref={ref} className="flex h-full flex-col gap-2.5 p-4 md:p-5">
      <p className="text-xs font-medium text-ink-muted">Cal · 5 saved colleges</p>
      <p className="mt-auto ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-surface-2 px-3.5 py-2 text-[13px] text-ink">Which of my colleges offer international aid?</p>
      <AnimatePresence mode="popLayout">
        {b === 0 ? (
          <motion.p key="t" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2 text-[12px] text-ink-muted">
            <Cal size={18} loading /> Thinking…
          </motion.p>
        ) : (
          <motion.div key="a" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: EASE }} className="flex gap-2.5">
            <Cal size={20} />
            <div className="text-[13px] leading-5 text-ink">
              <p>Three of your five do.</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {["Michigan", "Rice", "Purdue"].slice(0, b).map((c) => (
                  <motion.span key={c} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="rounded-md bg-surface-2 px-2 py-0.5 text-[12px] font-medium text-ink-2">
                    {c}
                  </motion.span>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ToolsDirectory() {
  const [current, setCurrent] = React.useState(TOOLS[0]!.href);
  const reduced = useReducedMotion();
  return (
    <section id="free-tools" aria-labelledby="tools-title" className="grid scroll-mt-24 items-center gap-6 md:grid-cols-[.8fr_1.2fr] md:gap-14">
      <div className="flex items-center justify-between gap-3 md:flex-col md:items-start">
        <div>
          <h2 id="tools-title" className="text-l-h2-sm tracking-tight text-ink md:text-l-h2">Free tools</h2>
          <p className="mt-2 text-base text-ink-muted md:text-lg">No account needed.</p>
        </div>
        <div aria-hidden="true" className="relative aspect-[5/3] w-[40%] max-w-64 md:w-[80%]">
          {TOOLS.map(t => (
            <motion.div key={t.href} initial={false} animate={{ opacity: current === t.href ? 1 : 0 }}
              transition={{ duration: reduced ? 0 : .2 }} className="absolute inset-0">
              <EditorialArt id={TOOL_ART[t.href]!} className="w-full" />
            </motion.div>
          ))}
        </div>
      </div>
      <div className="divide-y divide-line border-y border-line">
        {TOOLS.map(t => (
          <Link key={t.href} href={t.href} onFocus={() => setCurrent(t.href)} onPointerEnter={() => setCurrent(t.href)}
            className="group flex min-h-16 items-center justify-between gap-3 py-4 text-ink no-underline">
            <span>
              <span className="block text-lg font-semibold tracking-tight group-hover:underline md:text-xl">{t.title}</span>
              <span className="mt-0.5 block text-sm text-pretty text-ink-muted">{t.menu}</span>
            </span>
            <ArrowRight aria-hidden="true" className="size-5 shrink-0 motion-safe:transition-transform group-hover:translate-x-1 group-focus-visible:translate-x-1" />
          </Link>
        ))}
      </div>
    </section>
  );
}

function DeadlinesDemo() {
  const ref = React.useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const reduced = useReducedMotion();
  return (
    <div ref={ref} className="flex h-full flex-col justify-center gap-2.5 px-5">
      {[
        ["Nov", "1", "Michigan", "Early action", 12],
        ["Jan", "5", "Rice", "Regular", 77],
        ["Jan", "15", "Purdue", "Regular", 87],
      ].map(([m, d, c, r, left], i) => (
        <div key={c as string} className="flex items-center gap-3">
          <span className="grid w-11 shrink-0 rounded-lg border border-line text-center">
            <span className="text-[10px] leading-4 text-ink-muted uppercase">{m}</span>
            <span className="num text-[16px] leading-5 font-medium text-ink">{d}</span>
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-medium text-ink">{c}</p>
            <p className="text-[11px] text-ink-muted">{r}</p>
          </div>
          <span className={cn("num rounded-md px-2 py-0.5 text-[12px] font-medium", i === 0 ? "bg-win-tint text-win-ink" : "bg-surface-2 text-ink-2")}>
            {inView && !reduced ? <CountUp from={(left as number) + 9} to={left as number} /> : left} days
          </span>
        </div>
      ))}
    </div>
  );
}

function BankDemo() {
  return (
    <div className="flex h-full flex-col justify-center px-4">
      <p className="text-[13px] font-medium text-ink">Algebra</p>
      {[
        ["Linear equations", 42, 159],
        ["Linear functions", 55, 225],
        ["Systems of equations", 30, 161],
      ].map(([t, a, n]) => (
        <div key={t as string} className="mt-3 flex items-center gap-2">
          <p className="min-w-0 flex-1 text-[12px] text-ink-2">{t}</p>
          <span className="h-1 w-16 overflow-hidden rounded-full bg-line-subtle">
            <motion.span className="block h-full rounded-full bg-brand-deep" initial={{ width: 0 }} whileInView={{ width: `${((a as number) / (n as number)) * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.9, ease: EASE }} />
          </span>
          <span className="num w-12 text-right text-[11px] text-ink-muted">
            {a}/{n}
          </span>
        </div>
      ))}
    </div>
  );
}

function TimerDemo() {
  const ref = React.useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const reduced = useReducedMotion();
  const [s, setS] = React.useState(0);
  React.useEffect(() => {
    if (!inView || reduced) return;
    const id = window.setInterval(() => setS((v) => (v + 1) % 60), 1000);
    return () => window.clearInterval(id);
  }, [inView, reduced]);
  const c = 2 * Math.PI * 44;
  return (
    <div ref={ref} className="flex h-full items-center justify-center gap-6">
      <span className="relative grid size-[104px] place-items-center">
        <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden="true">
          <circle cx="50" cy="50" r="44" fill="none" stroke="var(--line-subtle)" strokeWidth="6" />
          <circle cx="50" cy="50" r="44" fill="none" stroke="var(--brand)" strokeWidth="6" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - s / 60)} style={{ transition: "stroke-dashoffset 1s linear" }} />
        </svg>
        <span className="num text-[22px] font-medium text-ink">0:{String(s).padStart(2, "0")}</span>
      </span>
      <div className="flex flex-col gap-1.5 text-[12px]">
        {["Under 30s", "Under 60s", "Under 90s"].map((t, i) => (
          <span key={t} className={cn("rounded-lg px-3 py-1.5", i === 0 ? "bg-surface-2 font-medium text-ink" : "text-ink-muted")}>
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

export function Everything() {
  return (
    <section className={SECTION}>
      <div className={WRAP}>
        <ToolsDirectory />
        <SectionHead center={false} className="mt-16 md:mt-24" title="Your study and application plan" />
        <div className="mt-7 grid gap-5 sm:grid-cols-2">
          <Bento title="Ask Cal" line="Answers from your own list, essays and scores.">
            <CalChatDemo />
          </Bento>
          <Bento title="Deadlines" line="Every date, with days left." delay={0}>
            <DeadlinesDemo />
          </Bento>
          <Bento title="Question bank" line="Thousands of questions by skill." delay={0.08}>
            <BankDemo />
          </Bento>
          <Bento title="Timed practice" line="Short sets that build your pace." delay={0.16}>
            <TimerDemo />
          </Bento>
        </div>
      </div>
    </section>
  );
}

/* ---------- Pricing ---------- */
export function Pricing() {
  const [cycle, setCycle] = React.useState<"m" | "y">("m");
  const plans = [
    { name: "Free", price: "$0", per: "", line: "To get started", cta: ["Start free", "/sign-in?start=1"], primary: false, features: ["College search", "Deadline calendar", "10 questions a day", "1 essay review a month", "All free tools"] },
    {
      name: "Plus",
      price: cycle === "m" ? "$14.99" : "$99",
      per: cycle === "m" ? "/ month" : "/ year",
      line: "Everything to apply",
      cta: ["Get Plus", "/sign-in?plan=plus"],
      primary: true,
      features: ["Everything in Free", "Unlimited practice and tests", "Unlimited essay reviews", "Cal, your admissions assistant", "Fit for every college"],
    },
    { name: "Test-date pass", price: "$49", per: "once", line: "SAT only, until your test", cta: ["Get the pass", "/sign-in?plan=pass"], primary: false, features: ["All SAT practice and tests", "Every explanation", "No renewal"] },
  ];
  return (
    <section id="pricing" className={cn(SECTION, "scroll-mt-16")}>
      <div className={WRAP}>
        <SectionHead title="Start free. Upgrade when it counts." />
        <div className="mt-8 flex justify-center">
          <Segmented label="Billing" value={cycle} onChange={setCycle} options={[{ value: "m", label: "Monthly" }, { value: "y", label: "Yearly" }]} />
        </div>
        <div className="mx-auto mt-10 grid max-w-[1120px] gap-4 lg:grid-cols-3">
          {plans.map((p, i) => (
            <Reveal key={p.name} delay={i * 0.08} className={cn("flex flex-col rounded-[20px] border p-6 xl:p-8", p.primary ? "border-ink bg-ink text-white" : "border-line bg-surface text-ink")}>
              <h3 className="flex items-center gap-2 text-[20px] leading-7 font-semibold">{p.primary && <span aria-hidden="true" className="size-2 rounded-full bg-brand" />}{p.name}</h3>
              <p className={cn("mt-1 text-sm", p.primary ? "text-white/75" : "text-ink-muted")}>{p.line}</p>
              <p className="mt-6 flex items-baseline gap-1.5">
                <span className="num text-[44px] leading-[48px] font-medium tracking-[-0.03em]">{p.price}</span>
                {p.per ? <span className={cn("text-[15px]", p.primary ? "text-white/75" : "text-ink-muted")}>{p.per}</span> : null}
              </p>
              <Button asChild size="lg" variant={p.primary ? "night" : "secondary"} shape="round" className="mt-6 w-full">
                <Link href={p.cta[1]!}>{p.cta[0]}</Link>
              </Button>
              <ul className="mt-7 flex flex-col gap-3">
                {p.features.map((f) => (
                  <li key={f} className={cn("flex items-center gap-2.5 text-[15px]", p.primary ? "text-white/90" : "text-ink-2")}>
                    <Check aria-hidden="true" className={cn("size-4 shrink-0", p.primary ? "text-brand" : "text-ink")} />
                    {f}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Questions ---------- */
const FAQ = [
  ["Is Caliber only for the SAT?", "No. It covers your list, deadlines, essays and costs too."],
  ["Do I need an SAT score?", "Many colleges are test-optional. Each college page shows its policy."],
  ["How is my fit worked out?", "Your grades, scores and budget against each college's recent admits."],
  ["Can my parents see my plan?", "Yes. Invite them with a read-only link."],
  ["Do grades from my country work?", "Most grading systems are covered. You can also enter a US GPA."],
  ["Can I cancel anytime?", "Yes, any time."],
];
export function Questions() {
  const [open, setOpen] = React.useState<number | null>(0);
  return (
    <section className="pb-24 md:pb-40">
      <div className={cn(WRAP, "max-w-[860px]")}>
        <SectionHead title="Questions" />
        <div className="mt-10 md:mt-12">
          {FAQ.map(([q, a], k) => {
            const on = open === k;
            return (
              <div key={q} className="border-b border-line">
                <button type="button" aria-expanded={on} aria-controls={on ? `faq-${k}` : undefined} onClick={() => setOpen(on ? null : k)} className="flex w-full items-center justify-between gap-6 py-5 text-left text-[18px] leading-7 font-medium text-ink md:py-6">
                  {q}
                  <svg viewBox="0 0 20 20" className={cn("size-5 shrink-0 text-ink-muted transition-transform duration-200", on && "rotate-45")} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                    <path d="M10 4v12M4 10h12" />
                  </svg>
                </button>
                <AnimatePresence initial={false}>
                  {on ? (
                    <motion.div id={`faq-${k}`} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: EASE }} className="overflow-hidden">
                      <p className="pb-6 text-[16px] leading-6 text-ink-muted">{a}</p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------- Final call ---------- */
export function FinalCta() {
  return (
    <section className="pb-24 md:pb-32">
      <div className={WRAP}>
        <Reveal className="relative overflow-hidden rounded-[32px] bg-surface-2 px-6 py-16 text-center md:py-24">
          <div className="flex justify-center">
            <Cal size={96} mood="wave" alive />
          </div>
          <h2 className="mx-auto mt-6 max-w-[640px] text-l-h2-sm text-ink md:text-l-h2">
            Start with your <Underlined>list</Underlined> today.
          </h2>
          <p className="mt-4 text-l-lead-sm text-ink-muted md:text-l-lead">Five minutes to your first college list.</p>
          <div className="mt-8 flex justify-center">
            <Button asChild size="lg" shape="round" className="h-12 px-6 text-[16px]">
              <Link href="/sign-in?start=1">Start free <ArrowRight aria-hidden="true" /></Link>
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- Footer ---------- */
export function LandingFooter({ note = "© 2026 Caliber. Not affiliated with College Board or any college.", inner }: { note?: React.ReactNode; inner?: string } = {}) {
  const cols: [string, [string, string][]][] = [
    ["Product", [["Colleges", "/colleges/explore"], ["SAT", "/sat-prep"], ["Essays", "/tools/essay-grader"], ["Pricing", "/#pricing"]]],
    ["Free tools", TOOLS.map((t) => [t.title, t.href] as [string, string])],
    ["Company", [["Contact", "mailto:hello@caliberadmissions.com"], ["Terms", "/terms"], ["Privacy", "/privacy"]]],
  ];
  return (
    <footer className="border-t border-line pt-14 pb-10 md:pt-16">
      <div className={inner ? cn("mx-auto w-full", inner) : WRAP}>
        <div className="flex flex-col gap-10 lg:flex-row lg:justify-between">
          <div>
            <CaliberLogo size={26} />
            <p className="mt-3 max-w-[320px] text-[15px] text-balance text-ink-muted">Your path to a US college, in one place.</p>
          </div>
          <div className="grid grid-cols-2 gap-10 md:grid-cols-3 md:gap-16">
            {cols.map(([title, links]) => (
              <div key={title}>
                <p className="text-[14px] text-ink-muted">{title}</p>
                <ul className="mt-4 flex flex-col gap-3">
                  {links.map(([l, h]) => (
                    <li key={l}>
                      <Link href={h} className="text-[15px] text-ink transition-colors hover:text-ink-2">
                        {l}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <p className="mt-14 border-t border-line-subtle pt-6 text-[13px] leading-5 text-pretty text-ink-muted">{note}</p>
      </div>
    </footer>
  );
}
