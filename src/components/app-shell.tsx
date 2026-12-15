"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { AnimatePresence, motion } from "motion/react";
import {
  BookOpenText,
  CalendarClock,
  CheckSquare,
  Compass,
  CreditCard,
  FileText,
  GraduationCap,
  Home,
  LogOut,
  MessageCircle,
  Search,
  Settings,
  Shield,
  User,
  Users,
  Wallet,
  X,
} from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Input, Kbd, Progress } from "@/components/ui/controls";
import { CaliberLogo, CaliberMark } from "@/components/ui/logo";
import type { Icon as IconType } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { en } from "@/messages/en";

export type AppShellUser = {
  name: string;
  email: string;
  role?: string;
  tier: string;
  profilePercent: number;
};

type NavSubItem = {
  href: string;
  label: string;
};

type NavItem = {
  href: string;
  label: string;
  icon: IconType;
  matchPrefix: string[];
  children?: NavSubItem[];
};

const HOME_ITEM: NavItem = {
  href: "/home",
  label: en.nav.home,
  icon: Home,
  matchPrefix: ["/home"],
};

const APPLY_ITEMS: NavItem[] = [
  {
    href: "/colleges/explore",
    label: en.nav.colleges,
    icon: GraduationCap,
    matchPrefix: ["/colleges"],
    children: [
      { href: "/colleges/explore", label: en.nav.explore },
      { href: "/colleges/list", label: en.nav.list },
      { href: "/colleges/compare", label: en.nav.compare },
    ],
  },
  {
    href: "/applications",
    label: en.nav.applications,
    icon: CheckSquare,
    matchPrefix: ["/applications"],
  },
  {
    href: "/deadlines",
    label: en.nav.deadlines,
    icon: CalendarClock,
    matchPrefix: ["/deadlines"],
  },
  {
    href: "/essays",
    label: en.nav.essays,
    icon: FileText,
    matchPrefix: ["/essays"],
  },
  {
    href: "/money",
    label: en.nav.money,
    icon: Wallet,
    matchPrefix: ["/money"],
  },
];

const PREPARE_ITEMS: NavItem[] = [
  {
    href: "/sat",
    label: en.nav.sat,
    icon: BookOpenText,
    matchPrefix: ["/sat"],
    children: [
      { href: "/sat", label: "Overview" },
      { href: "/sat/bank", label: "Question bank" },
      { href: "/sat/practice", label: en.nav.satPractice },
      { href: "/sat/tests", label: en.nav.satTests },
      { href: "/sat/review", label: en.nav.satReview },
      { href: "/sat/progress", label: en.nav.satProgress },
    ],
  },
  {
    href: "/profile",
    label: en.nav.profile,
    icon: User,
    matchPrefix: ["/profile"],
  },
];

const CAL_ITEM: NavItem = {
  href: "/cal",
  label: en.nav.cal,
  icon: MessageCircle,
  matchPrefix: ["/cal"],
};

const QUICK_JUMP_LINKS = [
  { label: "Home", section: "Overview", href: "/home" },
  { label: "Explore colleges", section: "Colleges", href: "/colleges/explore" },
  { label: "My college list", section: "Colleges", href: "/colleges/list" },
  { label: "Compare colleges", section: "Colleges", href: "/colleges/compare" },
  { label: "Applications", section: "Apply", href: "/applications" },
  { label: "Deadlines", section: "Apply", href: "/deadlines" },
  { label: "Essays", section: "Apply", href: "/essays" },
  { label: "Money & financial aid", section: "Apply", href: "/money" },
  { label: "SAT overview", section: "SAT", href: "/sat" },
  { label: "SAT question bank", section: "SAT", href: "/sat/bank" },
  { label: "SAT practice", section: "SAT", href: "/sat/practice" },
  { label: "SAT practice tests", section: "SAT", href: "/sat/tests" },
  { label: "SAT review", section: "SAT", href: "/sat/review" },
  { label: "SAT progress", section: "SAT", href: "/sat/progress" },
  { label: "Profile", section: "Prepare", href: "/profile" },
  { label: "GPA converter", section: "Tools", href: "/tools/gpa-converter" },
  { label: "SAT target calculator", section: "Tools", href: "/tools/sat-target" },
  { label: "Ask Cal", section: "Assistant", href: "/cal" },
  { label: "Settings", section: "Account", href: "/settings" },
  { label: "Plan & billing", section: "Account", href: "/settings/plan" },
  { label: "Parent access", section: "Account", href: "/settings/parent" },
];

const PHONE_TABS = [
  { href: "/home", label: "Home", icon: Home, matchPrefix: ["/home"] },
  { href: "/colleges/explore", label: "Colleges", icon: Compass, matchPrefix: ["/colleges"] },
  {
    href: "/applications",
    label: "Apply",
    icon: CheckSquare,
    matchPrefix: ["/applications", "/deadlines", "/essays", "/money"],
  },
  { href: "/sat", label: "SAT", icon: BookOpenText, matchPrefix: ["/sat"] },
  { href: "/cal", label: "Cal", icon: MessageCircle, matchPrefix: ["/cal"] },
];

function isMatch(pathname: string, prefixes: string[]): boolean {
  return prefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return "ST";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AppShell({
  user,
  children,
}: {
  user: AppShellUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const navId = React.useId();

  const [paletteOpen, setPaletteOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [accountOpen, setAccountOpen] = React.useState(false);
  const searchInputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setPaletteOpen(false);
        setAccountOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  React.useEffect(() => {
    if (paletteOpen) {
      setQuery("");
      window.setTimeout(() => searchInputRef.current?.focus(), 20);
    }
  }, [paletteOpen]);

  React.useEffect(() => {
    setAccountOpen(false);
    setPaletteOpen(false);
  }, [pathname]);

  const filteredLinks = React.useMemo(() => {
    const allLinks =
      user.role === "ADMIN"
        ? [
            ...QUICK_JUMP_LINKS,
            { label: "College admin (/manage)", section: "Admin", href: "/manage" },
          ]
        : QUICK_JUMP_LINKS;
    const q = query.trim().toLowerCase();
    if (!q) return allLinks;
    return allLinks.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.section.toLowerCase().includes(q),
    );
  }, [query, user.role]);

  const initials = getInitials(user.name || user.email);

  const renderNavLink = (item: NavItem) => {
    const active = isMatch(pathname, item.matchPrefix);
    const Icon = item.icon;
    return (
      <div key={item.href}>
        <Link
          href={item.href}
          aria-current={active ? "page" : undefined}
          className={cn(
            "relative flex h-10 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium text-ink-2 no-underline outline-2 -outline-offset-2 outline-transparent transition-colors duration-150 hover:bg-soft hover:text-ink focus-visible:outline-ring",
            active && "font-semibold text-ink hover:bg-transparent",
          )}
        >
          {active ? (
            <motion.span
              layoutId={`shell-pill-${navId}`}
              className="absolute inset-0 rounded-lg bg-white shadow-[0_0_0_1px_var(--border),var(--sh-xs)]"
              transition={{ type: "spring", stiffness: 520, damping: 40 }}
            />
          ) : null}
          <Icon filled={active} className={cn("relative size-[18px] shrink-0", active ? "text-ink" : "text-muted-foreground")} aria-hidden="true" />
          <span className="relative truncate">{item.label}</span>
        </Link>

        {active && item.children ? (
          <div className="mt-1 ml-6 flex flex-col gap-0.5 border-l pl-2.5">
            {item.children.map((sub) => {
              const subActive = pathname === sub.href;
              return (
                <Link
                  key={sub.href}
                  href={sub.href}
                  aria-current={subActive ? "page" : undefined}
                  className={cn(
                    "rounded-md px-2 py-1 text-[13px] font-medium text-muted-foreground no-underline transition-colors hover:bg-soft hover:text-ink",
                    subActive && "bg-white font-semibold text-ink shadow-[0_0_0_1px_var(--border)]",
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
  };

  const renderTabletIcon = (item: NavItem) => {
    const active = isMatch(pathname, item.matchPrefix);
    const Icon = item.icon;
    return (
      <Link
        key={item.href}
        href={item.href}
        title={item.label}
        aria-label={item.label}
        aria-current={active ? "page" : undefined}
        className={cn(
          "relative grid size-11 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-soft hover:text-ink focus-visible:outline-2 focus-visible:outline-ring",
          active && "bg-white text-ink shadow-[0_0_0_1px_var(--border),var(--sh-xs)]",
        )}
      >
        <Icon filled={active} className="size-[18px]" aria-hidden="true" />
      </Link>
    );
  };

  const accountMenuContent = (
    <div className="w-60 rounded-[14px] bg-white p-1.5 shadow-[0_0_0_1px_var(--border),var(--sh-lg)]">
      <div className="border-b px-3 py-2">
        <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
      </div>
      <div className="py-1">
        <Link
          href="/profile"
          className="flex min-h-10 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium text-ink-2 hover:bg-subtle hover:text-ink"
        >
          <User className="size-4" aria-hidden="true" />
          Profile
        </Link>
        <Link
          href="/money"
          className="flex min-h-10 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium text-ink-2 hover:bg-subtle hover:text-ink"
        >
          <Wallet className="size-4" aria-hidden="true" />
          Money &amp; aid
        </Link>
        <Link
          href="/settings"
          className="flex min-h-10 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium text-ink-2 hover:bg-subtle hover:text-ink"
        >
          <Settings className="size-4" aria-hidden="true" />
          Settings
        </Link>
        <Link
          href="/settings/plan"
          className="flex min-h-10 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium text-ink-2 hover:bg-subtle hover:text-ink"
        >
          <CreditCard className="size-4" aria-hidden="true" />
          Plan &amp; billing
        </Link>
        <Link
          href="/settings/parent"
          className="flex min-h-10 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium text-ink-2 hover:bg-subtle hover:text-ink"
        >
          <Users className="size-4" aria-hidden="true" />
          Parent access
        </Link>
        {user.role === "ADMIN" ? (
          <Link
            href="/manage"
            className="flex min-h-10 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium text-ink-2 hover:bg-subtle hover:text-ink"
          >
            <Shield className="size-4" aria-hidden="true" />
            College admin
          </Link>
        ) : null}
      </div>
      <div className="border-t pt-1">
        <button
          type="button"
          onClick={() => void signOut({ redirectTo: "/" })}
          className="flex min-h-10 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-left text-sm font-medium text-bad-dark hover:bg-bad-bg"
        >
          <LogOut className="size-4" aria-hidden="true" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Phone sticky top bar (<768px) */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-white/92 px-4 backdrop-blur-md md:hidden">
        <Link href="/home" className="inline-flex min-h-11 items-center gap-2">
          <CaliberMark className="h-7" />
          <span className="text-sm font-semibold tracking-[-0.01em] text-ink">
            {en.brand.name}
          </span>
        </Link>

        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Search Caliber"
            onClick={() => setPaletteOpen(true)}
            className="size-11"
          >
            <Search className="size-4" aria-hidden="true" />
          </Button>
          <div className="relative">
            <button
              type="button"
              aria-label="Account menu"
              aria-expanded={accountOpen}
              onClick={() => setAccountOpen((o) => !o)}
              className="grid size-11 cursor-pointer place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-ring"
            >
              <span className="grid size-9 place-items-center rounded-full bg-tile text-label font-semibold text-ink-2 shadow-[inset_0_0_0_1px_var(--border)]">
                {initials}
              </span>
            </button>
            {accountOpen ? (
              <div className="absolute top-[calc(100%+8px)] right-0 z-40">
                {accountMenuContent}
              </div>
            ) : null}
          </div>
        </div>
      </header>

      <div className="grid min-h-screen md:grid-cols-[64px_minmax(0,1fr)] lg:grid-cols-[248px_minmax(0,1fr)]">
        {/* Tablet icon rail (768px - 1023px) */}
        <aside className="sticky top-0 hidden h-screen flex-col items-center gap-3 border-r bg-subtle py-4 md:flex lg:hidden">
          <Link
            href="/home"
            aria-label="Caliber Home"
            className="grid size-11 place-items-center rounded-xl"
          >
            <CaliberMark className="h-7" />
          </Link>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Search Caliber"
            onClick={() => setPaletteOpen(true)}
            className="size-11"
          >
            <Search className="size-4" aria-hidden="true" />
          </Button>
          <nav aria-label="Tablet navigation" className="flex flex-col items-center gap-1.5">
            {renderTabletIcon(HOME_ITEM)}
            {APPLY_ITEMS.map(renderTabletIcon)}
            {PREPARE_ITEMS.map(renderTabletIcon)}
            {renderTabletIcon(CAL_ITEM)}
          </nav>
          <div className="relative mt-auto">
            <button
              type="button"
              aria-label="Account menu"
              aria-expanded={accountOpen}
              onClick={() => setAccountOpen((o) => !o)}
              className="grid size-11 cursor-pointer place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-ring"
            >
              <span className="grid size-9 place-items-center rounded-full bg-tile text-label font-semibold text-ink-2 shadow-[inset_0_0_0_1px_var(--border)]">
                {initials}
              </span>
            </button>
            {accountOpen ? (
              <div className="absolute bottom-0 left-[calc(100%+10px)] z-40">
                {accountMenuContent}
              </div>
            ) : null}
          </div>
        </aside>

        {/* Desktop 248px sidebar (>=1024px) */}
        <aside className="sticky top-0 hidden h-screen flex-col gap-4 overflow-y-auto border-r bg-subtle px-3.5 py-5 lg:flex">
          <div className="px-2">
            <Link href="/home" className="inline-flex items-center">
              <CaliberLogo className="h-7" />
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            className="flex h-10 w-full cursor-pointer items-center justify-between rounded-[10px] bg-white px-3 text-sm text-muted-foreground shadow-[0_0_0_1px_var(--border)] transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-ring"
          >
            <span className="flex items-center gap-2">
              <Search className="size-3.5" aria-hidden="true" />
              Search
            </span>
            <Kbd>⌘K</Kbd>
          </button>

          <nav aria-label="Primary navigation" className="flex flex-col gap-4">
            <div className="flex flex-col gap-0.5">{renderNavLink(HOME_ITEM)}</div>

            <div>
              <div className="px-2.5 pb-1 text-label font-medium text-muted-foreground">
                {en.nav.apply}
              </div>
              <div className="flex flex-col gap-0.5">
                {APPLY_ITEMS.map(renderNavLink)}
              </div>
            </div>

            <div>
              <div className="px-2.5 pb-1 text-label font-medium text-muted-foreground">
                {en.nav.prepare}
              </div>
              <div className="flex flex-col gap-0.5">
                {PREPARE_ITEMS.map(renderNavLink)}
              </div>
            </div>

            <div className="border-t pt-2">{renderNavLink(CAL_ITEM)}</div>
          </nav>

          <div className="mt-auto space-y-3 pt-4">
            <Link
              href="/profile"
              className="block rounded-xl bg-white p-3 shadow-[0_0_0_1px_var(--border)] transition-colors hover:bg-background"
            >
              <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-ink tabular-nums">
                <span>Profile {user.profilePercent}%</span>
                <span className="text-muted-foreground">Complete</span>
              </div>
              <Progress value={user.profilePercent} aria-label="Profile completeness" />
            </Link>

            <div className="relative">
              <button
                type="button"
                aria-expanded={accountOpen}
                onClick={() => setAccountOpen((o) => !o)}
                className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2 py-1.5 text-left transition-colors hover:bg-soft focus-visible:outline-2 focus-visible:outline-ring"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-tile text-label font-semibold text-ink-2 shadow-[inset_0_0_0_1px_var(--border)]">
                    {initials}
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-ink">
                      {user.name}
                    </div>
                    <div className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </div>
                  </div>
                </div>
                <span className="shrink-0 text-xs font-medium text-muted-foreground">
                  {user.tier === "FREE" ? "Free" : "Plus"}
                </span>
              </button>

              {accountOpen ? (
                <div className="absolute bottom-[calc(100%+8px)] left-0 z-40">
                  {accountMenuContent}
                </div>
              ) : null}
            </div>
          </div>
        </aside>

        {/* Main workspace */}
        <main className="mx-auto w-full max-w-[1080px] min-w-0 px-4 pb-24 md:px-10 lg:px-14 lg:pb-16">
          {children}
        </main>
      </div>

      {/* Phone 5 bottom tabs (<768px), all >= 44px tap targets */}
      <nav
        aria-label="Bottom tabs"
        className="fixed inset-x-0 bottom-0 z-30 border-t bg-white/92 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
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
                    "flex h-[60px] flex-col items-center justify-center gap-1 text-overline font-semibold no-underline outline-2 -outline-offset-4 outline-transparent transition-colors duration-150 focus-visible:outline-ring",
                    active ? "text-ink" : "text-muted-foreground",
                  )}
                >
                  <span className="relative grid h-7 w-14 place-items-center">
                    {active ? (
                      <motion.span
                        layoutId={`shell-tab-${navId}`}
                        className="absolute inset-0 rounded-full bg-soft"
                        transition={{ type: "spring", stiffness: 520, damping: 40 }}
                      />
                    ) : null}
                    <Icon filled={active} className="relative size-[22px]" aria-hidden="true" />
                  </span>
                  {tab.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      {/* Quick-jump Cmd/Ctrl+K dialog */}
      <AnimatePresence>
        {paletteOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-50 flex items-start justify-center bg-ink/25 px-4 pt-20 backdrop-blur-[2px]"
            onClick={() => setPaletteOpen(false)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Quick navigation"
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.98 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg overflow-hidden rounded-[20px] bg-white shadow-[0_0_0_1px_var(--border),var(--sh-lg)]"
            >
              <div className="flex items-center gap-2 border-b px-4 py-3">
                <Search className="size-4 text-muted-foreground" aria-hidden="true" />
                <Input
                  ref={searchInputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Jump to a page..."
                  aria-label="Jump to a page"
                  className="h-8 border-0 bg-transparent px-0 shadow-none focus-visible:shadow-none"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Close search"
                  onClick={() => setPaletteOpen(false)}
                >
                  <X className="size-4" aria-hidden="true" />
                </Button>
              </div>
              <div className="max-h-80 overflow-y-auto p-2">
                {filteredLinks.length === 0 ? (
                  <p className="px-3 py-6 text-center text-sm text-muted-foreground">
                    No matching pages.
                  </p>
                ) : (
                  filteredLinks.map((item) => (
                    <button
                      key={item.href}
                      type="button"
                      onClick={() => {
                        setPaletteOpen(false);
                        router.push(item.href);
                      }}
                      className="flex min-h-11 w-full cursor-pointer items-center justify-between rounded-xl px-3 text-left text-sm font-medium text-ink transition-colors hover:bg-subtle"
                    >
                      <span>{item.label}</span>
                      <span className="text-xs text-muted-foreground">
                        {item.section}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
