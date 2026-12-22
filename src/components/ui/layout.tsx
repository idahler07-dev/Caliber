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

/*
 * Page title block (SYS-06): the title, one optional line, actions on the right
 * (below the title at full width on phone). No artwork beside the title.
 * On phones each area shows its section tabs under the title.
 */
const SECTION_TABS = [
  [
    { href: "/colleges/explore", label: "Explore" },
    { href: "/colleges/list", label: "My list" },
    { href: "/colleges/compare", label: "Compare" },
  ],
  [
    { href: "/applications", label: "Tracker" },
    { href: "/deadlines", label: "Deadlines" },
    { href: "/essays", label: "Essays" },
    { href: "/money", label: "Money" },
  ],
  [
    { href: "/sat", label: "Overview" },
    { href: "/sat/bank", label: "Bank" },
    { href: "/sat/tests", label: "Tests" },
    { href: "/sat/review", label: "Review" },
    { href: "/sat/vocab", label: "Vocab" },
    { href: "/sat/progress", label: "Progress" },
  ],
];
const within = (path: string, href: string) => path === href || path.startsWith(`${href}/`);

export function SectionTabs({ className }: { className?: string }) {
  const path = usePathname() ?? "";
  const tabs = SECTION_TABS.find((set) => set.some((t) => within(path, t.href)));
  if (!tabs) return null;
  const current = tabs.filter((t) => within(path, t.href)).sort((x, y) => y.href.length - x.href.length)[0]?.href;
  return (
    <nav
      aria-label="Section"
      className={cn(
        "no-scrollbar -mx-5 mt-3 flex h-11 gap-6 overflow-x-auto border-b border-line px-5 md:hidden",
        tabs.length > 4 && "[mask-image:linear-gradient(to_right,#000_calc(100%-32px),transparent)]",
        className,
      )}
    >
      {tabs.map((t) => (
        <a
          key={t.href}
          href={t.href}
          aria-current={current === t.href ? "page" : undefined}
          ref={current === t.href ? (el) => { const nav = el?.parentElement; if (el && nav) nav.scrollLeft = el.offsetLeft - nav.offsetLeft - (nav.clientWidth - el.clientWidth) / 2; } : undefined}
          className={cn("relative flex shrink-0 items-center text-ui whitespace-nowrap no-underline last:mr-5", current === t.href ? "text-ink" : "text-ink-muted")}
        >
          {t.label}
          {current === t.href ? <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-ink" aria-hidden="true" /> : null}
        </a>
      ))}
    </nav>
  );
}

export function PageHeader({
  title,
  lede,
  aside,
}: {
  /** @deprecated Kickers are gone. Ignored. */
  kicker?: string;
  title: React.ReactNode;
  /** One line, 60 characters at most. */
  lede?: React.ReactNode;
  /** Actions, right of the title. */
  aside?: React.ReactNode;
}) {
  return (
    <div className="pt-3 pb-2 md:pt-8">
      <div className="flex items-end justify-between gap-6 max-md:flex-col max-md:items-stretch max-md:gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-page text-balance text-ink">{title}</h1>
          {lede && <p className="mt-1.5 max-w-[640px] text-body text-ink-muted">{lede}</p>}
        </div>
        {aside && <div className="flex shrink-0 items-center gap-2 max-md:[&>*]:flex-1">{aside}</div>}
      </div>
      <SectionTabs />
    </div>
  );
}

/*
 * The one page frame (SYS-05): 1040 wide, centred, title always in the same place.
 * "full" gives the content all of it; "aside" gives 712 + 40 + 288, the aside
 * goes below on phones. Children stack with 40px between sections (32 on phone).
 */
export function PageFrame({
  title,
  lede,
  actions,
  layout = "full",
  aside,
  className,
  children,
}: {
  title?: React.ReactNode;
  lede?: React.ReactNode;
  actions?: React.ReactNode;
  layout?: "full" | "aside";
  aside?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  const split = layout === "aside";
  return (
    <div className="mx-auto w-full max-w-[1040px] pb-10">
      {title ? <PageHeader title={title} lede={lede} aside={actions} /> : null}
      <div className={cn(title && "mt-5", split && "grid grid-cols-1 items-start gap-8 min-[1080px]:grid-cols-[minmax(0,712fr)_minmax(0,288fr)] min-[1080px]:gap-10")}>
        <div className={cn("flex min-w-0 flex-col gap-8 md:gap-10", className)}>{children}</div>
        {split && aside ? <aside className="flex min-w-0 flex-col gap-5">{aside}</aside> : null}
      </div>
    </div>
  );
}

/** Section heading inside a page: 20/28, an optional count, one quiet link on the right. */
export function SectionTitle({ title, count, id, action, className }: { title: string; count?: React.ReactNode; id?: string; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("mb-3 flex min-h-8 items-center justify-between gap-4", className)}>
      <h2 id={id} className="flex min-w-0 items-baseline gap-2 text-section text-ink">
        {title}
        {count != null ? <span className="num text-small text-ink-muted">{count}</span> : null}
      </h2>
      {action}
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
