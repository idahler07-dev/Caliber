import Image from "next/image";
import paper from "../ui/editorial.module.css";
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
  scene: keyof typeof scenes | "practice" | "scores";
  title: string;
  href: string;
  action: string;
  detail?: string;
}) {
  return (
    <header>
      <Link href={href} aria-label={action} className={`${scene === "analytics" || scene === "deadlines" ? "bg-surface" : paper.strip} group flex min-h-[88px] items-center justify-between gap-2 border-b border-line-subtle px-4 py-2 no-underline sm:px-5`}>
        <div className="min-w-0">
          <h2 className="text-[18px] leading-6 font-semibold tracking-tight text-ink">{title}</h2>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 text-sm">
            {detail && <span className="num text-ink-muted">{detail}</span>}
            <span className="inline-flex items-center gap-0.5 font-medium text-ink-2 group-hover:underline">
              {action}<ChevronRight className="size-4 motion-safe:transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </div>
        </div>
        {scene === "practice" || scene === "scores" ? (
          <Image src={scene === "practice" ? "/review-art/layers.svg" : "/review-art/goal.svg"} width={400} height={240} alt=""
            className="pointer-events-none w-[39%] max-w-[152px] shrink-0" />
        ) : (
          <svg aria-hidden="true" viewBox="0 0 194 110" className="pointer-events-none w-[34%] max-w-[112px] shrink-0">
            {scenes[scene]}
          </svg>
        )}
      </Link>
    </header>
  );
}
