"use client";

/*
 * Signed-in app shell (pixel spec 04, sections 1 to 3).
 *
 * 1280+: a 248px sidebar on the paper and the page in an inset panel
 *   (margin 8 8 8 0, radius 20, surface, hairline), which scrolls on its own.
 *   The sidebar can collapse to a 64px rail (kept in localStorage, Cmd/Ctrl+\).
 * 768 to 1279: the rail and the inset panel; the rail opens to the full sidebar on request.
 * Under 768: no panel. A 56px top bar (title or back link, search, avatar),
 *   the content on the surface, and a five-tab bottom bar.
 */

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { Dialog as D } from "radix-ui";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  CreditCard,
  Flag,
  Database,
  LogOut,
  Settings,
  Shield,
  SidebarToggle,
  User,
  Users,
} from "@/components/ui/icons";
import type { Icon as IconType } from "@/components/ui/icons";
import { Kbd } from "@/components/ui/controls";
import { Home, Campus, Checklist, Pen, Coin, Book, Chat as CalGlyph, Search } from "@/components/icons/navigation";
import { Cal } from "@/components/ui/cal";
import { useCalArrival } from "@/components/ui/use-cal-arrival";
import { CaliberLogo, CaliberMark } from "@/components/ui/logo";
import { ToolTile } from "@/components/landing/tool-tile";
import { FREE_TOOLS, type ToolId } from "@/lib/free-tools";
import { cn } from "@/lib/utils";

export type AppShellUser = {
  name: string;
  email: string;
  role?: string;
  tier: string;
  profilePercent: number;
  /** Shown under the name in the account row: "Class of 2027". */
  classOf?: number | null;
};

type NavSubItem = { href: string; label: string };
type NavItem = {
  href: string;
  label: string;
  icon: IconType;
  matchPrefix: string[];
  children?: NavSubItem[];
};

const GROUP_ONE: NavItem[] = [
  { href: "/home", label: "Home", icon: Home, matchPrefix: ["/home"] },
  {
    href: "/colleges/explore",
    label: "Colleges",
    icon: Campus,
    matchPrefix: ["/colleges"],
    children: [
      { href: "/colleges/explore", label: "Explore" },
      { href: "/colleges/list", label: "My list" },
      { href: "/colleges/compare", label: "Compare" },
    ],
  },
  {
    href: "/applications",
    label: "Applications",
    icon: Checklist,
    matchPrefix: ["/applications", "/deadlines"],
    children: [
      { href: "/applications", label: "Tracker" },
      { href: "/deadlines", label: "Deadlines" },
    ],
  },
  { href: "/essays", label: "Essays", icon: Pen, matchPrefix: ["/essays"] },
  { href: "/money", label: "Money & aid", icon: Coin, matchPrefix: ["/money"] },
];

const GROUP_TWO: NavItem[] = [
  {
    href: "/sat",
    label: "SAT",
    icon: Book,
    matchPrefix: ["/sat"],
    children: [
      { href: "/sat", label: "Overview" },
      { href: "/sat/bank", label: "Question bank" },
      { href: "/sat/tests", label: "Practice tests" },
      { href: "/sat/review", label: "Review" },
      { href: "/sat/vocab", label: "Vocab" },
      { href: "/sat/progress", label: "Progress" },
    ],
  },
  { href: "/cal", label: "Cal", icon: CalGlyph, matchPrefix: ["/cal"] },
];

const PHONE_TABS: NavItem[] = [
  { href: "/home", label: "Home", icon: Home, matchPrefix: ["/home"] },
  { href: "/colleges/explore", label: "Colleges", icon: Campus, matchPrefix: ["/colleges"] },
  { href: "/applications", label: "Apply", icon: Checklist, matchPrefix: ["/applications", "/deadlines", "/essays", "/money"] },
  { href: "/sat", label: "SAT", icon: Book, matchPrefix: ["/sat"] },
  { href: "/cal", label: "Cal", icon: CalGlyph, matchPrefix: ["/cal"] },
];

/* [prefix, page title, parent label, parent href]. A parent makes the page depth 2. */
const TITLES: [string, string, string?, string?][] = [
  ["/colleges/explore", "Explore"],
  ["/colleges/list", "My list"],
  ["/colleges/compare", "Compare"],
  ["/colleges/", "College", "Explore", "/colleges/explore"],
  ["/colleges", "Colleges"],
  ["/applications", "Applications"],
  ["/deadlines", "Deadlines"],
  ["/money", "Money & aid"],
  ["/sat/bank", "Question bank"],
  ["/sat/practice", "Focus practice"],
  ["/sat/tests/", "Practice test", "Practice tests", "/sat/tests"],
  ["/sat/tests", "Practice tests"],
  ["/sat/review", "Review"],
  ["/sat/progress", "Progress"],
  ["/sat/official", "Official questions", "Question bank", "/sat/bank"],
  ["/sat/vocab", "Vocab", "SAT", "/sat"],
  ["/sat", "SAT"],
  ["/essays/build", "Build my essay", "Essays", "/essays"],
  ["/essays/", "Essay", "Essays", "/essays"],
  ["/essays", "Essays"],
  ["/cal", "Cal"],
  ["/profile", "Profile"],
  ["/settings/plan", "Plan & billing", "Settings", "/settings"],
  ["/settings/parent", "Parent access", "Settings", "/settings"],
  ["/settings/data", "Your data", "Settings", "/settings"],
  ["/settings", "Settings"],
  ["/manage", "College admin"],
  ["/home", "Home"],
];

function titleFor(pathname: string) {
  return TITLES.find(([p]) => (p.endsWith("/") ? pathname.startsWith(p) && pathname.length > p.length : isMatch(pathname, [p])));
}

const QUICK_LINKS: Hit[] = [
  ...[...GROUP_ONE, ...GROUP_TWO].flatMap((i) =>
    i.children
      ? i.children.map((c) => ({ href: c.href, label: `${i.label}: ${c.label}`, group: "Pages" as const }))
      : [{ href: i.href, label: i.label, group: "Pages" as const }],
  ),
  { href: "/sat/practice", label: "SAT: Focus practice", group: "Pages" },
  { href: "/settings", label: "Settings", group: "Pages" },
  { href: "/settings/plan", label: "Plan & billing", group: "Pages" },
  { href: "/settings/data", label: "Your data", group: "Pages" },
  { href: "/settings/parent", label: "Parent access", group: "Pages" },
  ...FREE_TOOLS.map((t) => ({ href: t.href, label: t.label, group: "Tools" as const, tool: t.id })),
];

type Hit = { href: string; label: string; group: "Pages" | "Tools" | "Colleges" | "Recent"; tool?: ToolId; line?: string };

const EXPO = [0.16, 1, 0.3, 1] as const;
const GENTLE = { type: "spring", stiffness: 260, damping: 32, mass: 0.9 } as const;

function isMatch(pathname: string, prefixes: string[]): boolean {
  return prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return "ST";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const isTyping = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName));

/* Sidebar collapsed by the user, kept across visits. Starts open on the server. */
function useCollapsed() {
  const [collapsed, setCollapsed] = React.useState(false);
  React.useEffect(() => {
    try {
      setCollapsed(window.localStorage.getItem("caliber.sidebar") === "closed");
    } catch {}
  }, []);
  const toggle = React.useCallback(() => {
    setCollapsed((c) => {
      try {
        window.localStorage.setItem("caliber.sidebar", c ? "open" : "closed");
      } catch {}
      return !c;
    });
  }, []);
  return [collapsed, toggle] as const;
}

/* Under 1280 the sidebar is always the rail. */
function useWide() {
  const [wide, setWide] = React.useState(true);
  React.useEffect(() => {
    const mq = window.matchMedia("(min-width: 1280px)");
    const set = () => setWide(mq.matches);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);
  return wide;
}

/* How far the page has scrolled: the inset panel on 768+, the window on phones. */
function useScrollTop(panel: React.RefObject<HTMLDivElement | null>, pathname: string) {
  const [top, setTop] = React.useState(0);
  React.useEffect(() => {
    const el = panel.current;
    const read = () => setTop(Math.max(el && el.scrollHeight > el.clientHeight ? el.scrollTop : 0, window.scrollY));
    read();
    el?.addEventListener("scroll", read, { passive: true });
    window.addEventListener("scroll", read, { passive: true });
    return () => {
      el?.removeEventListener("scroll", read);
      window.removeEventListener("scroll", read);
    };
  }, [panel, pathname]);
  return top;
}

export function AppShell({ user, children }: { user: AppShellUser; children: React.ReactNode }) {
  const pathname = usePathname();
  useCalArrival(pathname);
  const showDock = pathname !== "/home" && pathname !== "/cal";
  const [userCollapsed, toggleWide] = useCollapsed();
  const wide = useWide();
  /* 768 to 1279: the rail by default, and it opens to the full sidebar on request (not kept). */
  const [midOpen, setMidOpen] = React.useState(false);
  const toggleCollapsed = React.useCallback(() => (wide ? toggleWide() : setMidOpen((o) => !o)), [wide, toggleWide]);
  const rail = wide ? userCollapsed : !midOpen;
  const panelRef = React.useRef<HTMLDivElement>(null);
  const scrollTop = useScrollTop(panelRef, pathname);
  const [paletteOpen, setPaletteOpen] = React.useState(false);
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const openPalette = React.useCallback(() => {
    setSheetOpen(false);
    setPaletteOpen(true);
  }, []);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSheetOpen(false);
        setPaletteOpen((o) => !o);
      } else if (e.key === "/" && !mod && !isTyping(e.target)) {
        e.preventDefault();
        setSheetOpen(false);
        setPaletteOpen(true);
      } else if (mod && e.key === "\\" && window.innerWidth >= 768 && !isTyping(e.target)) {
        e.preventDefault();
        toggleCollapsed();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggleCollapsed]);

  React.useEffect(() => {
    setPaletteOpen(false);
    setSheetOpen(false);
    setMidOpen(false);
    panelRef.current?.scrollTo({ top: 0 });
  }, [pathname]);

  const initials = getInitials(user.name || user.email);
  const title = titleFor(pathname);
  const depth2 = Boolean(title?.[2]);
  const avatarBtnRef = React.useRef<HTMLButtonElement>(null);

  return (
    <div className="min-h-dvh bg-surface md:h-dvh md:min-h-0 md:overflow-hidden md:bg-paper">
      {/* Phone top bar (<768) */}
      <header
        className={cn(
          "sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b px-4 transition-[background-color,border-color] duration-200 md:hidden",
          scrollTop > 4 ? "border-line-subtle bg-[color-mix(in_srgb,var(--surface)_90%,transparent)] backdrop-blur-[12px]" : "border-transparent bg-surface",
        )}
      >
        {depth2 && title ? (
          <Link href={title[3] ?? "/home"} className="-ml-2 inline-flex min-h-11 items-center gap-1 rounded-[10px] px-2 text-[15px] font-medium text-ink-2 no-underline">
            <ArrowLeft className="size-5" aria-hidden="true" />
            {title[2]}
          </Link>
        ) : (
          <span
            className="truncate text-[17px] leading-6 font-semibold text-ink transition-opacity duration-150"
            style={{ opacity: scrollTop > 40 ? 1 : 0 }}
            aria-hidden={scrollTop <= 40}
          >
            {title?.[1] ?? "Caliber"}
          </span>
        )}
        <div className="flex shrink-0 items-center">
          <button
            type="button"
            aria-label="Search"
            onClick={openPalette}
            className="press grid size-11 cursor-pointer place-items-center rounded-[10px] text-ink-2 hover:bg-surface-2 hover:text-ink"
          >
            <Search className="size-5" aria-hidden="true" />
          </button>
          <button
            ref={avatarBtnRef}
            type="button"
            aria-label="Account menu"
            aria-expanded={sheetOpen}
            onClick={() => setSheetOpen(true)}
            className="press grid size-11 cursor-pointer place-items-center rounded-full"
          >
            <AvatarDot initials={initials} size={32} />
          </button>
        </div>
      </header>

      <div className="flex md:h-dvh">
        <Sidebar
          user={user}
          initials={initials}
          pathname={pathname}
          rail={rail}
          canExpand
          onToggle={toggleCollapsed}
          onSearch={openPalette}
          paletteOpen={paletteOpen}
        />

        {/* The page: an inset panel on 768+, the plain surface on phones */}
        <div
          ref={panelRef}
          data-app-panel=""
          className="relative min-w-0 flex-1 md:my-2 md:mr-2 md:h-[calc(100dvh-16px)] md:overflow-y-auto md:rounded-[20px] md:border md:border-line md:bg-surface"
        >
          <div
            className={cn(
              "sticky top-0 z-30 hidden h-14 items-center gap-3 border-b px-6 transition-[border-color] duration-200 md:flex xl:px-10",
              "bg-[color-mix(in_srgb,var(--surface)_88%,transparent)] backdrop-blur-[12px]",
              scrollTop > 4 ? "border-line-subtle" : "border-transparent",
            )}
          >
            {depth2 && title ? (
              <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-[14px] leading-5">
                <Link href={title[3] ?? "/home"} className="truncate text-ink-muted no-underline hover:text-ink">
                  {title[2]}
                </Link>
                <span className="text-ink-faint" aria-hidden="true">/</span>
                <span className="truncate font-medium text-ink" aria-current="page">{title[1]}</span>
              </nav>
            ) : null}
            {/* On the Cal page itself Cal is already here: no second Cal in the bar */}
            {isMatch(pathname, ["/cal", "/home", "/settings", "/sat/tests"]) ? null : (
            <Link
              href="/cal"
              className="press ml-auto inline-flex h-10 items-center gap-2 rounded-xl border border-line bg-surface px-3 text-sm font-medium text-ink no-underline hover:bg-surface-2"
            >
              {showDock ? (
                <span data-cal-place="dock" className="pointer-events-none grid">
                  <Cal size={24} shadow={false} />
                </span>
              ) : (
                <CalGlyph className="size-5" aria-hidden="true" />
              )}
              Ask Cal
            </Link>
            )}
          </div>

          <main id="main" className="mx-auto w-full max-w-[1200px] min-w-0 px-5 pb-[calc(80px+env(safe-area-inset-bottom))] md:px-6 md:pb-16 xl:px-10">
            {children}
          </main>
        </div>
      </div>

      {/* Phone bottom tabs (<768) */}
      <nav
        aria-label="Tabs"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line-subtle bg-[color-mix(in_srgb,var(--surface)_94%,transparent)] pb-[env(safe-area-inset-bottom)] backdrop-blur-[16px] md:hidden"
      >
        <ul className="grid grid-cols-5">
          {PHONE_TABS.map((tab) => {
            const active = isMatch(pathname, tab.matchPrefix);
            const Icon = tab.icon;
            return (
              <li key={tab.href}>
                <Link
                  href={tab.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group/tab flex h-14 flex-col items-center justify-center gap-0.5 text-[11px] leading-4 font-medium no-underline transition-colors duration-150",
                    active ? "font-semibold text-ink" : "text-ink-muted",
                  )}
                >
                  {tab.href === "/cal" && showDock ? (
                    <span data-cal-place="dock" className="pointer-events-none grid size-6 place-items-center">
                      <Cal size={24} shadow={false} />
                    </span>
                  ) : (
                    <Icon filled={active} className="size-6 motion-safe:transition-transform duration-[140ms] motion-safe:group-active/tab:scale-95" aria-hidden="true" />
                  )}
                  <span>{tab.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <AccountSheet open={sheetOpen} onClose={() => setSheetOpen(false)} user={user} triggerRef={avatarBtnRef} />
      <QuickSwitcher open={paletteOpen} setOpen={setPaletteOpen} isAdmin={user.role === "ADMIN"} />
    </div>
  );
}

function AvatarDot({ initials, size }: { initials: string; size: 28 | 32 }) {
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-full bg-tint-sage font-semibold text-ink shadow-[inset_0_0_0_1px_var(--line)]",
        size === 28 ? "size-7 text-[11px]" : "size-8 text-xs",
      )}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}

/* ---------- Sidebar (248) and rail (64) ---------- */

function Sidebar({
  user,
  initials,
  pathname,
  rail,
  canExpand,
  onToggle,
  onSearch,
  paletteOpen,
}: {
  user: AppShellUser;
  initials: string;
  pathname: string;
  rail: boolean;
  canExpand: boolean;
  onToggle: () => void;
  onSearch: () => void;
  paletteOpen: boolean;
}) {
  const still = useReducedMotion();
  const [menuOpen, setMenuOpen] = React.useState(false);
  React.useEffect(() => setMenuOpen(false), [pathname]);
  React.useEffect(() => {
    if (paletteOpen) setMenuOpen(false);
  }, [paletteOpen]);
  /* Shortcut keys follow the platform: the Mac key on Apple devices, Ctrl everywhere else. */
  const [mac, setMac] = React.useState(true);
  React.useEffect(() => setMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)), []);

  return (
    <motion.aside
      aria-label="Sidebar"
      initial={false}
      animate={{ width: rail ? 64 : 248 }}
      transition={still ? { duration: 0 } : GENTLE}
      className="relative z-40 hidden h-dvh shrink-0 flex-col md:flex"
    >
      <div className={cn("flex h-[52px] shrink-0 items-center", rail ? "justify-center px-3 pt-3" : "justify-between pt-3 pr-3 pl-5")}>
        <Link href="/home" aria-label="Caliber home" className="inline-flex items-center rounded-[8px] no-underline">
          {rail ? <CaliberMark size={24} /> : <CaliberLogo size={24} />}
        </Link>
        {!rail ? (
          <button
            type="button"
            onClick={onToggle}
            aria-label="Collapse sidebar"
            title={mac ? "Collapse sidebar ⌘\\" : "Collapse sidebar Ctrl+\\"}
            className="press grid size-8 cursor-pointer place-items-center rounded-[8px] text-ink-muted hover:bg-[color-mix(in_srgb,var(--ink)_5%,transparent)] hover:text-ink"
          >
            <SidebarToggle className="size-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <div className={cn("mt-2 shrink-0", rail ? "px-3" : "px-3")}>
        {rail ? (
          <div className="flex flex-col items-center gap-1">
            {canExpand ? (
              <RailButton label="Expand sidebar" onClick={onToggle}>
                <SidebarToggle className="size-5 -scale-x-100" aria-hidden="true" />
              </RailButton>
            ) : null}
            <RailButton label="Search" onClick={onSearch}>
              <Search className="size-5" aria-hidden="true" />
            </RailButton>
          </div>
        ) : (
          <button
            type="button"
            onClick={onSearch}
            className="press flex h-10 w-full cursor-pointer items-center gap-2 rounded-xl border border-line bg-surface pr-2 pl-2.5 text-left text-[14px] leading-5 text-ink-muted hover:border-line-strong"
          >
            <Search className="size-4 text-ink-muted" aria-hidden="true" />
            Search
            <span className="ml-auto flex gap-1" aria-hidden="true">
              <Kbd>{mac ? "⌘" : "Ctrl"}</Kbd>
              <Kbd>K</Kbd>
            </span>
          </button>
        )}
      </div>

      <nav aria-label="Main" className={cn("no-scrollbar mt-4 flex min-h-0 flex-1 flex-col overflow-y-auto px-3 pb-3", rail && "[@media(min-height:560px)]:overflow-visible")}>
        <NavList items={GROUP_ONE} pathname={pathname} rail={rail} />
        <div className={cn("my-3 h-px bg-line-subtle", rail && "mx-auto w-6")} aria-hidden="true" />
        <NavList items={GROUP_TWO} pathname={pathname} rail={rail} />
      </nav>

      <div className={cn("shrink-0 p-3", rail && "flex justify-center")}>
        {user.tier === "FREE" && !rail ? (
          <Link
            href="/settings/plan"
            className="mb-1 flex h-10 items-center gap-3 rounded-xl px-2.5 text-sm font-medium text-ink-2 no-underline hover:bg-surface-2"
          >
            <Flag className="size-5" aria-hidden="true" />
            Get Plus
          </Link>
        ) : null}
        <div className="relative">
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-label="Account menu"
            onClick={() => setMenuOpen((o) => !o)}
            className={cn(
              "press flex cursor-pointer items-center rounded-[10px] text-left hover:bg-[color-mix(in_srgb,var(--ink)_5%,transparent)]",
              rail ? "size-10 justify-center" : "h-12 w-full gap-2.5 px-2",
            )}
          >
            {rail ? (
              <AvatarDot initials={initials} size={32} />
            ) : (
              <>
                <AvatarDot initials={initials} size={28} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] leading-5 font-medium text-ink">{user.name}</span>
                  <span className="block truncate text-[12px] leading-4 text-ink-muted">
                    {user.classOf ? `Class of ${user.classOf}` : user.tier === "FREE" ? "Free plan" : user.tier === "SEASON_PASS" ? "Season Pass" : "Plus"}
                  </span>
                </span>
                <UpDown />
              </>
            )}
          </button>
          <AccountMenu user={user} open={menuOpen} onClose={() => setMenuOpen(false)} rail={rail} />
        </div>
      </div>
    </motion.aside>
  );
}

function UpDown() {
  return (
    <svg viewBox="0 0 16 16" className="size-4 shrink-0 text-ink-muted" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 6l3-3 3 3M5 10l3 3 3-3" />
    </svg>
  );
}

function RailButton({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="group/link press relative grid size-10 cursor-pointer place-items-center rounded-[10px] text-ink-muted hover:bg-[color-mix(in_srgb,var(--ink)_5%,transparent)] hover:text-ink"
    >
      {children}
      <Tip>{label}</Tip>
    </button>
  );
}

/* Right-side tooltip for the rail, after 120ms. */
function Tip({ children }: { children: React.ReactNode }) {
  return (
    <span
      role="tooltip"
      className="pointer-events-none absolute top-1/2 left-[calc(100%+10px)] z-50 -translate-y-1/2 rounded-[6px] bg-ink px-2 py-1 text-xs font-medium whitespace-nowrap text-surface opacity-0 transition-opacity duration-100 group-hover/link:opacity-100 group-hover/link:delay-[120ms] group-focus-visible/link:opacity-100"
    >
      {children}
    </span>
  );
}

/* The deepest match wins: a child route marks the child, never the parent as well. */
function activeChild(item: NavItem, pathname: string): string | null {
  if (!item.children) return null;
  if (pathname === "/sat/official" && item.href === "/sat") return "/sat/bank";
  const hits = item.children.filter((c) =>
    pathname === c.href || (c.href !== "/sat" && pathname.startsWith(`${c.href}/`)),
  );
  hits.sort((a, b) => b.href.length - a.href.length);
  return hits[0]?.href ?? null;
}

function NavList({ items, pathname, rail }: { items: NavItem[]; pathname: string; rail: boolean }) {
  const still = useReducedMotion();
  return (
    <ul className="flex flex-col gap-0.5">
      {items.map((item) => {
        const inside = isMatch(pathname, item.matchPrefix);
        const child = inside ? activeChild(item, pathname) : null;
        const active = inside && !child;
        const Icon = item.icon;
        return (
          <li key={item.href} className={cn("group/link relative", rail && "flex justify-center")}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              aria-label={rail ? item.label : undefined}
              className={cn(
                "relative flex items-center rounded-xl text-[14px] leading-5 font-medium no-underline transition-[background-color,color,box-shadow] duration-150",
                rail ? "size-10 justify-center" : "h-10 gap-3 px-2.5",
                inside
                  ? "bg-surface text-ink ring-1 ring-line ring-inset"
                  : "text-ink-2 hover:bg-surface-2",
              )}
            >
              <Icon
                filled={active || inside}
                className={cn("size-5 shrink-0", inside ? "text-ink" : "text-ink-muted")}
                aria-hidden="true"
              />
              {rail ? null : <span className="truncate">{item.label}</span>}
            </Link>
            {rail ? (
              item.children ? (
                <div
                  className={cn(
                    "invisible absolute left-full z-50 w-[200px] rounded-xl border border-line bg-surface p-1 opacity-0 shadow-[var(--shadow-md)]",
                    "transition-[opacity,visibility] duration-100 group-focus-within/link:visible group-focus-within/link:opacity-100 group-hover/link:visible group-hover/link:opacity-100 group-hover/link:delay-[120ms]",
                    item.href === "/sat" ? "bottom-0" : "top-0",
                  )}
                >
                  <p className="px-2.5 pt-1.5 pb-1 text-[12px] leading-4 font-medium text-ink-muted">{item.label}</p>
                  {item.children.map((c) => (
                    <Link
                      key={c.href}
                      href={c.href}
                      aria-current={child === c.href ? "page" : undefined}
                      className={cn(
                        "flex h-8 items-center rounded-[8px] px-2.5 text-[13px] leading-[18px] font-medium no-underline hover:bg-surface-2",
                        child === c.href ? "text-ink" : "text-ink-2",
                      )}
                    >
                      {c.label}
                    </Link>
                  ))}
                </div>
              ) : (
                <Tip>{item.label}</Tip>
              )
            ) : null}
            <AnimatePresence initial={false}>
              {!rail && inside && item.children ? (
                <motion.ul
                  initial={still ? false : { height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={still ? { duration: 0 } : GENTLE}
                  className="overflow-hidden"
                >
                  {item.children.map((c) => {
                    const on = child === c.href;
                    return (
                      <li key={c.href} className="relative">
                        {on ? (
                          <motion.span
                            layoutId={`nav-bar-${item.href}`}
                            transition={GENTLE}
                            className="absolute top-1/2 left-[23px] size-1.5 -translate-y-1/2 rounded-full bg-brand"
                            aria-hidden="true"
                          />
                        ) : null}
                        <Link
                          href={c.href}
                          aria-current={on ? "page" : undefined}
                          className={cn(
                            "flex h-9 items-center rounded-lg pl-11 text-[13px] leading-[18px] font-medium no-underline transition-colors duration-150 hover:text-ink",
                            on ? "text-ink" : "text-ink-muted",
                          )}
                        >
                          {c.label}
                        </Link>
                      </li>
                    );
                  })}
                </motion.ul>
              ) : null}
            </AnimatePresence>
          </li>
        );
      })}
    </ul>
  );
}

/* ---------- Account menu (sidebar) and account sheet (phone) ---------- */

const ACCOUNT_LINKS: { href: string; label: string; icon: IconType }[] = [
  { href: "/profile", label: "Profile", icon: User },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/settings/plan", label: "Plan & billing", icon: CreditCard },
  { href: "/settings/data", label: "Your data", icon: Database },
  { href: "/settings/parent", label: "Parent access", icon: Users },
];

function AccountMenu({ user, open, onClose, rail }: { user: AppShellUser; open: boolean; onClose: () => void; rail: boolean }) {
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (ref.current && !ref.current.parentElement?.contains(e.target as Node)) onClose();
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", esc);
    };
  }, [open, onClose]);
  const row = "flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-[8px] px-2.5 text-[14px] leading-5 font-medium text-ink-2 no-underline hover:bg-surface-2 hover:text-ink";
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          ref={ref}
          role="menu"
          initial={{ opacity: 0, y: 4, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 4 }}
          transition={{ duration: 0.14, ease: EXPO }}
          className={cn(
            "absolute bottom-[calc(100%+6px)] z-50 w-[208px] origin-bottom-left rounded-[12px] border border-line bg-surface p-1 shadow-[var(--shadow-lg)]",
            rail ? "left-0" : "left-0",
          )}
        >
          {ACCOUNT_LINKS.map((l) => (
            <Link key={l.href} href={l.href} role="menuitem" onClick={onClose} className={row}>
              <l.icon className="size-4" aria-hidden="true" />
              {l.label}
            </Link>
          ))}
          {user.role === "ADMIN" ? (
            <Link href="/manage" role="menuitem" onClick={onClose} className={row}>
              <Shield className="size-4" aria-hidden="true" />
              College admin
            </Link>
          ) : null}
          <div className="my-1 h-px bg-line-subtle" role="separator" />
          <button type="button" role="menuitem" onClick={() => void signOut({ redirectTo: "/" })} className={row}>
            <LogOut className="size-4" aria-hidden="true" />
            Sign out
          </button>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function AccountSheet({
  open,
  onClose,
  user,
  triggerRef,
}: {
  open: boolean;
  onClose: () => void;
  user: AppShellUser;
  triggerRef?: React.RefObject<HTMLButtonElement | null>;
}) {
  const still = useReducedMotion();
  const row = "flex h-[52px] w-full cursor-pointer items-center gap-3 rounded-[12px] px-3 text-[15px] leading-[22px] font-medium text-ink no-underline active:bg-surface-2";
  return (
    <D.Root open={open} onOpenChange={(next) => !next && onClose()}>
      <AnimatePresence>
        {open ? (
          <D.Portal forceMount>
            <D.Overlay forceMount asChild>
              <motion.div
                className="fixed inset-0 z-[70] bg-[rgba(14,26,20,0.32)] md:hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
              />
            </D.Overlay>
            <D.Content
              forceMount
              asChild
              aria-describedby={undefined}
              onCloseAutoFocus={(e) => {
                if (triggerRef?.current) {
                  e.preventDefault();
                  triggerRef.current.focus();
                }
              }}
            >
              <motion.div
                initial={still ? { opacity: 0 } : { y: "100%" }}
                animate={{ y: 0, opacity: 1 }}
                exit={still ? { opacity: 0 } : { y: "100%" }}
                transition={still ? { duration: 0 } : GENTLE}
                className="fixed inset-x-0 bottom-0 z-[70] rounded-t-[20px] bg-surface px-3 pt-2 pb-[calc(16px+env(safe-area-inset-bottom))] shadow-[var(--shadow-lg)] outline-none md:hidden"
              >
                <D.Title className="sr-only">Account</D.Title>
                <span className="mx-auto mb-3 block h-1 w-9 rounded-full bg-line-strong" aria-hidden="true" />
                <div className="px-3 pb-2">
                  <p className="truncate text-[15px] leading-[22px] font-semibold text-ink">{user.name}</p>
                  <p className="truncate text-[13px] leading-[18px] text-ink-muted">{user.email}</p>
                </div>
                {ACCOUNT_LINKS.map((l) => (
                  <Link key={l.href} href={l.href} onClick={onClose} className={row}>
                    <l.icon className="size-5 text-ink-muted" aria-hidden="true" />
                    {l.label}
                  </Link>
                ))}
                {user.role === "ADMIN" ? (
                  <Link href="/manage" onClick={onClose} className={row}>
                    <Shield className="size-5 text-ink-muted" aria-hidden="true" />
                    College admin
                  </Link>
                ) : null}
                <button type="button" onClick={() => void signOut({ redirectTo: "/" })} className={row}>
                  <LogOut className="size-5 text-ink-muted" aria-hidden="true" />
                  Sign out
                </button>
              </motion.div>
            </D.Content>
          </D.Portal>
        ) : null}
      </AnimatePresence>
    </D.Root>
  );
}

/* ---------- Cmd/Ctrl+K quick switcher: pages, tools and every college ---------- */

type CollegeRow = { slug: string; name: string; shortName: string | null; city: string; state: string };
let collegeCache: Promise<CollegeRow[]> | null = null;
function loadColleges() {
  collegeCache ??= fetch("/api/search/colleges")
    .then((r) => {
      if (!r.ok) throw new Error("search failed");
      return r.json();
    })
    .then((j: { colleges?: unknown }) => {
      if (!Array.isArray(j?.colleges)) throw new Error("invalid search response");
      return j.colleges as CollegeRow[];
    })
    .catch(() => {
      collegeCache = null;
      return [];
    });
  return collegeCache;
}
function readRecent(): Hit[] {
  try {
    const raw: unknown = JSON.parse(window.localStorage.getItem("caliber.recent") ?? "[]");
    if (!Array.isArray(raw)) return [];
    return raw
      .filter(
        (item): item is Hit =>
          Boolean(item) &&
          typeof item === "object" &&
          typeof (item as Hit).href === "string" &&
          typeof (item as Hit).label === "string",
      )
      .slice(0, 5);
  } catch {
    return [];
  }
}
const norm = (s: string) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ");

function QuickSwitcher({ open, setOpen, isAdmin }: { open: boolean; setOpen: (o: boolean) => void; isAdmin: boolean }) {
  const router = useRouter();
  const still = useReducedMotion();
  const [q, setQ] = React.useState("");
  const [active, setActive] = React.useState(0);
  const [colleges, setColleges] = React.useState<CollegeRow[]>([]);
  const [recent, setRecent] = React.useState<Hit[]>([]);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const listRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!open) return;
    setQ("");
    setActive(0);
    void loadColleges().then(setColleges);
    setRecent(readRecent());
    const t = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(t);
  }, [open]);

  const hits = React.useMemo<Hit[]>(() => {
    const base = isAdmin ? [...QUICK_LINKS, { href: "/manage", label: "College admin", group: "Pages" as const }] : QUICK_LINKS;
    const words = norm(q).split(/\s+/).filter(Boolean);
    if (!words.length) return [...recent, ...base.filter(h => !recent.some(r => r.href === h.href))];
    const match = (s: string) => words.every((w) => norm(s).includes(w));
    const pages = base.filter((h) => match(h.label));
    const cs = colleges
      .filter((c) => match(`${c.name} ${c.shortName ?? ""} ${c.city} ${c.state}`))
      .slice(0, 8)
      .map((c) => ({ href: `/colleges/${c.slug}`, label: c.name, line: `${c.city}, ${c.state}`, group: "Colleges" as const }));
    return [...pages, ...cs];
  }, [q, colleges, isAdmin, recent]);

  React.useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`#qs-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const go = (h: Hit | undefined) => {
    if (!h) return;
    try {
      const prev = readRecent();
      const next = [{ ...h, group: "Recent" as const }, ...prev.filter((p) => p.href !== h.href)].slice(0, 5);
      window.localStorage.setItem("caliber.recent", JSON.stringify(next));
    } catch {}
    setOpen(false);
    router.push(h.href);
  };

  return (
    <D.Root open={open} onOpenChange={setOpen}>
      <AnimatePresence>
        {open ? (
          <D.Portal forceMount>
            <D.Overlay forceMount asChild>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.14 }}
                className="fixed inset-0 z-[80] bg-[rgba(17,17,17,0.32)]"
              />
            </D.Overlay>
            <D.Content forceMount asChild aria-describedby={undefined}>
              <motion.div
                initial={still ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.14, ease: EXPO }}
                className="fixed inset-x-3 top-3 z-[80] mx-auto w-auto max-w-[560px] overflow-hidden rounded-[16px] border border-line bg-white shadow-[var(--sh-lg)] outline-none md:top-[12vh]"
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    if (!hits.length) return;
                    setActive((a) => Math.min(hits.length - 1, a + 1));
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    if (!hits.length) return;
                    setActive((a) => Math.max(0, a - 1));
                  } else if (e.key === "Enter") {
                    if (e.nativeEvent.isComposing) return;
                    e.preventDefault();
                    go(hits[active]);
                  }
                }}
              >
                <D.Title className="sr-only">Search Caliber</D.Title>
                <div className="flex h-12 items-center gap-2.5 border-b border-line px-4">
                  <Search className="size-4 text-ink-muted" aria-hidden="true" />
                  <input
                    ref={inputRef}
                    value={q}
                    onChange={(e) => {
                      setQ(e.target.value);
                      setActive(0);
                    }}
                    placeholder="Jump to a page, tool or college"
                    aria-label="Search pages, tools and colleges"
                    role="combobox"
                    aria-expanded="true"
                    aria-controls="qs-list"
                    aria-activedescendant={hits[active] ? `qs-${active}` : undefined}
                    className="h-full min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-ink-muted focus-visible:shadow-none md:text-sm"
                  />
                  <span className="hidden md:inline-flex">
                    <Kbd>Esc</Kbd>
                  </span>
                  <button type="button" onClick={() => setOpen(false)} className="-mr-1 cursor-pointer rounded-[8px] px-2 py-1 text-[15px] font-medium text-ink-2 md:hidden">
                    Cancel
                  </button>
                </div>
                <div ref={listRef} id="qs-list" role="listbox" className="max-h-[min(60dvh,380px)] overflow-y-auto p-1">
                  {hits.length === 0 ? (
                    <p className="px-3 py-8 text-center text-sm text-muted-foreground">No matches. Try a page, college name or city.</p>
                  ) : (
                    hits.map((h, i) => (
                      <React.Fragment key={`${h.group}-${h.href}`}>
                        {i === 0 || hits[i - 1].group !== h.group ? (
                          <div className="px-3 pt-2.5 pb-1 text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{h.group}</div>
                        ) : null}
                        <button
                          id={`qs-${i}`}
                          type="button"
                          role="option"
                          aria-selected={i === active}
                          onMouseMove={() => setActive(i)}
                          onClick={() => go(h)}
                          className={cn(
                            "flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-[8px] px-3 text-left text-sm font-medium text-ink",
                            i === active && "bg-subtle",
                          )}
                        >
                          {h.tool ? <ToolTile id={h.tool} size="sm" className="size-7 rounded-[7px]" /> : null}
                          <span className="min-w-0 flex-1">{h.line ? h.label : h.label.split(": ").at(-1)}</span>
                          {!h.line && h.label.includes(": ") && <span className="text-xs text-ink-muted">{h.label.split(": ")[0]}</span>}
                          {h.line ? <span className="shrink-0 text-xs text-muted-foreground">{h.line}</span> : null}
                        </button>
                      </React.Fragment>
                    ))
                  )}
                </div>
              </motion.div>
            </D.Content>
          </D.Portal>
        ) : null}
      </AnimatePresence>
    </D.Root>
  );
}
