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

/* Settings sub-nav: hairline tabs with an ink underline on the current one. Scrolls sideways on phones. */
export function SettingsNav() {
  const path = usePathname();
  return (
    <nav aria-label="Settings" className="no-scrollbar -mx-4 overflow-x-auto border-b border-line px-4 sm:mx-0 sm:px-0">
      <ul className="flex justify-between gap-2 sm:justify-start sm:gap-6">
        {TABS.map((t) => {
          const on = path === t.href;
          return (
            <li key={t.href}>
              <Link
                href={t.href}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "relative inline-flex h-11 items-center text-[13px] whitespace-nowrap sm:text-sm transition-colors",
                  on ? "font-semibold text-ink" : "text-ink-2 hover:text-ink",
                )}
              >
                {t.label}
                {on ? <span aria-hidden="true" className="absolute inset-x-0 -bottom-px h-0.5 rounded-full bg-brand" /> : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
