"use client";

import * as React from "react";
import symbols from "@/components/icons/symbols.json";

export type IconProps = Omit<React.SVGProps<SVGSVGElement>, "ref"> & {
  size?: number | string;
  filled?: boolean;
  bold?: boolean;
  duo?: boolean;
};
export type Icon = React.ComponentType<IconProps>;
export type LucideIcon = Icon;

// Use solid objects for destinations and open strokes for actions. All icons
// keep the same 24-unit grid, including in the question player at 16px.
function icon(name: string, draw: (active: boolean) => React.ReactNode): Icon {
  const Glyph = React.forwardRef<SVGSVGElement, IconProps>((props, ref) => {
    const { size = 20, filled, bold, duo, ...svg } = props;
    return (
      <svg
        ref={ref} width={size} height={size} viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeLinecap="round" strokeLinejoin="round"
        strokeWidth={bold ? 2.6 : 2.2} aria-hidden={props["aria-label"] ? undefined : true}
        data-glyph={name} {...svg}
      >
        {draw(!!filled || !!duo)}
      </svg>
    );
  });
  Glyph.displayName = name;
  return Glyph;
}

function object(name: keyof typeof symbols) {
  const [base, accent] = symbols[name];
  return icon(name, (active) => (
    <g fill="currentColor" stroke="none" fillRule="evenodd">
      <path d={base} />
      {accent && <path d={accent} className="caliber-icon-accent" data-active={active || undefined} fill={active ? "var(--brand)" : "currentColor"} />}
    </g>
  ));
}

function line(name: string, d: string) {
  return icon(name, () => <path d={d} />);
}

function solid(name: string, d: string) {
  return icon(name, () => <path d={d} fillRule="evenodd" fill="currentColor" stroke="none" />);
}

export const ArrowLeft = line("ArrowLeft", "M20 12H4m7-7-7 7 7 7");
export const ArrowRight = line("ArrowRight", "M4 12h16m-7-7 7 7-7 7");
export const ArrowUp = line("ArrowUp", "M12 20V4m-7 7 7-7 7 7");
export const ArrowDown = line("ArrowDown", "M12 4v16m-7-7 7 7 7-7");
export const ChevronRight = line("ChevronRight", "m9 5.5 6.5 6.5L9 18.5");
export const ChevronLeft = line("ChevronLeft", "M15 5.5 8.5 12l6.5 6.5");
export const ChevronDown = line("ChevronDown", "m5.5 9 6.5 6.5L18.5 9");
export const Plus = line("Plus", "M12 4v16M4 12h16");
export const Minus = line("Minus", "M4 12h16");
export const Close = line("Close", "M5.5 5.5l13 13m0-13-13 13");
export const X = Close;
export const Menu = line("Menu", "M3.5 8h17m-17 8h17");
export const Check = line("Check", "m4 12 5.5 5.5L20 6.5");
export const Circle = line("Circle", "M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0Z");
export const CheckCircle = object("done");
export const CircleCheck = CheckCircle;
export const CheckCircle2 = CheckCircle;
export const AlertTriangle = object("error");
const disc = "M22.5 12a10.5 10.5 0 1 1-21 0 10.5 10.5 0 1 1 21 0Z";
const dot = "M13.4 17a1.4 1.4 0 1 1-2.8 0 1.4 1.4 0 1 1 2.8 0Z";
export const AlertCircle = solid("AlertCircle", disc + "M10.7 6.6a1.3 1.3 0 0 1 2.6 0V13a1.3 1.3 0 0 1-2.6 0Z" + dot);
export const CircleAlert = AlertCircle;
export const HelpCircle = solid("HelpCircle", disc + "M7.8 9c0-5 8.4-5.6 8.4-.2 0 3.2-3 3.1-3 5.3h-2.4c0-3.6 3-3.6 3-5.3 0-2.1-3.4-2-3.6.2Z" + dot);
export const CircleHelp = HelpCircle;
export const Info = solid("Info", disc + "M13.5 7.1a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0ZM10.7 10.5h2.6V18h-2.6Z");
export const Undo = line("Undo", "M9 4 3 10l6 6M4 10h10q7 0 7 6v3");
export const RotateCcw = line("RotateCcw", "M3 4v6h6M3 10a9 9 0 1 1 1 7");
export const RefreshCw = line("RefreshCw", "M3 4v6h6M3 10a9.2 9.2 0 0 1 17-2m1 12v-6h-6m6 0a9.2 9.2 0 0 1-17 2");
export const Sliders = line("Sliders", "M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z");
export const Funnel = solid("Funnel", "M3 3h18q2 0 .8 1.8L14.5 13v6L10 22v-9L2.2 4.8Q1 3 3 3Z");
export const Search = object("explore");
export const SearchLine = Search;
export const Trash = line("Trash", "M3 6h18M9 6V3h6v3M5.5 6l1 13q0 2 2 2h7q2 0 2-2l1-13M10 10v7m4-7v7");
export const Trash2 = Trash;
export const Offline = line("Offline", "M3 3l18 18M2 9q2-2 5-2.5M11 5q7-.3 11 4M5.5 13q2.5-2.5 6-2.5m5.5 1q1 .5 1.5 1.5m-9 4q2.5-2 5 0M12 20h.01");
export const WifiOff = Offline;
export const Calendar = object("calendar");
export const CalendarClock = Calendar;
export const Clock = object("timer");
export const GraduationCap = object("gpa");
export const Bank = object("campus");
export const Home = object("home");
export const Book = object("book");
export const BookOpenText = Book;
export const Chat = object("chat");
export const MessageCircle = Chat;
export const CalGlyph = Chat;
export const User = object("person");
export const Users = object("people");
export const Wallet = object("cost");
export const Target = object("target");
export const GoalFlag = object("flag");
export const Lightning = object("bolt");
export const PenNib = object("essay");
export const Layers = object("layers");
export const Lock = object("lock");
export const ShieldCheck = object("private");
export const Database = object("data");
export const Cards = object("cards");
export const Exam = object("sat");
export const CheckSquare = object("checklist");
export const Globe = object("english");
export const Grid = solid("Grid", "M2 4q0-2 2-2h5q2 0 2 2v5q0 2-2 2H4q-2 0-2-2ZM13 4q0-2 2-2h5q2 0 2 2v5q0 2-2 2h-5q-2 0-2-2ZM2 15q0-2 2-2h5q2 0 2 2v5q0 2-2 2H4q-2 0-2-2ZM13 15q0-2 2-2h5q2 0 2 2v5q0 2-2 2h-5q-2 0-2-2Z");
export const Navigator = Grid;
export const Mail = line("Mail", "M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0Zm0-3v4.5c0 4 5.5 3 5.5-1.5a9.5 9.5 0 1 0-6 8.8");
export const MailOpen = line("MailOpen", "M2.5 10.5 12 4l9.5 6.5V19q0 2-2 2h-15q-2 0-2-2Zm0 0L12 16l9.5-5.5");
const bookmark = "M5 21V5q0-2 2-2h10q2 0 2 2v16l-7-4.5Z";
export const Bookmark = icon("Bookmark", (active) => <path d={bookmark} fill={active ? "currentColor" : "none"} />);
export const BookmarkCheck = line("BookmarkCheck", bookmark + "M9 10l2 2 4-4");
export const Flag = icon("Flag", (active) => <path d="M4 21V4c6-4 10 4 17 0v10c-7 4-11-4-17 0" fill={active ? "currentColor" : "none"} />);
export const ListPlus = line("ListPlus", "M3 6h14M3 12h9M3 18h6m9-6v9m-4.5-4.5h9");
export const ListChecks = line("ListChecks", "m2 6 2 2 4-4M12 6h9M2 16l2 2 4-4m4 2h9");
const sheet = "M4 5q0-3 3-3h7l6 6v11q0 3-3 3H7q-3 0-3-3ZM13 4v5h5Z";
export const File = solid("File", sheet);
export const FileText = solid("FileText", sheet + "M7 12h10v2H7zm0 4h7v2H7Z");
export const FileSearch = line("FileSearch", "M11 21H6q-2 0-2-2V5q0-2 2-2h8l5 5v2M14 3v5h5m-.5 7.5a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM18 18l3.5 3.5");
export const Clipboard = line("Clipboard", "M8 5H6q-2 0-2 2v12q0 2 2 2h12q2 0 2-2V7q0-2-2-2h-2M8 3h8v4H8Z");
export const Chalkboard = line("Chalkboard", "M3 4h18v13H3ZM9 21l2-4m4 4-2-4m1-8 2-2");
export const TrendUp = line("TrendUp", "m2 18 7-7 4 4 8-9m-7 0h7v7");
export const Pencil = solid("Pencil", "M3 16 15.5 3.5l5 5L8 21l-6 1ZM17 2l1-1q1-1 2 0l3 3q1 1 0 2l-1 1Z");
export const Calculator = solid("Calculator", "M3 5q0-3 3-3h12q3 0 3 3v14q0 3-3 3H6q-3 0-3-3ZM6 5v4h12V5Zm0 7h3v2H6Zm4.5 0h3v2h-3Zm4.5 0h3v7h-3Zm-9 5h3v2H6Zm4.5 0h3v2h-3Z");
export const Compass = solid("Compass", disc + "M17.7 6.3 14 14l-7.7 3.7L10 10Z");
export const CreditCard = solid("CreditCard", "M1 7q0-3 3-3h16q3 0 3 3v10q0 3-3 3H4q-3 0-3-3Zm0 1v3h22V8Zm3 7v2h5v-2Z");
export const DollarSign = line("DollarSign", "M12 2v20m5-15q-2-2-5-2c-7 0-7 7 0 7s7 7 0 7q-4 0-6-2");
export const ExternalLink = line("ExternalLink", "M13 3h8v8m0-8L10 14M8 5H5q-2 0-2 2v12q0 2 2 2h12q2 0 2-2v-3");
export const LogOut = line("LogOut", "M10 3H5q-2 0-2 2v14q0 2 2 2h5m-1-9h12m-5-5 5 5-5 5");
export const Play = solid("Play", "M5 4.2q0-2.4 2-1.2l14 8q1.5 1 0 2L7 21q-2 1.2-2-1.2Z");
export const Pause = solid("Pause", "M5 4h5v16H5zm9 0h5v16h-5Z");
export const Settings = solid("Settings", "M9 2h6l.7 2.6 2 .9 2.5-.8L23 10l-2 2v1l1.8 2-3 5-2.6-.9-1.6.9-.6 2H9l-.7-2.2-1.8-.9-2.5.8-2.8-5.1L3 13v-2L1 9l3-5 2.5 1 1.8-.8ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z");
const shield = "M12 1.5 21.5 5Q22 19 12 22.5 2 19 2.5 5Z";
export const Shield = solid("Shield", shield);
export const ShieldAlert = solid("ShieldAlert", shield + "M10.7 6h2.6v7h-2.6ZM13.4 16a1.4 1.4 0 1 1-2.8 0 1.4 1.4 0 1 1 2.8 0Z");
export const Sparkles = solid("Sparkles", "M10 4q1 8 9 9-8 1-9 9-1-8-9-9 8-1 9-9ZM18 1q.5 4 5 5-4.5.5-5 5-.5-4.5-5-5 4.5-1 5-5Z");
export const Scales = line("Scales", "M12 3v17m-6 0h12M3 6h18M5.5 6l-4 9h8ZM18.5 6l-4 9h8Z");
export const Eye = line("Eye", "M2 12q10-14.5 20 0-10 14.5-20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z");
export const EyeSlash = line("EyeSlash", "M3 3l18 18m-3-3q-9 4-16-6l4-5m4-2q7-1.5 12 7l-2 3m-11-5q-2 5 4 5");
export const Strikethrough = line("Strikethrough", "M3 12h18M17 6c-3-5-14-2-9 4m-1 8c3 5 14 2 9-4");
export const Highlighter = line("Highlighter", "M10 16l-3 3-3-3 3-3m-1-1L16 2l6 6-10 10ZM2 22h11");
export const Formula = line("Formula", "M2 13h3l3.5 7L14 4h8m-7 9 6 6m-6 0 6-6");
export const Shuffle = line("Shuffle", "M3 6h2q3 0 7 6t7 6h2m-3-3 3 3-3 3M3 18h2q2 0 4-3m6-6q2-3 4-3h2m-3-3 3 3-3 3");
export const Timer = line("Timer", "M20 14a8 8 0 1 1-16 0 8 8 0 0 1 16 0ZM10 2h4m-2 4V2m6 6 2-2m-8 8 3-3");
export const Lightbulb = solid("Lightbulb", "M8 17C8 14 4.5 13 4.5 9a7.5 7.5 0 0 1 15 0c0 4-3.5 5-3.5 8ZM9 19h6q0 3-3 3t-3-3Z");
export const Receipt = solid("Receipt", "M4 2l3 2 2.5-2L12 4l2.5-2L17 4l3-2v20l-3-2-2.5 2-2.5-2-2.5 2L7 20l-3 2ZM7 8v2h10V8Zm0 5v2h7v-2Z");
export const Tools = solid("Tools", "M13 3a7 7 0 0 0-2 8L2 19a2.3 2.3 0 0 0 3 3l8.5-8.6A7 7 0 0 0 22 5l-4 4-3-3 4-4q-3-1-6 1Z");
export const Export = line("Export", "M4 14v5q0 2 2 2h12q2 0 2-2v-5M12 16V3m-5 5 5-5 5 5");
export const Send = solid("Send", "M2 4q-.4-2 1.6-1l18 8q2 1 0 2l-18 8q-2 1-1.6-1l2-6.5L15 12 4 10.5Z");
export const SidebarToggle = line("SidebarToggle", "M2 6q0-2 2-2h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2ZM9 4v16");
