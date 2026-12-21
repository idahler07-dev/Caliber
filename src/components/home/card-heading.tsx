import Link from "next/link";
import { ChevronRight } from "@/components/ui/icons";

// Wide silhouettes share a baseline and a muted paper palette with the route above.
const scenes = {
  practice: (
    <g transform="rotate(-7 96 58)">
      <path d="M30 59h130q-9 14 0 29H30a14.5 14.5 0 0 1 0-29" fill="#fff9eb" stroke="#72988d" strokeWidth="6"/>
      <path d="M39 69h114M39 78h114" stroke="#e7ddc9" strokeWidth="2"/>
      <path d="M58 75h17v26l-8-6-9 6Z" fill="#dd7c43"/>
      <path d="M42 29h108a12 12 0 0 1 0 24H42q6-12 0-24" fill="#fffcf5" stroke="#abc5b9" strokeWidth="5"/>
      <path d="M45 41h92" stroke="#ece2cf" strokeWidth="2"/>
      <g transform="rotate(39 145 50)">
        <rect x="136" y="4" width="18" height="70" rx="4" fill="#f4b467"/>
        <path d="M148 16h6v58h-6Z" fill="#df8049"/>
        <path d="M136 74h18l-9 20Z" fill="#ebcea0"/>
        <path d="M142 87h6l-3 7Z" fill="#426960"/>
        <path d="M136 15h18" stroke="#fff8e7" strokeWidth="5"/>
      </g>
    </g>
  ),
  scores: (
    <>
      <circle cx="76" cy="55" r="33" fill="#fae3bf"/>
      <path d="M0 94 58 44 98 92 147 50 194 94Z" fill="#d4e2da"/>
      <path d="M106 44V7" stroke="#52786a" strokeWidth="3" strokeLinecap="round"/>
      <path d="M108 7q13-6 25-1t25 1l-7 10 7 9q-13 4-25-1t-25 1Z" fill="#e37e44"/>
      <path d="M27 95 106 31l71 64Z" fill="#a1bfb1"/>
      <path d="M106 31l71 64h-61Z" fill="#699386"/>
      <path d="m70 60 36-29 33 30-20-7-11 11-13-13Z" fill="#fffdf7"/>
      <path d="M4 96q41-20 87-9t101 4v7H4Z" fill="#bdd2c7"/>
    </>
  ),
  analytics: (
    <>
      {[32, 51, 74].map((height, i) => (
        <rect key={height} x={22 + i * 50} y={101 - height} width="40" height={height} rx="5" fill={["#c3d6cc", "#94b7a9", "#60897e"][i]} />
      ))}
      <path d="M21 57Q88 39 131 9l-10-7 42-1-13 32-8-14Q94 50 22 63q-7-1-1-6" fill="#e48143"/>
    </>
  ),
  deadlines: (
    <g transform="rotate(6 98 54)">
      <path d="M67 13h78q9 0 12 12l20 67H75Z" fill="#73998d"/>
      <path d="M39 24q2-11 13-11h98q-10 0-12 12l-12 62q-2 9-11 9H34q-10 0-8-10Z" fill="#f7e5c8"/>
      <path d="M39 24q2-11 13-11h98q-10 0-12 12l-3 12H37Z" fill="#ec9560"/>
      <path d="M62 6v16M116 6v16" stroke="#53796f" strokeWidth="9" strokeLinecap="round"/>
      <path d="m60 64 14 14 28-29" stroke="#6a9285" strokeWidth="9" strokeLinejoin="round" strokeLinecap="round" fill="none"/>
    </g>
  ),
};

export function CardHeading({ scene, title, href, action, detail }: {
  scene: keyof typeof scenes;
  title: string;
  href: string;
  action: string;
  detail?: string;
}) {
  return (
    <header className="flex min-h-24 items-center justify-between gap-2 bg-linear-to-b from-[#f6f6ef] to-transparent px-4 py-2 sm:px-5">
      <div className="shrink-0">
        <h2 className="text-[18px] leading-6 font-semibold tracking-tight text-ink">{title}</h2>
        <div className="mt-1 flex items-center gap-x-3 text-sm">
          {detail && <span className="num text-ink-muted">{detail}</span>}
          <Link href={href} className="inline-flex min-h-7 items-center gap-0.5 font-medium text-ink-2 no-underline hover:underline">
            {action}<ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
      <svg aria-hidden="true" viewBox="0 0 194 110" className="pointer-events-none w-[48%] max-w-[190px] min-w-0 opacity-90">
        {scenes[scene]}
      </svg>
    </header>
  );
}
