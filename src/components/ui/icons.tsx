"use client";
/*
 * Caliber's icons, one system (Daler, Dec 18):
 * - 12 core tool icons: components/icons/CaliberIcons.tsx (inline SVG, bulk
 *   duotone, ink/stone/orange), shown inside the warm-stone ToolIcon tile.
 * - Every other icon: Solar Bold Duotone, below. Sizes: 16 in text and small
 *   buttons, 18 to 20 in navigation.
 * Icons are for scanning and acting, never decoration next to a label.
 * Screens import from here, never from the icon library, so the set changes
 * in one place.
 */
import * as React from "react";
import { Icon as IconifyIcon } from "@iconify/react";
import { SOLAR, type SolarName } from "@/components/icons/solar-data";

export type IconProps = Omit<React.SVGProps<SVGSVGElement>, "ref"> & {
  size?: number | string;
  /** Kept so old call sites compile; Solar Bold Duotone has one weight. */
  filled?: boolean;
  bold?: boolean;
  duo?: boolean;
};
export type Icon = React.ComponentType<IconProps>;

/*
 * Utility icons (arrows, chevrons, close, check, trash, add, menu) use Solar
 * Bold Duotone through @iconify/react, from data copied into the repo by
 * scripts/solar-icons.mjs, so nothing loads at runtime (Daler's icon system,
 * Dec 18). The 12 core Caliber icons live in components/icons/CaliberIcons.tsx.
 */
/* Solar arrows and chevrons fill only the middle of their 24 box, so they
   read tiny next to text at the old Phosphor sizes; draw them a step larger. */
const SCALE: Partial<Record<SolarName, number>> = {
  arrowRight: 1.25, arrowLeft: 1.25,
  chevronDown: 1.2, chevronUp: 1.2, chevronRight: 1.2, chevronLeft: 1.2,
};
const solar = (n: SolarName, name: string): Icon => {
  const I = React.forwardRef<SVGSVGElement, IconProps>(({ size = 20, className, style, ...p }, ref) => {
    const px = typeof size === "number" ? Math.round(size * (SCALE[n] ?? 1)) : size;
    return (
    <IconifyIcon
      ref={ref as React.Ref<SVGSVGElement>}
      icon={SOLAR[n]}
      width={px}
      height={px}
      className={className}
      style={style}
      aria-hidden={p["aria-hidden"]}
      aria-label={p["aria-label"]}
    />
    );
  });
  I.displayName = name;
  return I as unknown as Icon;
};

export const ArrowLeft = solar("arrowLeft", "ArrowLeft");
export const ArrowRight = solar("arrowRight", "ArrowRight");
export const ArrowUp = solar("ArrowUp", "ArrowUp");
export const Bookmark = solar("Bookmark", "Bookmark");
export const Calendar = solar("Calendar", "Calendar");
export const AlertCircle = solar("AlertCircle", "AlertCircle");
export const CheckCircle = solar("check", "CheckCircle");
export const HelpCircle = solar("HelpCircle", "HelpCircle");
export const Clock = solar("Clock", "Clock");
export const ChevronRight = solar("chevronRight", "ChevronRight");
export const GraduationCap = solar("GraduationCap", "GraduationCap");
export const Info = solar("Info", "Info");
export const ListPlus = solar("ListPlus", "ListPlus");
export const Plus = solar("plus", "Plus");
export const Minus = solar("Minus", "Minus");
export const Undo = solar("Undo", "Undo");
export const Search = solar("Search", "Search");
export const Sliders = solar("Sliders", "Sliders");
export const Trash = solar("trash", "Trash");
export const Offline = solar("Offline", "Offline");
export const Close = solar("close", "Close");
export const Book = solar("Book", "Book");
export const Check = solar("check", "Check");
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
export const CheckCircle2 = solar("check", "CheckCircle2");
export const CheckSquare = solar("CheckSquare", "CheckSquare");
export const ChevronDown = solar("chevronDown", "ChevronDown");
export const Circle = solar("Circle", "Circle");
export const CircleAlert = solar("CircleAlert", "CircleAlert");
export const CircleCheck = solar("check", "CircleCheck");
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
export const Menu = solar("menu", "Menu");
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
export const X = solar("close", "X");
export const Trash2 = solar("trash", "Trash2");
export const ArrowDown = solar("ArrowDown", "ArrowDown");
export const Bank = solar("Bank", "Bank");
export const Scales = solar("Scales", "Scales");
export const ListChecks = solar("ListChecks", "ListChecks");
export const MessageCircle = solar("MessageCircle", "MessageCircle");
// SAT suite (Dec 15): timer, review marks, cross-out mode, flashcards
export const Pause = solar("Pause", "Pause");
export const Eye = solar("Eye", "Eye");
export const EyeSlash = solar("EyeSlash", "EyeSlash");
export const Strikethrough = solar("Strikethrough", "Strikethrough");
export const Formula = solar("Formula", "Formula");
export const Shuffle = solar("Shuffle", "Shuffle");
export const Cards = solar("Cards", "Cards");
export const Exam = solar("Exam", "Exam");
export const Timer = solar("Timer", "Timer");
export const Lightbulb = solar("Lightbulb", "Lightbulb");
export const Navigator = solar("Navigator", "Navigator");
