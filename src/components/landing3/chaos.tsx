"use client";
/* "Chaos to order" (PLAN-v3 item 44b, after CollegeVine): six loose scraps of an application,
   a spreadsheet, a sticky note, an email, a PDF, a notes app and a browser tab, settle into
   one Caliber home screen as the reader scrolls. Reduced motion shows the finished screen. */
import * as React from "react";
import { easeInOut, motion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { CaliberLogo } from "@/components/ui/logo";
import { Check } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "./motion";

const CARD_W = 256;
const CARD_H = 176;
const TOP = 72;

type Spot = { x: number; y: number; r?: number; s?: number };
type Layout = { w: number; h: number; frame: { x: number; y: number; w: number; h: number }; slots: Spot[]; mess: Spot[] };

/* laptop: a 3 × 2 home screen; phone: 2 × 3, cards drawn smaller */
const DESK: Layout = {
  w: 1000,
  h: 530,
  frame: { x: 84, y: 30, w: 832, h: 480 },
  slots: [0, 1, 2, 3, 4, 5].map((i) => ({ x: 104 + (i % 3) * 272, y: 118 + Math.floor(i / 3) * 196 })),
  mess: [
    { x: 10, y: 20, r: -8 },
    { x: 720, y: 6, r: 7 },
    { x: 380, y: 64, r: -3 },
    { x: 70, y: 300, r: 5 },
    { x: 724, y: 296, r: -6 },
    { x: 400, y: 338, r: 3 },
  ],
};
const PHONE_S = 0.62;
const PHONE: Layout = {
  w: 360,
  h: 490,
  frame: { x: 6, y: 16, w: 348, h: 460 },
  slots: [0, 1, 2, 3, 4, 5].map((i) => ({ x: 18 + (i % 2) * 166, y: 80 + Math.floor(i / 2) * 124, s: PHONE_S })),
  mess: [
    { x: -14, y: 24, r: -9, s: 0.7 },
    { x: 150, y: 0, r: 8, s: 0.7 },
    { x: 30, y: 160, r: 4, s: 0.7 },
    { x: 172, y: 196, r: -6, s: 0.7 },
    { x: -10, y: 330, r: 6, s: 0.7 },
    { x: 160, y: 350, r: -4, s: 0.7 },
  ],
};

export function ChaosToOrder() {
  const wrap = React.useRef<HTMLDivElement>(null);
  const story = React.useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [phone, setPhone] = React.useState(false);
  const [scale, setScale] = React.useState(1);
  React.useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const fit = () => {
      const w = el.clientWidth;
      const isPhone = w < 720;
      const L = isPhone ? PHONE : DESK;
      setPhone(isPhone);
      const byH = (window.innerHeight - TOP - (isPhone ? 150 : 190)) / L.h;
      setScale(Math.max(0.5, Math.min(1, w / L.w, byH)));
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    window.addEventListener("resize", fit);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, []);

  const { scrollYProgress } = useScroll({ target: story, offset: [`start ${TOP}px`, "end end"] });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.6, restDelta: 0.0005 });
  const done = useSpring(1);
  const progress = reduced ? done : smooth;
  const L = phone ? PHONE : DESK;

  const lineA = useTransform(progress, [0.45, 0.51], [1, 0]);
  const lineB = useTransform(progress, [0.5, 0.56], [0, 1]);
  const lineAy = useTransform(progress, [0.45, 0.51], [0, -12]);
  const lineBy = useTransform(progress, [0.5, 0.56], [12, 0]);
  const frameO = useTransform(progress, [0.32, 0.6], [0, 1]);
  const frameS = useTransform(progress, [0.32, 0.6], [0.96, 1]);

  return (
    <section aria-labelledby="chaos-title" className="relative">
      <div ref={story} className={cn(!reduced && "h-[230svh]")}>
        <div className={cn("flex flex-col items-center px-5", !reduced ? "sticky top-[72px] h-[calc(100svh-72px)] justify-center" : "py-16 md:py-24")}>
          <h2 id="chaos-title" className="relative grid text-center text-l-h2-sm text-ink md:text-l-h2">
            <span className="sr-only">Your plan is in six different places. Caliber puts it in one.</span>
            {reduced ? (
              <span aria-hidden="true">Caliber puts your plan in one place.</span>
            ) : (
              <>
                <motion.span aria-hidden="true" className="col-start-1 row-start-1" style={{ opacity: lineA, y: lineAy }}>
                  Your plan is in six places.
                </motion.span>
                <motion.span aria-hidden="true" className="col-start-1 row-start-1" style={{ opacity: lineB, y: lineBy }}>
                  Caliber puts it in <span className="text-brand-deep">one</span>.
                </motion.span>
              </>
            )}
          </h2>
          <div ref={wrap} className="mt-8 w-full max-w-[1000px] md:mt-10">
            <div className="relative mx-auto" style={{ width: L.w * scale, height: L.h * scale }}>
              <div className="absolute top-0 left-0 origin-top-left" style={{ width: L.w, height: L.h, transform: `scale(${scale})` }} aria-hidden="true">
                <motion.div className="absolute rounded-[28px] border border-line bg-surface-2 shadow-float" style={{ left: L.frame.x, top: L.frame.y, width: L.frame.w, height: L.frame.h, opacity: frameO, scale: frameS }}>
                  <div className="flex h-[64px] items-center justify-between px-6">
                    <CaliberLogo size={20} />
                    <span className="text-[14px] text-ink-muted">Your plan</span>
                  </div>
                </motion.div>
                {SCRAPS.map((s, i) => (
                  <Scrap key={s.id} i={i} L={L} progress={progress}>
                    {s}
                  </Scrap>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Scrap({ i, L, progress, children: s }: { i: number; L: Layout; progress: MotionValue<number>; children: (typeof SCRAPS)[number] }) {
  const a = 0.2 + i * 0.035;
  const b = a + 0.38;
  const m = L.mess[i]!;
  const t = L.slots[i]!;
  const opt = { ease: easeInOut, clamp: true };
  const x = useTransform(progress, [a, b], [m.x, t.x], opt);
  const y = useTransform(progress, [a, b], [m.y, t.y], opt);
  const rotate = useTransform(progress, [a, b], [m.r ?? 0, 0], opt);
  const scale = useTransform(progress, [a, b], [m.s ?? 1, t.s ?? 1], opt);
  const mid = (a + b) / 2;
  const messy = useTransform(progress, [mid - 0.06, mid + 0.04], [1, 0]);
  const neat = useTransform(progress, [mid - 0.04, mid + 0.06], [0, 1]);
  return (
    <motion.div className="absolute top-0 left-0 origin-top-left" style={{ x, y, rotate, scale, width: CARD_W, height: CARD_H, zIndex: 10 + i }}>
      <motion.div className="absolute inset-0" style={{ opacity: messy }}>
        {s.mess}
      </motion.div>
      <motion.div className="absolute inset-0 rounded-2xl border border-line bg-surface p-5" style={{ opacity: neat }}>
        <p className="text-[13px] leading-4 font-medium text-ink-muted">{s.label}</p>
        <div className="mt-3">{s.neat}</div>
      </motion.div>
    </motion.div>
  );
}

/* ---------- the six scraps ---------- */
const CHIP = { Reach: "bg-[#fef3f2] text-[#b42318]", Target: "bg-[#fff8e6] text-[#8a5a00]", Likely: "bg-[#eefaf2] text-[#1e6b3a]" } as const;
const Hand = ({ children, className }: { children: React.ReactNode; className?: string }) => <p className={cn("font-medium tracking-[-0.01em] italic", className)}>{children}</p>;
const Line = ({ w, className }: { w: string; className?: string }) => <span className={cn("block h-2 rounded-full bg-line", className)} style={{ width: w }} />;

const SCRAPS = [
  {
    id: "sheet",
    label: "Colleges",
    mess: (
      <div className="h-full overflow-hidden rounded-md border border-line bg-surface shadow-md">
        <div className="flex h-8 items-center gap-2 border-b border-line bg-[#eef3ee] px-3 text-[12px] text-ink-2">
          <span className="size-3 rounded-sm bg-[#2f7d4f]" />
          colleges_FINAL_v3.xlsx
        </div>
        <div className="grid grid-cols-3 text-[12px] text-ink-2">
          {["Mich?", "NYU $$$", "?", "Purdue", "ask aid", "Rice??", "safety??", "", "deadline", "Toronto", "1300?", ""].map((c, k) => (
            <span key={k} className={cn("h-[34px] truncate border-r border-b border-line-subtle px-2 leading-[34px]", (k === 1 || k === 5) && "bg-[#fff3b0]")}>
              {c}
            </span>
          ))}
        </div>
      </div>
    ),
    neat: (
      <ul className="flex flex-col gap-2.5">
        {(
          [
            ["Michigan", "Target"],
            ["Purdue", "Likely"],
            ["NYU", "Reach"],
          ] as const
        ).map(([n, k]) => (
          <li key={n} className="flex items-center justify-between text-[15px] text-ink">
            {n}
            <span className={cn("rounded-md px-2 py-0.5 text-[12px] font-medium", CHIP[k])}>{k}</span>
          </li>
        ))}
      </ul>
    ),
  },
  {
    id: "sticky",
    label: "Essays",
    mess: (
      <div className="h-full bg-[#fff1a8] p-5 shadow-md">
        <Hand className="text-[19px] leading-7 text-[#5c4a00]">essay idea: grandma&apos;s bread stall??</Hand>
        <Hand className="mt-3 text-[15px] text-[#7a6610]">750 words max? or 650</Hand>
      </div>
    ),
    neat: (
      <div>
        <p className="text-[16px] font-medium text-ink">Personal statement</p>
        <p className="mt-0.5 text-[13px] text-ink-muted">Draft 3 · 612 words</p>
        <span className="mt-4 block h-1.5 overflow-hidden rounded-full bg-line-subtle">
          <span className="block h-full w-[84%] rounded-full bg-brand" />
        </span>
        <p className="mt-2 text-[12px] text-ink-muted">Score 84 of 100</p>
      </div>
    ),
  },
  {
    id: "email",
    label: "Deadlines",
    mess: (
      <div className="h-full rounded-lg border border-line bg-surface p-4 shadow-md">
        <p className="text-[14px] font-medium text-ink">Re: Re: Fwd: deadlines??</p>
        <p className="mt-0.5 text-[12px] text-ink-muted">Counselor · 3 unread</p>
        <div className="mt-4 flex flex-col gap-2.5">
          <Line w="92%" />
          <Line w="80%" />
          <Line w="64%" />
          <Line w="72%" />
        </div>
      </div>
    ),
    neat: (
      <div>
        <p className="text-[15px] text-ink">Michigan · Early action</p>
        <div className="mt-2 flex items-end justify-between">
          <p className="num text-[34px] leading-[38px] font-medium tracking-[-0.03em] text-ink">Nov 1</p>
          <span className="rounded-md bg-win-tint px-2 py-0.5 text-[12px] font-medium text-win-ink">12 days</span>
        </div>
      </div>
    ),
  },
  {
    id: "pdf",
    label: "Cost",
    mess: (
      <div className="h-full rounded-md border border-line bg-surface p-4 shadow-md">
        <div className="flex items-center gap-2.5">
          <span className="grid h-9 w-8 place-items-center rounded bg-[#fef3f2] text-[10px] font-semibold text-[#b42318]">PDF</span>
          <div>
            <p className="text-[13px] font-medium text-ink">CSS_Profile_guide.pdf</p>
            <p className="text-[11px] text-ink-muted">41 pages</p>
          </div>
        </div>
        <div className="mt-4 flex flex-col gap-2.5">
          <Line w="96%" />
          <Line w="88%" />
          <Line w="58%" />
        </div>
      </div>
    ),
    neat: (
      <div>
        <p className="text-[15px] text-ink">Michigan, first year</p>
        <p className="num mt-2 text-[34px] leading-[38px] font-medium tracking-[-0.03em] text-ink">$31,000</p>
        <p className="mt-1 text-[13px] text-ink-muted">after grants and aid</p>
      </div>
    ),
  },
  {
    id: "notes",
    label: "SAT",
    mess: (
      <div className="h-full rounded-xl border border-line bg-[#fbfaf6] p-4 shadow-md">
        <p className="text-[12px] font-medium text-[#b7791f]">Notes</p>
        <Hand className="mt-2 text-[18px] text-ink">SAT: 1290 → 1450???</Hand>
        <Hand className="mt-1.5 text-[15px] text-ink-muted line-through">practice test sat</Hand>
        <Hand className="mt-1 text-[15px] text-ink-muted">redo math mod 2</Hand>
      </div>
    ),
    neat: (
      <div>
        <p className="text-[15px] text-ink">Practice test 2</p>
        <p className="num mt-2 text-[34px] leading-[38px] font-medium tracking-[-0.03em] text-ink">1450</p>
        <p className="mt-1 text-[13px] text-ink-muted">
          <span className="font-medium text-win-ink">+90</span> since your last test
        </p>
      </div>
    ),
  },
  {
    id: "tab",
    label: "Checklist",
    mess: (
      <div className="h-full overflow-hidden rounded-lg border border-line bg-surface shadow-md">
        <div className="flex h-9 items-center gap-1.5 bg-surface-3 px-3">
          {["#e5675d", "#e9b43c", "#4fae6c"].map((c) => (
            <span key={c} className="size-2.5 rounded-full" style={{ background: c }} />
          ))}
          <span className="ml-2 truncate rounded-t-md bg-surface px-2.5 py-1 text-[11px] text-ink-2">Common App | Sign in</span>
        </div>
        <div className="flex flex-col gap-2.5 p-4">
          <Line w="70%" />
          <Line w="100%" className="h-7 rounded-md bg-line-subtle" />
          <Line w="100%" className="h-7 rounded-md bg-line-subtle" />
        </div>
      </div>
    ),
    neat: (
      <ul className="flex flex-col gap-2.5 text-[14px]">
        {[
          ["Build your list", true],
          ["Write your essay", true],
          ["Send your scores", false],
        ].map(([t, d]) => (
          <li key={t as string} className={cn("flex items-center gap-2.5", d ? "text-ink" : "text-ink-muted")}>
            <span className={cn("grid size-5 place-items-center rounded-full", d ? "bg-[#2f9e55] text-white" : "border border-line-strong")}>{d ? <Check className="size-3" /> : null}</span>
            {t}
          </li>
        ))}
      </ul>
    ),
  },
];
