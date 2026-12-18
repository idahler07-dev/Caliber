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

export type IconProps = Omit<P.IconProps, "weight"> & { filled?: boolean; bold?: boolean; duo?: boolean };
export type Icon = React.ComponentType<IconProps>;

const make = (C: P.Icon, name: string): Icon => {
  const I = React.forwardRef<SVGSVGElement, IconProps>(({ filled, bold, duo, size = 20, ...p }, ref) => (
    <C ref={ref} size={size} weight={filled ? "fill" : bold ? "bold" : duo ? "duotone" : "regular"} {...p} />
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

/* Names the app used before the kit's set; each maps to the Phosphor line icon
 * that means the same thing. Prefer the kit names above in new code. */
export type LucideIcon = Icon;
export const AlertTriangle = make(P.Warning, "AlertTriangle");
export const BookOpenText = make(P.BookOpenText, "BookOpenText");
export const BookmarkCheck = make(P.BookmarkSimple, "BookmarkCheck");
export const Calculator = make(P.Calculator, "Calculator");
export const CalendarClock = make(P.CalendarCheck, "CalendarClock");
export const CheckCircle2 = make(P.CheckCircle, "CheckCircle2");
export const CheckSquare = make(P.CheckSquare, "CheckSquare");
export const ChevronDown = make(P.CaretDown, "ChevronDown");
export const Circle = make(P.Circle, "Circle");
export const CircleAlert = make(P.WarningCircle, "CircleAlert");
export const CircleCheck = make(P.CheckCircle, "CircleCheck");
export const CircleHelp = make(P.Question, "CircleHelp");
export const Compass = make(P.Compass, "Compass");
export const CreditCard = make(P.CreditCard, "CreditCard");
export const Database = make(P.Database, "Database");
export const DollarSign = make(P.CurrencyDollar, "DollarSign");
export const ExternalLink = make(P.ArrowSquareOut, "ExternalLink");
export const FileSearch = make(P.FileMagnifyingGlass, "FileSearch");
export const FileText = make(P.FileText, "FileText");
export const PenNib = make(P.PenNib, "PenNib");
export const Flag = make(P.Flag, "Flag");
export const Layers = make(P.Stack, "Layers");
export const Lock = make(P.Lock, "Lock");
export const LogOut = make(P.SignOut, "LogOut");
export const Menu = make(P.List, "Menu");
export const Play = make(P.Play, "Play");
export const RefreshCw = make(P.ArrowClockwise, "RefreshCw");
export const RotateCcw = make(P.ArrowCounterClockwise, "RotateCcw");
export const Settings = make(P.Gear, "Settings");
export const Shield = make(P.Shield, "Shield");
export const ShieldAlert = make(P.ShieldWarning, "ShieldAlert");
export const ShieldCheck = make(P.ShieldCheck, "ShieldCheck");
export const Sparkles = make(P.Sparkle, "Sparkles");
export const Users = make(P.Users, "Users");
export const WifiOff = make(P.WifiSlash, "WifiOff");
export const X = make(P.X, "X");
export const Trash2 = make(P.Trash, "Trash2");
export const ArrowDown = make(P.ArrowDown, "ArrowDown");
export const Bank = make(P.Bank, "Bank");
export const Scales = make(P.Scales, "Scales");
export const ListChecks = make(P.ListChecks, "ListChecks");
export const MessageCircle = make(P.ChatCircleDots, "MessageCircle");
// SAT suite (Dec 15): timer, review marks, cross-out mode, flashcards
export const Pause = make(P.Pause, "Pause");
export const Eye = make(P.Eye, "Eye");
export const EyeSlash = make(P.EyeSlash, "EyeSlash");
export const Strikethrough = make(P.TextStrikethrough, "Strikethrough");
export const Formula = make(P.MathOperations, "Formula");
export const Shuffle = make(P.Shuffle, "Shuffle");
export const Cards = make(P.Cards, "Cards");
export const Exam = make(P.Exam, "Exam");
export const Timer = make(P.Timer, "Timer");
export const Lightbulb = make(P.Lightbulb, "Lightbulb");
export const Navigator = make(P.SquaresFour, "Navigator");
