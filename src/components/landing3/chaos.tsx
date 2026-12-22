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
const BOARD = "#c2cedc";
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
  const boardBg = useTransform(progress, [0.36, 0.66], [BOARD, "#eef2f7"]);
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
        <div className="absolute drop-shadow-[0_5px_5px_rgba(17,17,17,0.14)]" style={{ left: f.x, top: f.y, width: f.w, height: f.h }}>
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
const CHIP = { Reach: "bg-[#fef3f2] text-[#b42318]", Target: "bg-[#fff8e6] text-[#394454]", Likely: "bg-[#eefaf2] text-[#1e6b3a]" } as const;
const pen = "var(--brand-deep)";
const peach = "#ffebd9";

function Paper({ index, children }: { index: number; children: React.ReactNode }) {
  const { w, h } = FACE[index];
  return (
    <svg aria-hidden="true" width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="var(--ink)"
      fontSize="13" fontWeight="500" strokeLinejoin="round" strokeLinecap="round" className="block">
      {children}
    </svg>
  );
}

function Printout() {
  return (
    <Paper index={0}>
      <rect width="256" height="160" rx="3" fill="white"/>
      <path d="M19 0v160" stroke="var(--line)" strokeDasharray="3 3"/>
      {[16,48,80,112,144].map(y => <circle key={y} cx="9" cy={y} r="3.5" fill="var(--line)"/>)}
      <text x="29" y="27" fontWeight="700">colleges_FINAL_v3 (1).xlsx</text>
      <rect x="26" y="36" width="222" height="22" fill="var(--paper)"/>
      <path d="M26 36H248V146H26ZM26 58h222M26 80h222M26 102h222M26 124h222M109 36v110m73-110v110" stroke="var(--line)" fill="none"/>
      {["College","Cost?","Due","Michigan","$$$","Nov 1?","Purdue","ask aid","—","Rice??","—","Jan","NYU","too much","?"].map((cell,i) => (
        <text key={i} x={[32,114,188][i%3]} y={52+22*Math.floor(i/3)} fontSize="12" fontWeight={i<3 ? 700 : 500}>{cell}</text>
      ))}
      <path d="M28 115c1-15 69-15 66-1s-71 15-66-1m83 25 65-6" stroke={pen} fill="none" strokeWidth="2"/>
    </Paper>
  );
}

function Note() {
  return (
    <Paper index={1}>
      <path d="M0 0h184v125l-32 31H0Z" fill={peach}/>
      <path d="M0 0h184v24H0Zm152 156v-31h32Z" fill="var(--brand)" opacity=".24"/>
      <g transform="rotate(-4 92 80)" fontStyle="italic">
        <text x="16" y="53" fontSize="15" fill={pen}>Essay idea</text>
        <text x="16" y="78" fontSize="19" fontWeight="650">Grandma’s</text>
        <text x="16" y="100" fontSize="19" fontWeight="650">bread stall?</text>
        <path d="M15 106q58-5 108 0l-37 2" stroke="var(--brand)" strokeWidth="2" fill="none"/>
        <text x="16" y="133" fontSize="14">650 words max!</text>
      </g>
    </Paper>
  );
}

function Mail() {
  return (
    <Paper index={2}>
      <rect width="244" height="144" rx="6" fill="white"/>
      <circle cx="24" cy="33" r="14" fill={peach}/>
      <path d="M16 28h16v11H16Zm0 0 8 6 8-6" stroke={pen} strokeWidth="1.6" fill="none"/>
      <text x="45" y="30" fontWeight="700">Re: Fwd: deadlines??</text>
      <text x="45" y="46" fontSize="11" fill="var(--ink-muted)">Counselor → me, Mom</text>
      <path d="M12 56h220" stroke="var(--line)"/>
      <text x="15" y="78">Just a reminder…</text>
      <path d="M14 96l127-3" stroke="var(--brand)" strokeWidth="17" opacity=".19"/>
      <text x="15" y="100" fontWeight="650">Early action is Nov 1</text>
      <path d="M16 116h186m-186 11h117" stroke="var(--line)" strokeWidth="5"/>
      <path d="M224 98q-9-14-50-4l8-7m-8 7 12 4" stroke={pen} strokeWidth="2" fill="none"/>
    </Paper>
  );
}

function Guide() {
  return (
    <Paper index={3}>
      <path d="M0 0h164l32 32v144H0Z" fill="white"/>
      <path d="M164 0v32h32Z" fill="var(--line)"/>
      <rect x="14" y="17" width="35" height="19" rx="4" fill={pen}/>
      <text x="20" y="31" fill="white" fontSize="12" fontWeight="700">PDF</text>
      <text x="57" y="31" fill="var(--ink-muted)" fontSize="12">1 of 41</text>
      <text x="14" y="62" fontWeight="700" fontSize="20">CSS Profile</text>
      <text x="14" y="80">A guide for families</text>
      <path d="M15 113l116-3M15 146l79-2" stroke="var(--brand)" strokeWidth="11" opacity=".23"/>
      {[160,109,153,142,76].map((w,i) => <rect key={w} x="15" y={98+i*11} width={w} height="4" rx="2" opacity=".38"/>)}
      <path d="M160 101q17 6 5 24l-4-8m4 8 8-5" stroke={pen} strokeWidth="2" fill="none"/>
    </Paper>
  );
}

function NotesPhone() {
  return (
    <Paper index={4}>
      <rect width="112" height="176" rx="20"/>
      <rect x="5" y="5" width="102" height="166" rx="16" fill="var(--paper)"/>
      <rect x="36" y="6" width="40" height="10" rx="5"/>
      <text x="14" y="35" fontWeight="650" fill={pen}>‹ Notes</text>
      <circle cx="98" cy="16" r="11" fill="#b42318"/>
      <text x="98" y="20" textAnchor="middle" fill="white">9</text>
      <text x="14" y="58" fontSize="16" fontWeight="700">SAT plan</text>
      <text x="14" y="79" fontSize="14" fontStyle="italic">1290 → 1450</text>
      <path d="M65 84q15-4 31-2" stroke="var(--brand)" strokeWidth="2"/>
      <g fontSize="12">
        <text x="29" y="106">Test 9am</text>
        <path d="M27 102h61" stroke="var(--ink)"/>
        <text x="29" y="126">Redo math</text>
        <text x="29" y="142">module 2</text>
      </g>
      <g fill="none" stroke={pen} strokeWidth="1.5">
        <circle cx="19" cy="102" r="5"/><circle cx="19" cy="122" r="5"/>
        <path d="m17 102 2 2 3-4"/>
      </g>
      <rect x="38" y="161" width="36" height="3" rx="1.5"/>
    </Paper>
  );
}

function November() {
  return (
    <Paper index={5}>
      <rect y="8" width="208" height="160" rx="6" fill="white"/>
      <path d="M0 40V14q0-6 6-6h196q6 0 6 6v26Z" fill={pen}/>
      {[22,186].map(x => <rect key={x} x={x-4} y="1" width="8" height="18" rx="4" stroke="white" strokeWidth="2"/>)}
      <text x="104" y="31" fontWeight="700" textAnchor="middle" letterSpacing="2" fill="white">NOVEMBER</text>
      {Array.from({ length: 30 }, (_, i) => (
        <text key={i} x={22+27*(i%7)} y={60+21*Math.floor(i/7)} textAnchor="middle">{i+1}</text>
      ))}
      {[55,97].map(y => <path key={y} transform={`translate(22 ${y})`} d="M-12 2C-13-10 11-12 12-2S-12 14-12 1l3-6" fill="none" stroke={pen} strokeWidth="2"/>)}
      <text x="82" y="151" transform="rotate(-5 82 151)" fontSize="15" fontStyle="italic" fill={pen}>Which first?</text>
    </Paper>
  );
}

const SCRAPS = [
  {
    id: "sheet",
    label: "Colleges",
    mess: <Printout />,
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
    mess: <Note />,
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
    mess: <Mail />,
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
    mess: <Guide />,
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
    mess: <NotesPhone />,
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
    mess: <November />,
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
