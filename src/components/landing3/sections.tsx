"use client";
/* Landing sections (PLAN-v3 section 3). Short copy, real components, calm motion. */
import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion, useAnimationFrame, useInView, useMotionValue, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/controls";
import { CountUp, Logo } from "@/components/ui/kit";
import { Cal } from "@/components/ui/cal";
import { CaliberLogo } from "@/components/ui/logo";
import { Check } from "@/components/ui/icons";
import { ToolIcon, type CaliberIconName } from "@/components/icons/CaliberIcons";
import { BluebookMini } from "@/components/landing2/previews";
import { MARQUEE_1, MARQUEE_2, TOOLS, type MarqueeCollege } from "@/components/landing2/data";
import { cn } from "@/lib/utils";
import { EASE, Reveal, SectionHead, Underlined, useBeats } from "./motion";
import { LivePreview } from "./preview";

const WRAP = "mx-auto w-full max-w-[1240px] px-5 md:px-10";
const SECTION = "py-24 md:py-40";

/* ---------- Hero ---------- */
function FloatTile({ name, className, delay }: { name: CaliberIconName; className: string; delay: number }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={cn("pointer-events-none absolute hidden xl:block", className)}
      initial={{ opacity: 0, y: 12 }}
      animate={reduced ? { opacity: 1, y: 0 } : { opacity: 1, y: [0, -6, 0] }}
      transition={reduced ? { duration: 0.2 } : { opacity: { duration: 0.6, delay: 0.3 + delay * 0.2 }, y: { duration: 4.6, repeat: Infinity, ease: "easeInOut", delay } }}
      aria-hidden="true"
    >
      <span className="block rounded-[20px] bg-surface p-1.5 shadow-float">
        <ToolIcon name={name} size="lg" className="border-0" />
      </span>
    </motion.div>
  );
}

export function Hero() {
  const reduced = useReducedMotion();
  const enter = (d: number) => ({ initial: { opacity: 0, y: reduced ? 0 : 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.5, ease: EASE, delay: d } });
  return (
    <section className="relative pt-14 md:pt-24">
      <div className={cn(WRAP, "relative text-center")}>
        <FloatTile name="gpa" className="top-[8px] left-[60px] -rotate-6" delay={0} />
        <FloatTile name="compare" className="top-[200px] left-[150px] rotate-3" delay={1.3} />
        <FloatTile name="essay" className="top-[24px] right-[70px] rotate-6" delay={0.7} />
        <FloatTile name="rounds" className="top-[176px] right-[210px] -rotate-3" delay={2} />
        <motion.h1 className="mx-auto max-w-[760px] text-l-display-sm text-ink md:text-l-display" {...enter(0)}>
          Get into the <Underlined>right</Underlined> college.
        </motion.h1>
        <motion.p className="mx-auto mt-5 max-w-[560px] text-l-lead-sm text-ink-muted md:mt-6 md:text-l-lead" {...enter(0.08)}>
          Your list, essays, deadlines and SAT prep, in one calm place.
        </motion.p>
        <motion.div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row" {...enter(0.16)}>
          <Button asChild size="lg" shape="round" className="h-12 px-6 text-[16px]">
            <Link href="/sign-in?start=1">Start free</Link>
          </Button>
          <Button asChild size="lg" shape="round" variant="secondary" className="h-12 px-6 text-[16px]">
            <Link href="/colleges/explore">Explore colleges</Link>
          </Button>
        </motion.div>
      </div>
      <motion.div className="mx-auto mt-14 w-full max-w-[1240px] px-5 md:mt-16 md:px-10" initial={{ opacity: 0, y: reduced ? 0 : 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE, delay: 0.25 }}>
        <LivePreview />
      </motion.div>
    </section>
  );
}

/* ---------- Logo band (the one dark band) ---------- */
function MarkLi({ c, hidden }: { c: MarqueeCollege; hidden?: boolean }) {
  return (
    <li className="flex h-[22px] shrink-0 items-center md:h-7" aria-hidden={hidden || undefined}>
      {/* eslint-disable-next-line @next/next/no-img-element -- small static marks */}
      <img src={c.logo} alt={hidden ? "" : `${c.name} logo`} className="block h-full w-auto select-none" draggable={false} />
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
  const [paused, setPaused] = React.useState(false);
  const reduced = useReducedMotion();
  return (
    <section aria-label="Colleges in Caliber" className="mt-24 bg-night py-14 md:mt-32 md:py-20" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <p className="text-center text-[15px] text-on-night-muted md:text-[18px]">{total} US colleges, all in one place</p>
      {reduced ? (
        <ul className="mx-auto mt-10 grid max-w-[960px] grid-cols-3 place-items-center gap-x-10 gap-y-8 px-5 md:grid-cols-6">
          {[...MARQUEE_1.slice(0, 6), ...MARQUEE_2.slice(0, 6)].map((c) => (
            <MarkLi key={c.name} c={c} />
          ))}
        </ul>
      ) : (
        <div className="mt-10 flex flex-col gap-10 overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_80px,#000_calc(100%-80px),transparent)]">
          <Row items={MARQUEE_1} dir={1} speed={36} paused={paused} />
          <Row items={MARQUEE_2} dir={-1} speed={30} paused={paused} />
        </div>
      )}
    </section>
  );
}

/* ---------- Three steps ---------- */
function StepCard({ n, title, line, children, delay }: { n: string; title: string; line: string; children: React.ReactNode; delay: number }) {
  return (
    <Reveal delay={delay} className="overflow-hidden rounded-[20px] border border-line bg-surface">
      <div className="relative h-[208px] overflow-hidden bg-surface-2 px-7 pt-7 md:h-[220px] md:px-8 md:pt-8">
        <div className="rounded-2xl border border-line bg-surface p-5">{children}</div>
      </div>
      <div className="border-t border-line-subtle p-7 md:p-8">
        <p className="num text-l-num text-ink-faint">{n}</p>
        <p className="mt-3 text-[22px] leading-7 font-medium tracking-[-0.015em] text-ink">{title}</p>
        <p className="mt-2 text-[16px] leading-6 text-ink-muted">{line}</p>
      </div>
    </Reveal>
  );
}
export function Steps() {
  return (
    <section id="how" className={cn(SECTION, "scroll-mt-16")}>
      <div className={WRAP}>
        <SectionHead title={<>Three steps to your <Underlined>offer</Underlined>.</>} />
        <div className="mt-12 grid gap-4 md:mt-14 lg:grid-cols-3">
          <StepCard n="01" title="Tell us about you" line="Grades, scores, budget and what you want to study." delay={0}>
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <p className="text-[12px] text-ink-muted">Your profile</p>
                <p className="mt-1 text-[14px] font-medium text-ink">GPA 3.8 · SAT 1450</p>
                <p className="text-[12px] text-ink-muted">Computer science · $35k a year</p>
              </div>
              <span className="relative grid size-16 place-items-center">
                <svg viewBox="0 0 64 64" className="absolute inset-0 -rotate-90" aria-hidden="true">
                  <circle cx="32" cy="32" r="28" fill="none" stroke="var(--line-subtle)" strokeWidth="5" />
                  <circle cx="32" cy="32" r="28" fill="none" stroke="var(--ink)" strokeWidth="5" strokeLinecap="round" strokeDasharray="176" strokeDashoffset="44" />
                </svg>
                <span className="num text-[15px] font-medium">75%</span>
              </span>
            </div>
          </StepCard>
          <StepCard n="02" title="Get a balanced list" line="Reach, target and likely colleges that fit your budget." delay={0.08}>
            <div className="grid grid-cols-3 gap-2">
              {[
                ["Reach", 18, "/college-logos/stanford-university.png", "Stanford"],
                ["Target", 63, "/college-logos/university-of-michigan-ann-arbor.png", "Michigan"],
                ["Likely", 82, "/college-logos/purdue-university-main-campus.png", "Purdue"],
              ].map(([k, v, src, nm]) => (
                <div key={k as string} className="rounded-xl border border-line-subtle px-2 py-3 text-center">
                  <span className="flex justify-center">
                    <Logo name={nm as string} src={src as string} size={28} />
                  </span>
                  <p className="num mt-2 text-[18px] font-medium text-ink">{v}%</p>
                  <p className="text-[11px] text-ink-muted">{k}</p>
                </div>
              ))}
            </div>
          </StepCard>
          <StepCard n="03" title="Apply on time" line="Every essay, form and deadline, one checklist." delay={0.16}>
            <div className="flex items-center justify-between">
              <p className="text-[14px] font-medium text-ink">Application plan</p>
              <p className="text-[12px] text-ink-muted">6 of 9 done</p>
            </div>
            <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2.5 text-[13px]">
              {[
                ["Main essay", true],
                ["Activities", true],
                ["Letters", false],
                ["Final check", false],
              ].map(([l, d]) => (
                <li key={l as string} className={cn("flex items-center gap-2", d ? "text-ink" : "text-ink-muted")}>
                  <span className={cn("grid size-[18px] shrink-0 place-items-center rounded-full", d ? "bg-ink text-on-night" : "border border-line-strong")}>{d ? <Check className="size-3" /> : null}</span>
                  {l}
                </li>
              ))}
            </ul>
          </StepCard>
        </div>
      </div>
    </section>
  );
}

/* ---------- Feature rows ---------- */
function Frame({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className="rounded-[24px] bg-surface-2 p-2.5 md:p-3">
      <div className={cn("overflow-hidden rounded-2xl border border-line bg-surface", className)}>{children}</div>
    </div>
  );
}

function CompareMock() {
  const cols = [
    { name: "Michigan", logo: "/college-logos/university-of-michigan-ann-arbor.png", admit: "18%", cost: "$31k", sat: "1350–1530", fit: 72 },
    { name: "NYU", logo: "/college-logos/new-york-university.png", admit: "8%", cost: "$44k", sat: "1470–1570", fit: 61 },
    { name: "Purdue", logo: "/college-logos/purdue-university-main-campus.png", admit: "50%", cost: "$34k", sat: "1190–1430", fit: 88 },
  ];
  const rows: [string, (c: (typeof cols)[number]) => React.ReactNode][] = [
    ["Admit rate", (c) => c.admit],
    ["Cost after aid", (c) => c.cost],
    ["SAT middle 50%", (c) => c.sat],
    ["Your fit", (c) => <span className="inline-flex items-center gap-2"><span className="h-1 w-12 overflow-hidden rounded-full bg-line-subtle"><motion.span className="block h-full rounded-full bg-ink" initial={{ width: 0 }} whileInView={{ width: `${c.fit}%` }} viewport={{ once: true }} transition={{ duration: 0.9, ease: EASE }} /></span>{c.fit}%</span>],
  ];
  return (
    <Frame className="p-5 md:p-7">
      <div className="grid grid-cols-[1.1fr_repeat(3,1fr)] items-end gap-3 border-b border-line-subtle pb-4">
        <p className="text-[18px] font-medium text-ink">Compare</p>
        {cols.map((c) => (
          <div key={c.name} className="flex flex-col items-start gap-2">
            <Logo name={c.name} src={c.logo} size={32} />
            <p className="text-[14px] font-medium text-ink">{c.name}</p>
          </div>
        ))}
      </div>
      {rows.map(([label, get]) => (
        <div key={label} className="grid grid-cols-[1.1fr_repeat(3,1fr)] items-center gap-3 border-b border-line-subtle py-3.5 last:border-b-0">
          <p className="text-[13px] text-ink-muted">{label}</p>
          {cols.map((c) => (
            <p key={c.name} className="num text-[14px] text-ink">
              {get(c)}
            </p>
          ))}
        </div>
      ))}
    </Frame>
  );
}

function EssayMock() {
  return (
    <Frame className="grid md:grid-cols-[1.25fr_1fr]">
      <div className="p-6 md:p-7">
        <p className="text-[12px] text-ink-muted">Personal statement · 612 words</p>
        <p className="mt-3 font-passage text-[15px] leading-[27px] text-ink">
          My grandmother sold bread before sunrise. <mark className="rounded-[3px] bg-win-tint px-0.5 text-ink">I learned that people remember how you made them feel.<sup className="ml-0.5 font-sans text-[10px] font-semibold text-win-ink">1</sup></mark> By ten I could count change faster than the adults. <mark className="rounded-[3px] bg-surface-2 px-0.5 text-ink">This experience taught me many valuable lessons.<sup className="ml-0.5 font-sans text-[10px] font-semibold text-ink-muted">2</sup></mark>
        </p>
      </div>
      <div className="flex flex-col gap-2.5 border-t border-line-subtle bg-paper p-5 md:border-t-0 md:border-l">
        <div className="flex items-center gap-2">
          <Cal size={20} />
          <p className="text-[13px] font-medium text-ink">Cal&apos;s notes</p>
        </div>
        {[
          ["1", "Keep", "A real moment. Build the essay around it.", "bg-win-tint text-win-ink"],
          ["2", "Cut", "Says nothing new. Show one lesson instead.", "bg-surface-2 text-ink-2"],
        ].map(([n, k, t, tone], i) => (
          <Reveal key={n} delay={0.15 + i * 0.12} className="rounded-xl border border-line-subtle bg-surface p-3">
            <div className="flex items-center gap-2">
              <span className={cn("grid size-5 place-items-center rounded-full text-[11px] font-semibold", tone)}>{n}</span>
              <span className="text-[12px] font-medium text-ink">{k}</span>
            </div>
            <p className="mt-1.5 text-[13px] leading-5 text-ink-2">{t}</p>
          </Reveal>
        ))}
      </div>
    </Frame>
  );
}

function BluebookMock() {
  return (
    <Frame className="relative h-[300px] md:h-[400px]">
      <div className="absolute top-0 left-0 w-[1000px] origin-top-left scale-[0.34] md:scale-[0.6] [&>div]:h-[660px]">
        <BluebookMini />
      </div>
    </Frame>
  );
}

const RECEIPT = [
  ["Tuition and fees", 62000],
  ["Housing and food", 14500],
  ["Grants", -38000],
  ["Scholarship", -7500],
] as const;
function ReceiptMock() {
  const ref = React.useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const reduced = useReducedMotion();
  const total = RECEIPT.reduce((s, [, v]) => s + v, 0);
  return (
    <Frame className="flex flex-col items-center bg-paper px-6 pt-8 md:px-10">
      <div aria-hidden="true" className="relative z-10 h-3 w-full max-w-[392px] rounded-full bg-night shadow-[inset_0_-3px_0_rgba(255,255,255,.08)]" />
      <div ref={ref} className="-mt-1.5 w-full max-w-[360px] overflow-hidden">
        <motion.div
          initial={false}
          animate={{ y: inView || reduced ? 0 : -240 }}
          transition={{ duration: 1.6, ease: EASE }}
          className="rounded-t-xl border border-b-0 border-line bg-surface px-6 pt-6 pb-8 [mask-image:linear-gradient(#000_calc(100%-10px),transparent)]"
        >
          <div className="flex items-center justify-between border-b border-dashed border-line pb-4">
            <CaliberLogo size={18} />
            <span className="text-[12px] text-ink-muted">Michigan · first year</span>
          </div>
          <ul className="mt-4 flex flex-col gap-2.5">
            {RECEIPT.map(([l, v]) => (
              <li key={l} className="flex justify-between text-[14px]">
                <span className="text-ink-2">{l}</span>
                <span className="num text-ink">{v < 0 ? `− $${(-v).toLocaleString("en-US")}` : `$${v.toLocaleString("en-US")}`}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 border-t border-dashed border-line pt-4">
            <p className="text-[12px] text-ink-muted">What you would pay</p>
            <p className="num mt-1 text-[36px] leading-10 font-medium tracking-[-0.02em] text-ink">
              {inView || reduced ? <CountUp from={76500} to={total} format={(n) => `$${Math.round(n).toLocaleString("en-US")}`} /> : "$76,500"}
            </p>
          </div>
        </motion.div>
      </div>
    </Frame>
  );
}

const FEATURES = [
  { n: "01", title: "Compare colleges side by side", line: "Admit rate, real cost after aid and your fit, on one screen.", mock: <CompareMock /> },
  { n: "02", title: "Essay feedback you can use", line: "Cal points to the exact sentence and says what to do with it.", mock: <EssayMock /> },
  { n: "03", title: "Mock tests that feel real", line: "The same test window and calculator you will see on test day.", mock: <BluebookMock /> },
  { n: "04", title: "See what college will really cost", line: "Sticker price, grants, scholarships, and what is left.", mock: <ReceiptMock /> },
];
export function FeatureRows() {
  return (
    <section id="features" className="scroll-mt-16 pb-24 md:pb-40">
      <div className={cn(WRAP, "flex flex-col gap-20 md:gap-32")}>
        {FEATURES.map((f, i) => (
          <div key={f.n} className={cn("grid items-center gap-8 lg:gap-24", i % 2 === 1 ? "lg:grid-cols-[1fr_1.55fr]" : "lg:grid-cols-[1.55fr_1fr]")}>
            <Reveal className={cn(i % 2 === 1 && "lg:order-2")}>{f.mock}</Reveal>
            <Reveal delay={0.08} className={cn("max-w-[400px]", i % 2 === 1 && "lg:order-1")}>
              <p className="num text-l-num text-ink-faint">{f.n}</p>
              <h3 className="mt-3 text-l-h3-sm text-ink md:text-l-h3">{f.title}</h3>
              <p className="mt-3 text-[17px] leading-[26px] text-ink-muted">{f.line}</p>
            </Reveal>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- Numbers ---------- */
export function NumbersBand({ numbers }: { numbers: { value: number; suffix: string; label: string }[] }) {
  if (!numbers.length) return null;
  return (
    <section className="bg-surface-2 py-20 md:py-28">
      <div className={cn("mx-auto grid gap-10 px-5 text-center md:px-10", numbers.length >= 3 ? "max-w-[1000px] md:grid-cols-3" : "max-w-[640px] md:grid-cols-2")}>
        {numbers.map((n) => (
          <Reveal key={n.label}>
            <p className="num text-[44px] leading-[48px] font-medium tracking-[-0.03em] text-ink md:text-[56px] md:leading-[60px]">
              <CountUp to={n.value} />
              {n.suffix}
            </p>
            <p className="mt-2 text-[16px] text-ink-muted">{n.label}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ---------- Bento ---------- */
function Bento({ title, line, className, children, delay = 0 }: { title: string; line: string; className?: string; children: React.ReactNode; delay?: number }) {
  return (
    <Reveal delay={delay} className={cn("flex flex-col rounded-[24px] bg-surface-2 p-2.5", className)}>
      <div className="relative h-[220px] overflow-hidden rounded-2xl border border-line bg-surface">{children}</div>
      <div className="px-4 pt-4 pb-3">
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
    <div ref={ref} className="flex h-full flex-col justify-end gap-2.5 p-5">
      <p className="ml-auto max-w-[80%] rounded-2xl rounded-br-md bg-surface-2 px-3.5 py-2 text-[13px] text-ink">Which of my colleges give aid to internationals?</p>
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

const TOOL_ICON: Record<string, CaliberIconName> = { "/tools/gpa-converter": "gpa", "/tools/english-converter": "english", "/tools/round-checker": "rounds", "/tools/essay-grader": "essay" };
function ToolsDemo() {
  const ref = React.useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const b = useBeats(TOOLS.length, 2000, inView);
  return (
    <div ref={ref} className="flex h-full flex-col items-center justify-center gap-6">
      <div className="flex items-center gap-4">
        {TOOLS.map((t, i) => (
          <motion.span key={t.href} animate={{ scale: i === b ? 1.12 : 0.92, opacity: i === b ? 1 : 0.45, y: i === b ? -4 : 0 }} transition={{ duration: 0.4, ease: EASE }}>
            <ToolIcon name={TOOL_ICON[t.href] ?? "gpa"} size="md" />
          </motion.span>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.span key={b} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="rounded-full border border-line px-3.5 py-1.5 text-[13px] text-ink-2">
          {TOOLS[b]?.title}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

function DeadlinesDemo() {
  return (
    <div className="flex h-full flex-col justify-center gap-2.5 px-5">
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
          <span className={cn("rounded-md px-2 py-0.5 text-[12px] font-medium", i === 0 ? "bg-win-tint text-win-ink" : "bg-surface-2 text-ink-2")}>{left} days</span>
        </div>
      ))}
    </div>
  );
}

function BankDemo() {
  return (
    <div className="flex h-full flex-col justify-center px-5">
      <p className="text-[13px] font-medium text-ink">Algebra</p>
      {[
        ["Linear equations", 42, 159],
        ["Linear functions", 55, 225],
        ["Systems of equations", 30, 161],
      ].map(([t, a, n]) => (
        <div key={t as string} className="mt-3 flex items-center gap-3">
          <p className="flex-1 truncate text-[12px] text-ink-2">{t}</p>
          <span className="h-1 w-16 overflow-hidden rounded-full bg-line-subtle">
            <motion.span className="block h-full rounded-full bg-ink" initial={{ width: 0 }} whileInView={{ width: `${((a as number) / (n as number)) * 100}%` }} viewport={{ once: true }} transition={{ duration: 0.9, ease: EASE }} />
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
        <SectionHead title="And everything else." line="Small tools that save you hours." />
        <div className="mt-12 grid gap-4 md:mt-14 md:grid-cols-3">
          <Bento title="Ask Cal" line="Answers from your own list, essays and scores." className="md:col-span-2">
            <CalChatDemo />
          </Bento>
          <Bento title="Free tools" line="GPA, English tests, rounds and essays." delay={0.08}>
            <ToolsDemo />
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
            <Reveal key={p.name} delay={i * 0.08} className={cn("flex flex-col rounded-[24px] border bg-surface p-8", p.primary ? "border-ink" : "border-line", p.primary && "max-lg:order-first")}>
              <p className="text-[20px] leading-7 font-medium text-ink">{p.name}</p>
              <p className="mt-1 text-[14px] text-ink-muted">{p.line}</p>
              <p className="mt-6 flex items-baseline gap-1.5">
                <span className="num text-[44px] leading-[48px] font-medium tracking-[-0.03em] text-ink">{p.price}</span>
                {p.per ? <span className="text-[15px] text-ink-muted">{p.per}</span> : null}
              </p>
              <Button asChild size="lg" variant={p.primary ? "default" : "secondary"} shape="round" className="mt-6 w-full">
                <Link href={p.cta[1]!}>{p.cta[0]}</Link>
              </Button>
              <ul className="mt-7 flex flex-col gap-3">
                {p.features.map((f) => (
                  <li key={f} className="flex items-center gap-2.5 text-[15px] text-ink-2">
                    <Check className="size-4 shrink-0 text-ink" />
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
                <button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : k)} className="flex w-full items-center justify-between gap-6 py-5 text-left text-[18px] leading-7 font-medium text-ink md:py-6">
                  {q}
                  <svg viewBox="0 0 20 20" className={cn("size-5 shrink-0 text-ink-muted transition-transform duration-200", on && "rotate-45")} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                    <path d="M10 4v12M4 10h12" />
                  </svg>
                </button>
                <AnimatePresence initial={false}>
                  {on ? (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: EASE }} className="overflow-hidden">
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
              <Link href="/sign-in?start=1">Start free</Link>
            </Button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- Footer ---------- */
export function LandingFooter() {
  const cols: [string, [string, string][]][] = [
    ["Product", [["Colleges", "/colleges/explore"], ["SAT", "/sat-prep"], ["Essays", "/tools/essay-grader"], ["Pricing", "/#pricing"]]],
    ["Free tools", TOOLS.map((t) => [t.title, t.href] as [string, string])],
    ["Company", [["Contact", "mailto:hello@caliberadmissions.com"], ["Terms", "/terms"], ["Privacy", "/privacy"]]],
  ];
  return (
    <footer className="border-t border-line pt-14 pb-10 md:pt-16">
      <div className={WRAP}>
        <div className="flex flex-col gap-10 lg:flex-row lg:justify-between">
          <div>
            <CaliberLogo size={26} />
            <p className="mt-3 max-w-[260px] text-[15px] text-ink-muted">Your path to a US college, in one place.</p>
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
        <p className="mt-14 border-t border-line-subtle pt-6 text-[13px] text-ink-muted">© 2026 Caliber. Not affiliated with College Board or any college.</p>
      </div>
    </footer>
  );
}
