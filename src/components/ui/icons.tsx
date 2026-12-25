"use client";
/*
 * Caliber's icons, one system (Daler, Dec 18):
 * - 12 core tool icons: components/icons/CaliberIcons.tsx (inline SVG, bulk
 *   duotone, ink/stone/orange), used at larger sizes.
 * - Every other icon: a Caliber glyph (components/icons/glyphs.ts). Sizes: 16 in text and small
 *   buttons, 18 to 20 in navigation.
 * Icons are for scanning and acting, never decoration next to a label.
 * Screens import from here, never from the icon library, so the set changes
 * in one place.
 */
import * as React from "react";
import { GLYPHS, type GlyphName } from "@/components/icons/glyphs";

export type IconProps = Omit<React.SVGProps<SVGSVGElement>, "ref"> & {
  size?: number | string;
  /** Active state: the glyph's accent part turns orange. */
  filled?: boolean;
  bold?: boolean;
  duo?: boolean;
};
export type Icon = React.ComponentType<IconProps>;

/*
 * Every icon is a Caliber glyph (components/icons/glyphs.ts): one 24 grid,
 * 1.75 rounded strokes, one optional accent part. `filled` marks the icon
 * active: the accent part turns the logo orange. Nothing loads at runtime.
 */
const circ = ([cx, cy, r]: [number, number, number], i: number, fill: boolean) => (
  <circle key={i} cx={cx} cy={cy} r={r} fill={fill ? "currentColor" : "none"} stroke={fill ? "none" : undefined} />
);
const solar = (n: GlyphName, name: string): Icon => {
  const g = GLYPHS[n] as import("@/components/icons/glyphs").Glyph;
  const I = React.forwardRef<SVGSVGElement, IconProps>(({ size = 20, className, style, filled, ...p }, ref) => (
    <svg
      ref={ref}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={Number(size) <= 16 ? 1.875 : 1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
      aria-hidden={p["aria-hidden"] ?? true}
      aria-label={p["aria-label"]}
      data-glyph={n}
    >
      {g.s ? <path d={g.s} /> : null}
      {g.c?.map((c, i) => circ(c, i, false))}
      {g.f ? <path d={g.f} fillRule={g.carved ? "evenodd" : undefined} fill={filled && (n === "Flag" || n === "GoalFlag") ? "var(--ink, #191816)" : "currentColor"} stroke="none" /> : null}
      {g.fc?.map((c, i) => circ(c, i, true))}
      {g.as || g.af || g.ac || g.afc ? (
        <g className="caliber-icon-accent" data-active={filled || undefined}>
          {g.as ? <path d={g.as} /> : null}
          {g.ac?.map((c, i) => circ(c, i, false))}
          {g.af && (!g.inset || filled) ? <path d={g.af} fillRule="evenodd" fill={g.carved && filled ? "var(--brand)" : "currentColor"} stroke="none" /> : null}
          {g.afc?.map((c, i) => circ(c, i, true))}
        </g>
      ) : null}
    </svg>
  ));
  I.displayName = name;
  return I as unknown as Icon;
};

/*
 * Close, menu and chevrons are plain bold rounded strokes: Solar's duotone
 * versions put a shape inside the button's own box (close in a circle, menu
 * in a square) and split chevrons into half-tone triangles, which read as
 * broken at 16 to 20 px.
 */
const stroke = (d: string, name: string): Icon => {
  const I = React.forwardRef<SVGSVGElement, IconProps>(({ size = 20, className, style, ...p }, ref) => (
    <svg
      ref={ref}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
      aria-hidden={p["aria-hidden"] ?? true}
      aria-label={p["aria-label"]}
    >
      <path d={d} />
    </svg>
  ));
  I.displayName = name;
  return I as unknown as Icon;
};

/* Check marks: a solid disc with a white tick, so "Yes" reads at a glance
   (Solar's half-tone disc looked washed out next to text). */
const solidCheck = (name: string): Icon => {
  const I = React.forwardRef<SVGSVGElement, IconProps>(({ size = 20, className, style, ...p }, ref) => (
    <svg ref={ref} width={size} height={size} viewBox="0 0 24 24" className={className} style={style} aria-hidden={p["aria-hidden"] ?? true} aria-label={p["aria-label"]}>
      <circle cx="12" cy="12" r="10" fill="currentColor" />
      <path d="M7.6 12.3l2.9 2.9 5.9-6.1" fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ));
  I.displayName = name;
  return I as unknown as Icon;
};

export const ArrowLeft = solar("arrowLeft", "ArrowLeft");
export const ArrowRight = solar("arrowRight", "ArrowRight");
export const ArrowUp = solar("ArrowUp", "ArrowUp");
export const Bookmark = solar("Bookmark", "Bookmark");
export const Calendar = solar("Calendar", "Calendar");
export const AlertCircle = solar("AlertCircle", "AlertCircle");
export const CheckCircle = solidCheck("CheckCircle");
export const HelpCircle = solar("HelpCircle", "HelpCircle");
export const Clock = solar("Clock", "Clock");
export const ChevronRight = stroke("M9.5 6l6 6-6 6", "ChevronRight");
export const GraduationCap = solar("GraduationCap", "GraduationCap");
export const Info = solar("Info", "Info");
export const ListPlus = solar("ListPlus", "ListPlus");
export const Plus = stroke("M12 5.5v13M5.5 12h13", "Plus");
export const Minus = solar("Minus", "Minus");
export const Undo = solar("Undo", "Undo");
export const Search = solar("Search", "Search");
export const Sliders = solar("Sliders", "Sliders");
export const Trash = stroke("M4.5 7h15M9.5 7V5.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V7M6.5 7l.8 11.2a1.5 1.5 0 0 0 1.5 1.3h6.4a1.5 1.5 0 0 0 1.5-1.3L17.5 7M10.25 11v5M13.75 11v5", "Trash");
export const Offline = solar("Offline", "Offline");
export const Close = stroke("M6.5 6.5l11 11M17.5 6.5l-11 11", "Close");
export const Book = solar("Book", "Book");
export const Check = stroke("M5.5 12.5l4.5 4.5 8.5-9", "Check");
export const File = solar("File", "File");
export const Home = solar("Home", "Home");
export const Grid = solar("Grid", "Grid");
export const Globe = solar("Globe", "Globe");
export const Mail = solar("Mail", "Mail");
export const MailOpen = solar("MailOpen", "MailOpen");
export const Chat = solar("Chat", "Chat");
export const User = solar("User", "User");
export const Wallet = solar("Wallet", "Wallet");
export const Funnel = solar("Funnel", "Funnel");
export const Clipboard = solar("Clipboard", "Clipboard");
export const Chalkboard = solar("Chalkboard", "Chalkboard");
export const Target = solar("Target", "Target");
export const TrendUp = solar("TrendUp", "TrendUp");
export const Pencil = solar("Pencil", "Pencil");
export const GoalFlag = solar("GoalFlag", "GoalFlag");
export const Lightning = solar("Lightning", "Lightning");

/* Names the app used before the kit's set; each maps to the Phosphor line icon
 * that means the same thing. Prefer the kit names above in new code. */
export type LucideIcon = Icon;
export const AlertTriangle = solar("AlertTriangle", "AlertTriangle");
export const BookOpenText = solar("BookOpenText", "BookOpenText");
export const BookmarkCheck = solar("BookmarkCheck", "BookmarkCheck");
export const Calculator = solar("Calculator", "Calculator");
export const CalendarClock = solar("CalendarClock", "CalendarClock");
export const CheckCircle2 = solidCheck("CheckCircle2");
export const CheckSquare = solar("CheckSquare", "CheckSquare");
export const ChevronDown = stroke("M6 9.5l6 6 6-6", "ChevronDown");
export const Circle = solar("Circle", "Circle");
export const CircleAlert = solar("CircleAlert", "CircleAlert");
export const CircleCheck = solidCheck("CircleCheck");
export const CircleHelp = solar("CircleHelp", "CircleHelp");
export const Compass = solar("Compass", "Compass");
export const CreditCard = solar("CreditCard", "CreditCard");
export const Database = solar("Database", "Database");
export const DollarSign = solar("DollarSign", "DollarSign");
export const ExternalLink = solar("ExternalLink", "ExternalLink");
export const FileSearch = solar("FileSearch", "FileSearch");
export const FileText = solar("FileText", "FileText");
export const PenNib = solar("PenNib", "PenNib");
export const Flag = solar("Flag", "Flag");
export const Layers = solar("Layers", "Layers");
export const Lock = solar("Lock", "Lock");
export const LogOut = solar("LogOut", "LogOut");
export const Menu = stroke("M4.5 8.5h15M4.5 15.5h15", "Menu");
export const Play = solar("Play", "Play");
export const RefreshCw = solar("RefreshCw", "RefreshCw");
export const RotateCcw = solar("RotateCcw", "RotateCcw");
export const Settings = solar("Settings", "Settings");
export const Shield = solar("Shield", "Shield");
export const ShieldAlert = solar("ShieldAlert", "ShieldAlert");
export const ShieldCheck = solar("ShieldCheck", "ShieldCheck");
export const Sparkles = solar("Sparkles", "Sparkles");
export const Users = solar("Users", "Users");
export const WifiOff = solar("WifiOff", "WifiOff");
export const X = stroke("M6.5 6.5l11 11M17.5 6.5l-11 11", "X");
export const Trash2 = Trash;
export const ArrowDown = solar("ArrowDown", "ArrowDown");
export const Bank = solar("Bank", "Bank");
export const Scales = solar("Scales", "Scales");
/** Solid scales, to sit beside the other solid icons. */
export const ScalesFill = (() => {
  const I = React.forwardRef<SVGSVGElement, IconProps>(({ size = 20, className, style, ...p }, ref) => (
    <svg ref={ref} width={size} height={size} viewBox="0 0 24 24" className={className} style={style} aria-hidden={p["aria-hidden"] ?? true} aria-label={p["aria-label"]}>
      <path d="M12 4v15.5M5.5 7.2h13M8 20h8M5.5 7.2L2.8 13M5.5 7.2L8.2 13M18.5 7.2L15.8 13M18.5 7.2L21.2 13" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M1.5 12.6h8a4 4 0 0 1-8 0zM14.5 12.6h8a4 4 0 0 1-8 0z" fill="currentColor" />
      <circle cx="12" cy="4.4" r="2" fill="currentColor" />
    </svg>
  ));
  I.displayName = "ScalesFill";
  return I as unknown as Icon;
})();
export const ListChecks = solar("ListChecks", "ListChecks");
export const MessageCircle = solar("MessageCircle", "MessageCircle");
// SAT suite (Dec 15): timer, review marks, cross-out mode, flashcards
export const Pause = solar("Pause", "Pause");
export const Eye = solar("Eye", "Eye");
export const EyeSlash = solar("EyeSlash", "EyeSlash");
export const Strikethrough = solar("Strikethrough", "Strikethrough");
export const Highlighter = solar("Highlighter", "Highlighter");
export const SearchLine = stroke("M10.75 17.5a6.75 6.75 0 1 0 0-13.5 6.75 6.75 0 0 0 0 13.5zM15.6 15.6l4.15 4.15", "Search");
export const Formula = solar("Formula", "Formula");
export const Shuffle = solar("Shuffle", "Shuffle");
export const Cards = solar("Cards", "Cards");
export const Exam = solar("Exam", "Exam");
export const Timer = solar("Timer", "Timer");
export const Lightbulb = solar("Lightbulb", "Lightbulb");
export const Navigator = solar("Navigator", "Navigator");
// Navigation glyphs (Dec 19 overhaul)
export const CalGlyph = solar("Cal", "CalGlyph");
export const Receipt = solar("Receipt", "Receipt");
export const Tools = solar("Tools", "Tools");
export const Export = solar("Export", "Export");
export const Send = solar("Send", "Send");
export const SidebarToggle = solar("SidebarToggle", "SidebarToggle");
