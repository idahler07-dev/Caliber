"use client";

/*
 * Signed-in app shell (pixel spec 04, sections 1 to 3).
 *
 * 1280+: a 248px sidebar on the paper and the page in an inset panel
 *   (margin 8 8 8 0, radius 20, surface, hairline), which scrolls on its own.
 *   The sidebar can collapse to a 72px rail (kept in localStorage, Cmd/Ctrl+\).
 * 768 to 1279: the rail and the inset panel; the rail opens to the full sidebar on request.
 * Under 768: no panel. A 56px top bar (title or back link, search, avatar),
 *   the content on the surface, and a five-tab bottom bar.
 */

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  CreditCard,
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
import { Plus, Search } from "@/components/icons/navigation";
import { PLACES, PhoneTabs, PlacePages, SideNav, Tip, isMatch, useNavPath } from "@/components/app-nav";
import { Cal } from "@/components/ui/cal";
import { APP_MOTION, EASE_APP } from "@/lib/motion";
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

/* [prefix, page title, parent label, parent href]. A parent makes the page depth 2. */
const TITLES: [string, string, string?, string?][] = [
  ["/colleges/explore", "Explore"],
  ["/colleges/list", "My list"],
  ["/colleges/compare", "Compare", "My list", "/colleges/list"],
  ["/colleges/", "College", "Explore", "/colleges/explore"],
  ["/colleges", "Colleges"],
  ["/applications/", "Application", "Applications", "/applications"],
  ["/applications", "Tracker"],
  ["/deadlines", "Deadlines"],
  ["/money", "Money"],
  ["/sat/bank", "Bank"],
  ["/sat/practice", "Focus practice", "SAT", "/sat"],
  ["/sat/tests/", "Practice test", "Tests", "/sat/tests"],
  ["/sat/tests", "Tests"],
  ["/sat/review", "Review", "SAT", "/sat"],
  ["/sat/progress", "Progress"],
  ["/sat/official", "Official questions", "SAT", "/sat"],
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
  ...PLACES.flatMap((i) =>
    i.children
      ? i.children.map((c) => ({ href: c.href, label: `${i.label}: ${c.label}`, group: "Pages" as const }))
      : [{ href: i.href, label: i.label, group: "Pages" as const }],
  ),
  { href: "/colleges/compare", label: "Colleges: Compare", group: "Pages" },
  { href: "/sat/review", label: "SAT: Review", group: "Pages" },
  { href: "/sat/vocab", label: "SAT: Vocab", group: "Pages" },
  { href: "/sat/practice", label: "SAT: Focus practice", group: "Pages" },
  { href: "/settings", label: "Settings", group: "Pages" },
  { href: "/settings/plan", label: "Plan & billing", group: "Pages" },
  { href: "/settings/data", label: "Your data", group: "Pages" },
  { href: "/settings/parent", label: "Parent access", group: "Pages" },
  ...FREE_TOOLS.map((t) => ({ href: t.href, label: t.label, group: "Tools" as const, tool: t.id })),
];

type Hit = { href: string; label: string; group: "Pages" | "Tools" | "Colleges" | "Recent"; tool?: ToolId; line?: string };

const EXPO = [0.16, 1, 0.3, 1] as const;
const OPEN = { duration: APP_MOTION.open, ease: EASE_APP };

const inAccount = (pathname: string) => isMatch(pathname, ["/profile", "/settings"]);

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
    setCollapsed(window.localStorage.getItem("caliber.sidebar") === "closed");
  }, []);
  const toggle = React.useCallback(() => {
    setCollapsed((c) => {
      window.localStorage.setItem("caliber.sidebar", c ? "open" : "closed");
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
  const { path, onGo } = useNavPath(pathname);
  useCalArrival(pathname);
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

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      } else if (e.key === "/" && !mod && !isTyping(e.target)) {
        e.preventDefault();
        setPaletteOpen(true);
      } else if (mod && e.key === "\\") {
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
          scrollTop > 40 ? (
            <span className="truncate text-[17px] leading-6 font-semibold text-ink">
              {title?.[1] ?? "Caliber"}
            </span>
          ) : (
            <Link href="/home" aria-label="Caliber home" className="inline-flex min-h-11 items-center">
              <CaliberLogo size={22} />
            </Link>
          )
        )}
        <div className="flex shrink-0 items-center">
          <button
            type="button"
            aria-label="Search"
            onClick={() => setPaletteOpen(true)}
            className="press grid size-11 cursor-pointer place-items-center rounded-[10px] text-ink-2 hover:bg-surface-2 hover:text-ink"
          >
            <Search className="size-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Account menu"
            aria-expanded={sheetOpen}
            onClick={() => setSheetOpen(true)}
            className="press grid size-11 cursor-pointer place-items-center rounded-full"
          >
            <AvatarDot initials={initials} size={32} on={inAccount(pathname)} />
          </button>
        </div>
      </header>

      <div className="flex md:h-dvh">
        {/* Snap at the responsive breakpoint. Animate only intentional toggles. */}
        <Sidebar
          key={wide ? "desktop" : "tablet"}
          user={user}
          initials={initials}
          pathname={pathname}
          path={path}
          onGo={onGo}
          rail={rail}
          onToggle={toggleCollapsed}
          onSearch={() => setPaletteOpen(true)}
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
            {/* A page's own buttons, sent here by PageActions */}
          <div id="page-actions" className="ml-auto flex items-center gap-2" />
          {/* On the Cal page itself Cal is already here: no second Cal in the bar */}
            {isMatch(pathname, ["/cal", "/home", "/settings", "/sat/tests"]) ? null : (
            <Link
              href="/cal"
              className="nav-press inline-flex h-9 items-center gap-2 rounded-full border border-line bg-surface pr-3.5 pl-2 text-[14px] leading-5 font-semibold text-ink no-underline shadow-[0_1px_2px_rgb(25_24_22/.06)] hover:bg-surface-2"
            >
              <span data-cal-place="dock" className="grid">
                <Cal size={22} shadow={false} />
              </span>
              Ask Cal
            </Link>
            )}
          </div>

          <main id="main" className="mx-auto w-full max-w-[1200px] min-w-0 px-5 pb-[calc(80px+env(safe-area-inset-bottom))] md:px-6 md:pb-16 xl:px-10">
            <PlacePages pathname={pathname} path={path} onGo={onGo} />
            {children}
          </main>
        </div>
      </div>

      <PhoneTabs pathname={pathname} path={path} onGo={onGo} />

      <AccountSheet open={sheetOpen} onClose={() => setSheetOpen(false)} user={user} />
      <QuickSwitcher open={paletteOpen} setOpen={setPaletteOpen} isAdmin={user.role === "ADMIN"} />
    </div>
  );
}

function AvatarDot({ initials, size, on = false }: { initials: string; size: 28 | 32; on?: boolean }) {
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-full font-semibold text-ink",
        on ? "bg-[var(--nav-here)] shadow-[inset_0_0_0_2px_var(--brand)]" : "bg-surface-3",
        size === 28 ? "size-7 text-[11px]" : "size-8 text-xs",
      )}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}

/*
 * ---------- Sidebar (248) and rail (72) ----------
 * One grid: 12px of margin, 12px inside each row, a 24px icon, 12px, then the
 * label. Icons sit on one line at 36 and every label starts at 60. The rail is
 * the same grid without the labels, so no icon moves when it closes.
 */

const SIDE_ROW =
  "nav-press flex w-full origin-[24px_50%] cursor-pointer items-center gap-3 rounded-xl px-3 text-left text-[14px] leading-5 no-underline";
const SIDE_HOVER = "hover:bg-[color-mix(in_srgb,var(--ink)_5%,transparent)] hover:text-ink";

function Sidebar({
  user,
  initials,
  pathname,
  path,
  onGo,
  rail,
  onToggle,
  onSearch,
}: {
  user: AppShellUser;
  initials: string;
  pathname: string;
  path: string;
  onGo: (e: React.MouseEvent, href: string) => void;
  rail: boolean;
  onToggle: () => void;
  onSearch: () => void;
}) {
  const still = useReducedMotion();
  const [menuOpen, setMenuOpen] = React.useState(false);
  React.useEffect(() => setMenuOpen(false), [pathname]);
  /* Shortcut keys follow the platform: the Mac key on Apple devices, Ctrl everywhere else. */
  const [mac, setMac] = React.useState(true);
  React.useEffect(() => setMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)), []);
  const mine = inAccount(pathname);

  return (
    <motion.aside
      aria-label="Sidebar"
      initial={false}
      animate={{ width: rail ? 72 : 248 }}
      transition={still ? { duration: 0 } : OPEN}
      className="relative z-40 hidden h-dvh shrink-0 flex-col px-3 pt-4 pb-3 md:flex"
    >
      <div className="flex h-10 shrink-0 items-center justify-between">
        <Link href="/home" aria-label="Caliber home" className={cn("inline-flex h-10 items-center rounded-xl no-underline", rail ? "px-3" : "pr-2 pl-[10px]")}>
          {rail ? <CaliberMark size={24} /> : <CaliberLogo size={24} />}
        </Link>
        {!rail ? (
          <button
            type="button"
            onClick={onToggle}
            aria-label="Collapse sidebar"
            title={mac ? "Collapse sidebar ⌘\\" : "Collapse sidebar Ctrl+\\"}
            className={cn("nav-press grid size-9 cursor-pointer place-items-center rounded-xl text-ink-muted", SIDE_HOVER)}
          >
            <SidebarToggle className="size-[18px]" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <div className="mt-4 shrink-0">
        <button
          type="button"
          onClick={onSearch}
          aria-label="Search"
          className={cn(
            SIDE_ROW,
            "group/link relative h-10 font-medium text-ink-muted",
            rail ? SIDE_HOVER : "bg-surface shadow-[inset_0_0_0_1px_var(--line),0_1px_2px_rgb(25_24_22/.05)] hover:text-ink",
          )}
        >
          <span className="grid size-6 shrink-0 place-items-center">
            <Search className="size-5 text-ink-2" />
          </span>
          {rail ? (
            <Tip>Search</Tip>
          ) : (
            <>
              <span className="nav-label">Search</span>
              <span className="-mr-1 ml-auto flex gap-1" aria-hidden="true">
                <Kbd>{mac ? "⌘" : "Ctrl"}</Kbd>
                <Kbd>K</Kbd>
              </span>
            </>
          )}
        </button>
      </div>

      <nav
        aria-label="Main"
        className={cn(
          "no-scrollbar -mx-3 mt-4 min-h-0 flex-1 overflow-y-auto px-3 pb-3",
          rail && "[@media(min-height:560px)]:overflow-visible",
        )}
      >
        <SideNav pathname={pathname} path={path} onGo={onGo} rail={rail} />
      </nav>

      <div className="flex shrink-0 flex-col gap-1">
        {rail ? (
          <button
            type="button"
            onClick={onToggle}
            aria-label="Expand sidebar"
            className={cn(SIDE_ROW, SIDE_HOVER, "group/link relative h-10 text-ink-muted")}
          >
            <span className="grid size-6 shrink-0 place-items-center">
              <SidebarToggle className="size-[18px] -scale-x-100" aria-hidden="true" />
            </span>
            <Tip>Expand sidebar</Tip>
          </button>
        ) : user.tier === "FREE" ? (
          <Link href="/settings/plan" className={cn(SIDE_ROW, SIDE_HOVER, "group/link h-10 font-medium text-ink-2")}>
            <span className="-mx-0.5 grid size-7 shrink-0 place-items-center">
              <span className="nav-chip text-brand-deep"><Plus className="size-4" /></span>
            </span>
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
            className={cn(SIDE_ROW, "h-12", mine && !rail ? "nav-raised" : SIDE_HOVER)}
          >
            <span className="-mx-0.5 grid shrink-0">
              <AvatarDot initials={initials} size={28} on={mine} />
            </span>
            {rail ? null : (
              <>
                <span className="nav-label min-w-0 flex-1">
                  <span className="block truncate font-medium text-ink">{user.name}</span>
                  <span className="block truncate text-[13px] leading-[18px] text-ink-muted">
                    {user.classOf ? `Class of ${user.classOf}` : user.tier === "FREE" ? "Free plan" : "Plus"}
                  </span>
                </span>
                <UpDown />
              </>
            )}
          </button>
          <AccountMenu user={user} open={menuOpen} onClose={() => setMenuOpen(false)} />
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

/* ---------- Account menu (sidebar) and account sheet (phone) ---------- */

const ACCOUNT_LINKS: { href: string; label: string; icon: IconType }[] = [
  { href: "/profile", label: "Profile", icon: User },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/settings/plan", label: "Plan & billing", icon: CreditCard },
  { href: "/settings/data", label: "Your data", icon: Database },
  { href: "/settings/parent", label: "Parent access", icon: Users },
];

function AccountMenu({ user, open, onClose }: { user: AppShellUser; open: boolean; onClose: () => void }) {
  const still = useReducedMotion();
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
  const row = "flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 text-[14px] leading-5 font-medium text-ink-2 no-underline hover:bg-surface-2 hover:text-ink";
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          ref={ref}
          role="menu"
          initial={{ opacity: 0, y: 4, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 4 }}
          transition={still ? { duration: 0 } : { duration: APP_MOTION.move, ease: EASE_APP }}
          className="absolute bottom-[calc(100%+6px)] left-0 z-50 w-[224px] origin-bottom-left rounded-[20px] border border-line bg-surface p-2 shadow-[var(--shadow-lg)]"
        >
          {ACCOUNT_LINKS.map((l) => (
            <Link key={l.href} href={l.href} role="menuitem" className={row}>
              <l.icon className="size-4" aria-hidden="true" />
              {l.label}
            </Link>
          ))}
          {user.role === "ADMIN" ? (
            <Link href="/manage" role="menuitem" className={row}>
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

function AccountSheet({ open, onClose, user }: { open: boolean; onClose: () => void; user: AppShellUser }) {
  const still = useReducedMotion();
  React.useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open, onClose]);
  const row = "flex h-[52px] w-full cursor-pointer items-center gap-3 rounded-xl px-3 text-[16px] leading-6 font-medium text-ink no-underline active:bg-surface-2";
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[70] md:hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
        >
          <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 cursor-default bg-[var(--scrim)]" />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Account"
            initial={still ? { opacity: 0 } : { y: "100%" }}
            animate={{ y: 0, opacity: 1 }}
            exit={still ? { opacity: 0 } : { y: "100%" }}
            transition={still ? { duration: 0 } : OPEN}
            className="absolute inset-x-0 bottom-0 rounded-t-[20px] bg-surface px-3 pt-2 pb-[calc(16px+env(safe-area-inset-bottom))] shadow-[var(--shadow-lg)]"
          >
            <span className="mx-auto mb-3 block h-1 w-9 rounded-full bg-line-strong" aria-hidden="true" />
            <div className="px-3 pb-2">
              <p className="truncate text-[15px] leading-[22px] font-semibold text-ink">{user.name}</p>
              <p className="truncate text-[13px] leading-[18px] text-ink-muted">{user.email}</p>
            </div>
            {ACCOUNT_LINKS.map((l) => (
              <Link key={l.href} href={l.href} className={row}>
                <l.icon className="size-5 text-ink-muted" aria-hidden="true" />
                {l.label}
              </Link>
            ))}
            {user.role === "ADMIN" ? (
              <Link href="/manage" className={row}>
                <Shield className="size-5 text-ink-muted" aria-hidden="true" />
                College admin
              </Link>
            ) : null}
            <button type="button" onClick={() => void signOut({ redirectTo: "/" })} className={row}>
              <LogOut className="size-5 text-ink-muted" aria-hidden="true" />
              Sign out
            </button>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

/* ---------- Cmd/Ctrl+K quick switcher: pages, tools and every college ---------- */

type CollegeRow = { slug: string; name: string; shortName: string | null; city: string; state: string };
let collegeCache: Promise<CollegeRow[]> | null = null;
function loadColleges() {
  collegeCache ??= fetch("/api/search/colleges")
    .then((r) => (r.ok ? r.json() : { colleges: [] }))
    .then((j: { colleges: CollegeRow[] }) => j.colleges)
    .catch(() => {
      collegeCache = null;
      return [];
    });
  return collegeCache;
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

  React.useEffect(() => {
    if (!open) return;
    setQ("");
    setActive(0);
    void loadColleges().then(setColleges);
    try {
      setRecent((JSON.parse(window.localStorage.getItem("caliber.recent") ?? "[]") as Hit[]).slice(0, 5));
    } catch {
      setRecent([]);
    }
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

  React.useEffect(() => setActive(0), [q]);

  const go = (h: Hit | undefined) => {
    if (!h) return;
    try {
      const prev: Hit[] = JSON.parse(window.localStorage.getItem("caliber.recent") ?? "[]");
      const next = [{ ...h, group: "Recent" as const }, ...prev.filter((p) => p.href !== h.href)].slice(0, 5);
      window.localStorage.setItem("caliber.recent", JSON.stringify(next));
    } catch {}
    setOpen(false);
    router.push(h.href);
  };

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          className="fixed inset-0 z-[80] flex items-start justify-center bg-[var(--scrim)] px-3 pt-3 md:pt-[12vh]"
          onPointerDown={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Search Caliber"
            initial={still ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.14, ease: EXPO }}
            className="w-full max-w-[560px] overflow-hidden rounded-[16px] border border-line bg-white shadow-[var(--sh-lg)]"
            onKeyDown={(e) => {
              if (e.key === "Escape") setOpen(false);
              else if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => Math.min(hits.length - 1, a + 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(0, a - 1));
              } else if (e.key === "Enter") {
                e.preventDefault();
                go(hits[active]);
              }
            }}
          >
            <div className="flex h-12 items-center gap-2.5 border-b border-line px-4">
              <Search className="size-4 text-ink-muted" aria-hidden="true" />
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => setQ(e.target.value)}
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
            <div id="qs-list" role="listbox" className="max-h-[min(60dvh,420px)] overflow-y-auto overscroll-contain p-1.5">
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
                        i === active && "bg-surface-2 shadow-[inset_3px_0_var(--brand)]",
                      )}
                    >
                      {h.tool ? <ToolTile id={h.tool} size="sm" className="size-7 rounded-[7px]" /> : null}
                      <span className="min-w-0 flex-1">{h.line ? h.label : h.label.split(": ").at(-1)}</span>
                      {!h.line && h.label.includes(": ") && <span className="text-xs text-ink-muted">{h.label.split(": ")[0]}</span>}
                      {h.line ? <span className="max-w-[36%] text-right text-xs leading-4 text-muted-foreground">{h.line}</span> : null}
                    </button>
                  </React.Fragment>
                ))
              )}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
