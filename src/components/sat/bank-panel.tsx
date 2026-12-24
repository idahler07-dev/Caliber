import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

const card = "rounded-[16px] border border-line bg-surface";

function questions(count: number) {
  return (
    count.toLocaleString("en-US") + (count === 1 ? " question" : " questions")
  );
}

export function BankPanel({
  href,
  title,
  art,
  total,
  solved,
}: {
  href: string;
  title: string;
  art: ReactNode;
  total: number;
  solved: number;
}) {
  return (
    <Link
      href={href}
      className="group relative isolate flex min-h-[200px] flex-col items-start overflow-hidden rounded-[20px] bg-night p-5 text-on-night no-underline sm:p-6"
    >
      <span className="pointer-events-none absolute top-1/2 -right-3 -z-10 w-[45%] max-w-[280px] -translate-y-1/2 sm:right-2">
        {art}
      </span>
      <span className="w-[58%] text-xl font-semibold leading-tight tracking-tight">
        {title}
      </span>
      <span className="num mt-2 w-[58%] text-sm text-on-night-muted">
        {solved.toLocaleString("en-US")} of {total.toLocaleString("en-US")}{" "}
        solved
      </span>
      {solved > 0 && total > 0 && (
        <span className="mt-3 block h-1.5 w-1/2 max-w-56 overflow-hidden rounded-full bg-on-night/15">
          <span
            className="block h-full min-w-1 rounded-full bg-brand"
            style={{ width: Math.min(100, (solved / total) * 100) + "%" }}
          />
        </span>
      )}
      <span className="mt-auto pt-5">
        <span className="inline-flex min-h-11 items-center rounded-full bg-on-night px-4 text-sm font-medium text-ink group-hover:bg-surface-2">
          Browse {questions(total)}
        </span>
      </span>
    </Link>
  );
}

type SkillRow = {
  slug: string;
  href: string;
  name: string;
  count: number;
  solved: number;
  accuracy?: number | null;
  attempts?: number;
};

export function BankSkillList({
  title,
  rows,
}: {
  title: string;
  rows: SkillRow[];
}) {
  return (
    <div className={cn(card, "min-w-0")}>
      <h3 className="px-4 py-4 font-semibold">{title}</h3>
      <ul>
        {rows.map(({ name, slug, href, count, solved, accuracy, attempts }) => {
          const content = (
            <>
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{name}</span>
                <span className="block text-[13px] text-ink-2">
                  {questions(count)}
                  {solved > 0 && ` · ${solved} solved`}
                  {accuracy != null && ` · ${accuracy}% correct`}
                  {accuracy != null && attempts != null && ` (last ${attempts})`}
                </span>
              </span>
              {count > 0 && (
                <ChevronRight
                  aria-hidden="true"
                  className="size-4 shrink-0 text-ink-muted"
                />
              )}
            </>
          );
          const row = "flex min-h-14 items-center gap-2 px-4 py-2 text-sm";
          return (
            <li key={slug} className="border-t border-line">
              {count > 0 ? (
                <Link
                  href={href}
                  className={cn(
                    row,
                    "text-ink no-underline hover:bg-surface-2",
                  )}
                >
                  {content}
                </Link>
              ) : (
                <div className={row}>{content}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
