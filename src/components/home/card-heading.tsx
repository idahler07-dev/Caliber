import Link from "next/link";
import { ChevronRight } from "@/components/ui/icons";
import { apricot, ice, ink, orange, SpeedLines } from "./art";
import { CardEntrance } from "./entrance";
import styles from "./entrance.module.css";

const scenes = {
  practice: (
    <>
      <path fill={ink} d="M5 91 13 77l84 5 84-5 8 14h-79q-13 14-26 0Z" />
      {[false, true].map((reverse) => (
        <g key={String(reverse)} transform={reverse ? "translate(194 0) scale(-1 1)" : undefined}>
          <path fill={apricot} d="M43 5Q96 9 97 79 84 35 33 26Z" />
          <path fill={ice} d="M26 31Q75 29 96 81 70 42 16 54Z" />
          <path fill={apricot} d="M24 55Q70 48 96 83 68 59 14 74Z" />
          <path fill={ice} d="M13 77Q68 61 97 83v5Q82 77 13 85Z" />
        </g>
      ))}
      <path fill={orange} d="M128 79h15v27l-7.5-7-7.5 7Z" />
    </>
  ),
  scores: (
    <>
      <g transform="translate(87 56) rotate(35)">
        <ellipse cy="8" rx="61" ry="39" fill={ink} />
        <ellipse rx="61" ry="39" fill={ice} />
        <ellipse rx="48" ry="31" fill={apricot} />
        <ellipse rx="34" ry="23" fill={orange} />
        <ellipse rx="21" ry="14" className="fill-surface" />
        <ellipse rx="10" ry="7" fill={orange} />
      </g>
      <path d="M87 56 149 21" stroke={ink} strokeWidth="5" />
      <path d="m143 21 5-11 23-10-4 9Zm4 3 22-12 14 5-24 11Z" fill={orange} />
    </>
  ),
  analytics: (
    <CardEntrance>
      <g className={styles.bars}>
        <path d="M21 102V80h39v22Z" fill={ink} />
        <path d="M76 102V57h39v45Z" fill={ice} />
        <path d="M131 102V39h39v63Z" fill={ink} />
      </g>
      <path className={styles.arrow} d="M18 79 77 32l24 9 36-27-8-7 37-6-12 33-8-11-43 31-24-9-48 34Z" fill={orange} />
    </CardEntrance>
  ),
  deadlines: (
    <CardEntrance>
      <g className={styles.lines}><SpeedLines /></g>
      <g transform="translate(120 55) skewX(-12)">
        <circle r="48" fill={ink} />
        <circle r="40" className="fill-surface" />
        {[0, 90, 180, 270].map(angle => (
          <path key={angle} d="M0-35v7" transform={`rotate(${angle})`} stroke={ink} strokeWidth="4" />
        ))}
        <path d="M-19-15 0 0l25-19" stroke={orange} strokeWidth="6" fill="none" />
        <circle r="6" fill={orange} />
      </g>
    </CardEntrance>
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
    <header className="flex min-h-24 items-center justify-between gap-2 border-b border-line-subtle px-4 py-2 sm:px-5">
      <div className="shrink-0">
        <h2 className="text-[18px] leading-6 font-semibold tracking-tight text-ink">{title}</h2>
        <div className="mt-1 flex items-center gap-x-3 text-sm">
          {detail && <span className="num text-ink-muted">{detail}</span>}
          <Link href={href} className="inline-flex min-h-7 items-center gap-0.5 font-medium text-ink-2 no-underline hover:underline">
            {action}<ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
      <svg aria-hidden="true" viewBox="0 0 194 110" className="pointer-events-none w-[48%] max-w-[190px] min-w-0">
        {scenes[scene]}
      </svg>
    </header>
  );
}
