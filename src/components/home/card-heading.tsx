import { Print } from "@/components/icons/print";
import Link from "next/link";
import { ChevronRight } from "@/components/ui/icons";
import { ice, ink, orange, SpeedLines } from "./art";
import { CardEntrance } from "./entrance";
import styles from "./entrance.module.css";

const scenes = {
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
  scene?: keyof typeof scenes;
  title: string;
  href: string;
  action: string;
  detail?: string;
}) {
  return (
    <header className="@container flex flex-wrap min-h-[72px] items-center justify-between gap-x-3 border-b border-line-subtle bg-linear-to-r from-[#edf4ff] to-white px-4 py-2 sm:px-5">
      {title === "Weekly practice" && <Print name="book" className="hidden @min-[270px]:block w-14 @min-[380px]:w-20" />}
      {scene && <svg aria-hidden="true" viewBox="0 0 194 110" className="w-10 shrink-0 @min-[270px]:w-14 @min-[320px]:w-20">{scenes[scene]}</svg>}
      <div className="mr-auto flex min-w-0 flex-col gap-x-3 @min-[700px]:flex-row @min-[700px]:flex-wrap @min-[700px]:items-baseline">
        <h2 className="text-[18px] leading-6 font-semibold tracking-tight text-ink">{title}</h2>
        {detail && <span className="num text-[13px] text-ink-muted">{detail}</span>}
      </div>
      <Link href={href} className="group inline-flex min-h-11 shrink-0 items-center gap-1 text-sm font-medium text-ink-2 no-underline hover:text-ink">
        {action}<ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
      </Link>
    </header>
  );
}
