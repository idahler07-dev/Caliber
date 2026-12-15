"use client";

import * as React from "react";
import Link from "next/link";
import { DropdownMenu } from "radix-ui";
import { ChevronDown, Menu, X } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { CaliberLogo } from "@/components/ui/logo";

export const FREE_TOOLS = [
  { href: "/free-sat-test", label: "Free SAT check", line: "A short timed check and a score range" },
  { href: "/tools/sat-target", label: "SAT target calculator", line: "The score each college asks for" },
  { href: "/tools/gpa-converter", label: "GPA converter", line: "Your grades on the US 4.0 scale" },
  { href: "/tools/english-converter", label: "English score converter", line: "IELTS, TOEFL and Duolingo" },
  { href: "/tools/round-checker", label: "Early round checker", line: "Which ED and EA picks go together" },
  { href: "/tools/essay-grader", label: "Essay rubric grader", line: "A 0 to 100 score in six parts" },
];

const NAV = [
  { href: "/colleges/explore", label: "Colleges" },
  { href: "/sat-prep", label: "SAT prep" },
];

const navLink = "inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium text-ink-2 outline-2 outline-offset-2 outline-transparent transition-colors hover:bg-soft hover:text-ink focus-visible:outline-ring";

export function PublicHeader() {
  const [open, setOpen] = React.useState(false);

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
              <DropdownMenu.Trigger className={`${navLink} gap-1 data-[state=open]:bg-soft data-[state=open]:text-ink`}>
                Free tools
                <ChevronDown className="size-3.5" aria-hidden="true" />
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  align="start"
                  sideOffset={8}
                  className="z-50 w-[320px] rounded-[16px] bg-white p-1.5 shadow-[0_0_0_1px_var(--border),var(--sh-lg)] data-[state=open]:animate-[tip-in_.15s_var(--eo)]"
                >
                  {FREE_TOOLS.map((t) => (
                    <DropdownMenu.Item key={t.href} asChild>
                      <Link href={t.href} className="flex flex-col rounded-[10px] px-3 py-2 outline-none data-highlighted:bg-subtle">
                        <span className="text-sm font-medium text-ink">{t.label}</span>
                        <span className="text-label text-muted-foreground">{t.line}</span>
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
        <div className="max-h-[calc(100dvh-64px)] overflow-y-auto border-t bg-white px-4 pt-2 pb-4 md:hidden">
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
            <div className="mt-3 mb-1 px-2 text-label font-medium text-muted-foreground">Free tools</div>
            {FREE_TOOLS.map((t) => (
              <Link
                key={t.href}
                href={t.href}
                onClick={() => setOpen(false)}
                className="flex min-h-11 items-center rounded-lg px-2 text-sm font-medium text-ink-2 hover:bg-subtle hover:text-ink"
              >
                {t.label}
              </Link>
            ))}
            <div className="pt-4">
              <Button asChild size="lg" className="w-full">
                <Link href="/sign-in">Start free</Link>
              </Button>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
