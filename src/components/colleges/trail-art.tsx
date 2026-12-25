/*
 * The trail on My list: a meadow that climbs through hills to a snowy summit.
 * Drawn from one ridge line, so the colleges' flags can stand exactly on it at any size.
 */
import * as React from "react";
import { motion, type MotionValue } from "motion/react";

type Pt = [number, number];

/* Fractions of the scene: how far along, how far down. */
const RIDGE: Pt[] = [[-0.06, 0.8], [0, 0.785], [0.09, 0.755], [0.19, 0.765], [0.29, 0.7], [0.39, 0.625], [0.48, 0.605], [0.57, 0.535], [0.66, 0.44], [0.735, 0.405], [0.81, 0.31], [0.885, 0.225], [0.94, 0.3], [1, 0.36], [1.06, 0.45]];

export type Ridge = { w: number; h: number; y: (x: number) => number; slope: (x: number) => number };

/** Smooth through the points (Catmull-Rom), flatter on a phone so the words fit above it. */
export function makeRidge(w: number, h: number): Ridge {
  const narrow = w < 600;
  const p: Pt[] = RIDGE.map(([a, b]) => [a * w, (narrow ? 0.44 + (b - 0.225) * 0.66 : b) * h]);
  const y = (x: number) => {
    let i = 1;
    while (i < p.length - 2 && x > p[i][0]) i++;
    const [p0, p1, p2, p3] = [p[Math.max(0, i - 2)], p[i - 1], p[i], p[Math.min(p.length - 1, i + 1)]];
    const t = Math.min(1, Math.max(0, (x - p1[0]) / (p2[0] - p1[0])));
    const m1 = ((p2[1] - p0[1]) / (p2[0] - p0[0] || 1)) * (p2[0] - p1[0]);
    const m2 = ((p3[1] - p1[1]) / (p3[0] - p1[0] || 1)) * (p2[0] - p1[0]);
    return (2 * t ** 3 - 3 * t ** 2 + 1) * p1[1] + (t ** 3 - 2 * t ** 2 + t) * m1 + (-2 * t ** 3 + 3 * t ** 2) * p2[1] + (t ** 3 - t ** 2) * m2;
  };
  return { w, h, y, slope: (x) => (y(x + 3) - y(x - 3)) / 6 };
}

const r1 = (n: number) => Math.round(n * 10) / 10;
const line = (pts: Pt[]) => pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join("L");
const range = (a: number, b: number, step: number) => Array.from({ length: Math.floor((b - a) / step) + 1 }, (_, i) => a + i * step);

/** A conifer: lit from the left, shaded on the right, with a soft shadow on the ground. */
function Pine({ x, y, s, tone = 0 }: { x: number; y: number; s: number; tone?: 0 | 1 | 2 }) {
  const [lit, mid, dark] = [["#5f9a83", "#3f7c6b", "#2b5f55"], ["#3f7c6b", "#2b5f55", "#1d4a44"], ["#2c655a", "#1c4c45", "#123a36"]][tone];
  const tier = (top: number, base: number, half: number) => (
    <>
      <path d={`M0 ${top}Q${-half * 0.35} ${(top + base) / 2} ${-half} ${base}Q${-half * 0.4} ${base + 3.5} 0 ${base + 3}Z`} fill={lit} />
      <path d={`M0 ${top}Q${half * 0.35} ${(top + base) / 2} ${half} ${base}Q${half * 0.4} ${base + 3.5} 0 ${base + 3}L${-half * 0.22} ${base - 2}Z`} fill={dark} />
      <path d={`M0 ${top}Q${half * 0.1} ${(top + base) / 2} ${half * 0.3} ${base + 2.6}L${-half * 0.3} ${base + 1.6}Q${-half * 0.08} ${(top + base) / 2} 0 ${top}Z`} fill={mid} />
    </>
  );
  return (
    <g transform={`translate(${r1(x)} ${r1(y)}) scale(${s})`}>
      <ellipse cx="7" cy="1" rx="13" ry="2.6" fill="#0f332f" opacity=".22" />
      <path d="M-1.8 -8h3.6V1h-3.6Z" fill="#6b4a35" />
      <path d="M.3 -8h1.5V1H.3Z" fill="#4a3226" />
      {tier(-24, -7, 11.5)}
      {tier(-34, -17, 9)}
      {tier(-43, -28, 6.2)}
    </g>
  );
}

function Cloud({ x, y, s, o = 1 }: { x: number; y: number; s: number; o?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <path d="M8 34a13 13 0 0 1 3-25.700A19 19 0 0 1 45 3a15 15 0 0 1 24 8 11.800 11.800 0 0 1 21 7.500A8 8 0 0 1 88 34Z" fill="url(#tr-cloud)" />
      <path d="M8 34a13 13 0 0 1-9-9c10 5 20 1 26-3 7 7 20 7 27 0 7 6 17 6 23 1 6 4 13 3 20-1A8 8 0 0 1 88 34Z" fill="#e9d9cb" opacity=".6" />
    </g>
  );
}

/** A line of peaks with one lit side and one shaded side each. */
function Range({ peaks, base, lit, shade, haze }: { peaks: [number, number, number, number][]; base: number; lit: string; shade: string; haze: string }) {
  return (
    <g>
      {peaks.map(([x, y, l, r], i) => {
        const d = base - y;
        const spine: Pt[] = [[x, y], [x + r * 0.05, y + d * 0.14], [x - l * 0.05, y + d * 0.3], [x + r * 0.09, y + d * 0.5], [x + r * 0.02, y + d * 0.72], [x + r * 0.14, base]];
        const left: Pt[] = [[x - l, base], [x - l * 0.62, y + d * 0.58], [x - l * 0.5, y + d * 0.52], [x - l * 0.2, y + d * 0.17]];
        const right: Pt[] = [[x + r, base], [x + r * 0.66, y + d * 0.63], [x + r * 0.5, y + d * 0.55], [x + r * 0.22, y + d * 0.2]];
        return (
          <g key={i}>
            <path d={`M${line([...left, ...spine])}Z`} fill={lit} />
            <path d={`M${line([...right, ...spine])}Z`} fill={shade} />
            <path d={`M${line([[x - l * 0.2, y + d * 0.17], [x, y], [x + r * 0.05, y + d * 0.14], [x - l * 0.03, y + d * 0.24], [x - l * 0.1, y + d * 0.19], [x - l * 0.17, y + d * 0.27]])}Z`} fill="#fff" opacity=".75" />
          </g>
        );
      })}
      <rect x="-60" y={base - 90} width="1300" height="92" fill={haze} />
    </g>
  );
}

export function TrailArt({ ridge, back, mid, front }: { ridge: Ridge; back?: MotionValue<number>; mid?: MotionValue<number>; front?: MotionValue<number> }) {
  const { w, h, y } = ridge;
  const id = React.useId().replace(/[^a-z0-9]/gi, "");
  const narrow = w < 600;
  const k = narrow ? 0.72 : 1;
  const X = (f: number) => f * w;
  const top = range(-24, w + 24, 6).map((x): Pt => [x, y(x)]);
  const land = `M${line(top)}L${w + 30} ${h + 10}L-30 ${h + 10}Z`;

  /* Rock: from the last hill to the summit and over it. */
  const summit = X(0.885);
  const facet = (from: number, to: number, drop: number, lean: number) => {
    const a = X(from), b = X(to);
    const edge = range(a, b, 5).map((x): Pt => [x, y(x)]);
    const e = y(a);
    return `M${line([...edge, [b, y(b)], [b + 14 * k, y(b) + drop * 0.7], [a + lean * 1.15 * k, e + drop * 1.12], [a + lean * 0.62 * k, e + drop * 0.78], [a + lean * 0.7 * k, e + drop * 0.5], [a + lean * 0.22 * k, e + drop * 0.26]])}Z`;
  };
  const snowEdge = range(X(0.822), X(0.945), 4).map((x): Pt => [x, y(x)]);
  const sy = y(summit);
  const drip = (f: number, d: number): Pt => [X(f), y(X(f)) + d * k];
  const snow = `M${line([...snowEdge, drip(0.938, 14), drip(0.928, 30), drip(0.915, 24), drip(0.905, 52), drip(0.893, 38), drip(0.884, 62), drip(0.873, 36), drip(0.86, 44), drip(0.85, 22), drip(0.838, 20)])}Z`;
  const snowShade = `M${line([[summit, sy], ...range(summit + 2, X(0.945), 4).map((x): Pt => [x, y(x)]), drip(0.938, 14), drip(0.928, 30), drip(0.915, 24), drip(0.905, 52), drip(0.893, 38), [summit + 8 * k, sy + 26 * k], [summit - 2, sy + 14 * k]])}Z`;

  /* Two softer hills in front of the ridge, then the dark ground the names stand on. */
  const curve = (pts: Pt[]) => pts.slice(1).reduce((d, [x2, y2], i) => { const [x1, y1] = pts[i]; const m = (x1 + x2) / 2; return `${d}C${r1(m)} ${r1(y1)} ${r1(m)} ${r1(y2)} ${r1(x2)} ${r1(y2)}`; }, `M${r1(pts[0][0])} ${r1(pts[0][1])}`);
  const hill = (pts: Pt[]) => `${curve(pts.map(([a, b]): Pt => [a * w, b * h]))}V${h + 10}H-40Z`;
  const u = (n: number) => `url(#${id}${n})`;

  const pines: [number, number, number, 0 | 1 | 2][] = narrow
    ? [[0.035, 4, 0.5, 0], [0.155, 5, 0.42, 0], [0.235, 5, 0.5, 0], [0.42, 8, 0.52, 0], [0.47, 14, 0.42, 1], [0.6, 26, 0.46, 1], [0.66, 40, 0.4, 1], [0.76, 52, 0.42, 1], [0.95, 62, 0.44, 1], [0.99, 46, 0.36, 1]]
    : [[0.018, 5, 0.8, 0], [0.036, 9, 0.62, 0], [0.135, 6, 0.66, 0], [0.152, 11, 0.86, 0], [0.232, 7, 0.74, 0], [0.247, 13, 0.56, 0], [0.345, 12, 0.8, 0], [0.36, 18, 0.62, 0], [0.436, 9, 0.86, 0], [0.452, 14, 0.66, 0], [0.525, 20, 0.8, 1], [0.541, 30, 0.6, 1], [0.6, 40, 0.74, 1], [0.614, 50, 0.6, 1], [0.665, 66, 0.7, 1], [0.7, 84, 0.62, 1], [0.76, 100, 0.66, 1], [0.775, 112, 0.54, 1], [0.955, 100, 0.66, 1], [0.972, 88, 0.52, 1], [0.99, 94, 0.72, 1]];
  const frontPines: [number, number, number][] = narrow ? [[0.02, 0.89, 0.8], [0.09, 0.9, 0.58], [0.955, 0.87, 0.86], [0.885, 0.885, 0.6]] : [[0.012, 0.93, 1.35], [0.04, 0.945, 0.98], [0.066, 0.95, 0.76], [0.945, 0.915, 1.1], [0.968, 0.91, 1.5], [0.995, 0.925, 1.16]];

  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height="100%" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 block">
      <defs>
        <linearGradient id={`${id}1`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#cfe5e4" /><stop offset=".45" stopColor="#f6ecdc" /><stop offset=".8" stopColor="#ffdcb8" /></linearGradient>
        <linearGradient id={`${id}3`} x1="0" x2="1"><stop offset="0" stopColor="#b4cf97" /><stop offset=".33" stopColor="#8dba8d" /><stop offset=".6" stopColor="#7aa08f" /><stop offset=".78" stopColor="#8b9c98" /><stop offset="1" stopColor="#71878a" /></linearGradient>
        <linearGradient id={`${id}4`} x1="0" y1="0" x2="0" y2="1"><stop offset=".25" stopColor="#24544d" stopOpacity="0" /><stop offset="1" stopColor="#24544d" stopOpacity=".75" /></linearGradient>
        <linearGradient id={`${id}5`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7fb088" /><stop offset="1" stopColor="#3f7a6d" /></linearGradient>
        <linearGradient id={`${id}6`} x1="0" y1="0" x2="1" y2=".4"><stop offset="0" stopColor="#5f9c80" /><stop offset="1" stopColor="#2c625a" /></linearGradient>
        <linearGradient id={`${id}7`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a5f56" /><stop offset=".35" stopColor="#1b4741" /><stop offset="1" stopColor="#153a36" /></linearGradient>
        <linearGradient id={`${id}8`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe3c4" stopOpacity="0" /><stop offset="1" stopColor="#ffe3c4" stopOpacity=".85" /></linearGradient>
        <linearGradient id="tr-cloud" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#fff5ea" /></linearGradient>
      </defs>

      <rect width={w} height={h} fill={u(1)} />
      <circle cx={X(narrow ? 0.3 : 0.5)} cy={h * (narrow ? 0.56 : 0.44)} r={narrow ? 20 : 30} fill="#fff6e4" />

      <motion.g style={{ x: back }}>
        <Range base={h * 0.8} lit="#d9dfd6" shade="#bccdc9" haze={u(8)} peaks={narrow ? [[60, h * 0.6, 90, 80], [185, h * 0.55, 90, 110], [320, h * 0.5, 110, 90]] : [[110, h * 0.52, 170, 150], [330, h * 0.44, 170, 190], [600, h * 0.34, 210, 190], [w * 0.75, h * 0.24, 200, 220]]} />
      </motion.g>
      <g className="trail-cloud">
        <Cloud x={X(narrow ? 0.6 : 0.6)} y={h * (narrow ? 0.34 : 0.12)} s={narrow ? 0.55 : 0.95} />
        {narrow ? null : <Cloud x={X(0.42)} y={h * 0.3} s={0.6} o={0.85} />}
      </g>
      <motion.g style={{ x: mid }}>
        <Range base={h * 0.88} lit="#b9cdbf" shade="#93b1aa" haze={u(8)} peaks={narrow ? [[20, h * 0.7, 70, 80], [130, h * 0.66, 80, 100]] : [[40, h * 0.66, 130, 130], [215, h * 0.6, 130, 150], [440, h * 0.5, 160, 170]]} />
      </motion.g>
      <g className="trail-cloud trail-cloud-slow"><Cloud x={X(narrow ? 0.02 : 0.2)} y={h * (narrow ? 0.5 : 0.5)} s={narrow ? 0.42 : 0.7} o={0.9} /></g>

      {/* the ridge itself */}
      <path d={land} fill={u(3)} />
      <path d={facet(0.735, 0.81, 88 * k, 46)} fill="#627c7d" opacity=".55" />
      <path d={facet(0.66, 0.735, 74 * k, 40)} fill="#567b74" opacity=".5" />
      <path d={facet(0.57, 0.66, 66 * k, 44)} fill="#4f8272" opacity=".38" />
      <path d={facet(0.885, 1.02, 150 * k, 30)} fill="#4e666c" opacity=".8" />
      <path d={facet(0.81, 0.885, 104 * k, 38)} fill="#a9b3ad" opacity=".6" />
      <path d={snow} fill="#fffdf9" />
      <path d={snowShade} fill="#cbd9de" />
      <path d={land} fill={u(4)} />
      <path d={`M${line(top)}`} fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth={2.5} />
      <path d={hill([[0.2, 1.05], [0.34, 0.86], [0.5, 0.77], [0.68, 0.8], [0.86, 0.72], [1.04, 0.66]])} fill={u(5)} opacity=".9" />
      {pines.map(([f, dy, s, tone], i) => <Pine key={i} x={X(f)} y={y(X(f)) + dy * (narrow ? 1 : 1)} s={s} tone={tone} />)}
      <path d={hill([[-0.04, 0.84], [0.12, 0.87], [0.3, 0.84], [0.5, 0.88], [0.72, 0.85], [0.9, 0.87], [1.04, 0.82]])} fill={u(6)} />

      <motion.g style={{ x: front }}>
        <path d={hill([[-0.04, 0.885], [0.1, 0.915], [0.32, 0.895], [0.55, 0.925], [0.8, 0.9], [1.05, 0.87]].map(([a, b]): Pt => [a, narrow ? b - 0.025 : b - 0.015]))} fill={u(7)} />
        {frontPines.map(([f, fy, s], i) => <Pine key={i} x={X(f)} y={h * fy} s={s} tone={2} />)}
      </motion.g>
    </svg>
  );
}
