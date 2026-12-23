import { symbolPaths, type IconArtName } from "./masters";

function master(name: IconArtName): Glyph {
  const { body, accent, inset } = symbolPaths(name);
  return { f: body, af: accent, carved: true, inset };
}

/*
 * Caliber UI glyphs (Dec 19 overhaul, Tier B). One family for every utility,
 * navigation and inline icon: a 24 grid, 1.75 rounded strokes, 2px safe
 * padding, solid geometric shapes. Each glyph may mark ONE part as its
 * accent: it draws in the icon's own colour, and turns the logo orange when
 * the icon is active (nav items, toggles). Replaces Solar Bold Duotone.
 *
 * s: stroked path, f: filled path, c: stroked circles, fc: filled circles.
 * a*: the same, for the accent part.
 */
export type Glyph = {
  carved?: boolean;
  inset?: boolean;
  s?: string;
  f?: string;
  c?: [number, number, number][];
  fc?: [number, number, number][];
  as?: string;
  af?: string;
  ac?: [number, number, number][];
  afc?: [number, number, number][];
};

const RING = "M12 3.75a8.25 8.25 0 1 0 0 16.5 8.25 8.25 0 0 0 0-16.5z";
const FILE = "M6.75 3.75h6.5l4.5 4.5v10.5a1.5 1.5 0 0 1-1.5 1.5H6.75a1.5 1.5 0 0 1-1.5-1.5V5.25a1.5 1.5 0 0 1 1.5-1.5zM13 3.75V8.5h4.75";
const CAL_BOX = "M5.5 5.5h13a1.75 1.75 0 0 1 1.75 1.75v11.5a1.75 1.75 0 0 1-1.75 1.75h-13a1.75 1.75 0 0 1-1.75-1.75V7.25A1.75 1.75 0 0 1 5.5 5.5zM3.75 10h16.5M8 3.5v4M16 3.5v4";
const BOOK = "M12 6.5C10.3 5.2 7.9 4.75 4.25 4.75v13.5c3.65 0 6.05.45 7.75 1.75 1.7-1.3 4.1-1.75 7.75-1.75V4.75c-3.65 0-6.05.45-7.75 1.75zM12 6.5V20";
const SHIELD = "M12 3.5 19 6v5.5c0 4.3-2.9 7.6-7 9-4.1-1.4-7-4.7-7-9V6z";
const BOOKMARK = "M7 3.75h10a1.25 1.25 0 0 1 1.25 1.25v15.25L12 16.25l-6.25 4V5A1.25 1.25 0 0 1 7 3.75z";
const CLIPBOARD = "M8.5 5H6.75A1.25 1.25 0 0 0 5.5 6.25v13.5A1.25 1.25 0 0 0 6.75 21h10.5a1.25 1.25 0 0 0 1.25-1.25V6.25A1.25 1.25 0 0 0 17.25 5H15.5M9.5 3.25h5a1 1 0 0 1 1 1v1.5a1 1 0 0 1-1 1h-5a1 1 0 0 1-1-1v-1.5a1 1 0 0 1 1-1z";
const SHEET = "M6.75 3.5h10.5a1.25 1.25 0 0 1 1.25 1.25v14.5a1.25 1.25 0 0 1-1.25 1.25H6.75a1.25 1.25 0 0 1-1.25-1.25V4.75A1.25 1.25 0 0 1 6.75 3.5z";
const EYE = "M2.75 12S6 5.75 12 5.75 21.25 12 21.25 12 18 18.25 12 18.25 2.75 12 2.75 12z";
const SLIDERS = "M4 7h2.75M11.25 7H20M4 17h8.75M17.25 17H20";
const PENCIL = "M15.5 4.75l3.75 3.75L8.5 19.25l-4.75 1 1-4.75z";

export const GLYPHS = {
  arrowLeft: { s: "M19 12H5M11 6l-6 6 6 6" },
  arrowRight: { s: "M5 12h14M13 6l6 6-6 6" },
  ArrowUp: { s: "M12 19V5M6 11l6-6 6 6" },
  ArrowDown: { s: "M12 5v14M6 13l6 6 6-6" },
  Bookmark: { as: BOOKMARK },
  BookmarkCheck: { s: BOOKMARK, as: "M9.25 9.75l2 2 3.5-3.75" },
  Calendar: master("calendar"),
  CalendarClock: { s: CAL_BOX, af: "M14.75 13.25h1.5a.75.75 0 0 1 .75.75v1.5a.75.75 0 0 1-.75.75h-1.5a.75.75 0 0 1-.75-.75V14a.75.75 0 0 1 .75-.75z" },
  AlertCircle: { s: RING + "M12 8v4.75", afc: [[12, 16, 1.1]] },
  CircleAlert: { s: RING + "M12 8v4.75", afc: [[12, 16, 1.1]] },
  HelpCircle: { s: RING + "M9.6 9.4a2.5 2.5 0 0 1 4.85.85c0 1.65-2.45 2.15-2.45 3.6", fc: [[12, 16.6, 1.05]] },
  CircleHelp: { s: RING + "M9.6 9.4a2.5 2.5 0 0 1 4.85.85c0 1.65-2.45 2.15-2.45 3.6", fc: [[12, 16.6, 1.05]] },
  Info: { s: RING + "M12 11v5.25", fc: [[12, 7.9, 1.05]] },
  Clock: { s: RING + "M12 7.5V12", as: "M12 12l3.25 2" },
  Timer: master("timer"),
  GraduationCap: master("campus"),
  Bank: master("campus"),
  ListPlus: { s: "M4 6.5h11M4 11.5h11M4 16.5h6", as: "M17.5 13.5v6M14.5 16.5h6" },
  Minus: { s: "M5.5 12h13" },
  Undo: { s: "M8.5 5.5 4.5 9.5l4 4M4.5 9.5H14a5.5 5.5 0 0 1 0 11h-3" },
  Search: master("explore"),
  Sliders: { s: SLIDERS, c: [[9, 7, 2.25]], ac: [[15, 17, 2.25]] },
  Settings: { s: SLIDERS, c: [[9, 7, 2.25]], ac: [[15, 17, 2.25]] },
  Offline: { s: "M2.5 8.8a14 14 0 0 1 19 0M5.5 12a9.5 9.5 0 0 1 13 0M8.75 15.2a5 5 0 0 1 6.5 0M3.5 3.5l17 17", fc: [[12, 18.6, 1.1]] },
  WifiOff: { s: "M2.5 8.8a14 14 0 0 1 19 0M5.5 12a9.5 9.5 0 0 1 13 0M8.75 15.2a5 5 0 0 1 6.5 0M3.5 3.5l17 17", fc: [[12, 18.6, 1.1]] },
  Book: master("book"),
  BookOpenText: { s: BOOK, as: "M7 9h2.5M14.5 9H17" },
  File: { s: FILE },
  FileText: { s: FILE + "M8.5 16h4.5", as: "M8.5 12.5h7" },
  FileSearch: { s: FILE, as: "M11 11.25a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM12.9 15.2l1.85 1.85" },
  Home: master("home"),
  Grid: {
    s: "M5.5 4.5h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1zM14.5 4.5h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1zM5.5 13.5h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1z",
    af: "M14.5 13.5h4a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1z",
  },
  Globe: { s: RING + "M3.75 12h16.5M12 3.75c2.3 2.3 3.4 5 3.4 8.25s-1.1 5.95-3.4 8.25c-2.3-2.3-3.4-5-3.4-8.25S9.7 6.05 12 3.75z" },
  Mail: master("letter"),
  MailOpen: { s: "M3.5 10v8.75A1.25 1.25 0 0 0 4.75 20h14.5a1.25 1.25 0 0 0 1.25-1.25V10L12 4.5z", as: "M3.75 10.25 12 15.5l8.25-5.25" },
  Chat: { s: "M12 4c4.7 0 8.25 3.1 8.25 7.1s-3.55 7.1-8.25 7.1c-.9 0-1.75-.1-2.55-.3L5 20l.9-3.6C4.5 15.1 3.75 13.2 3.75 11.1 3.75 7.1 7.3 4 12 4z" },
  MessageCircle: { s: "M12 4c4.7 0 8.25 3.1 8.25 7.1s-3.55 7.1-8.25 7.1c-.9 0-1.75-.1-2.55-.3L5 20l.9-3.6C4.5 15.1 3.75 13.2 3.75 11.1 3.75 7.1 7.3 4 12 4z" },
  User: { c: [[12, 8, 3.75]], s: "M5 20a7 7 0 0 1 14 0" },
  Users: master("people"),
  Wallet: { s: "M4.5 6.25h14a1.5 1.5 0 0 1 1.5 1.5v10.5a1.5 1.5 0 0 1-1.5 1.5h-13a1.5 1.5 0 0 1-1.5-1.5V6.75A2.25 2.25 0 0 1 6.25 4.5H16", afc: [[16.25, 13, 1.35]] },
  DollarSign: { s: "M12 3.5v17M16.25 7.25c-.6-1.3-2.1-2-4.25-2-2.5 0-4 1.2-4 2.9 0 4 8.5 2 8.5 6.3 0 1.8-1.6 3.05-4.5 3.05-2.25 0-3.9-.8-4.5-2.3" },
  Funnel: { s: "M4 5h16l-6.25 7.5v5.25L10.25 19.5v-7z" },
  Clipboard: { s: CLIPBOARD },
  CheckSquare: { s: CLIPBOARD, as: "M9 13.25l2 2 4-4.25" },
  ListChecks: { s: "M11 6.5h9M11 12h9M11 17.5h9M4 17.5h3", as: "M3.75 6.5l1.5 1.5 2.75-3M3.75 12l1.5 1.5 2.75-3" },
  Chalkboard: { s: "M4.75 4.5h14.5a1.25 1.25 0 0 1 1.25 1.25v9.5a1.25 1.25 0 0 1-1.25 1.25H4.75A1.25 1.25 0 0 1 3.5 15.25v-9.5A1.25 1.25 0 0 1 4.75 4.5zM8 20.5l2-4M16 20.5l-2-4" },
  Target: master("target"),
  TrendUp: { s: "M3.75 17.5l5.5-5.5 3.5 3.5 7.5-7.5", as: "M15 8h5.25v5.25" },
  Pencil: master("essay"),
  PenNib: { s: PENCIL, as: "M13.5 6.75l3.75 3.75" },
  GoalFlag: master("flag"),
  Flag: { s: "M5.5 21V4", af: "M5.5 4.5h11.25l-2.5 4 2.5 4H5.5z" },
  Lightning: master("bolt"),
  AlertTriangle: master("error"),
  Calculator: {
    s: SHEET,
    af: "M8.75 6.25h6.5a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.5.5h-6.5a.5.5 0 0 1-.5-.5v-2a.5.5 0 0 1 .5-.5z",
    fc: [[9, 13, 0.95], [12, 13, 0.95], [15, 13, 0.95], [9, 16.5, 0.95], [12, 16.5, 0.95], [15, 16.5, 0.95]],
  },
  Circle: { c: [[12, 12, 8.25]] },
  Compass: { s: RING, af: "M15.25 8.75l-1.75 4.75-4.75 1.75 1.75-4.75z" },
  CreditCard: { s: "M5 5.75h14a1.5 1.5 0 0 1 1.5 1.5v9.5a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5v-9.5A1.5 1.5 0 0 1 5 5.75zM3.5 10h17", as: "M7 14.75h3" },
  Database: master("data"),
  ExternalLink: { s: "M13.5 4.5h6v6M19.5 4.5 11 13M17.5 14v4.25a1.25 1.25 0 0 1-1.25 1.25H5.75A1.25 1.25 0 0 1 4.5 18.25V7.75A1.25 1.25 0 0 1 5.75 6.5H10" },
  Layers: master("layers"),
  Lock: master("lock"),
  LogOut: { s: "M10 4.5H6.25A1.25 1.25 0 0 0 5 5.75v12.5a1.25 1.25 0 0 0 1.25 1.25H10M14.5 8l4 4-4 4M18.5 12H9.5" },
  Play: { f: "M8 5.6v12.8a.9.9 0 0 0 1.37.77l10.2-6.4a.9.9 0 0 0 0-1.54L9.37 4.83A.9.9 0 0 0 8 5.6z" },
  Pause: { s: "M8.5 5.5v13M15.5 5.5v13" },
  RefreshCw: master("rounds"),
  RotateCcw: { s: "M4.5 12a7.5 7.5 0 1 0 2.2-5.3L4.5 9M4.5 4.5V9H9" },
  Shield: { s: SHIELD },
  ShieldCheck: master("private"),
  ShieldAlert: { s: SHIELD + "M12 8.5v4", afc: [[12, 15.5, 1.05]] },
  Sparkles: { s: "M11 3.5l1.7 4.8 4.8 1.7-4.8 1.7L11 16.5l-1.7-4.8L4.5 10l4.8-1.7z", af: "M18 14.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" },
  Scales: { s: "M12 5v14.5M8 20h8M5 7.5h14M5 7.5 2.75 13a2.25 2.25 0 0 0 4.5 0zM19 7.5 16.75 13a2.25 2.25 0 0 0 4.5 0z", afc: [[12, 5, 1.6]] },
  Eye: { s: EYE, ac: [[12, 12, 3]] },
  EyeSlash: { s: EYE + "M4 4l16 16", c: [[12, 12, 3]] },
  Strikethrough: { s: "M16.5 7.5c-.6-1.6-2.3-2.5-4.5-2.5-2.6 0-4.25 1.3-4.25 3 0 1.1.6 1.9 1.7 2.5M7.5 16.5c.6 1.6 2.3 2.5 4.5 2.5 2.6 0 4.25-1.3 4.25-3", as: "M4.5 12h15" },
  Highlighter: { s: "M14.5 4.5l5 5-7.25 7.25-5-5zM7.25 11.75l-1.5 4.75 1.75 1.75 4.75-1.5", as: "M3.5 20.5h8" },
  Formula: { s: "M14.5 4.25c-1.6-.4-2.85.4-3.15 2l-2.2 11.5c-.3 1.6-1.55 2.4-3.15 2M7.5 10h7", as: "M15 13.5l4.5 5M19.5 13.5l-4.5 5" },
  Shuffle: { s: "M3.5 7h3.25c4.5 0 6 10 10.5 10h3.25M3.5 17h3.25c1.5 0 2.6-1.1 3.6-2.6M13.6 9.6c1-1.5 2.1-2.6 3.6-2.6h3.25M18 4.5l2.5 2.5-2.5 2.5M18 14.5l2.5 2.5-2.5 2.5" },
  Cards: master("cards"),
  Exam: {
    s: SHEET + "M11 9h4.5M11 15h4.5",
    fc: [[8.5, 9, 1]],
    afc: [[8.5, 15, 1.35]],
  },
  Lightbulb: { s: "M9.25 17.5h5.5M10 20.5h4M12 3.5a6 6 0 0 0-3.5 10.9c.5.4.75.95.75 1.6v1.5h5.5V16c0-.65.25-1.2.75-1.6A6 6 0 0 0 12 3.5z" },
  Navigator: {
    s: "M5 4.5h3a.5.5 0 0 1 .5.5v3a.5.5 0 0 1-.5.5H5a.5.5 0 0 1-.5-.5V5a.5.5 0 0 1 .5-.5zM10.5 4.5h3a.5.5 0 0 1 .5.5v3a.5.5 0 0 1-.5.5h-3a.5.5 0 0 1-.5-.5V5a.5.5 0 0 1 .5-.5zM16 4.5h3a.5.5 0 0 1 .5.5v3a.5.5 0 0 1-.5.5h-3a.5.5 0 0 1-.5-.5V5a.5.5 0 0 1 .5-.5zM5 10h3a.5.5 0 0 1 .5.5v3a.5.5 0 0 1-.5.5H5a.5.5 0 0 1-.5-.5v-3A.5.5 0 0 1 5 10zM16 10h3a.5.5 0 0 1 .5.5v3a.5.5 0 0 1-.5.5h-3a.5.5 0 0 1-.5-.5v-3a.5.5 0 0 1 .5-.5zM5 15.5h3a.5.5 0 0 1 .5.5v3a.5.5 0 0 1-.5.5H5a.5.5 0 0 1-.5-.5v-3a.5.5 0 0 1 .5-.5z",
    af: "M10.5 10h3a.5.5 0 0 1 .5.5v3a.5.5 0 0 1-.5.5h-3a.5.5 0 0 1-.5-.5v-3a.5.5 0 0 1 .5-.5z",
  },
  /* Navigation-only glyphs */
  /* Cal: paired eyes in a speech bubble. */
  Cal: master("chat"),
  Receipt: { s: "M6 3.75h12v16.5l-2-1.25-2 1.25-2-1.25-2 1.25-2-1.25-2 1.25zM9 8h6M9 11.5h6", as: "M9 15h3.5" },
  Tools: { s: "M14.5 4.25a4 4 0 0 0-4.7 5.15L4.25 15a1.75 1.75 0 0 0 2.5 2.5l5.6-5.55a4 4 0 0 0 5.15-4.7l-2.5 2.5-2.25-.5-.5-2.25z" },
  Export: { s: "M4.5 14.5v3a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-3", as: "M12 4.5v10M8 10.5l4 4 4-4" },
  Send: { s: "M20.25 3.75 10.5 13.5M20.25 3.75 14 20.25l-3.5-6.75-6.75-3.5z" },
  SidebarToggle: { s: "M5.25 4.5h13.5a1.5 1.5 0 0 1 1.5 1.5v12a1.5 1.5 0 0 1-1.5 1.5H5.25a1.5 1.5 0 0 1-1.5-1.5V6a1.5 1.5 0 0 1 1.5-1.5zM9.5 4.5v15" },
} satisfies Record<string, Glyph>;

export type GlyphName = keyof typeof GLYPHS;
