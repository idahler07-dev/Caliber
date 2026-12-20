"use client";

/*
 * Logged-in app shell (Dec 19 overhaul, Pass 1).
 *
 * Laptop (1024px+): a collapsible sidebar, 240px open and 64px closed. The
 *   toggle sits top right of the sidebar; Cmd/Ctrl+B or "[" also toggle it,
 *   and the choice is kept in localStorage. Labels fade out in 90ms before
 *   the width closes (220ms, expo ease), so they never wrap mid-collapse.
 *   Four groups: Core, Prep, Tools (accordion), and a pinned footer.
 *   A 52px sticky context header holds the page title, Cmd+K search and the
 *   account menu; its hairline and blur appear once the page scrolls 8px.
 * Phone and tablet (under 1024px): a 52px top bar and a 56px bottom tab bar
 *   (plus the safe area) with five tabs; the active tab is ink with a 4px
 *   orange dot under its icon.
 */

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  CalGlyph,
  CheckSquare,
  ChevronDown,
  CreditCard,
  Exam,
  FileText,
  GraduationCap,
  Home,
  LogOut,
  Receipt,
  SearchLine as Search,
  Settings,
  Shield,
  SidebarToggle,
  Tools,
  User,
  Users,
} from "@/components/ui/icons";
import type { Icon as IconType } from "@/components/ui/icons";
import { Kbd } from "@/components/ui/controls";
import { CaliberLogo } from "@/components/ui/logo";
import { ToolTile } from "@/components/landing/tool-tile";
import { FREE_TOOLS, type ToolId } from "@/lib/free-tools";
import { cn } from "@/lib/utils";

export type AppShellUser = {
  name: string;
  email: string;
  role?: string;
  tier: string;
  profilePercent: number;
};

type NavSubItem = { href: string; label: string };
type NavItem = {
  href: string;
  label: string;
  icon: IconType;
  matchPrefix: string[];
  children?: NavSubItem[];
};

const CORE: NavItem[] = [
  { href: "/home", label: "Home", icon: Home, matchPrefix: ["/home"] },
  {
    href: "/colleges/explore",
    label: "Colleges",
    icon: GraduationCap,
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
    icon: CheckSquare,
    matchPrefix: ["/applications", "/deadlines"],
    children: [
      { href: "/applications", label: "Tracker" },
      { href: "/deadlines", label: "Deadlines" },
    ],
  },
  { href: "/money", label: "Money & Aid", icon: Receipt, matchPrefix: ["/money"] },
];

const PREP: NavItem[] = [
  {
    href: "/sat",
    label: "SAT Prep",
    icon: Exam,
    matchPrefix: ["/sat"],
    children: [
      { href: "/sat", label: "Overview" },
      { href: "/sat/bank", label: "Question bank" },
      { href: "/sat/practice", label: "Practice" },
      { href: "/sat/tests", label: "Practice tests" },
      { href: "/sat/review", label: "Review" },
      { href: "/sat/progress", label: "Progress" },
    ],
  },
  { href: "/essays", label: "Essays", icon: FileText, matchPrefix: ["/essays"] },
  { href: "/cal", label: "Cal", icon: CalGlyph, matchPrefix: ["/cal"] },
];

const TOOL_LINKS = FREE_TOOLS.filter((t) => t.id !== "essay");

const FOOTER: NavItem[] = [
  { href: "/settings", label: "Settings", icon: Settings, matchPrefix: ["/settings"] },
  { href: "/settings/plan", label: "Plan", icon: CreditCard, matchPrefix: ["/settings/plan"] },
];

const PHONE_TABS: NavItem[] = [
  { href: "/home", label: "Home", icon: Home, matchPrefix: ["/home"] },
  { href: "/colleges/explore", label: "Colleges", icon: GraduationCap, matchPrefix: ["/colleges"] },
  { href: "/applications", label: "Apply", icon: CheckSquare, matchPrefix: ["/applications", "/deadlines", "/essays", "/money"] },
  { href: "/sat", label: "SAT", icon: Exam, matchPrefix: ["/sat"] },
  { href: "/cal", label: "Cal", icon: CalGlyph, matchPrefix: ["/cal"] },
];

/* Page titles for the context header, longest prefix first. */
const TITLES: [string, string, string?][] = [
  ["/colleges/explore", "Explore colleges", "Colleges"],
  ["/colleges/list", "My list", "Colleges"],
  ["/colleges/compare", "Compare", "Colleges"],
  ["/colleges", "Colleges"],
  ["/applications", "Applications"],
  ["/deadlines", "Deadlines", "Applications"],
  ["/money", "Money & Aid"],
  ["/sat/bank", "Question bank", "SAT Prep"],
  ["/sat/practice", "Practice", "SAT Prep"],
  ["/sat/tests", "Practice tests", "SAT Prep"],
  ["/sat/review", "Review", "SAT Prep"],
  ["/sat/progress", "Progress", "SAT Prep"],
  ["/sat/official", "Official questions", "SAT Prep"],
  ["/sat/vocab", "Vocabulary", "SAT Prep"],
  ["/sat", "SAT Prep"],
  ["/essays", "Essays"],
  ["/cal", "Cal"],
  ["/profile", "Profile"],
  ["/settings/plan", "Plan & billing", "Settings"],
  ["/settings/parent", "Parent access", "Settings"],
  ["/settings/data", "Your data", "Settings"],
  ["/settings", "Settings"],
  ["/manage", "College admin"],
  ["/home", "Home"],
];

const QUICK_LINKS: Hit[] = [
  ...CORE.flatMap((i) => (i.children ? i.children.map((c) => ({ href: c.href, label: `${i.label}: ${c.label}`, group: "Pages" as const })) : [{ href: i.href, label: i.label, group: "Pages" as const }])),
  ...PREP.flatMap((i) => (i.children ? i.children.map((c) => ({ href: c.href, label: `SAT: ${c.label}`, group: "Pages" as const })) : [{ href: i.href, label: i.label, group: "Pages" as const }])),
  { href: "/profile", label: "Profile", group: "Pages" },
  { href: "/settings", label: "Settings", group: "Pages" },
  { href: "/settings/plan", label: "Plan & billing", group: "Pages" },
  { href: "/settings/data", label: "Your data", group: "Pages" },
  { href: "/settings/parent", label: "Parent access", group: "Pages" },
  ...FREE_TOOLS.map((t) => ({ href: t.href, label: t.label, group: "Tools" as const, tool: t.id })),
];

type Hit = { href: string; label: string; group: "Pages" | "Tools" | "Colleges"; tool?: ToolId; line?: string };

const EXPO = [0.16, 1, 0.3, 1] as const;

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

/* Laptop sidebar open/closed, kept across visits. Starts open on the server. */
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

/* Page scrolled past 8px: the context header shows its hairline and blur. */
function useScrolled() {
  const [scrolled, setScrolled] = React.useState(false);
  React.useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return scrolled;
}

export function AppShell({ user, children }: { user: AppShellUser; children: React.ReactNode }) {
  const pathname = usePathname();
  const [collapsed, toggleCollapsed] = useCollapsed();
  const scrolled = useScrolled();
  const [paletteOpen, setPaletteOpen] = React.useState(false);
  const [accountOpen, setAccountOpen] = React.useState(false);
  const [toolsOpen, setToolsOpen] = React.useState(false);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      } else if ((mod && e.key.toLowerCase() === "b") || (e.key === "[" && !mod && !e.altKey && !isTyping(e.target))) {
        e.preventDefault();
        toggleCollapsed();
      } else if (e.key === "Escape") {
        setAccountOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toggleCollapsed]);

  React.useEffect(() => {
    setAccountOpen(false);
    setPaletteOpen(false);
  }, [pathname]);

  const initials = getInitials(user.name || user.email);
  const title = TITLES.find(([p]) => isMatch(pathname, [p]));

  return (
    <div className="min-h-dvh bg-background">
      {/* Phone and tablet top bar (<1024px) */}
      <header
        className={cn(
          "sticky top-0 z-30 flex h-[52px] items-center justify-between border-b px-3 transition-[background-color,border-color] duration-200 lg:hidden",
          scrolled ? "border-line bg-[rgba(250,249,245,0.88)] backdrop-blur-[12px]" : "border-transparent bg-background",
        )}
      >
        <Link href="/home" aria-label="Caliber home" className="inline-flex min-h-11 items-center px-1">
          <CaliberLogo />
        </Link>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Search"
            onClick={() => setPaletteOpen(true)}
            className="press grid size-10 cursor-pointer place-items-center rounded-[8px] text-ink-2 hover:bg-soft hover:text-ink"
          >
            <Search className="size-[18px]" aria-hidden="true" />
          </button>
          <AccountMenu user={user} initials={initials} open={accountOpen} setOpen={setAccountOpen} align="right" />
        </div>
      </header>

      <div className="flex min-h-dvh">
        {/* Laptop sidebar (>=1024px) */}
        <aside
          data-collapsed={collapsed || undefined}
          className={cn(
            "group/side sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-line bg-background transition-[width] duration-[220ms] ease-[cubic-bezier(0.16,1,0.3,1)] lg:flex",
            collapsed ? "w-16 delay-[90ms]" : "w-60",
          )}
        >
          <div className={cn("flex h-[52px] shrink-0 items-center", collapsed ? "justify-center" : "justify-between pr-2 pl-4")}>
            {collapsed ? null : (
              <Link href="/home" aria-label="Caliber home" className="inline-flex items-center">
                <CaliberLogo />
              </Link>
            )}
            <button
              type="button"
              onClick={toggleCollapsed}
              aria-label={collapsed ? "Open sidebar" : "Close sidebar"}
              aria-expanded={!collapsed}
              title={`${collapsed ? "Open" : "Close"} sidebar ([ or ${"\u2318"}B)`}
              className="press hitbox-44 grid size-8 cursor-pointer place-items-center rounded-[8px] text-ink-muted hover:bg-soft hover:text-ink"
            >
              <SidebarToggle className="size-[18px]" aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Main" className="no-scrollbar flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-3 pt-2 pb-4">
            <NavGroup title="Core" collapsed={collapsed}>
              {CORE.map((item) => (
                <SideLink key={item.href} item={item} pathname={pathname} collapsed={collapsed} />
              ))}
            </NavGroup>
            <NavGroup title="Prep" collapsed={collapsed}>
              {PREP.map((item) => (
                <SideLink key={item.href} item={item} pathname={pathname} collapsed={collapsed} />
              ))}
            </NavGroup>
            <NavGroup title={null} collapsed={collapsed}>
              <button
                type="button"
                aria-expanded={toolsOpen}
                onClick={() => (collapsed ? toggleCollapsed() : setToolsOpen((o) => !o))}
                className={cn(
                  "group/link relative flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-[8px] text-sm font-medium text-ink-2 hover:bg-soft hover:text-ink",
                  collapsed ? "mx-auto w-10 justify-center" : "px-2.5",
                )}
              >
                <Tools className="size-[18px] shrink-0 text-ink-muted group-hover/link:text-ink" aria-hidden="true" />
                <Label collapsed={collapsed}>Tools</Label>
                {collapsed ? <Tip>Tools</Tip> : (
                  <ChevronDown className={cn("ml-auto size-3.5 text-ink-muted transition-transform duration-200", toolsOpen && "rotate-180")} aria-hidden="true" />
                )}
              </button>
              <AnimatePresence initial={false}>
                {toolsOpen && !collapsed ? (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22, ease: EXPO }}
                    className="overflow-hidden"
                  >
                    <div className="mt-0.5 ml-[21px] flex flex-col gap-px border-l border-line pl-2.5">
                      {TOOL_LINKS.map((t) => (
                        <Link
                          key={t.href}
                          href={t.href}
                          className="flex h-8 items-center rounded-[6px] px-2 text-[13px] font-medium text-ink-2 no-underline hover:bg-soft hover:text-ink"
                        >
                          {t.label}
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </NavGroup>
          </nav>

          {/* Pinned footer */}
          <div className="shrink-0 border-t border-line px-3 pt-3 pb-3">
            <Link
              href="/profile"
              aria-current={isMatch(pathname, ["/profile"]) ? "page" : undefined}
              className={cn(
                "group/link relative flex items-center gap-2.5 rounded-[8px] text-sm font-medium text-ink-2 no-underline hover:bg-soft hover:text-ink",
                collapsed ? "mx-auto size-10 justify-center" : "h-11 px-2.5",
                isMatch(pathname, ["/profile"]) && "bg-white font-semibold text-ink shadow-[inset_0_0_0_1px_var(--border-default)] hover:bg-white",
              )}
            >
              <User filled={isMatch(pathname, ["/profile"])} className="size-[18px] shrink-0 text-ink-muted group-aria-[current=page]/link:text-ink" aria-hidden="true" />
              {collapsed ? <Tip>Profile strength {user.profilePercent}/100</Tip> : (
                <span className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="flex items-center justify-between text-sm">
                    Profile
                    <span className="num text-xs font-medium text-muted-foreground">{user.profilePercent}/100</span>
                  </span>
                  <span className="h-1 overflow-hidden rounded-full bg-soft" aria-hidden="true">
                    <span className="block h-full rounded-full bg-ink" style={{ width: `${Math.min(100, Math.max(0, user.profilePercent))}%` }} />
                  </span>
                </span>
              )}
            </Link>
            <div className="mt-0.5 flex flex-col gap-px">
              {FOOTER.map((item) => (
                <SideLink key={item.href} item={item} pathname={pathname} collapsed={collapsed} exact />
              ))}
            </div>
          </div>
        </aside>

        {/* Workspace */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header
            className={cn(
              "sticky top-0 z-30 hidden h-[52px] items-center gap-3 border-b px-6 transition-[background-color,border-color] duration-200 lg:flex xl:px-10",
              scrolled ? "border-line bg-[rgba(250,249,245,0.88)] backdrop-blur-[12px]" : "border-transparent bg-background",
            )}
          >
            <div className="flex min-w-0 items-center gap-1.5 text-sm">
              {title?.[2] ? (
                <>
                  <span className="truncate text-muted-foreground">{title[2]}</span>
                  <span className="text-dis" aria-hidden="true">/</span>
                </>
              ) : null}
              <span className="truncate font-semibold text-ink">{title?.[1] ?? "Caliber"}</span>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                className="press flex h-8 w-64 cursor-pointer items-center gap-2 rounded-[8px] bg-white px-2.5 text-[13px] whitespace-nowrap text-muted-foreground shadow-[inset_0_0_0_1px_var(--border-default)] hover:text-ink hover:shadow-[inset_0_0_0_1px_var(--border-strong)]"
              >
                <Search className="size-3.5" aria-hidden="true" />
                Search colleges and tools
                <Kbd className="ml-auto">⌘K</Kbd>
              </button>
              <AccountMenu user={user} initials={initials} open={accountOpen} setOpen={setAccountOpen} align="right" />
            </div>
          </header>

          <main className="mx-auto w-full max-w-[1280px] min-w-0 flex-1 px-4 pb-[calc(80px+env(safe-area-inset-bottom))] md:px-8 lg:px-10 lg:pb-16 xl:px-12">
            {children}
          </main>
        </div>
      </div>

      {/* Phone and tablet bottom tabs (<1024px) */}
      <nav
        aria-label="Bottom tabs"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-[rgba(255,255,255,0.94)] pb-[env(safe-area-inset-bottom)] backdrop-blur-[12px] lg:hidden"
      >
        <ul className="mx-auto grid max-w-xl grid-cols-5">
          {PHONE_TABS.map((tab) => {
            const active = isMatch(pathname, tab.matchPrefix);
            const Icon = tab.icon;
            return (
              <li key={tab.href}>
                <Link
                  href={tab.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-14 flex-col items-center justify-center gap-[3px] text-[11px] font-semibold no-underline transition-colors duration-150",
                    active ? "text-ink" : "text-ink-muted",
                  )}
                >
                  <Icon filled={active} className="size-[22px]" aria-hidden="true" />
                  <span className="leading-none">{tab.label}</span>
                  <span className={cn("size-1 rounded-full bg-accent-brand transition-opacity", active ? "opacity-100" : "opacity-0")} aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <QuickSwitcher open={paletteOpen} setOpen={setPaletteOpen} isAdmin={user.role === "ADMIN"} />
    </div>
  );
}

function NavGroup({ title, collapsed, children }: { title: string | null; collapsed: boolean; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-px">
      {title ? (
        collapsed ? (
          <div className="mx-auto mb-1.5 h-px w-6 bg-line" aria-hidden="true" />
        ) : (
          <div className="px-2.5 pb-1 text-[11px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">{title}</div>
        )
      ) : collapsed ? (
        <div className="mx-auto mb-1.5 h-px w-6 bg-line" aria-hidden="true" />
      ) : null}
      {children}
    </div>
  );
}

/* Labels drop out at once; the width then closes after 90ms, so nothing wraps mid-collapse. */
function Label({ collapsed, children }: { collapsed: boolean; children: React.ReactNode }) {
  if (collapsed) return null;
  return <span className="relative truncate">{children}</span>;
}

/* Right-side tooltip for the closed sidebar, after 120ms. */
function Tip({ children }: { children: React.ReactNode }) {
  return (
    <span
      role="tooltip"
      className="pointer-events-none absolute top-1/2 left-[calc(100%+10px)] z-50 -translate-y-1/2 rounded-[6px] bg-ink px-2 py-1 text-xs font-medium whitespace-nowrap text-white opacity-0 transition-opacity duration-100 group-hover/link:opacity-100 group-hover/link:delay-[120ms] group-focus-visible/link:opacity-100"
    >
      {children}
    </span>
  );
}

function SideLink({ item, pathname, collapsed, exact = false }: { item: NavItem; pathname: string; collapsed: boolean; exact?: boolean }) {
  const active = exact ? pathname === item.href : isMatch(pathname, item.matchPrefix);
  const Icon = item.icon;
  return (
    <div>
      <Link
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "group/link relative flex h-9 items-center gap-2.5 rounded-[8px] text-sm font-medium text-ink-2 no-underline transition-colors duration-150 hover:bg-soft hover:text-ink",
          collapsed ? "mx-auto w-10 justify-center" : "px-2.5",
          active && "bg-white font-semibold text-ink shadow-[inset_0_0_0_1px_var(--border-default)] hover:bg-white",
        )}
      >
        {active ? (
          <span className="absolute top-1/2 -left-3 h-4 w-[3px] -translate-y-1/2 rounded-r-full bg-accent-brand" aria-hidden="true" />
        ) : null}
        <Icon filled={active} className={cn("size-[18px] shrink-0", active ? "text-ink" : "text-ink-muted group-hover/link:text-ink")} aria-hidden="true" />
        <Label collapsed={collapsed}>{item.label}</Label>
        {collapsed ? <Tip>{item.label}</Tip> : null}
      </Link>
      {active && item.children && !collapsed ? (
        <div className="mt-0.5 mb-1 ml-[21px] flex flex-col gap-px border-l border-line pl-2.5">
          {item.children.map((sub) => {
            const on = pathname === sub.href;
            return (
              <Link
                key={sub.href}
                href={sub.href}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "flex h-8 items-center rounded-[6px] px-2 text-[13px] font-medium text-muted-foreground no-underline hover:bg-soft hover:text-ink",
                  on && "font-semibold text-ink",
                )}
              >
                {sub.label}
              </Link>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

function AccountMenu({
  user,
  initials,
  open,
  setOpen,
  align,
}: {
  user: AppShellUser;
  initials: string;
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  align: "right";
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", close);
    return () => window.removeEventListener("pointerdown", close);
  }, [open, setOpen]);
  const row = "flex h-9 items-center gap-2.5 rounded-[8px] px-2.5 text-sm font-medium text-ink-2 no-underline hover:bg-subtle hover:text-ink";
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="Account menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="press grid size-10 cursor-pointer place-items-center rounded-full"
      >
        <span className="grid size-8 place-items-center rounded-full bg-white text-xs font-semibold text-ink shadow-[inset_0_0_0_1px_var(--border-default)]">
          {initials}
        </span>
      </button>
      {open ? (
        <div
          className={cn(
            "absolute top-[calc(100%+6px)] z-50 w-60 origin-top-right animate-[menu-in_140ms_cubic-bezier(0.16,1,0.3,1)] rounded-[12px] border border-line bg-white p-1 shadow-[var(--sh-lg)]",
            align === "right" && "right-0",
          )}
        >
          <div className="border-b border-line-subtle px-2.5 pt-1.5 pb-2">
            <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
          <div className="py-1">
            <Link href="/profile" className={row}><User className="size-4" aria-hidden="true" />Profile</Link>
            <Link href="/settings" className={row}><Settings className="size-4" aria-hidden="true" />Settings</Link>
            <Link href="/settings/plan" className={row}>
              <CreditCard className="size-4" aria-hidden="true" />
              Plan
              <span className="ml-auto text-xs text-muted-foreground">{user.tier === "FREE" ? "Free" : "Plus"}</span>
            </Link>
            <Link href="/settings/parent" className={row}><Users className="size-4" aria-hidden="true" />Parent access</Link>
            {user.role === "ADMIN" ? <Link href="/manage" className={row}><Shield className="size-4" aria-hidden="true" />College admin</Link> : null}
          </div>
          <div className="border-t border-line-subtle pt-1">
            <button type="button" onClick={() => void signOut({ redirectTo: "/" })} className={cn(row, "w-full cursor-pointer text-left")}>
              <LogOut className="size-4" aria-hidden="true" />
              Sign out
            </button>
          </div>
        </div>
      ) : null}
    </div>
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
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (!open) return;
    setQ("");
    setActive(0);
    void loadColleges().then(setColleges);
    const t = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(t);
  }, [open]);

  const hits = React.useMemo<Hit[]>(() => {
    const base = isAdmin ? [...QUICK_LINKS, { href: "/manage", label: "College admin", group: "Pages" as const }] : QUICK_LINKS;
    const words = norm(q).split(/\s+/).filter(Boolean);
    if (!words.length) return base;
    const match = (s: string) => words.every((w) => norm(s).includes(w));
    const pages = base.filter((h) => match(h.label));
    const cs = colleges
      .filter((c) => match(`${c.name} ${c.shortName ?? ""}`))
      .slice(0, 8)
      .map((c) => ({ href: `/colleges/${c.slug}`, label: c.name, line: `${c.city}, ${c.state}`, group: "Colleges" as const }));
    return [...pages, ...cs];
  }, [q, colleges, isAdmin]);

  React.useEffect(() => setActive(0), [q]);

  const go = (h: Hit | undefined) => {
    if (!h) return;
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
          className="fixed inset-0 z-[80] flex items-start justify-center bg-[rgba(17,17,17,0.32)] px-3 pt-[12vh]"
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
                className="h-full min-w-0 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-dis md:text-sm"
              />
              <Kbd>Esc</Kbd>
            </div>
            <div id="qs-list" role="listbox" className="max-h-[min(60dvh,380px)] overflow-y-auto p-1">
              {hits.length === 0 ? (
                <p className="px-3 py-8 text-center text-sm text-muted-foreground">No matches.</p>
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
                      <span className="min-w-0 flex-1">{h.label}</span>
                      {h.line ? <span className="shrink-0 text-xs text-muted-foreground">{h.line}</span> : null}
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
