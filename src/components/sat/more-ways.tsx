import Link from "next/link";
import { Tile } from "@/components/ui/bento";
import { ArrowRight, type Icon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

export type Way = { href: string; title: string; line: string; icon: Icon };

/* Other ways in, as quiet link rows in one tile (never a row of buttons): icon, name, one line, arrow. */
export function MoreWays({ ways, title = "More ways to practise", className }: { ways: Way[]; title?: string; className?: string }) {
  return (
    <Tile title={title} className={className}>
      <ul className="-mx-2 -mt-2 grid gap-x-4 sm:grid-cols-2">
        {ways.map((w) => (
          <li key={w.href}>
            <Link
              href={w.href}
              className="group flex items-center gap-3 rounded-xl px-2 py-2.5 no-underline outline-2 outline-offset-2 outline-transparent transition-colors duration-100 hover:bg-subtle focus-visible:outline-ring"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-tile text-ink-2">
                <w.icon className="size-[18px]" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-ink">{w.title}</span>
                <span className="block truncate text-[13px] text-muted-foreground">{w.line}</span>
              </span>
              <ArrowRight aria-hidden="true" className={cn("size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5")} />
            </Link>
          </li>
        ))}
      </ul>
    </Tile>
  );
}
