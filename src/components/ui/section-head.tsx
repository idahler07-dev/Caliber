import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronRight } from "@/components/ui/icons";
import { ToolIcon, type CaliberIconName } from "@/components/icons/CaliberIcons";

/*
 * A section heading outside its card, OnePrep style: icon tile, grey title, one quiet action.
 * Made for Home (approved Dec 21) and shared with the other app pages in polish round 8, so
 * every section title on the site reads the same.
 */
export function SectionHead({ icon, title, aside, href, cta, id }: { icon: CaliberIconName; title: string; aside?: ReactNode; href?: string; cta?: string; id?: string }) {
  return (
    <div className="mb-3 flex h-9 items-center gap-2.5">
      <ToolIcon name={icon} size="sm" className="size-8 rounded-[9px] [&_svg]:size-[22px]" />
      <h2 id={id} className="text-[18px] leading-6 font-medium tracking-[-0.01em] text-ink-2">{title}</h2>
      {aside ? <span className="num text-[13px] text-ink-muted">{aside}</span> : null}
      {href && cta ? (
        <Link href={href} className="group ml-auto inline-flex h-8 items-center gap-1 rounded-full border border-line bg-surface px-3 text-[13px] font-medium text-ink no-underline hover:border-line-strong hover:bg-surface-2">
          {cta}
          <ChevronRight className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      ) : null}
    </div>
  );
}
