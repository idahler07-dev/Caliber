"use client";
/* Landing nav (PLAN-v3 section 3.1): logo, four links, Sign in, black pill. */
import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { CaliberLogo } from "@/components/ui/logo";
import { Menu, MenuContent, MenuTrigger } from "@/components/ui/kit";
import { DropdownMenu } from "radix-ui";
import { ToolTile } from "@/components/landing/tool-tile";
import { FREE_TOOLS } from "@/lib/free-tools";
import { CommandSearch } from "@/components/command-search";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/colleges/explore", label: "Colleges" },
  { href: "/sat-prep", label: "SAT" },
  { href: "/#how", label: "How it works" },
  { href: "/#pricing", label: "Pricing" },
];

/** `search` adds the Ctrl/Cmd K search (public pages); `inner` sets the content width so the bar lines up with the page under it. */
export function LandingNav({
  search = false,
  inner = "max-w-[1240px] px-5 md:px-10",
}: { search?: boolean; inner?: string } = {}) {
  const [scrolled, setScrolled] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const reduced = useReducedMotion();
  const opener = React.useRef<HTMLButtonElement>(null);
  const menu = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (!open) return;
    const trigger = opener.current;
    menu.current?.querySelector("button")?.focus();
    const desktop = window.matchMedia("(min-width: 1024px)");
    const close = () => setOpen(false);
    desktop.addEventListener("change", close);
    return () => {
      desktop.removeEventListener("change", close);
      trigger?.focus({ preventScroll: true });
    };
  }, [open]);
  React.useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  React.useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-30 border-b transition-[background-color,border-color,backdrop-filter] duration-(--dur-base)",
          scrolled
            ? "border-line-subtle bg-surface/95 backdrop-blur-[12px]"
            : "border-transparent bg-surface",
        )}
      >
        <div
          className={cn(
            "relative mx-auto flex h-16 items-center justify-between",
            search && "h-14 md:h-16",
            inner,
          )}
        >
          <Link
            href="/"
            aria-label="Caliber home"
            className="flex h-11 items-center"
          >
            <span className="md:hidden">
              <CaliberLogo size={24} />
            </span>
            <span className="hidden md:inline-flex">
              <CaliberLogo size={28} />
            </span>
          </Link>

          <nav
            aria-label="Main"
            className="hidden items-center gap-5 lg:flex xl:gap-8"
          >
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="text-body-sm font-medium text-ink-2 transition-colors duration-(--dur-fast) hover:text-ink"
              >
                {l.label}
              </Link>
            ))}
            <Menu>
              <MenuTrigger className="inline-flex items-center gap-1 text-body-sm font-medium text-ink-2 outline-none hover:text-ink data-[state=open]:text-ink">
                Free tools
                <svg
                  viewBox="0 0 16 16"
                  className="size-3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="m4 6 4 4 4-4" />
                </svg>
              </MenuTrigger>
              <MenuContent align="center" className="w-70 p-1.5">
                {FREE_TOOLS.map((t) => (
                  <DropdownMenu.Item key={t.href} asChild>
                    <Link
                      href={t.href}
                      className="flex items-center gap-3 rounded-[12px] p-2 outline-none data-highlighted:bg-surface-2"
                    >
                      <ToolTile id={t.id} className="size-10" />
                      <span className="min-w-0">
                        <span className="block text-body-sm font-medium text-ink">
                          {t.label}
                        </span>
                        <span className="block text-caption text-ink-muted">
                          {t.line}
                        </span>
                      </span>
                    </Link>
                  </DropdownMenu.Item>
                ))}
              </MenuContent>
            </Menu>
          </nav>

          <div className="flex items-center gap-2">
            {search ? (
              <CommandSearch />
            ) : (
              <CommandSearch className="hidden lg:inline-flex lg:size-11 lg:p-0 [&>kbd]:hidden" />
            )}
            <Button asChild variant="ghost" className="hidden md:inline-flex">
              <Link href="/sign-in">Sign in</Link>
            </Button>
            <Button
              asChild
              shape="round"
              className="hidden px-5 md:inline-flex"
            >
              <Link href="/sign-in?start=1">Start free</Link>
            </Button>
            <Button
              asChild
              size="sm"
              shape="round"
              className={cn("md:hidden", !search && "h-10")}
            >
              <Link href="/sign-in?start=1">Start free</Link>
            </Button>
            <button
              ref={opener}
              aria-expanded={open}
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              className="grid size-11 place-items-center rounded-sm text-ink lg:hidden"
            >
              <svg
                viewBox="0 0 20 20"
                className="size-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M3 6h14M3 10h14M3 14h14" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open ? (
          <motion.div
            ref={menu}
            onKeyDown={(e) => {
              if (e.key === "Escape") setOpen(false);
              if (e.key !== "Tab") return;
              const links =
                e.currentTarget.querySelectorAll<HTMLElement>("button,a[href]");
              const first = links[0],
                last = links[links.length - 1];
              if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
              } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
              }
            }}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-60 flex flex-col bg-paper lg:hidden"
            initial={{ opacity: 0, y: reduced ? 0 : -8 }}
            animate={{
              opacity: 1,
              y: 0,
              transition: { duration: 0.2, ease: [0.16, 1, 0.3, 1] },
            }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
          >
            <div className="flex h-14 items-center justify-between px-4">
              <CaliberLogo size={24} />
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="grid size-11 place-items-center rounded-sm text-ink"
              >
                <svg
                  viewBox="0 0 20 20"
                  className="size-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="m5 5 10 10M15 5 5 15" />
                </svg>
              </button>
            </div>
            <nav aria-label="Main" className="flex-1 overflow-y-auto">
              {LINKS.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="flex h-14 items-center border-b border-line-subtle px-5 text-[22px] leading-7 font-semibold text-ink"
                >
                  {l.label}
                </Link>
              ))}
              <p className="px-5 pt-6 pb-2 text-kicker text-ink-muted">
                Free tools
              </p>
              {FREE_TOOLS.map((t) => (
                <Link
                  key={t.href}
                  href={t.href}
                  onClick={() => setOpen(false)}
                  className="flex h-12 items-center gap-3 px-5 text-body text-ink"
                >
                  <ToolTile id={t.id} className="size-8" />
                  {t.label}
                </Link>
              ))}
            </nav>
            <div className="grid gap-3 px-5 pt-4 pb-[max(16px,env(safe-area-inset-bottom))]">
              <Button asChild variant="secondary" size="lg">
                <Link href="/sign-in">Sign in</Link>
              </Button>
              <Button asChild size="lg">
                <Link href="/sign-in?start=1">Start free</Link>
              </Button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
