"use client";
/* Landing sections 2 to 12 (spec 03). */
import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion, useAnimationFrame, useMotionValue, useReducedMotion, useScroll, useTransform, useInView, useMotionValueEvent } from "motion/react";
import { Button, ButtonArrow } from "@/components/ui/button";
import { Segmented, SNAPPY, GENTLE } from "@/components/ui/controls";
import { CountUp } from "@/components/ui/kit";
import { Cal } from "@/components/ui/cal";
import { CaliberLogo } from "@/components/ui/logo";
import { cn } from "@/lib/utils";
import { MARQUEE_1, MARQUEE_2, TOOLS } from "./data";
import { ToolGlyph } from "./tool-glyph";
import {
  BluebookMini,
  FocusMini,
  HomeScreenDesktop,
  HomeScreenPhone,
  MiniBank,
  MiniCollege,
  MiniEssay,
  MiniTracker,
  StoryDeadlines,
  StoryEssays,
  StoryList,
  StoryProfile,
  StorySat,
  WindowFrame,
} from "./previews";

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

function Kicker({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("text-kicker text-action", className)}>{children}</p>;
}

/** Enters once when 20% visible; content already in view on first paint is never hidden. */
function Reveal({ children, className, y = 24, delay = 0, amount = 0.2 }: { children: React.ReactNode; className?: string; y?: number; delay?: number; amount?: number }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount });
  const reduced = useReducedMotion();
  const [firstPaintVisible, setFirst] = React.useState<boolean | null>(null);
  React.useLayoutEffect(() => {
    const r = ref.current?.getBoundingClientRect();
    setFirst(!!r && r.top < window.innerHeight);
  }, []);
  const hidden = firstPaintVisible === false && !inView;
  return (
    <motion.div
      ref={ref}
      className={className}
      initial={false}
      animate={{ opacity: hidden ? 0 : 1, y: hidden && !reduced ? y : 0 }}
      transition={{ duration: reduced ? 0.12 : 0.6, ease: EASE_OUT, delay }}
    >
      {children}
    </motion.div>
  );
}

/* ---------- 2. Hero ---------- */
export function Hero() {
  const ref = React.useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();
  const rotateX = useTransform(scrollY, [0, 600], [8, 0]);
  const scale = useTransform(scrollY, [0, 600], [0.96, 1]);
  const y = useTransform(scrollY, [0, 600], [24, 0]);
  const yPhone = useTransform(scrollY, [0, 400], [16, 0]);
  const enter = (i: number) => ({
    initial: { opacity: 0, y: reduced ? 0 : 8 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduced ? 0.12 : 0.24, ease: EASE_OUT, delay: i },
  });
  return (
    <section ref={ref} className="relative overflow-x-clip pt-10 md:pt-24">
      <div className="mx-auto max-w-[1200px] px-5 md:px-10 md:text-center xl:px-0">
        <h1 className="mx-auto max-w-[880px] text-display-xl text-ink">
          <motion.span className="inline md:block" {...enter(0)}>
            Get into the right{" "}
          </motion.span>
          <motion.span className="inline md:block" {...enter(0.06)}>
            US college.
          </motion.span>
        </h1>
        <motion.p className="mt-4 max-w-[560px] text-body-lg text-ink-muted md:mx-auto md:mt-6" {...enter(0.08)}>
          Your colleges, deadlines, essays and SAT in one calm plan, built for students applying from outside the US.
        </motion.p>
        <motion.div className="mt-7 flex flex-col gap-3 md:mt-9 md:flex-row md:justify-center" {...enter(0.16)}>
          <Button asChild size="lg" shape="round" className="md:h-14 md:px-7 md:text-[16px]">
            <Link href="/sign-in?start=1">
              Start free
              <ButtonArrow />
            </Link>
          </Button>
          <Button asChild size="lg" variant="secondary" shape="round" className="md:h-14 md:px-7 md:text-[16px]">
            <a href="#how">See how it works</a>
          </Button>
        </motion.div>
        <motion.p className="mt-3 text-caption text-ink-muted md:mt-4" {...enter(0.16)}>
          Free to start. No card needed.
        </motion.p>
      </div>

      <div className="relative mt-10 md:mt-16">
        <svg viewBox="0 0 600 520" className="pointer-events-none absolute top-[120px] left-1/2 h-[520px] w-[420px] -translate-x-1/2 md:h-[760px] md:w-[1400px]" preserveAspectRatio="none" aria-hidden="true">
          <path
            fill="var(--tint-sage)"
            d="M140 40C260 -10 420 10 520 90S640 300 560 400 300 520 180 470 0 360 30 230 20 90 140 40Z"
            style={{ animation: reduced ? undefined : "blob 18s ease-in-out infinite alternate" }}
          />
        </svg>
        {/* desktop frame */}
        <div className="relative z-10 mx-auto hidden max-w-[1120px] px-10 [perspective:1600px] md:block xl:px-0">
          <motion.div
            style={reduced ? undefined : { rotateX, scale, y, transformOrigin: "top center" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.24 }}
          >
            <WindowFrame>
              <div className="relative h-[656px] overflow-hidden" aria-label="Caliber Home screen" role="img">
                <div className="origin-top-left scale-[0.875]">
                  <HomeScreenDesktop />
                </div>
              </div>
            </WindowFrame>
          </motion.div>
        </div>
        {/* phone frame */}
        <motion.div className="relative z-10 mx-5 md:hidden" style={reduced ? undefined : { y: yPhone }}>
          <div className="relative h-[560px] overflow-hidden rounded-xl bg-surface shadow-frame">
            <HomeScreenPhone />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-b from-transparent to-surface" />
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ---------- 3. College marquee ---------- */
function MarqueeRow({ names, dir, speed, paused }: { names: string[]; dir: 1 | -1; speed: number; paused: boolean }) {
  const x = useMotionValue(0);
  const track = React.useRef<HTMLDivElement>(null);
  const v = React.useRef(speed);
  useAnimationFrame((_, delta) => {
    const target = paused ? 0 : speed;
    v.current += (target - v.current) * Math.min(1, delta / 400);
    const w = (track.current?.scrollWidth ?? 0) / 2;
    if (!w) return;
    let nx = x.get() - (dir * v.current * delta) / 1000;
    if (nx <= -w) nx += w;
    if (nx > 0) nx -= w;
    x.set(nx);
  });
  return (
    <motion.div ref={track} style={{ x }} className="flex w-max gap-10 md:gap-16">
      {[...names, ...names].map((n, i) => (
        <span key={i} className="shrink-0 text-[20px] leading-[22px] font-semibold tracking-[-0.01em] whitespace-nowrap text-on-night md:text-[24px] md:leading-7" aria-hidden={i >= names.length}>
          {n}
        </span>
      ))}
    </motion.div>
  );
}

export function Marquee({ total }: { total: string }) {
  const [paused, setPaused] = React.useState(false);
  const reduced = useReducedMotion();
  return (
    <section className="relative -mt-24 bg-night pt-[136px] pb-10 md:-mt-40 md:pt-[200px] md:pb-14" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} aria-label="Colleges">
      <p className="text-center text-label text-on-night-muted md:text-body-sm md:font-medium">Plan for {total} US colleges</p>
      {reduced ? (
        <div className="mx-auto mt-8 grid max-w-[960px] grid-cols-3 gap-x-10 gap-y-6 px-5 text-center md:grid-cols-6">
          {[...MARQUEE_1.slice(0, 6), ...MARQUEE_2.slice(0, 6)].map((n) => (
            <span key={n} className="text-[20px] font-semibold text-on-night">
              {n}
            </span>
          ))}
        </div>
      ) : (
        <div className="mt-8 flex flex-col gap-8 overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_48px,#000_calc(100%-48px),transparent)] md:[mask-image:linear-gradient(to_right,transparent,#000_160px,#000_calc(100%-160px),transparent)]">
          <MarqueeRow names={MARQUEE_1} dir={1} speed={40} paused={paused} />
          <div className="hidden md:block">
            <MarqueeRow names={MARQUEE_2} dir={-1} speed={40} paused={paused} />
          </div>
        </div>
      )}
    </section>
  );
}

/* ---------- 4. Scroll story ---------- */
const STEPS = [
  { t: "Tell us where you stand", b: "Grades, scores, activities and budget. Five minutes, once.", tint: "var(--tint-stone)" },
  { t: "Get a balanced list", b: "Reach, target and likely colleges that admit international students and fit your budget.", tint: "var(--tint-sage)" },
  { t: "See every deadline coming", b: "Every round, form and score report on one calendar, with what's left to do.", tint: "var(--tint-sand)" },
  { t: "Raise your SAT score", b: "Short focused practice on your weakest skills, and full tests that feel like test day.", tint: "var(--tint-mist)" },
  { t: "Write essays that sound like you", b: "Clear feedback on each draft, ranked by what matters most.", tint: "var(--tint-blush)" },
];

function StoryState({ i, compact }: { i: number; compact?: boolean }) {
  switch (i) {
    case 0:
      return <StoryProfile compact={compact} />;
    case 1:
      return <StoryList compact={compact} />;
    case 2:
      return <StoryDeadlines compact={compact} />;
    case 3:
      return <StorySat />;
    default:
      return <StoryEssays compact={compact} />;
  }
}

function MorphCard({ i, compact }: { i: number; compact?: boolean }) {
  return (
    <motion.div layout transition={GENTLE} className={cn("overflow-hidden rounded-lg border border-[rgba(20,20,20,0.06)] bg-surface shadow-sm", compact ? "w-[calc(100%-32px)] max-w-[318px]" : "w-[520px]")}>
      {/* mode="wait": old state fades out, then the card resizes (layout) and the new state fades in.
          popLayout left the old state stuck on screen when scrolling quickly. */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={i} layout="position" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0, transition: { duration: 0.18, ease: EASE_OUT } }} exit={{ opacity: 0, y: -4, transition: { duration: 0.1 } }}>
          <StoryState i={i} compact={compact} />
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}

export function ScrollStory() {
  const wrap = React.useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: wrap, offset: ["start start", "end end"] });
  const [i, setI] = React.useState(0);
  useMotionValueEvent(scrollYProgress, "change", (p) => setI(Math.max(0, Math.min(4, Math.floor(p * 5)))));

  return (
    <section id="how" className="scroll-mt-20 pt-20 md:pt-32">
      <div className="mx-auto max-w-[1200px] px-5 text-left md:px-10 md:text-center xl:px-0">
        <Kicker>How it works</Kicker>
        <h2 className="mt-3 max-w-[760px] text-display text-ink md:mx-auto">One plan from first list to final submit.</h2>
      </div>

      {reduced ? (
        <div className="mx-auto mt-12 flex max-w-[1200px] flex-col gap-16 px-5 md:px-10 xl:px-0">
          {STEPS.map((s, k) => (
            <div key={s.t} className="grid items-center gap-8 lg:grid-cols-[440px_1fr] lg:gap-20">
              <div>
                <p className="num text-caption font-semibold text-action">0{k + 1}</p>
                <h3 className="mt-2 text-h2 text-ink">{s.t}</h3>
                <p className="mt-2.5 max-w-[380px] text-body text-ink-muted">{s.b}</p>
              </div>
              <div className="grid place-items-center rounded-xl py-10" style={{ background: s.tint }}>
                <MorphCard i={k} compact />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div ref={wrap} className="relative mt-10 h-[500vh] md:mt-20">
          {/* desktop */}
          <div className="sticky top-0 hidden h-screen items-center lg:flex">
            <div className="mx-auto flex w-full max-w-[1200px] items-center gap-20 px-10 xl:px-0">
              <ol className="relative w-[440px] shrink-0 space-y-10">
                <span className="absolute top-0 bottom-0 -left-6 w-px bg-line" aria-hidden="true" />
                {STEPS.map((s, k) => (
                  <li key={s.t} className="relative transition-opacity duration-(--dur-slow)" style={{ opacity: k === i ? 1 : 0.28 }} aria-current={k === i ? "step" : undefined}>
                    {k === i ? <motion.span layoutId="story-bar" transition={SNAPPY} className="absolute top-0 bottom-0 -left-6 w-0.5 -translate-x-[0.5px] bg-action" /> : null}
                    <p className="num text-caption font-semibold text-action">0{k + 1}</p>
                    <h3 className="mt-2 text-h2 text-ink">{s.t}</h3>
                    <p className="mt-2.5 max-w-[380px] text-body text-ink-muted">{s.b}</p>
                  </li>
                ))}
              </ol>
              <div className="grid h-[560px] w-[680px] shrink-0 place-items-center rounded-xl transition-[background-color] duration-400" style={{ background: STEPS[i]!.tint }}>
                <MorphCard i={i} />
              </div>
            </div>
          </div>
          {/* phone and tablet */}
          <div className="sticky top-14 flex h-[calc(100vh-56px)] flex-col px-5 pt-4 lg:hidden">
            <div className="h-[132px]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }}>
                  <p className="num text-caption font-semibold text-action">0{i + 1}</p>
                  <h3 className="mt-1.5 text-h2 text-ink">{STEPS[i]!.t}</h3>
                  <p className="mt-1.5 text-body text-ink-muted">{STEPS[i]!.b}</p>
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="mt-2 flex gap-1.5" aria-hidden="true">
              {STEPS.map((s, k) => (
                <span key={s.t} className={cn("size-1.5 rounded-full transition-colors", k === i ? "bg-action" : "bg-line-strong")} />
              ))}
            </div>
            <div className="mt-4 grid h-[440px] max-h-[calc(100vh-56px-200px)] min-h-[360px] place-items-center overflow-hidden rounded-xl transition-[background-color] duration-400" style={{ background: STEPS[i]!.tint }}>
              <MorphCard i={i} compact />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

/* ---------- 5. Feature rows ---------- */
const FEATURES = [
  {
    id: "colleges",
    kicker: "Colleges",
    title: "Know your real chances.",
    body: "Every college page shows what international students actually face: aid, test policy, and how many get in.",
    bullets: ["Admit rates for international applicants", "Real cost after aid, for your budget", "Test-optional rules, explained per college"],
    link: ["Explore colleges", "/sign-in?next=/colleges"],
    tint: "bg-tint-sage",
    ui: <MiniCollege />,
  },
  {
    id: "applications",
    kicker: "Applications",
    title: "Every deadline, one calendar.",
    body: "Rounds, forms, letters and score reports in one place, with what's left for each.",
    bullets: ["Countdown to your next deadline", "Checklist per college", "Reminders before every date"],
    link: ["See the tracker", "/sign-in?next=/applications"],
    tint: "bg-tint-sand",
    ui: <MiniTracker />,
  },
  {
    id: "sat",
    kicker: "SAT",
    title: "Practice that finds your gaps.",
    body: "Short focused sets on the skills you miss most, and full tests that feel like test day.",
    bullets: ["Adaptive full-length practice tests", "20-question drills on your weakest skills", "Step-by-step explanations for every question"],
    link: ["Start practicing", "/sat-prep"],
    tint: "bg-tint-mist",
    ui: <MiniBank />,
  },
  {
    id: "essays",
    kicker: "Essays",
    title: "Feedback that tells you what to fix.",
    body: "Each draft gets a score and a short list of fixes, worst first.",
    bullets: ["Ranked fixes with a suggested rewrite", "Word count and prompt check", "Your voice stays yours"],
    link: ["Try the essay grader", "/tools/essay-grader"],
    tint: "bg-tint-blush",
    ui: <MiniEssay />,
  },
];

function Check16() {
  return (
    <svg viewBox="0 0 16 16" className="mt-1 size-4 shrink-0 text-ink" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m3.5 8.25 3 3 6-6.5" />
    </svg>
  );
}

export function FeatureRows() {
  return (
    <section className="py-20 md:py-32">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-20 px-5 md:gap-32 md:px-10 xl:px-0">
        {FEATURES.map((f, k) => (
          <div id={f.id} key={f.id} className={cn("grid scroll-mt-20 items-center gap-8 lg:justify-between lg:gap-[120px]", k % 2 === 1 ? "lg:grid-cols-[640px_440px]" : "lg:grid-cols-[440px_640px]")}>
            <div className={cn(k % 2 === 1 && "lg:order-2")}>
              <Kicker>{f.kicker}</Kicker>
              <h3 className="mt-3 text-[34px] leading-10 font-semibold tracking-[-0.03em] text-ink md:text-[44px] md:leading-12">{f.title}</h3>
              <p className="mt-5 text-body-lg text-ink-muted">{f.body}</p>
              <ul className="mt-6 flex flex-col gap-3">
                {f.bullets.map((b) => (
                  <li key={b} className="flex gap-2.5 text-body text-ink-2">
                    <Check16 />
                    {b}
                  </li>
                ))}
              </ul>
              <Link href={f.link[1]!} className="group/l mt-7 inline-flex items-center gap-1.5 text-body-sm font-medium text-action">
                {f.link[0]}
                <span className="transition-transform duration-(--dur-base) group-hover/l:translate-x-0.5">→</span>
              </Link>
            </div>
            <Reveal className={cn("rounded-xl p-5 md:min-h-[480px] md:p-10 lg:grid lg:place-items-center", f.tint, k % 2 === 1 && "lg:order-1")}>
              <div className="w-full">{f.ui}</div>
            </Reveal>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- 6. Practice showcase ---------- */
export function PracticeShowcase() {
  const [mode, setMode] = React.useState<"full" | "focus">("full");
  return (
    <section className="border-y border-line-subtle bg-surface py-20 md:py-32">
      <div className="mx-auto max-w-[1200px] px-5 md:px-10 md:text-center xl:px-0">
        <Kicker>Practice</Kicker>
        <h2 className="mt-3 text-display text-ink">Feels like test day.</h2>
        <p className="mt-5 max-w-[560px] text-body-lg text-ink-muted md:mx-auto">
          Full tests in an exam window that matches the real digital SAT. Short sets in a calmer player that keeps your notes and tools close.
        </p>
        <div className="mt-10 flex md:mt-16 md:justify-center">
          <Segmented
            label="Practice mode"
            value={mode}
            onChange={setMode}
            className="w-full md:w-auto"
            options={[
              { value: "full", label: "Full test" },
              { value: "focus", label: "Focus practice" },
            ]}
          />
        </div>
        <div className="mx-auto mt-6 max-w-[1120px]">
          <WindowFrame url={mode === "full" ? "caliber.app/sat/test" : "caliber.app/sat/focus"}>
            <div className="relative h-[600px] overflow-hidden md:h-[596px]">
              <AnimatePresence initial={false}>
                <motion.div key={mode} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.24 }}>
                  <div className="h-full w-[1120px] origin-top-left max-md:scale-[0.3125] max-md:h-[1907px]">{mode === "full" ? <BluebookMini /> : <FocusMini />}</div>
                </motion.div>
              </AnimatePresence>
            </div>
          </WindowFrame>
        </div>
      </div>
    </section>
  );
}

/* ---------- 7. Numbers band ---------- */
export function NumbersBand({ numbers }: { numbers: { value: number; suffix: string; label: string }[] }) {
  if (!numbers.length) return null;
  return (
    <section className="py-16 md:py-24">
      {/* Columns keep the width of a 4-up band, so two or three numbers sit centred instead of stretching. */}
      <div
        className={cn(
          "mx-auto grid grid-cols-2 px-5 md:px-10 xl:px-0",
          numbers.length === 4 ? "max-w-[1200px] md:grid-cols-4" : numbers.length === 3 ? "max-w-[900px] md:grid-cols-3" : "max-w-[600px] md:grid-cols-2",
        )}
      >
        {numbers.map((n, k) => (
          <div key={n.label} className={cn("border-line px-4 py-6 md:px-8 md:py-0", k > 0 && "md:border-l", k % 2 === 1 && "max-md:border-l", k >= 2 && "max-md:border-t", numbers.length === 3 && k === 2 && "max-md:col-span-2")}>
            <p className="num text-num-l text-ink md:text-num-xl">
              <CountUp to={n.value} />
              {n.suffix}
            </p>
            <p className="mt-2 text-body-sm text-ink-muted">{n.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- 8. Free tools ---------- */
export function FreeTools() {
  return (
    <section className="pt-10 pb-12 md:pt-16 md:pb-8">
      <div className="mx-auto max-w-[1200px] md:px-10 xl:px-0">
        <div className="px-5 md:px-0">
          <Kicker>Free tools</Kicker>
          <h2 className="mt-3 text-[34px] leading-10 font-semibold tracking-[-0.03em] text-ink md:text-[44px] md:leading-12">Useful before you sign up.</h2>
        </div>
        <div className="no-scrollbar mt-10 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 md:mt-16 md:grid md:grid-cols-2 md:gap-4 md:overflow-visible md:px-0 lg:grid-cols-4">
          {TOOLS.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              className="group/t flex h-[200px] w-[280px] shrink-0 snap-start flex-col rounded-lg border border-line bg-surface p-6 transition-[transform,box-shadow,border-color] duration-(--dur-base) ease-standard hover:-translate-y-0.5 hover:border-line-strong hover:shadow-sm md:h-[220px] md:w-auto"
            >
              <span className="grid size-12 place-items-center rounded-md bg-action-tint text-ink">
                <ToolGlyph href={t.href} size={24} />
              </span>
              <span className="mt-5 text-h3 text-ink">{t.title}</span>
              <span className="mt-2 line-clamp-2 text-body-sm text-ink-muted">{t.line}</span>
              <span className="mt-auto inline-flex items-center gap-1 text-body-sm font-medium text-action">
                Open
                <span className="transition-transform duration-(--dur-base) group-hover/t:translate-x-0.5">→</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- 9. Pricing ---------- */
export function Pricing() {
  const [cycle, setCycle] = React.useState<"m" | "y">("m");
  const plans = [
    {
      name: "Free",
      price: "$0",
      per: "",
      line: "For getting started",
      cta: ["Start free", "/sign-in?start=1"],
      primary: false,
      features: ["College search and pages", "Deadline calendar", "10 practice questions a day", "1 essay review a month", "All free tools"],
    },
    {
      name: "Plus",
      price: cycle === "m" ? "$14.99" : "$99",
      per: cycle === "m" ? "/ month" : "/ year",
      sub: cycle === "y" ? "$8.25 a month" : undefined,
      line: "Everything to apply",
      cta: ["Get Plus", "/sign-in?plan=plus"],
      primary: true,
      features: ["Everything in Free", "Unlimited practice and full tests", "Unlimited essay reviews", "Cal, your admissions assistant", "Fit scores for every college"],
    },
    {
      name: "Test-date pass",
      price: "$49",
      per: "/ once",
      line: "SAT only, until your test",
      cta: ["Get the pass", "/sign-in?plan=pass"],
      primary: false,
      features: ["All SAT practice and tests", "Explanations and drills", "Access until your test date", "No renewal"],
    },
  ];
  return (
    <section id="pricing" className="scroll-mt-20 py-20 md:py-32">
      <div className="mx-auto max-w-[1200px] px-5 md:px-10 md:text-center xl:px-0">
        <Kicker>Pricing</Kicker>
        <h2 className="mt-3 text-[34px] leading-10 font-semibold tracking-[-0.03em] text-ink md:text-[44px] md:leading-12">Start free. Upgrade when it counts.</h2>
        <div className="mt-8 flex md:justify-center">
          <Segmented
            label="Billing"
            value={cycle}
            onChange={setCycle}
            className="w-full md:w-auto"
            options={[
              { value: "m", label: "Monthly" },
              { value: "y", label: "Yearly (save 45%)" },
            ]}
          />
        </div>
        <div className="mt-10 flex flex-col gap-3 text-left md:mt-12 lg:flex-row lg:items-stretch lg:justify-center lg:gap-4">
          {plans.map((p) => (
            <div key={p.name} className={cn("relative rounded-xl border bg-surface p-8 lg:w-[368px]", p.primary ? "border-action max-lg:order-first" : "border-line")}>
              {p.primary ? (
                <span className="absolute top-8 right-8 inline-flex h-[22px] items-center rounded-sm bg-action-tint px-2 text-caption font-medium text-action">Most popular</span>
              ) : null}
              <p className="text-h3 text-ink">{p.name}</p>
              <p className="mt-4 flex items-baseline gap-1.5">
                <span className="num text-num-l text-ink">{p.price}</span>
                {p.per ? <span className="text-body text-ink-muted">{p.per}</span> : null}
              </p>
              <p className="h-4 text-caption text-ink-muted">{p.sub}</p>
              <p className="mt-2 text-body-sm text-ink-muted">{p.line}</p>
              <Button asChild size="lg" variant={p.primary ? "default" : "secondary"} className="mt-6 w-full">
                <Link href={p.cta[1]!}>{p.cta[0]}</Link>
              </Button>
              <ul className="mt-6 flex flex-col gap-3">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2.5 text-body text-ink-2">
                    <Check16 />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- 10. Questions ---------- */
const FAQ = [
  ["Is Caliber only for the SAT?", "No. The SAT is one part. Caliber covers your college list, deadlines, essays and costs too."],
  ["Do I need an SAT score?", "Many colleges are test-optional. Each college page shows its current policy for international applicants."],
  ["How are fit scores worked out?", "From your grades, scores and budget compared with each college's recent admits. They're a guide, not a promise."],
  ["Can my parents see my plan?", "Yes, if you invite them. They get a read-only link you can turn off."],
  ["Which countries' grades work?", "The GPA converter covers the most common grading systems. You can always enter a US GPA directly."],
  ["Can I cancel anytime?", "Yes. Plus stops at the end of the period you paid for."],
];

export function Questions() {
  const [open, setOpen] = React.useState<number | null>(null);
  return (
    <section className="py-16 md:py-24">
      <div className="mx-auto grid max-w-[1200px] gap-8 px-5 md:px-10 lg:grid-cols-[360px_720px] lg:justify-between xl:px-0">
        <div>
          <Kicker>Questions</Kicker>
          <h2 className="mt-3 text-h1 text-ink">What students ask.</h2>
        </div>
        <div>
          {FAQ.map(([q, a], k) => {
            const on = open === k;
            return (
              <div key={q} className="border-b border-line">
                <button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : k)} className="flex w-full items-center justify-between gap-6 py-6 text-left text-title text-ink">
                  {q}
                  <svg viewBox="0 0 20 20" className={cn("size-5 shrink-0 text-ink-muted transition-transform duration-(--dur-base)", on && "rotate-45")} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                    <path d="M10 4v12M4 10h12" />
                  </svg>
                </button>
                <AnimatePresence initial={false}>
                  {on ? (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={GENTLE} className="overflow-hidden">
                      <p className="max-w-[640px] pb-4 text-body text-ink-muted">{a}</p>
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

/* ---------- 11. Final call to action ---------- */
export function FinalCta() {
  const [look, setLook] = React.useState<{ x: number; y: number } | undefined>(undefined);
  return (
    <section className="on-night relative overflow-hidden bg-night py-20 text-center md:py-32">
      <div
        className="pointer-events-none absolute inset-0 [background-image:linear-gradient(var(--night-line)_1px,transparent_1px),linear-gradient(90deg,var(--night-line)_1px,transparent_1px)] [background-size:64px_64px] [mask-image:radial-gradient(circle_at_center,#000,transparent_60%)]"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-[1200px] px-5">
        <div className="flex justify-center">
          <Cal size={120} mood="wave" look={look} alive />
        </div>
        <h2 className="mt-6 text-display text-on-night">Start your plan tonight.</h2>
        <p className="mt-5 text-body-lg text-on-night-muted">Five minutes to your first college list.</p>
        <div className="mt-8 flex justify-center">
          <Button asChild variant="night" size="xl" onMouseEnter={() => setLook({ x: 0, y: -0.9 })} onMouseLeave={() => setLook(undefined)}>
            <Link href="/sign-in?start=1">
              Start free
              <ButtonArrow />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

/* ---------- 12. Footer ---------- */
export function LandingFooter() {
  const cols: [string, [string, string][]][] = [
    ["Product", [["Colleges", "/sign-in?next=/colleges"], ["Applications", "/sign-in?next=/applications"], ["SAT", "/sat-prep"], ["Essays", "/tools/essay-grader"], ["Cal", "/sign-in?next=/cal"], ["Pricing", "/#pricing"]]],
    ["Free tools", TOOLS.map((t) => [t.title, t.href] as [string, string])],
    ["Company", [["About", "/#how"], ["Contact", "mailto:hello@caliberadmissions.com"]]],
    ["Legal", [["Terms", "/terms"], ["Privacy", "/privacy"]]],
  ];
  return (
    <footer className="border-t border-line bg-paper pt-16 pb-10">
      <div className="mx-auto max-w-[1200px] px-5 md:px-10 xl:px-0">
        <div className="flex flex-col items-start gap-10 lg:flex-row lg:justify-between">
          <CaliberLogo size={28} />
          <div className="grid w-full grid-cols-2 gap-8 md:grid-cols-4 md:gap-0 lg:w-auto">
            {cols.map(([title, links]) => (
              <div key={title} className="md:w-40">
                <p className="text-label font-semibold text-ink">{title}</p>
                <ul className="mt-3 flex flex-col gap-3">
                  {links.map(([l, h]) => (
                    <li key={l}>
                      <Link href={h} className="text-body-sm text-ink-muted transition-colors hover:text-ink">
                        {l}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-12 border-t border-line-subtle pt-6">
          <p className="text-caption text-ink-muted">© 2026 Caliber. Not affiliated with College Board or any college.</p>
        </div>
      </div>
    </footer>
  );
}
