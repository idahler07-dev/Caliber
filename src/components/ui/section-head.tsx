import type { ReactElement, ReactNode } from "react";
import Link from "next/link";
import { ChevronRight } from "@/components/ui/icons";
import { CaliberGlyph, type CaliberIconName } from "@/components/icons/CaliberIcons";
import { StudyArt } from "@/components/icons/study-art";

const illustrations = {
  deadlines: "calendar",
  college: "campus",
  shortlist: "campus",
  review: "review",
  analytics: "progress",
  skills: "books",
  application: "checklist",
  "sat-check": "target",
  timed: "timer",
} as const;

export function SectionHead({ icon, title, aside, href, cta, id }: { icon: CaliberIconName | keyof typeof illustrations | ReactElement; title: string; aside?: ReactNode; href?: string; cta?: string; id?: string }) {
  const art = typeof icon === "string" && Object.hasOwn(illustrations, icon) ? illustrations[icon as keyof typeof illustrations] : null;
  return (
    <div className="mb-2 flex min-h-10 items-center gap-2.5">
      {typeof icon !== "string" ? icon : art ? <StudyArt name={art} className="size-6 shrink-0" /> : <CaliberGlyph name={icon as CaliberIconName} size={22} />}
      <div className="flex min-w-0 flex-wrap items-baseline gap-x-2">
        <h2 id={id} className="text-[17px] leading-6 font-semibold tracking-tight text-ink">{title}</h2>
        {aside ? <span className="num text-[13px] leading-5 text-ink-muted">{aside}</span> : null}
      </div>
      {href && cta ? (
        <Link href={href} className="group ml-auto inline-flex min-h-11 shrink-0 items-center gap-1 text-[14px] font-medium text-ink-2 no-underline hover:text-ink">
          {cta}
          <ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      ) : null}
    </div>
  );
}
