"use client";
/*
 * Caliber's icons: one set, Phosphor Icons (phosphor-icons.com), regular weight
 * for everything, the filled weight only for a selected tab. Phosphor's rounded
 * ends match Plus Jakarta Sans and Cal. Sizes: 16 in text and small buttons,
 * 18 to 20 in navigation (set by the parent with a size class, like size-4).
 * Icons are for scanning and acting, never decoration next to a label.
 *
 * The names below are the kit's own, so screens never import the icon library
 * directly and the set can change in one place.
 */
import * as React from "react";
import * as P from "@phosphor-icons/react";

export type IconProps = Omit<P.IconProps, "weight"> & { filled?: boolean; bold?: boolean };
export type Icon = React.ComponentType<IconProps>;

const make = (C: P.Icon, name: string): Icon => {
  const I = React.forwardRef<SVGSVGElement, IconProps>(({ filled, bold, size = 20, ...p }, ref) => (
    <C ref={ref} size={size} weight={filled ? "fill" : bold ? "bold" : "regular"} {...p} />
  ));
  I.displayName = name;
  return I as unknown as Icon;
};

export const ArrowLeft = make(P.ArrowLeft, "ArrowLeft");
export const ArrowRight = make(P.ArrowRight, "ArrowRight");
export const ArrowUp = make(P.ArrowUp, "ArrowUp");
export const Bookmark = make(P.BookmarkSimple, "Bookmark");
export const Calendar = make(P.CalendarDots, "Calendar");
export const AlertCircle = make(P.WarningCircle, "AlertCircle");
export const CheckCircle = make(P.CheckCircle, "CheckCircle");
export const HelpCircle = make(P.Question, "HelpCircle");
export const Clock = make(P.Clock, "Clock");
export const ChevronRight = make(P.CaretRight, "ChevronRight");
export const GraduationCap = make(P.GraduationCap, "GraduationCap");
export const Info = make(P.Info, "Info");
export const ListPlus = make(P.ListPlus, "ListPlus");
export const Plus = make(P.Plus, "Plus");
export const Minus = make(P.Minus, "Minus");
export const Undo = make(P.ArrowCounterClockwise, "Undo");
export const Search = make(P.MagnifyingGlass, "Search");
export const Sliders = make(P.SlidersHorizontal, "Sliders");
export const Trash = make(P.Trash, "Trash");
export const Offline = make(P.WifiSlash, "Offline");
export const Close = make(P.X, "Close");
export const Book = make(P.BookOpenText, "Book");
export const Check = make(P.Check, "Check");
export const File = make(P.FileText, "File");
export const Home = make(P.House, "Home");
export const Grid = make(P.SquaresFour, "Grid");
export const Globe = make(P.GlobeHemisphereWest, "Globe");
export const Mail = make(P.Envelope, "Mail");
export const MailOpen = make(P.EnvelopeOpen, "MailOpen");
export const Chat = make(P.ChatCircleDots, "Chat");
export const User = make(P.User, "User");
export const Wallet = make(P.Wallet, "Wallet");
export const Funnel = make(P.FunnelSimple, "Funnel");
export const Clipboard = make(P.ClipboardText, "Clipboard");
export const Chalkboard = make(P.ChalkboardTeacher, "Chalkboard");
export const Target = make(P.Target, "Target");
export const TrendUp = make(P.TrendUp, "TrendUp");
export const Pencil = make(P.PencilSimpleLine, "Pencil");
export const GoalFlag = make(P.FlagPennant, "GoalFlag");
export const Lightning = make(P.Lightning, "Lightning");
