"use client";
/* "Chaos to order" (PLAN-v3 item 44b, after CollegeVine), told as a pinboard: a printed spreadsheet,
   a sticky note, an email, a PDF, a phone and a calendar page, pinned up and tied together with red
   string. As the reader scrolls the pins pop out, the string drops, and each scrap flips over like a
   card into one Caliber home screen. Reduced motion shows the finished screen. */
import * as React from "react";
import { easeInOut, motion, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { CaliberLogo } from "@/components/ui/logo";
import { Check } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "./motion";

const CARD_W = 256;
const CARD_H = 176;
const TOP = 72;
const BOARD = "#efe4d3";
const BOARD_EDGE = "#e3d2b8";
const STRING = "#c8372d";

type Spot = { x: number; y: number; r?: number; s?: number };
type Box = { x: number; y: number; w: number; h: number };
type Layout = { w: number; h: number; frame: Box; slots: Spot[]; mess: Spot[] };

/* where each scrap's paper sits inside its 256 × 176 card, so the scraps are not all the same box */
const FACE: Box[] = [
  { x: 0, y: 8, w: 256, h: 160 },
  { x: 36, y: 10, w: 184, h: 156 },
  { x: 6, y: 16, w: 244, h: 144 },
  { x: 30, y: 0, w: 196, h: 176 },
  { x: 72, y: 0, w: 112, h: 176 },
  { x: 24, y: 4, w: 208, h: 168 },
];
const PINS = ["var(--brand)", "#e5675d", "var(--ink)", "#e9b43c", "var(--brand)", "#4fae6c"];
const STRINGS: [number, number][] = [
  [0, 2],
  [2, 1],
  [0, 3],
  [3, 5],
  [5, 4],
  [2, 5],
];

/* laptop: a 3 × 2 home screen; phone: 2 × 3, cards drawn smaller */
const DESK: Layout = {
  w: 1000,
  h: 530,
  frame: { x: 84, y: 30, w: 832, h: 480 },
  slots: [0, 1, 2, 3, 4, 5].map((i) => ({ x: 104 + (i % 3) * 272, y: 118 + Math.floor(i / 3) * 196 })),
  mess: [
    { x: 116, y: 62, r: -5 },
    { x: 636, y: 52, r: 6 },
    { x: 382, y: 96, r: -2 },
    { x: 128, y: 298, r: 4 },
    { x: 646, y: 300, r: -5 },
    { x: 396, y: 316, r: 3 },
  ],
};
const PHONE_S = 0.62;
const PHONE: Layout = {
  w: 360,
  h: 490,
  frame: { x: 6, y: 16, w: 348, h: 460 },
  slots: [0, 1, 2, 3, 4, 5].map((i) => ({ x: 18 + (i % 2) * 166, y: 80 + Math.floor(i / 2) * 124, s: PHONE_S })),
  mess: [
    { x: 10, y: 44, r: -6, s: 0.68 },
    { x: 178, y: 34, r: 7, s: 0.68 },
    { x: 26, y: 178, r: 3, s: 0.68 },
    { x: 182, y: 196, r: -5, s: 0.68 },
    { x: 40, y: 318, r: 5, s: 0.68 },
    { x: 176, y: 330, r: -3, s: 0.68 },
  ],
};

/* a pin's place on the board: the top middle of the scrap's paper, turned with the scrap */
function pinAt(L: Layout, i: number) {
  const m = L.mess[i]!;
  const f = FACE[i]!;
  const s = m.s ?? 1;
  const px = (f.x + f.w / 2) * s;
  const py = (f.y + 9) * s;
  const r = ((m.r ?? 0) * Math.PI) / 180;
  return { x: m.x + px * Math.cos(r) - py * Math.sin(r), y: m.y + px * Math.sin(r) + py * Math.cos(r) };
}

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
  /* the board turns into the app: cork colour to Caliber's grey, then the header arrives */
  const boardBg = useTransform(progress, [0.36, 0.66], [BOARD, "#f3f1eb"]);
  const boardEdge = useTransform(progress, [0.36, 0.66], [BOARD_EDGE, "#e2e0da"]);
  const headO = useTransform(progress, [0.5, 0.68], [0, 1]);
  /* the string draws in as the section arrives, then drops away before anything moves */
  const stringLen = useTransform(progress, [0, 0.14], [0.2, 1]);
  const stringO = useTransform(progress, [0.19, 0.26], [1, 0]);
  const stringY = useTransform(progress, [0.19, 0.26], [0, 22]);

  return (
    <section aria-labelledby="chaos-title" className="relative">
      <div ref={story} className={cn(!reduced && "h-[240svh]")}>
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
                <motion.div className="absolute rounded-[28px] border shadow-float" style={{ left: L.frame.x, top: L.frame.y, width: L.frame.w, height: L.frame.h, backgroundColor: boardBg, borderColor: boardEdge }}>
                  <motion.div className="flex h-[64px] items-center justify-between px-6" style={{ opacity: headO }}>
                    <CaliberLogo size={20} />
                    <span className="text-[14px] text-ink-muted">Your plan</span>
                  </motion.div>
                </motion.div>
                {SCRAPS.map((s, i) => (
                  <Scrap key={s.id} i={i} L={L} progress={progress}>
                    {s}
                  </Scrap>
                ))}
                {reduced ? null : (
                  <motion.svg className="absolute inset-0 z-30 overflow-visible" width={L.w} height={L.h} style={{ opacity: stringO, y: stringY }}>
                    {STRINGS.map(([from, to]) => {
                      const p = pinAt(L, from);
                      const q = pinAt(L, to);
                      const sag = Math.min(40, Math.hypot(q.x - p.x, q.y - p.y) * 0.12);
                      return (
                        <motion.path
                          key={`${from}-${to}`}
                          d={`M${p.x} ${p.y} Q${(p.x + q.x) / 2} ${(p.y + q.y) / 2 + sag} ${q.x} ${q.y}`}
                          fill="none"
                          stroke={STRING}
                          strokeWidth={phone ? 1.4 : 1.6}
                          strokeOpacity={0.85}
                          strokeLinecap="round"
                          style={{ pathLength: stringLen }}
                        />
                      );
                    })}
                  </motion.svg>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Scrap({ i, L, progress, children: s }: { i: number; L: Layout; progress: MotionValue<number>; children: (typeof SCRAPS)[number] }) {
  const a = 0.28 + i * 0.03;
  const b = a + 0.34;
  const m = L.mess[i]!;
  const t = L.slots[i]!;
  const f = FACE[i]!;
  const opt = { ease: easeInOut, clamp: true };
  const x = useTransform(progress, [a, b], [m.x, t.x], opt);
  const y = useTransform(progress, [a, b], [m.y, t.y], opt);
  const rotate = useTransform(progress, [a, b], [m.r ?? 0, 0], opt);
  const scale = useTransform(progress, [a, b], [m.s ?? 1, t.s ?? 1], opt);
  /* the scrap flips over like a card halfway there: paper side away, Caliber side up */
  const mid = (a + b) / 2;
  const messyTurn = useTransform(progress, [mid - 0.05, mid], [0, -90], { clamp: true });
  const neatTurn = useTransform(progress, [mid, mid + 0.05], [90, 0], { clamp: true });
  const messyO = useTransform(progress, (v) => (v < mid ? 1 : 0));
  const neatO = useTransform(progress, (v) => (v >= mid ? 1 : 0));
  const pin = useTransform(progress, [0.2, 0.24 + i * 0.008], [1, 0], { clamp: true });
  return (
    <motion.div className="absolute top-0 left-0 origin-top-left" style={{ x, y, rotate, scale, width: CARD_W, height: CARD_H, zIndex: 10 + i }}>
      <motion.div className="absolute inset-0" style={{ opacity: messyO, rotateY: messyTurn, transformPerspective: 900 }}>
        <div className="absolute" style={{ left: f.x, top: f.y, width: f.w, height: f.h }}>
          {s.mess}
        </div>
        <motion.span className="absolute z-10 -mt-[7px] -ml-[7px] size-[14px] rounded-full shadow-[0_2px_3px_rgba(17,17,17,0.35)]" style={{ left: f.x + f.w / 2, top: f.y + 9, background: PINS[i], scale: pin }}>
          <span className="absolute top-[3px] left-[3px] size-[4px] rounded-full bg-white/70" />
        </motion.span>
      </motion.div>
      <motion.div className="absolute inset-0 rounded-2xl border border-line bg-surface p-5" style={{ opacity: neatO, rotateY: neatTurn, transformPerspective: 900 }}>
        <p className="text-[13px] leading-4 font-medium text-ink-muted">{s.label}</p>
        <div className="mt-3">{s.neat}</div>
      </motion.div>
    </motion.div>
  );
}

/* ---------- the six scraps ---------- */
const CHIP = { Reach: "bg-[#fef3f2] text-[#b42318]", Target: "bg-[#fff8e6] text-[#8a5a00]", Likely: "bg-[#eefaf2] text-[#1e6b3a]" } as const;
const Hand = ({ children, className }: { children: React.ReactNode; className?: string }) => <p className={cn("font-medium tracking-[-0.01em] italic", className)}>{children}</p>;
const Line = ({ w, className }: { w: string; className?: string }) => <span className={cn("block h-[7px] rounded-full bg-[#e6e2d9]", className)} style={{ width: w }} />;
const PAPER = "h-full w-full bg-[#fffefb] shadow-[0_6px_14px_rgba(60,40,10,0.14),0_1px_2px_rgba(60,40,10,0.12)]";
/* a pen circle, drawn loosely, around something the student was unsure about */
const Ring = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 80 34" className={cn("pointer-events-none absolute", className)} aria-hidden="true">
    <path d="M8 18C10 6 64 2 74 13c8 10-12 18-38 18C14 31 2 24 9 12" fill="none" stroke={STRING} strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const SCRAPS = [
  {
    id: "sheet",
    label: "Colleges",
    mess: (
      <div className={cn(PAPER, "relative overflow-hidden rounded-[3px]")}>
        <div className="flex h-7 items-center gap-2 border-b border-[#e6e2d9] px-3 text-[11px] text-ink-2">
          <span className="size-2.5 rounded-[2px] bg-[#2f7d4f]" />
          colleges_FINAL_v3 (1).xlsx
        </div>
        <div className="grid grid-cols-[1fr_1fr_0.8fr] text-[12px] text-ink-2">
          {["College", "Cost?", "Due", "Mich", "$$$", "Nov 1?", "Purdue", "ask aid", "", "Rice??", "", "Jan", "NYU", "too much", "?"].map((c, k) => (
            <span key={k} className={cn("h-[25px] truncate border-r border-b border-[#efebe3] px-2 leading-[25px]", k < 3 && "bg-[#f6f3ec] font-medium text-ink-muted", k === 13 && "text-[#b42318] line-through")}>
              {c}
            </span>
          ))}
        </div>
        <Ring className="top-[90px] left-[0px] w-[74px]" />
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
      <div className="relative h-full w-full bg-[#ffec8a] p-5 pt-7 shadow-[0_10px_16px_-6px_rgba(90,70,0,0.35)] [clip-path:polygon(0_0,100%_0,100%_82%,86%_100%,0_100%)]">
        <Hand className="text-[18px] leading-6 text-[#4d3d00]">essay idea: grandma&apos;s bread stall??</Hand>
        <Hand className="mt-2 text-[14px] text-[#6e5a08]">650 words max!!</Hand>
        <span className="absolute right-0 bottom-0 size-[26px] bg-[#f2d65a] [clip-path:polygon(0_0,100%_0,0_100%)]" />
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
      <div className={cn(PAPER, "rounded-[3px] px-4 pt-5 pb-4")}>
        <p className="text-[13px] font-medium text-ink">Re: Re: Fwd: deadlines??</p>
        <p className="mt-1 text-[11px] text-ink-muted">From: Counselor · To: me, Mom</p>
        <div className="mt-3 flex flex-col gap-2">
          <Line w="94%" />
          <Line w="82%" />
          <span className="flex items-center gap-1.5">
            <Line w="40%" />
            <span className="rounded-sm bg-[#ffec8a] px-1 text-[11px] font-medium text-[#4d3d00]">EA is Nov 1</span>
          </span>
          <Line w="66%" />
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
      <div className={cn(PAPER, "relative px-4 pt-6 [clip-path:polygon(0_0,84%_0,100%_11%,100%_100%,0_100%)]")}>
        <span className="absolute top-0 right-0 size-[32px] bg-[#ebe6dc] [clip-path:polygon(0_0,0_100%,100%_100%)]" />
        <div className="flex items-center gap-2">
          <span className="rounded-[3px] bg-[#fef3f2] px-1.5 py-0.5 text-[10px] font-semibold text-[#b42318]">PDF</span>
          <span className="text-[11px] text-ink-muted">page 1 of 41</span>
        </div>
        <p className="mt-2 text-[13px] leading-4 font-medium text-ink">CSS Profile: a guide for families</p>
        <div className="mt-3 flex flex-col gap-2">
          <Line w="96%" />
          <Line w="88%" className="bg-[#ffe27a]" />
          <Line w="92%" />
          <Line w="54%" className="bg-[#ffe27a]" />
          <Line w="80%" />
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
    id: "phone",
    label: "SAT",
    mess: (
      <div className="relative h-full w-full rounded-[22px] bg-[#1c1b19] p-[5px] shadow-[0_10px_18px_rgba(17,17,17,0.28)]">
        <div className="h-full w-full overflow-hidden rounded-[18px] bg-[#fbfaf6] px-2.5 pt-5">
          <span className="absolute top-[9px] left-1/2 h-[5px] w-9 -translate-x-1/2 rounded-full bg-[#1c1b19]" />
          <p className="text-[10px] font-semibold text-[#b7791f]">Notes</p>
          <Hand className="mt-1.5 text-[13px] leading-4 text-ink">SAT 1290 → 1450???</Hand>
          <Hand className="mt-1.5 text-[11px] text-ink-muted line-through">test sat 9am</Hand>
          <Hand className="mt-1 text-[11px] text-ink-muted">redo math mod 2</Hand>
        </div>
        <span className="absolute -top-1.5 -right-1.5 grid size-[22px] place-items-center rounded-full bg-[#e5484d] text-[11px] font-semibold text-white ring-2 ring-[#efe4d3]">9</span>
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
    id: "calendar",
    label: "Checklist",
    mess: (
      <div className={cn(PAPER, "relative overflow-hidden rounded-[4px]")}>
        <div className="flex h-8 items-end justify-start bg-[#d9483b] pb-1 pl-3 text-[11px] font-semibold tracking-[0.2em] text-white">NOVEMBER</div>
        <div className="grid grid-cols-7 gap-y-1 px-3 pt-2 text-center text-[11px] text-ink-2">
          {Array.from({ length: 28 }, (_, d) => (
            <span key={d} className="relative leading-[22px]">
              {d + 1}
            </span>
          ))}
        </div>
        <Ring className="top-[34px] left-[6px] w-[34px]" />
        <Ring className="top-[88px] left-[6px] w-[36px]" />
        <Hand className="absolute right-3 bottom-2 text-[12px] text-[#b42318]">which first??</Hand>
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
