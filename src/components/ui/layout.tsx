"use client";
/*
 * Page frame from the UI kit.
 * Desktop: 248px sidebar (slate 2 background, hairline on the right) + content
 * column of max 1080px with 56px side padding. Sidebar: logo block on top,
 * grouped links (uppercase overline per group), a white pill that slides to the
 * current link, footer text pinned to the bottom.
 * Phone (under 768px): sticky 56px top bar (white 92% + blur) with the logo and
 * a menu button that drops the same nav as a floating panel; content padding 18px.
 * Sections: 56px top/bottom padding (40px on phone), a hairline under each.
 */
import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown } from "lucide-react";
import { Button } from "./button";
import { cn } from "@/lib/utils";

export type NavGroup = { title: string; links: { href: string; label: string }[] };

export function SideNav({ groups, current, onPick }: { groups: NavGroup[]; current?: string; onPick?: () => void }) {
  const id = React.useId();
  return (
    <nav>
      {groups.map((g) => (
        <div key={g.title} className="mb-3.5 flex flex-col gap-px">
          <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-[.06em] text-muted-foreground">{g.title}</div>
          {g.links.map((l) => {
            const on = current === l.href;
            return (
              <a
                key={l.href}
                href={l.href}
                onClick={onPick}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "relative rounded-lg px-2.5 py-1.5 text-sm font-medium text-ink-2 no-underline transition-colors duration-150 hover:bg-soft hover:text-ink focus-visible:outline-2 focus-visible:outline-ring",
                  on && "font-semibold text-ink hover:bg-transparent",
                )}
              >
                {on && (
                  <motion.span
                    layoutId={"nav-" + id}
                    className="absolute inset-0 rounded-lg bg-white shadow-[0_0_0_1px_var(--border),var(--sh-xs)]"
                    transition={{ type: "spring", stiffness: 520, damping: 40 }}
                  />
                )}
                <span className="relative">{l.label}</span>
              </a>
            );
          })}
        </div>
      ))}
    </nav>
  );
}

export function AppFrame({
  logo,
  brand,
  sub,
  groups,
  current,
  footer,
  children,
}: {
  logo: React.ReactNode; // e.g. <CaliberMark className="h-7" />
  brand: string;
  sub?: string;
  groups: NavGroup[];
  current?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);
  return (
    <>
      <header className="sticky top-0 z-20 hidden items-center justify-between border-b bg-white/92 px-4 py-2.5 backdrop-blur-md max-md:flex">
        <div className="flex items-center gap-2.5">
          {logo}
          <b className="text-sm font-bold">{brand}</b>
        </div>
        <div className="relative">
          <Button variant="secondary" size="sm" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            Menu
            <ChevronDown className={cn("transition-transform duration-200", open && "rotate-180")} />
          </Button>
          <AnimatePresence>
            {open && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.2, ease: [0.16, 1, 0.3, 1] } }}
                exit={{ opacity: 0, y: -4, scale: 0.98, transition: { duration: 0.12, ease: [0.7, 0, 0.84, 0] } }}
                className="absolute top-[calc(100%+8px)] right-0 w-60 origin-top-right rounded-[14px] bg-white px-1.5 pt-2.5 shadow-[0_0_0_1px_rgba(11,27,43,.06),var(--sh-lg)]"
              >
                <SideNav groups={groups} current={current} onPick={() => setOpen(false)} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>

      <div className="grid min-h-screen grid-cols-[248px_minmax(0,1fr)] max-md:block">
        <aside className="sticky top-0 flex h-screen flex-col gap-4.5 overflow-auto border-r bg-subtle px-3.5 py-5 max-md:hidden">
          <div className="flex items-center gap-2.5 px-2">
            {logo}
            <div>
              <b className="block text-sm font-bold tracking-[-.01em]">{brand}</b>
              {sub && <span className="block text-xs font-medium leading-tight text-muted-foreground">{sub}</span>}
            </div>
          </div>
          <SideNav groups={groups} current={current} />
          {footer && <div className="mt-auto px-2.5 text-xs leading-normal text-muted-foreground">{footer}</div>}
        </aside>
        <main className="mx-auto w-full max-w-[1080px] px-14 pb-24 max-md:px-4.5">{children}</main>
      </div>
    </>
  );
}

/* Page header: overline, 48px extra-bold title, one-line lede, optional right side (e.g. Cal). */
export function PageHeader({ kicker, title, lede, aside }: { kicker?: string; title: string; lede?: string; aside?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-8 border-b pt-14 pb-10 max-md:flex-col-reverse max-md:items-start max-md:pt-7 max-md:pb-8">
      <div>
        {kicker && <div className="mb-2 text-xs font-semibold uppercase tracking-[.06em] text-muted-foreground">{kicker}</div>}
        <h1 className="text-5xl font-extrabold leading-[52px] tracking-[-.035em] max-md:text-4xl max-md:leading-[42px]">{title}</h1>
        {lede && <p className="mt-2.5 max-w-[58ch] text-base leading-[26px] text-ink-2">{lede}</p>}
      </div>
      {aside}
    </div>
  );
}

/* Content section with overline, title, lede; content fades up once when scrolled into view. */
export function Section({ id, kicker, title, lede, children }: { id?: string; kicker?: string; title: string; lede?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="border-b py-14 max-md:py-10">
      {kicker && <div className="mb-2 text-xs font-semibold uppercase tracking-[.06em] text-muted-foreground">{kicker}</div>}
      <h2 className="text-[32px] font-extrabold leading-[38px] tracking-[-.03em] text-ink max-md:text-[28px] max-md:leading-[34px]">{title}</h2>
      {lede && <p className="mt-2.5 max-w-[58ch] text-base leading-[26px] text-ink-2">{lede}</p>}
      <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "0px 0px -80px 0px" }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}>
        {children}
      </motion.div>
    </section>
  );
}
