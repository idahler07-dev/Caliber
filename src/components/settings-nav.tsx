"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/settings", label: "General" },
  { href: "/settings/plan", label: "Billing" },
  { href: "/settings/parent", label: "Parent access" },
  { href: "/settings/data", label: "Data" },
];

export function SettingsNav() {
  const path = usePathname();
  return (
    <nav aria-label="Settings" className="-mx-3 min-w-0 border-b border-line md:mx-0 md:border-0">
      <ul className="flex flex-wrap sm:justify-start md:flex-col md:gap-1">
        {TABS.map((t) => {
          const on = path === t.href;
          return (
            <li key={t.href} className="grow sm:grow-0">
              <Link
                href={t.href}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "relative flex min-h-11 min-w-11 items-center justify-center px-3 text-[13px] whitespace-nowrap transition-colors focus-visible:-outline-offset-2 sm:text-sm md:justify-start md:rounded-[12px]",
                  on ? "font-medium text-ink md:bg-surface-2" : "text-ink-2 hover:text-ink md:hover:bg-subtle",
                )}
              >
                {t.label}
                {on ? <span aria-hidden="true" className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-ink md:hidden" /> : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
