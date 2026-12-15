"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, X } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { CaliberLogo } from "@/components/ui/logo";

export function PublicHeader() {
  const [open, setOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-30 border-b bg-white/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Link href="/" className="inline-flex min-h-11 items-center">
            <CaliberLogo className="h-7" />
          </Link>

          <nav aria-label="Public navigation" className="hidden items-center gap-6 md:flex">
            <Link
              href="/colleges/explore"
              className="text-sm font-semibold text-ink-2 transition-colors hover:text-ink"
            >
              Explore colleges
            </Link>
            <Link
              href="/sat-prep"
              className="text-sm font-semibold text-ink-2 transition-colors hover:text-ink"
            >
              SAT prep
            </Link>
            <Link
              href="/tools/gpa-converter"
              className="text-sm font-semibold text-ink-2 transition-colors hover:text-ink"
            >
              GPA converter
            </Link>
            <Link
              href="/tools/sat-target"
              className="text-sm font-semibold text-ink-2 transition-colors hover:text-ink"
            >
              SAT target
            </Link>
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
        <div className="border-t bg-white px-4 py-3 md:hidden">
          <nav aria-label="Mobile public navigation" className="flex flex-col gap-1">
            <Link
              href="/colleges/explore"
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center rounded-lg px-2 text-sm font-semibold text-ink hover:bg-subtle"
            >
              Explore colleges
            </Link>
            <Link
              href="/sat-prep"
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center rounded-lg px-2 text-sm font-semibold text-ink hover:bg-subtle"
            >
              SAT prep
            </Link>
            <Link
              href="/tools/gpa-converter"
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center rounded-lg px-2 text-sm font-semibold text-ink hover:bg-subtle"
            >
              GPA converter
            </Link>
            <Link
              href="/tools/sat-target"
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center rounded-lg px-2 text-sm font-semibold text-ink hover:bg-subtle"
            >
              SAT target
            </Link>
            <Link
              href="/terms"
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center rounded-lg px-2 text-sm font-semibold text-ink hover:bg-subtle"
            >
              Terms
            </Link>
            <Link
              href="/privacy"
              onClick={() => setOpen(false)}
              className="flex min-h-11 items-center rounded-lg px-2 text-sm font-semibold text-ink hover:bg-subtle"
            >
              Privacy
            </Link>
            <div className="pt-2">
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
