import { cn } from "@/lib/utils";

/**
 * One family of symbols: solid white on a solid tile, a few big shapes each.
 * `K` is the tile's own colour, used only to cut a mark out of the white.
 */
const K = "var(--k)";
const line = { fill: "none", stroke: K, strokeWidth: 5, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const SHAPES = {
  home: <path d="M36 9 65 34a3 3 0 0 1-2 5h-5v19a5 5 0 0 1-5 5H43V46a7 7 0 0 0-14 0v17H19a5 5 0 0 1-5-5V39H9a3 3 0 0 1-2-5z" />,
  award: (
    <>
      <path d="M17 6h14l5 12 5-12h14L45 31H27z" />
      <circle cx="36" cy="45" r="21" stroke={K} strokeWidth="4" />
      <path d="m27 45 7 7 12-13" {...line} />
    </>
  ),
  letter: (
    <>
      <rect x="7" y="14" width="58" height="44" rx="8" />
      <path d="m12 23 24 18 24-18" {...line} />
    </>
  ),
  test: (
    <>
      <rect x="13" y="7" width="46" height="58" rx="9" />
      <path d="m24 26 6 6 11-12M25 49h22" {...line} />
    </>
  ),
  essay: (
    <>
      <path d="M47 9a7 7 0 0 1 10 0l6 6a7 7 0 0 1 0 10L29 59 9 63l4-20z" />
      <path d="m40 17 15 15" {...line} />
    </>
  ),
  fee: (
    <>
      <path d="M8 23a7 7 0 0 1 7-7h42a7 7 0 0 1 7 7v6a7 7 0 0 0 0 14v6a7 7 0 0 1-7 7H15a7 7 0 0 1-7-7v-6a7 7 0 0 0 0-14z" />
      <path d="M44 27v18" {...line} />
    </>
  ),
  pay: (
    <>
      <rect x="6" y="17" width="60" height="38" rx="8" />
      <circle cx="36" cy="36" r="8.5" fill={K} />
    </>
  ),
  aid: (
    <>
      <circle cx="26" cy="22" r="12" />
      <path d="M5 60a21 21 0 0 1 42 0 4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z" />
      <path d="M49 12a11 11 0 0 1 0 21 M55 42a19 19 0 0 1 12 18 4 4 0 0 1-4 4h-8" />
    </>
  ),
  forms: (
    <>
      <path d="M13 15a8 8 0 0 1 8-8h20l18 18v32a8 8 0 0 1-8 8H21a8 8 0 0 1-8-8z" />
      <path d="M25 37h22M25 50h14" {...line} />
    </>
  ),
  apply: (
    <>
      <rect x="6" y="12" width="60" height="48" rx="9" />
      <path d="M36 26v18m-8-8 8 8 8-8" {...line} transform="rotate(180 36 36)" />
    </>
  ),
  place: (
    <>
      <path d="M36 5a24 24 0 0 1 24 24c0 17-16 31-22 37a3 3 0 0 1-4 0C28 60 12 46 12 29A24 24 0 0 1 36 5z" />
      <circle cx="36" cy="29" r="9" fill={K} />
    </>
  ),
  degree: (
    <>
      <path d="M33 13a7 7 0 0 1 6 0l28 13a3 3 0 0 1 0 5L39 44a7 7 0 0 1-6 0L5 31a3 3 0 0 1 0-5z" />
      <path d="M17 42v10c0 6 9 10 19 10s19-4 19-10V42L39 49a7 7 0 0 1-6 0z" />
    </>
  ),
  back: (
    <path
      d="M58 36a22 22 0 1 1-7-16M53 8v14H39"
      fill="none"
      stroke="currentColor"
      strokeWidth="9"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
  world: (
    <>
      <circle cx="36" cy="36" r="29" />
      <path d="M9 36h54M36 8c-16 16-16 40 0 56 16-16 16-40 0-56z" {...line} strokeWidth={4.5} />
    </>
  ),
  teacher: (
    <>
      <rect x="6" y="9" width="60" height="40" rx="8" />
      <path d="M36 52v11M24 64h24" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
      <path d="M19 23h34M19 35h18" {...line} />
    </>
  ),
  majors: (
    <>
      <path d="M33 17C27 11 18 9 9 9a4 4 0 0 0-4 4v37a4 4 0 0 0 4 4c9 0 18 2 24 8z" />
      <path d="M39 17c6-6 15-8 24-8a4 4 0 0 1 4 4v37a4 4 0 0 1-4 4c-9 0-18 2-24 8z" />
    </>
  ),
  dates: (
    <>
      <rect x="8" y="12" width="56" height="52" rx="9" />
      <path d="M22 6v11M50 6v11" fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
      <path d="M10 29h52" {...line} />
      <rect x="37" y="39" width="15" height="14" rx="4" fill={K} />
    </>
  ),
  fit: (
    <>
      <circle cx="36" cy="36" r="29" />
      <circle cx="36" cy="36" r="16" fill="none" stroke={K} strokeWidth="6" />
      <circle cx="36" cy="36" r="5" fill={K} />
    </>
  ),
  interview: (
    <>
      <path d="M16 10h40a9 9 0 0 1 9 9v22a9 9 0 0 1-9 9H38L24 62a3 3 0 0 1-5-2V50h-3a9 9 0 0 1-9-9V19a9 9 0 0 1 9-9z" />
      <path d="M21 25h30M21 37h18" {...line} />
    </>
  ),
  family: (
    <>
      <rect x="7" y="38" width="15" height="26" rx="5" />
      <rect x="28.5" y="24" width="15" height="40" rx="5" />
      <rect x="50" y="9" width="15" height="55" rx="5" />
    </>
  ),
  person: (
    <>
      <circle cx="36" cy="21" r="14" />
      <path d="M10 60c0-13 11-20 26-20s26 7 26 20a5 5 0 0 1-5 5H15a5 5 0 0 1-5-5z" />
    </>
  ),
  work: (
    <>
      <path d="M26 20v-5a6 6 0 0 1 6-6h8a6 6 0 0 1 6 6v5" fill="none" stroke="currentColor" strokeWidth="6" />
      <rect x="7" y="19" width="58" height="44" rx="10" />
      <path d="M7 39h58" {...line} />
    </>
  ),
} as const;

export type IconName = keyof typeof SHAPES;

/** Black leads. Orange is study and applying, green is money, blue is people and mail. */
const TONE = { black: "#191816", orange: "#f2600c", green: "#1f8f56", blue: "#1f6fd6" } as const;
const TONE_OF: Record<IconName, keyof typeof TONE> = {
  home: "orange",
  award: "green",
  letter: "blue",
  test: "black",
  essay: "orange",
  fee: "green",
  pay: "green",
  aid: "blue",
  forms: "black",
  apply: "black",
  place: "orange",
  degree: "black",
  back: "orange",
  world: "blue",
  teacher: "blue",
  majors: "black",
  dates: "orange",
  fit: "black",
  interview: "blue",
  family: "green",
  person: "blue",
  work: "black",
};

/** The solid tile, with a thin light edge along the top like a pane of glass. */
export function AppIcon({ name, size = "md", className }: { name: IconName; size?: "sm" | "md" | "lg"; className?: string }) {
  const k = TONE[TONE_OF[name]];
  return (
    <span
      aria-hidden
      style={{ "--k": k, backgroundColor: k } as React.CSSProperties}
      className={cn(
        "grid shrink-0 place-items-center text-white shadow-[inset_0_1px_0_rgb(255_255_255/.28),inset_0_0_0_1px_rgb(255_255_255/.08)]",
        size === "sm" && "size-9 rounded-[10px]",
        size === "md" && "size-12 rounded-[14px]",
        size === "lg" && "size-14 rounded-[16px]",
        className,
      )}
    >
      <svg viewBox="0 0 72 72" fill="currentColor" className="size-[62%]">
        {SHAPES[name]}
      </svg>
    </span>
  );
}

/** The same symbol without its tile, in the colour of the text around it. */
const plain = (name: IconName) => {
  const Plain = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 72 72" fill="currentColor" aria-hidden="true" className={className} style={{ "--k": "var(--on, #fff)" } as React.CSSProperties}>
      {SHAPES[name]}
    </svg>
  );
  Plain.displayName = `Plain(${name})`;
  return Plain;
};
export const EssaySymbol = plain("essay");
export const TestSymbol = plain("test");
export const WorldSymbol = plain("world");
export const PersonSymbol = plain("person");
export const WorkSymbol = plain("work");
