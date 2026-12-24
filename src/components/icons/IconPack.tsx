import * as React from "react";
import { cn } from "@/lib/utils";
import { TILE_PATHS, type CaliberIconName } from "./CaliberIcons";
import * as UI from "@/components/ui/icons";
import type { Icon } from "@/components/ui/icons";

/*
 * Caliber icon pack (Dec 19 overhaul). Two matched tiers, one entry point:
 *
 *   Tier A, "tile": feature tiles for tool cards, landing sections, drawers
 *   and empty states. A 120 viewBox: white rounded tile with a 1px #dedbd4
 *   hairline, the glyph kept inside the 18-102 safe box, ink with exactly
 *   one orange focal part wrapped in .caliber-icon-accent.
 *
 *   Tier B, "nav": 24 grid UI glyphs for the sidebar, tab bar, filters and
 *   KPI headers (components/icons/glyphs.ts). Muted when idle, ink when
 *   active, with the accent part in orange.
 *
 *   <CaliberIcon name="essay" variant="tile" size={48} />
 *   <CaliberIcon name="home" variant="nav" active />
 *
 * Screens use this (or components/ui/icons) and never hardcode an SVG.
 */

export const NAV_ICONS = {
  home: UI.Home,
  colleges: UI.GraduationCap,
  apply: UI.CheckSquare,
  "money-aid": UI.Receipt,
  sat: UI.Exam,
  essays: UI.FileText,
  cal: UI.CalGlyph,
  deadlines: UI.CalendarClock,
  profile: UI.User,
  settings: UI.Settings,
  plan: UI.CreditCard,
  parent: UI.Users,
  data: UI.Export,
  tools: UI.Tools,
  gpa: UI.Scales,
  english: UI.Chat,
  rounds: UI.Target,
  "sat-check": UI.ShieldCheck,
  search: UI.Search,
  submitted: UI.Send,
  due: UI.Clock,
  "aid-forms": UI.FileText,
  desmos: UI.Formula,
  reference: UI.Book,
  "practice-test": UI.Exam,
  review: UI.RotateCcw,
  timed: UI.Timer,
  compare: UI.Layers,
  list: UI.Bookmark,
  explore: UI.Compass,
} satisfies Record<string, Icon>;

export type NavIconName = keyof typeof NAV_ICONS;
export type TileIconName = CaliberIconName;

export const ICON_MAP = {
  tile: TILE_PATHS,
  nav: NAV_ICONS,
} as const;

type TileProps = { name: TileIconName; variant: "tile"; size?: number; active?: boolean; className?: string; label?: string };
type NavProps = { name: NavIconName; variant?: "nav"; size?: number; active?: boolean; className?: string; label?: string };

export function CaliberIcon(props: TileProps | NavProps) {
  const { size, active = false, className, label } = props;
  const a11y = label ? { role: "img" as const, "aria-label": label } : { "aria-hidden": true as const };

  if (props.variant === "tile") {
    const px = size ?? 48;
    return (
      <svg
        width={px}
        height={px}
        viewBox="0 0 120 120"
        fill="none"
        className={cn("caliber-icon shrink-0", className)}
        data-icon={props.name}
        {...a11y}
      >
        <rect
          x="0.5"
          y="0.5"
          width="119"
          height="119"
          rx={px >= 48 ? 19.5 : 23.5}
          fill={active ? "var(--accent-brand-tint)" : "var(--bg-surface)"}
          stroke={active ? "var(--accent-brand-border)" : "var(--border-default)"}
          vectorEffect="non-scaling-stroke"
        />
        {/* 48 grid glyph scaled into the 18-102 safe box */}
        <g transform="translate(18 18) scale(1.75)">{TILE_PATHS[props.name]}</g>
      </svg>
    );
  }

  const Glyph = NAV_ICONS[props.name];
  return (
    <span className={cn("inline-grid shrink-0 place-items-center", active ? "text-ink" : "text-ink-muted", className)} {...a11y}>
      <Glyph size={size ?? 20} filled={active} aria-hidden="true" />
    </span>
  );
}
