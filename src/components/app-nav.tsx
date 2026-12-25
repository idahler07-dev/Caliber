"use client";

/*
 * Where you can go. Five places, the same order on a laptop and a phone.
 * Review, Vocab and practice open from SAT Overview, Compare from My list;
 * each still lights its place here.
 */

import * as React from "react";
import Link from "next/link";
import { Home, Colleges, Apply, Sat } from "@/components/icons/navigation";
import { Cal } from "@/components/ui/cal";
import type { Icon as IconType } from "@/components/ui/icons";
import { useSlide } from "@/components/ui/use-slide";
import { cn } from "@/lib/utils";

export type NavSubItem = { href: string; label: string };
export type NavItem = {
  href: string;
  label: string;
  /** None for Cal: he shows his own face. */
  icon: IconType | null;
  matchPrefix: string[];
  children?: NavSubItem[];
};

export const PLACES: NavItem[] = [
  { href: "/home", label: "Home", icon: Home, matchPrefix: ["/home"] },
  {
    href: "/colleges/explore",
    label: "Colleges",
    icon: Colleges,
    matchPrefix: ["/colleges"],
    children: [
      { href: "/colleges/explore", label: "Explore" },
      { href: "/colleges/list", label: "My list" },
    ],
  },
  {
    href: "/applications",
    label: "Apply",
    icon: Apply,
    matchPrefix: ["/applications", "/essays", "/deadlines", "/money"],
    children: [
      { href: "/applications", label: "Tracker" },
      { href: "/essays", label: "Essays" },
      { href: "/deadlines", label: "Deadlines" },
      { href: "/money", label: "Money" },
    ],
  },
  {
    href: "/sat",
    label: "SAT",
    icon: Sat,
    matchPrefix: ["/sat"],
    children: [
      { href: "/sat", label: "Overview" },
      { href: "/sat/bank", label: "Bank" },
      { href: "/sat/tests", label: "Tests" },
      { href: "/sat/progress", label: "Progress" },
    ],
  },
  { href: "/cal", label: "Cal", icon: null, matchPrefix: ["/cal"] },
];

export function isMatch(pathname: string, prefixes: string[]): boolean {
  return prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

/* The page inside a place. None on pages opened from another page, like Review. */
function activeChild(item: NavItem, pathname: string): string | null {
  return item.children?.find((c) => pathname === c.href || (c.href !== "/sat" && pathname.startsWith(`${c.href}/`)))?.href ?? null;
}

/*
 * The highlight answers the tap at once, before the next page has loaded.
 * `path` is where the student is going; it falls back to the real one.
 */
export function useNavPath(pathname: string) {
  const [going, setGoing] = React.useState<string | null>(null);
  React.useEffect(() => setGoing(null), [pathname]);
  React.useEffect(() => {
    if (!going) return;
    const t = window.setTimeout(() => setGoing(null), 8000);
    return () => window.clearTimeout(t);
  }, [going]);
  const onGo = React.useCallback((e: React.MouseEvent, href: string) => {
    if (e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) setGoing(href);
  }, []);
  return { path: going ?? pathname, onGo };
}

type NavProps = { pathname: string; path: string; onGo: (e: React.MouseEvent, href: string) => void };

function PlaceIcon({ item, on }: { item: NavItem; on: boolean }) {
  const Icon = item.icon;
  return (
    <span className="-mx-0.5 grid size-7 shrink-0 place-items-center">
      {Icon ? (
        <span className="nav-chip" data-on={on ? "" : undefined}>
          <Icon className="size-[18px]" />
        </span>
      ) : (
        <Cal size={27} shadow={false} />
      )}
    </span>
  );
}

/** The phone's tab bar already marks the place with its own pill, so its icons stay plain. */
function TabIcon({ item, on }: { item: NavItem; on: boolean }) {
  const Icon = item.icon;
  return (
    <span className="grid size-6 shrink-0 place-items-center">
      {Icon ? <Icon className={cn("size-[22px] transition-colors duration-[180ms]", on ? "text-brand" : "text-ink-2")} /> : <Cal size={23} shadow={false} />}
    </span>
  );
}

/* ---------- Laptop: the sidebar list and its rail ---------- */

export function SideNav({ pathname, path, onGo, rail }: NavProps & { rail: boolean }) {
  const { track, pill } = useSlide(`${path} ${rail}`);
  return (
    <div ref={track} data-slide-track="raised" className="relative">
      <span ref={pill} className="nav-slide nav-raised rounded-xl" aria-hidden="true" />
      <ul className="flex flex-col gap-1">
        {PLACES.map((item) => {
          const inside = isMatch(path, item.matchPrefix);
          const child = inside ? activeChild(item, path) : null;
          const here = inside && (rail || !child);
          const realChild = activeChild(item, pathname);
          const current = !isMatch(pathname, item.matchPrefix)
            ? undefined
            : pathname === item.href && (rail || !item.children)
              ? "page"
              : rail || !realChild
                ? "location"
                : undefined;
          return (
            <li key={item.href} className="group/link relative">
              <div data-here={here ? "" : undefined} className="rounded-xl">
                <Link
                  href={item.href}
                  onClick={(e) => onGo(e, item.href)}
                  aria-current={current}
                  aria-label={rail ? item.label : undefined}
                  className={cn(
                    "nav-press flex h-11 origin-[24px_50%] items-center gap-3 rounded-xl px-3 text-[14px] leading-5 no-underline",
                    inside ? "font-semibold text-ink" : "font-medium text-ink-2 hover:text-ink",
                    !here && "hover:bg-[color-mix(in_srgb,var(--ink)_5%,transparent)]",
                  )}
                >
                  <PlaceIcon item={item} on={inside} />
                  {rail ? null : <span className="nav-label truncate">{item.label}</span>}
                </Link>
              </div>
              {rail ? (
                item.children ? (
                  <Flyout item={item} pathname={pathname} onGo={onGo} />
                ) : (
                  <Tip>{item.label}</Tip>
                )
              ) : item.children ? (
                <div className="nav-group" data-open={inside ? "" : undefined} inert={!inside}>
                  {/* The pages hang off a line under the place's icon; the marker sits at the open one. */}
                  <ul className="relative pt-0.5 pb-2 pl-9 before:absolute before:top-1 before:bottom-3 before:left-[23px] before:w-0.5 before:rounded-full before:bg-line">
                    {item.children.map((c) => (
                      <li key={c.href} data-here={child === c.href ? "" : undefined} className="relative mt-0.5 rounded-xl">
                        <span
                          aria-hidden="true"
                          className={cn(
                            "absolute top-1/2 -left-[14px] h-5 w-1 -translate-y-1/2 rounded-full bg-brand transition-[scale,opacity] duration-[180ms] ease-[var(--ease-app)]",
                            child === c.href ? "" : "scale-y-0 opacity-0",
                          )}
                        />
                        <Link
                          href={c.href}
                          onClick={(e) => onGo(e, c.href)}
                          aria-current={pathname === c.href ? "page" : realChild === c.href ? "location" : undefined}
                          className={cn(
                            "nav-press flex h-9 origin-left items-center rounded-xl focus-visible:outline-offset-[-2px] px-3 text-[14px] leading-5 no-underline",
                            child === c.href
                              ? "font-semibold text-ink"
                              : "font-medium text-ink-muted hover:bg-[color-mix(in_srgb,var(--ink)_5%,transparent)] hover:text-ink",
                          )}
                        >
                          {c.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* The rail shows a place's pages beside its icon, on hover or keyboard focus. */
function Flyout({ item, pathname, onGo }: { item: NavItem } & Pick<NavProps, "pathname" | "onGo">) {
  const child = activeChild(item, pathname);
  return (
    <div className="invisible absolute top-0 left-full z-50 -translate-x-1 pl-2 opacity-0 transition-[opacity,transform,visibility] delay-100 duration-[180ms] ease-[var(--ease-app)] group-focus-within/link:visible group-focus-within/link:translate-x-0 group-focus-within/link:opacity-100 group-focus-within/link:delay-0 group-hover/link:visible group-hover/link:translate-x-0 group-hover/link:opacity-100 group-hover/link:delay-0">
      <div className="w-[184px] rounded-[18px] border border-line bg-surface p-2 shadow-[var(--shadow-md)]">
        <p className="px-3 pt-1.5 pb-1 text-[13px] leading-[18px] font-medium text-ink-muted">{item.label}</p>
        {item.children?.map((c) => (
          <Link
            key={c.href}
            href={c.href}
            onClick={(e) => onGo(e, c.href)}
            aria-current={child === c.href ? "page" : undefined}
            className={cn(
              "nav-press flex h-9 origin-left items-center rounded-xl px-3 text-[14px] leading-5 no-underline",
              child === c.href ? "bg-[var(--nav-here)] font-semibold text-ink" : "font-medium text-ink-2 hover:bg-surface-2 hover:text-ink",
            )}
          >
            {c.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

/* Right-side tooltip for the rail. */
export function Tip({ children }: { children: React.ReactNode }) {
  return (
    <span
      role="tooltip"
      className="pointer-events-none absolute top-1/2 left-[calc(100%+10px)] z-50 -translate-y-1/2 rounded-lg bg-ink px-2.5 py-1 text-[13px] leading-[18px] font-medium whitespace-nowrap text-surface opacity-0 transition-opacity duration-100 group-hover/link:opacity-100 group-hover/link:delay-[120ms] group-focus-visible/link:opacity-100"
    >
      {children}
    </span>
  );
}

/* ---------- Phone: the five tabs and the pages of a place ---------- */

export function PhoneTabs({ pathname, path, onGo }: NavProps) {
  const place = PLACES.find((p) => isMatch(path, p.matchPrefix));
  const { track, pill } = useSlide(place?.href ?? "");
  return (
    <nav
      aria-label="Tabs"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line-subtle bg-surface px-2 pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <div ref={track} data-slide-track="" className="relative mx-auto max-w-[480px]">
        <span ref={pill} className="nav-slide rounded-2xl bg-[var(--nav-here)]" aria-hidden="true" />
        <ul className="relative grid h-14 grid-cols-5 items-center">
          {PLACES.map((tab) => {
            const on = tab === place;
            return (
              <li key={tab.href} data-here={on ? "" : undefined} className="relative rounded-2xl">
                <Link
                  href={tab.href}
                  onClick={(e) => onGo(e, tab.href)}
                  aria-current={isMatch(pathname, tab.matchPrefix) ? "page" : undefined}
                  className={cn(
                    "nav-press flex h-[50px] flex-col items-center justify-center gap-px rounded-2xl text-[13px] leading-[18px] no-underline max-[360px]:text-[12px]",
                    on ? "font-semibold text-ink" : "font-medium text-ink-2",
                  )}
                >
                  <span data-cal-place={!tab.icon && !isMatch(pathname, ["/cal", "/home"]) ? "dock" : undefined} className="grid">
                    <TabIcon item={tab} on={on} />
                  </span>
                  {tab.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}

/* The pages of the current place, at the top of the page. Hidden on pages opened from another page. */
export function PlacePages({ pathname, path, onGo }: NavProps) {
  const place = PLACES.find((p) => isMatch(path, p.matchPrefix));
  if (!place?.children?.some((c) => c.href === path)) return null;
  return <PageSwitch key={place.href} pages={place.children} pathname={pathname} path={path} onGo={onGo} />;
}

function PageSwitch({ pages, pathname, path, onGo }: NavProps & { pages: NavSubItem[] }) {
  const { track, pill } = useSlide(path);
  return (
    <nav aria-label="Section" className="pt-1 pb-4 md:hidden">
      <div ref={track} data-slide-track="" className="relative rounded-full bg-surface-2">
        <span ref={pill} className="nav-slide rounded-full border-4 border-surface-2 bg-surface" aria-hidden="true" />
        <ul className="relative grid auto-cols-fr grid-flow-col">
          {pages.map((c) => (
            <li key={c.href} data-here={path === c.href ? "" : undefined} className="relative">
              <Link
                href={c.href}
                onClick={(e) => onGo(e, c.href)}
                aria-current={pathname === c.href ? "page" : undefined}
                className={cn(
                  "nav-press flex h-11 items-center justify-center rounded-full text-[14px] leading-5 whitespace-nowrap no-underline max-[360px]:text-[13px]",
                  path === c.href ? "font-semibold text-ink" : "font-medium text-ink-2",
                )}
              >
                {c.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
