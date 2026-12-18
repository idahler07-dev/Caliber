"use client";

import * as React from "react";
import Link from "next/link";
import { DropdownMenu } from "radix-ui";
import { motion } from "motion/react";
import { DURATION, EASE_EDITORIAL } from "@/lib/motion";
import { ChevronDown, Menu, X } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { CaliberLogo } from "@/components/ui/logo";
import { ToolTile } from "@/components/landing/tool-tile";
import { FREE_TOOLS } from "@/lib/free-tools";

const NAV = [
  { href: "/colleges/explore", label: "Colleges" },
  { href: "/sat-prep", label: "SAT prep" },
];

const navLink = "inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium text-ink-2 outline-2 outline-offset-2 outline-transparent transition-colors hover:bg-soft hover:text-ink focus-visible:outline-ring";

export function PublicHeader() {
  const [open, setOpen] = React.useState(false);

  /* The open menu covers the page: lock the page behind it so nothing scrolls or shows through. */
  React.useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const close = () => window.innerWidth >= 768 && setOpen(false);
    window.addEventListener("resize", close);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("resize", close);
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-30 border-b bg-white/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6">
          <Link href="/" className="inline-flex min-h-11 items-center" aria-label="Caliber home">
            <CaliberLogo className="h-7" />
          </Link>

          <nav aria-label="Public navigation" className="hidden items-center gap-1 md:flex">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className={navLink}>
                {n.label}
              </Link>
            ))}
            <DropdownMenu.Root>
              <DropdownMenu.Trigger className={`${navLink} group gap-1 data-[state=open]:bg-soft data-[state=open]:text-ink`}>
                Tools
                <ChevronDown className="size-3.5 transition-transform duration-200 group-data-[state=open]:rotate-180" aria-hidden="true" />
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  align="start"
                  sideOffset={8}
                  className="z-50 w-[340px] rounded-[18px] bg-white p-2 shadow-[0_0_0_1px_var(--border),var(--sh-lg)] data-[state=open]:animate-[tip-in_.15s_var(--eo)]"
                >
                  {FREE_TOOLS.map((t) => (
                    <DropdownMenu.Item key={t.href} asChild>
                      <Link href={t.href} className="flex items-center gap-3 rounded-[12px] px-2.5 py-2 outline-none data-highlighted:bg-subtle">
                        <ToolTile id={t.id} size="sm" />
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold text-ink">{t.label}</span>
                          <span className="block text-label text-muted-foreground">{t.line}</span>
                        </span>
                      </Link>
                    </DropdownMenu.Item>
                  ))}
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" size="sm" className="min-h-11 px-3">
            <Link href="/sign-in">Sign in</Link>
          </Button>
          <Button asChild size="sm" className="hidden min-h-11 px-4 sm:inline-flex">
            <Link href="/sign-in">Start free</Link>
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="icon"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className="size-11 md:hidden"
          >
            {open ? <X className="size-4" aria-hidden="true" /> : <Menu className="size-4" aria-hidden="true" />}
          </Button>
        </div>
      </div>

      {open ? (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: DURATION.structural, ease: EASE_EDITORIAL }}
          className="fixed inset-x-0 top-16 z-40 h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-t bg-white px-4 pt-2 pb-8 md:hidden"
        >
          <nav aria-label="Mobile public navigation" className="flex flex-col">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                onClick={() => setOpen(false)}
                className="flex min-h-12 items-center rounded-lg px-2 text-base font-semibold text-ink hover:bg-subtle"
              >
                {n.label}
              </Link>
            ))}
            <details className="group mt-1 rounded-[14px]">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between rounded-lg px-2 text-base font-semibold text-ink hover:bg-subtle [&::-webkit-details-marker]:hidden">
                Tools
                <ChevronDown className="size-4 text-muted-foreground transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
              </summary>
              <div className="flex flex-col gap-0.5 pt-1 pb-2">
                {FREE_TOOLS.map((t) => (
                  <Link
                    key={t.href}
                    href={t.href}
                    onClick={() => setOpen(false)}
                    className="flex min-h-14 items-center gap-3 rounded-[12px] px-2 hover:bg-subtle"
                  >
                    <ToolTile id={t.id} size="sm" />
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-ink">{t.label}</span>
                      <span className="block text-label text-muted-foreground">{t.line}</span>
                    </span>
                  </Link>
                ))}
              </div>
            </details>
            <div className="pt-4">
              <Button asChild size="lg" className="w-full">
                <Link href="/sign-in">Start free</Link>
              </Button>
            </div>
          </nav>
        </motion.div>
      ) : null}
    </header>
  );
}
