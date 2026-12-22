import Link from "next/link";
import { ChevronRight } from "@/components/ui/icons";

export function CardHeading({ title, href, action, detail }: {
  title: string;
  href: string;
  action: string;
  detail?: string;
}) {
  return (
    <header className="flex min-h-16 items-center justify-between gap-x-2 border-b border-line-subtle px-4 py-2 sm:px-5">
      <div className="flex min-w-0 flex-col gap-x-3 @min-[700px]:flex-row @min-[700px]:flex-wrap @min-[700px]:items-baseline">
        <h2 className="text-[18px] leading-6 font-semibold tracking-tight text-ink">{title}</h2>
        {detail && <span className="num text-[13px] text-ink-muted">{detail}</span>}
      </div>
      <Link href={href} className="group inline-flex min-h-11 shrink-0 items-center gap-1 text-sm font-medium text-ink-2 no-underline hover:text-ink">
        {action}<ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
      </Link>
    </header>
  );
}
