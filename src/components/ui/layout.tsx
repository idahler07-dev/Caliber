"use client";
/*
 * App frame, from the UI kit and PLAN.md 3.2.
 * Desktop (1024px+): 248px sidebar (slate 2, hairline on the right): logo block,
 *   grouped links with an icon and a small sentence-case label per group, a white pill
 *   that slides to the current link, footer pinned to the bottom.
 * Tablet (768-1023px): the sidebar shrinks to a 64px icon rail; labels become tooltips.
 * Phone (under 768px): 56px top bar (white 92% + blur) with the logo or a back
 *   arrow, the page title and actions (Ask Cal, avatar); 5 bottom tabs.
 * Content column up to 1080px with 56px side padding (18px on phone).
 */
import { Print, type PrintName } from "@/components/icons/print";
import * as React from "react";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { ArrowLeft, type Icon } from "./icons";
import { Tooltip } from "./overlays";
import { cn } from "@/lib/utils";

export type NavLink = { href: string; label: string; icon?: Icon };
export type NavGroup = { title?: string; links: NavLink[] };

const SPRING = { type: "spring", stiffness: 520, damping: 40 } as const;

export function SideNav({ groups, current, rail = false }: { groups: NavGroup[]; current?: string; rail?: boolean }) {
  const id = React.useId();
  return (
    <nav aria-label="Main" className="flex flex-col gap-3.5">
      {groups.map((g, gi) => (
        <div key={g.title ?? gi} className="flex flex-col gap-px">
          {g.title &&
            (rail ? (
              <div className="mx-auto my-1.5 h-px w-6 bg-border" aria-hidden="true" />
            ) : (
              <div className="px-2.5 py-1.5 text-label font-medium text-muted-foreground">{g.title}</div>
            ))}
          {g.links.map((l) => {
            const on = current === l.href;
            const Icon = l.icon;
            const link = (
              <a
                key={l.href}
                href={l.href}
                aria-current={on ? "page" : undefined}
                aria-label={rail ? l.label : undefined}
                className={cn(
                  "relative flex items-center gap-2.5 rounded-lg text-sm font-medium text-ink-2 no-underline outline-2 -outline-offset-2 outline-transparent transition-colors duration-150 hover:bg-soft hover:text-ink focus-visible:outline-ring",
                  rail ? "mx-auto size-10 justify-center" : "h-9 px-2.5",
                  on && "font-semibold text-ink hover:bg-transparent",
                )}
              >
                {on && <motion.span layoutId={"nav-" + id} className="absolute inset-0 rounded-lg bg-white shadow-[0_0_0_1px_var(--border),var(--sh-xs)]" transition={SPRING} />}
                {Icon && <Icon filled={on} className={cn("relative size-[18px] shrink-0", on ? "text-ink" : "text-muted-foreground")} aria-hidden="true" />}
                {!rail && <span className="relative truncate">{l.label}</span>}
              </a>
            );
            return rail ? (
              <Tooltip key={l.href} content={l.label} side="right">
                {link}
              </Tooltip>
            ) : (
              link
            );
          })}
        </div>
      ))}
    </nav>
  );
}

/* True at or above a width; false on the server and the first render, so the rail is the default. */
function useMinWidth(px: number) {
  const [on, setOn] = React.useState(false);
  React.useEffect(() => {
    const mq = window.matchMedia(`(min-width: ${px}px)`);
    const set = () => setOn(mq.matches);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, [px]);
  return on;
}

/* Phone bottom tabs (PLAN 3.2): Home, Colleges, Apply, SAT, Cal. */
export function BottomTabs({ tabs, current }: { tabs: NavLink[]; current?: string }) {
  const id = React.useId();
  return (
    <nav
      aria-label="Main tabs"
      className="fixed inset-x-0 bottom-0 z-30 border-t bg-white/92 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <ul className="grid" style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}>
        {tabs.map((t) => {
          const on = current === t.href;
          const Icon = t.icon;
          return (
            <li key={t.href}>
              <a
                href={t.href}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "flex h-[60px] flex-col items-center justify-center gap-1 text-overline font-semibold no-underline outline-2 -outline-offset-4 outline-transparent transition-colors duration-150 focus-visible:outline-ring",
                  on ? "text-ink" : "text-muted-foreground",
                )}
              >
                <span className="relative grid h-7 w-14 place-items-center">
                  {/* the current tab sits on a soft pill that slides between tabs */}
                  {on && <motion.span layoutId={"tab-" + id} className="absolute inset-0 rounded-full bg-soft" transition={SPRING} />}
                  {Icon && <Icon filled={on} className="relative size-[22px]" aria-hidden="true" />}
                </span>
                {t.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/* Phone top bar: logo (or back arrow on inner pages), title, actions. */
export function TopBar({ logo, title, back, actions }: { logo: React.ReactNode; title?: string; back?: string; actions?: React.ReactNode }) {
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b bg-white/92 px-2 backdrop-blur-md md:hidden">
      {back ? (
        <a href={back} aria-label="Back" className="grid size-11 place-items-center rounded-full text-ink outline-2 -outline-offset-4 outline-transparent hover:bg-soft focus-visible:outline-ring">
          <ArrowLeft className="size-5" />
        </a>
      ) : (
        <div className="flex h-11 items-center pl-2">{logo}</div>
      )}
      {title && <b className="min-w-0 flex-1 truncate text-body font-semibold tracking-[-.01em]">{title}</b>}
      <div className="ml-auto flex items-center gap-1.5">{actions}</div>
    </header>
  );
}

export function AppFrame({
  logo,
  mark,
  brand,
  sub,
  groups,
  tabs,
  current,
  title,
  back,
  actions,
  footer,
  children,
}: {
  logo: React.ReactNode; // full logo, e.g. <CaliberLogo />
  mark: React.ReactNode; // the C alone, for the tablet rail
  brand?: string;
  sub?: string;
  groups: NavGroup[];
  tabs: NavLink[]; // phone bottom tabs, 5 at most
  current?: string;
  title?: string; // phone top bar title on inner pages
  back?: string; // phone back link on inner pages
  actions?: React.ReactNode; // phone top bar right side
  footer?: React.ReactNode;
  children: React.ReactNode;
}) {
  const wide = useMinWidth(1024);
  return (
    <div className="min-h-dvh">
      <TopBar logo={logo} title={title} back={back} actions={actions} />
      <div className="md:grid md:grid-cols-[64px_minmax(0,1fr)] lg:grid-cols-[248px_minmax(0,1fr)]">
        <aside aria-label="Sidebar" className="sticky top-0 hidden h-dvh flex-col gap-5 overflow-y-auto border-r bg-subtle py-5 md:flex md:px-2 lg:px-3.5">
          <div className="flex h-9 items-center justify-center lg:hidden">{mark}</div>
          <div className="hidden items-center gap-2.5 px-2.5 lg:flex">
            {logo}
            {brand && (
              <div className="sr-only">
                {brand}
                {sub && `, ${sub}`}
              </div>
            )}
          </div>
          <SideNav groups={groups} current={current} rail={!wide} />
          {footer && <div className="mt-auto hidden px-2.5 text-xs leading-normal text-muted-foreground lg:block">{footer}</div>}
        </aside>
        <main id="main" className="mx-auto w-full max-w-[1080px] px-14 pb-24 max-lg:px-10 max-md:px-4.5 max-md:pb-28">
          {children}
        </main>
      </div>
      <BottomTabs tabs={tabs} current={current} />
    </div>
  );
}

/* Page header (PLAN 11.3): overline, H1 32/40, one-line description, actions on the right (under the title on phone). */
/*
 * Page title block (spec 04, 1.3): h1 36/44 (28/34 on phones), an optional one-line
 * description in muted ink, and up to one primary plus one secondary action on the
 * title's baseline. 32px below. No kicker, ever: the old prop is accepted and ignored.
 * On phones the Apply and SAT pages get their section tabs under the title (spec 04, 3).
 */
const APPLY_TABS = [
  { href: "/applications", label: "Tracker" },
  { href: "/deadlines", label: "Deadlines" },
  { href: "/essays", label: "Essays" },
  { href: "/money", label: "Money" },
];
const PRIMARY_SAT = ["/sat", "/sat/practice", "/sat/progress"];
const SAT_TABS = [
  { href: "/sat", label: "Overview" },
  { href: "/sat/bank", label: "Bank" },
  { href: "/sat/vocab", label: "Vocab" },
  { href: "/sat/practice", label: "Focus" },
  { href: "/sat/tests", label: "Tests" },
  { href: "/sat/review", label: "Review" },
  { href: "/sat/progress", label: "Progress" },
];

export function PageHeader({
  title,
  lede,
  aside,
}: {
  /** @deprecated Kickers are gone (spec 04, 1.3). Ignored. */
  kicker?: string;
  title: string;
  lede?: string;
  aside?: React.ReactNode;
}) {
  const path = usePathname() ?? "";
  const sections: Partial<Record<string, PrintName>> = {
    "/colleges/list": "campus", "/colleges/compare": "campus", "/money": "aid",
    "/deadlines": "date", "/essays": "essay", "/sat/tests": "book",
    "/sat/review": "book", "/free-sat-test": "book", "/sat/official": "tools",
  };
  const art = sections[path];
  const tabs = APPLY_TABS.some((t) => path === t.href || path.startsWith(`${t.href}/`))
    ? APPLY_TABS
    : path === "/sat" || path.startsWith("/sat/")
      ? SAT_TABS
      : null;
  const current = tabs
    ?.filter((t) => path === t.href || path.startsWith(`${t.href}/`))
    .sort((x, y) => y.href.length - x.href.length)[0]?.href;
  return (
    <div className="pt-2 pb-2">
      <div className="flex items-end justify-between gap-6 max-md:flex-col max-md:items-stretch max-md:gap-4">
        <div className="min-w-0 flex-1">
          {art && <Print name={art} className="float-right ml-3 w-[20%] max-w-24 md:float-left md:mr-5 md:ml-0" />}
          <h1 className="text-[32px] leading-10 font-semibold tracking-[-0.025em] text-balance text-ink max-md:text-[28px] max-md:leading-9">{title}</h1>
          {lede && <p className="mt-2 max-w-[640px] text-[15px] leading-6 text-ink-muted">{lede}</p>}
        </div>
        {aside && <div className="flex shrink-0 items-center gap-2 max-md:[&>*]:flex-1">{aside}</div>}
      </div>
      {tabs === SAT_TABS ? (
        <nav aria-label="Section" className="mt-4 flex items-center gap-1 border-b md:hidden">
          {SAT_TABS.filter((t) => PRIMARY_SAT.includes(t.href)).map((t) => (
            <a key={t.href} href={t.href} aria-current={current === t.href ? "page" : undefined}
              className={cn("flex min-h-11 flex-1 items-center justify-center border-b-2 text-[13px] font-semibold no-underline",
                current === t.href ? "border-ink text-ink" : "border-transparent text-ink-2")}>
              {t.label}
            </a>
          ))}
          <select aria-label="More SAT pages" value={current && !PRIMARY_SAT.includes(current) ? current : ""} onChange={(e) => { const href = e.target.value; e.target.value = current && !PRIMARY_SAT.includes(current) ? current : ""; location.href = href; }}
            className="min-h-11 w-[26%] min-w-0 bg-transparent text-[13px] font-semibold text-ink">
            <option value="" disabled>More</option>
            {SAT_TABS.filter((t) => !PRIMARY_SAT.includes(t.href)).map((t) => <option key={t.href} value={t.href}>{t.label}</option>)}
            <option value="/sat#scores">Scores</option>
          </select>
        </nav>
      ) : tabs ? (

        <nav
          aria-label="Section"
          className="no-scrollbar -mx-5 mt-4 flex h-11 gap-6 overflow-x-auto border-b border-line px-5 [mask-image:linear-gradient(to_right,#000_calc(100%-24px),transparent)] md:hidden"
        >
          {tabs.map((t) => (
            <a
              key={t.href}
              href={t.href}
              aria-current={current === t.href ? "page" : undefined}
              ref={current === t.href ? (el) => el?.scrollIntoView({ block: "nearest", inline: "nearest" }) : undefined}
              className={cn(
                "relative flex shrink-0 items-center text-[14px] leading-5 font-medium whitespace-nowrap no-underline",
                current === t.href ? "text-ink" : "text-ink-muted",
              )}
            >
              {t.label}
              {current === t.href ? <span className="absolute inset-x-0 bottom-0 h-0.5 bg-ink" aria-hidden="true" /> : null}
            </a>
          ))}
        </nav>
      ) : null}
    </div>
  );
}

/* Content section (PLAN 11.3): overline, H2 24/32, lede; content fades up once when scrolled into view. */
export function Section({ id, kicker, title, lede, children }: { id?: string; kicker?: string; title: string; lede?: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={id ? `${id}-title` : undefined} className="border-b py-12 last:border-b-0 max-md:py-8">
      {kicker && <div className="mb-1.5 text-[13px] font-medium text-muted-foreground">{kicker}</div>}
      <h2 id={id ? `${id}-title` : undefined} className="t-h2 text-ink">
        {title}
      </h2>
      {lede && <p className="t-body mt-1.5 text-ink-2">{lede}</p>}
      <motion.div
        className="mt-6"
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "0px 0px -80px 0px" }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.div>
    </section>
  );
}
