"use client";

/*
 * Onboarding (PLAN 5.2), drawn exactly as the kit's onboarding screen (design/preview, OnboardingScreen):
 * one question per page, Cal and the question on the left, the answers on the right (stacked on a
 * phone), a segmented step bar between Back and Skip. Tapping an answer moves on by itself; Cal plays
 * one planned move per step. The last answer shows Cal turning into the loader while colleges are
 * found, then a recap: the answers as small chips (tap one to change it) and a plan from today to college.
 *
 * What the app keeps from before: the 13+ confirmation on the first page, answers saved in the
 * background after every step (reload and carry on), and finishing through POST /api/onboarding.
 */
import * as React from "react";
import { CollegePreview, type CollegePreviewRow } from "./college-preview";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, MotionConfig, motion, type Variants } from "motion/react";
import { useReducedMotion } from "@/components/ui/use-reduced-motion";
import type { BudgetBand, SatStatus } from "@/generated/prisma/client";
import { Book, Calendar, Check, CheckCircle, Clock, File, Globe, GraduationCap, Minus, Plus, Wallet } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/c-ring";
import { Checkbox, FieldError, Input, Kbd, Label } from "@/components/ui/controls";
import { Skeleton } from "@/components/ui/feedback";
import { CalStage, useCalStage } from "@/components/ui/cal-stage";
import { Flag, allCountries, searchCountries } from "@/components/ui/countries";
import { SearchPick, type PickItem } from "@/components/ui/search-pick";
import { CaliberMark } from "@/components/ui/logo";
import { formatLocalBudgetRange } from "@/lib/admissions/countries";
import { safeNextPath } from "@/lib/safe-redirect";
import { cn } from "@/lib/utils";
import { en } from "@/messages/en";

export type InitialOnboardingData = {
  preferredName: string;
  ageConfirmed: boolean;
  gradeLevel: string;
  graduationYear: number | null;
  country: string;
  budgetBand: BudgetBand | "";
  intendedMajor: string;
  satStatus: SatStatus | "";
  satTestDate: string;
  satTakenScore: string;
  onboardingStep: number;
};

const EO = [0.16, 1, 0.3, 1] as const;
const SKIP = "Skip for now";
const RECAP_STEP = 7;

/* ---------- dates: everything counts from today, by school year (a school year ends in summer) ---------- */
function schoolYearEnd(now = new Date()) {
  return now.getMonth() >= 7 ? now.getFullYear() + 1 : now.getFullYear();
}
const GRADES = ["Grade 9", "Grade 10", "Grade 11", "Grade 12", "Gap year", "In college"];
/** the fall a student would start college, from their grade */
function startFor(grade?: string) {
  const end = schoolYearEnd();
  const left: Record<string, number> = { "Grade 9": 3, "Grade 10": 2, "Grade 11": 1, "Grade 12": 0, "Gap year": 0, "In college": 0 };
  return grade && grade in left ? end + left[grade]! : undefined;
}
const applyLine = (g?: string) => {
  const start = startFor(g);
  if (!g || !start) return "Pick one and I'll show when you'd apply.";
  if (g === "In college") return `You'd apply as a transfer student, by spring, to start in fall ${start}.`;
  return start === schoolYearEnd() ? `You're applying now, to start in fall ${start}.` : `You'd apply in fall ${start - 1}.`;
};
const startYears = () => {
  const end = schoolYearEnd();
  return [end, end + 1, end + 2, end + 3];
};

/* ---------- answers ---------- */
type A = Record<string, string>;
type Opt = { icon?: React.ReactNode; line?: string };
type Beat = "nod" | "greet" | "load";
type Q = {
  key: string;
  step: number; // the saved onboarding step this question belongs to
  ask: (a: A) => string;
  hint?: (a: A) => React.ReactNode;
  options?: (a: A, detected?: string) => string[];
  layout?: "tiles";
  meta?: (a: A, detected?: string) => Record<string, Opt>;
  search?: { label: string; placeholder: string; find: (q: string) => PickItem[]; free?: (q: string) => string; empty?: (q: string) => string };
  typed?: { label: string; placeholder: string };
  picker?: { min: number; max: number; step: number; bar: number; start: number };
  when?: (a: A) => boolean;
  segment?: string;
  beat: (answer: string) => Beat;
};

const OPT_ICON = "grid size-8 place-items-center rounded-[10px] bg-muted text-ink-2 [&>svg]:size-[18px]";
const flagOf = (name: string) => allCountries().find((c) => c.name === name)?.code;

/* Country: a search over every country, with five quick picks under it; the first is a guess from the browser. */
const TZ: Record<string, string> = {
  "Asia/Tashkent": "UZ", "Asia/Samarkand": "UZ", "Asia/Kolkata": "IN", "Asia/Calcutta": "IN", "Africa/Lagos": "NG", "Asia/Ho_Chi_Minh": "VN", "Asia/Saigon": "VN",
  "America/Sao_Paulo": "BR", "Asia/Shanghai": "CN", "Asia/Karachi": "PK", "Asia/Dhaka": "BD", "Africa/Cairo": "EG", "Africa/Nairobi": "KE", "Africa/Accra": "GH",
  "Asia/Seoul": "KR", "Asia/Tokyo": "JP", "Asia/Jakarta": "ID", "Asia/Manila": "PH", "Europe/Istanbul": "TR", "Asia/Dubai": "AE", "Asia/Riyadh": "SA",
  "Asia/Almaty": "KZ", "Asia/Bishkek": "KG", "Asia/Dushanbe": "TJ", "Asia/Ashgabat": "TM", "Asia/Baku": "AZ", "Asia/Tbilisi": "GE", "Asia/Yerevan": "AM",
  "Europe/Moscow": "RU", "Europe/Kyiv": "UA", "Europe/Kiev": "UA", "Asia/Kathmandu": "NP", "Asia/Colombo": "LK", "Asia/Bangkok": "TH", "Asia/Kuala_Lumpur": "MY",
  "Asia/Singapore": "SG", "Asia/Hong_Kong": "HK", "Asia/Taipei": "TW", "Europe/London": "GB", "America/Mexico_City": "MX", "America/Bogota": "CO",
  "America/Lima": "PE", "Africa/Johannesburg": "ZA", "Africa/Addis_Ababa": "ET", "Asia/Tehran": "IR", "Asia/Amman": "JO", "Africa/Casablanca": "MA",
};
function guessCountry(): string | undefined {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (TZ[tz]) return TZ[tz];
    const region = navigator.languages?.map((l) => l.split("-").at(-1)?.toUpperCase()).find((r) => r && r.length === 2 && allCountries().some((c)=>c.code===r));
    return region && allCountries().some((c) => c.code === region) ? region : undefined;
  } catch {
    return undefined;
  }
}
const POPULAR = ["IN", "CN", "NG", "VN", "BR"];
const nameOf = (code: string) => allCountries().find((c) => c.code === code)?.name ?? code;
const quickCountries = (detected?: string) => {
  return [...new Set([...(detected ? [detected] : []), ...POPULAR])].slice(0, 5).map(nameOf);
};
const countryMeta = (_a: A, detected?: string): Record<string, Opt> => {
  return Object.fromEntries(allCountries().map((c) => [c.name, { icon: <Flag code={c.code} />, line: c.code === detected ? "Looks like you're here" : undefined }]));
};

/* Majors: a few quick picks, a search over the common ones, and you can always type your own. */
const MAJORS = [
  "Computer science", "Data science", "Software engineering", "Electrical engineering", "Mechanical engineering", "Civil engineering", "Chemical engineering", "Biomedical engineering", "Aerospace engineering",
  "Mathematics", "Statistics", "Physics", "Chemistry", "Biology", "Neuroscience", "Biochemistry", "Environmental science", "Earth science", "Astronomy",
  "Pre-med", "Nursing", "Public health", "Pharmacy", "Psychology", "Economics", "Business", "Finance", "Accounting", "Marketing", "Entrepreneurship",
  "International relations", "Political science", "Law (pre-law)", "History", "Philosophy", "Sociology", "Anthropology", "Linguistics", "English literature",
  "Creative writing", "Journalism", "Communications", "Film", "Music", "Art", "Graphic design", "Architecture", "Education", "Urban planning",
  "Agriculture", "Hospitality", "Sports science", "Game design", "Cognitive science", "Information systems", "Cybersecurity", "Robotics", "Undecided",
];
const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const findMajors = (q: string): PickItem[] => {
  const t = fold(q);
  return MAJORS.map((m) => [fold(m).startsWith(t) ? 0 : fold(m).split(/[\s(-]+/).some((w) => w.startsWith(t)) ? 1 : fold(m).includes(t) ? 2 : 9, m] as const)
    .filter(([r]) => r < 9)
    .sort((a, b) => a[0] - b[0])
    .slice(0, 5)
    .map(([, m]) => ({ value: m, label: m }));
};

/* Budget: the app's six bands, in the kit's words, each with the amount in the student's own money. */
const BUDGET: [BudgetBand, string][] = [
  ["UNDER_10K", "Up to $10,000"],
  ["BAND_10K_20K", "$10,000 to $20,000"],
  ["BAND_20K_35K", "$20,000 to $35,000"],
  ["BAND_35K_55K", "$35,000 to $55,000"],
  ["FULL_PAY", "More than $55,000"],
  ["PREFER_NOT_TO_SAY", "I'd rather not say"],
];
const bandOf = (label?: string) => BUDGET.find(([, l]) => l === label)?.[0];
const labelOfBand = (b: string) => BUDGET.find(([k]) => k === b)?.[1] ?? "";

/* SAT: the kit's four answers; the app saves three states, so "not taking it" saves as not yet. */
const SAT: [string, SatStatus][] = [
  ["Yes", "TAKEN"],
  ["It's booked", "BOOKED"],
  ["Not yet", "NOT_YET"],
  ["I'm not taking it", "NOT_YET"],
];
const satOf = (label?: string) => SAT.find(([l]) => l === label)?.[1];

const QUESTIONS: Q[] = [
  { key: "name", step: 0, ask: () => "Hi, I'm Cal. What should I call you?", hint: () => "I'll help you find and get into US colleges.", typed: { label: "Your first name", placeholder: "First name" }, beat: () => "greet" },
  {
    key: "grade",
    step: 1,
    ask: (a) => (a.name ? `Nice to meet you, ${a.name}. What grade are you in?` : "What grade are you in?"),
    options: () => GRADES,
    layout: "tiles",
    beat: () => "nod",
  },
  {
    key: "year",
    step: 2,
    ask: () => "When do you want to start college?",
    hint: () => "Most students start in the fall after they finish school.",
    options: () => startYears().map((y) => `Fall ${y}`),
    meta: (a) => {
      const fit = startFor(a.grade);
      return Object.fromEntries(startYears().map((y) => [`Fall ${y}`, { line: y === fit ? `Fits ${a.grade === "In college" ? "a transfer" : a.grade}` : undefined }]));
    },
    beat: () => "nod",
  },
  {
    key: "country",
    step: 3,
    ask: () => "Where do you live?",
    hint: () => "I'll only show aid that's open to students from your country.",
    search: {
      label: "Search for your country",
      placeholder: "Search all countries",
      find: (q) => searchCountries(q).map((c) => ({ value: c.name, label: c.name, icon: <Flag code={c.code} /> })),
      empty: (q) => `No country matches “${q}”. Try another spelling.`,
    },
    options: (_a, detected) => quickCountries(detected),
    meta: countryMeta,
    beat: () => "greet",
  },
  {
    key: "budget",
    step: 4,
    ask: () => "How much can your family pay each year?",
    hint: () => "Include tuition, housing and food. Only you can see this.",
    options: () => BUDGET.map(([, l]) => l),
    meta: (a) => Object.fromEntries(BUDGET.map(([band, l]) => [l, { line: a.country ? (formatLocalBudgetRange(band, flagOf(a.country) ?? a.country) ?? undefined) : undefined }])),
    beat: () => "nod",
  },
  {
    key: "major",
    step: 5,
    ask: () => "What do you want to study?",
    hint: () => "You can change this later. Only you can see this.",
    search: { label: "Search for a subject", placeholder: "Search subjects, or type your own", find: findMajors, free: (q) => `Use “${q}”` },
    options: () => ["Computer science", "Business", "Biology", "Economics", "Not sure yet"],
    beat: (v) => (v === "Not sure yet" ? "nod" : "greet"),
  },
  {
    key: "sat",
    step: 6,
    ask: () => "Have you taken the SAT?",
    options: () => SAT.map(([l]) => l),
    meta: () => ({
      Yes: { icon: <span className={OPT_ICON}><CheckCircle /></span>, line: "I have a score" },
      "It's booked": { icon: <span className={OPT_ICON}><Calendar /></span>, line: "I have a test date" },
      "Not yet": { icon: <span className={OPT_ICON}><Clock /></span>, line: "We'll pick a date that fits your plan" },
      "I'm not taking it": { icon: <span className={OPT_ICON}><Globe /></span>, line: "Many colleges are test-optional" },
    }),
    beat: (v) => (v === "Yes" ? "nod" : "load"),
  },
  { key: "score", step: 6, ask: () => "Nice. What did you score?", hint: () => "Your best total. You can change it later.", picker: { min: 400, max: 1600, step: 10, bar: 50, start: 1200 }, when: (a) => a.sat === "Yes", segment: "sat", beat: () => "load" },
];
const activeQuestions = (a: A) => QUESTIONS.filter((q) => !q.when || q.when(a));
const SEGMENTS = QUESTIONS.filter((q) => !q.segment).map((q) => q.key);

const given = (a: A, k: string) => (a[k] && a[k] !== SKIP ? a[k] : undefined);

/* the recap: the answers as small chips, then a simple timeline from today to college */
function recapChips(a: A): [string, React.ReactNode, string][] {
  const country = given(a, "country");
  const sat = given(a, "sat");
  const code = country ? flagOf(country) : undefined;
  const out: [string, React.ReactNode, string][] = [];
  if (given(a, "grade")) out.push(["grade", <GraduationCap key="i" />, a.grade === "In college" ? "Transfer" : a.grade!]);
  if (given(a, "year")) out.push(["year", <Calendar key="i" />, `Start ${a.year}`]);
  if (country) out.push(["country", code ? <Flag key="i" code={code} /> : <Globe key="i" />, country]);
  if (sat) out.push(["sat", <Book key="i" />, sat === "Yes" && given(a, "score") ? `SAT ${a.score}` : sat === "Yes" ? "SAT taken" : sat === "It's booked" ? "SAT booked" : sat === "Not yet" ? "No SAT yet" : "Test-optional"]);
  if (given(a, "budget")) out.push(["budget", <Wallet key="i" />, a.budget === "I'd rather not say" ? "Budget not shared" : `${a.budget} a year`]);
  if (given(a, "major")) out.push(["major", <File key="i" />, a.major!]);
  return out;
}
const SKIP_NAMES: Record<string, string> = { grade: "grade", year: "start year", country: "country", budget: "budget", major: "subject", sat: "SAT" };

function planSteps(a: A) {
  const grade = given(a, "grade") ?? "";
  const start = Number(given(a, "year")?.slice(5)) || startFor(grade) || schoolYearEnd() + 1;
  const now = start === schoolYearEnd();
  const transfer = grade === "In college";
  const sat = given(a, "sat");
  const aid = a.budget !== "More than $55,000";
  const test =
    sat === "Yes"
      ? { when: "Done", title: given(a, "score") ? `SAT ${a.score}` : "SAT taken", line: "Your score is in your profile", done: true }
      : sat === "It's booked"
        ? { when: "Booked", title: "Take the SAT", line: "I'll plan your practice up to test day", done: false }
        : sat === "I'm not taking it"
          ? { when: "Today", title: "Go test-optional", line: "I'll mark the colleges that don't need a score", done: true }
          : { when: now ? "By Mar" : `By Oct ${start - 1}`, title: "Take the SAT", line: "We'll pick a test date together", done: false };
  return [
    { when: "Today", title: "Build your list", line: "Colleges that fit your answers", done: true },
    test,
    transfer
      ? { when: "By Mar 1", title: "Send transfer applications", line: "Most transfer deadlines fall in spring", done: false }
      : { when: now ? "By early Jan" : `Fall ${start - 1}`, title: now ? "Send your applications" : "Apply", line: now ? "Most deadlines fall in early January" : "Early deadlines are usually Nov 1", done: false },
    ...(aid ? [{ when: transfer ? "By Mar 1 " : now ? "By Feb" : `Fall ${start - 1} `, title: "Apply for aid", line: "The CSS Profile and each college's own form", done: false }] : []),
    { when: `Fall ${start}`, title: "Start college", line: "Your first term in the US", done: false },
  ];
}

/* the saved profile, as answers, and back */
function answersFrom(i: InitialOnboardingData): A {
  const a: A = {};
  if (i.preferredName) a.name = i.preferredName;
  if (i.gradeLevel) a.grade = i.gradeLevel;
  if (i.graduationYear) a.year = `Fall ${i.graduationYear}`;
  if (i.country) a.country = i.country;
  if (i.budgetBand) a.budget = labelOfBand(i.budgetBand);
  if (i.intendedMajor) a.major = i.intendedMajor;
  if (i.satStatus) a.sat = i.satStatus === "TAKEN" ? "Yes" : i.satStatus === "BOOKED" ? "It's booked" : "Not yet";
  if (i.satTestDate) a.date = i.satTestDate;
  if (i.satTakenScore) a.score = i.satTakenScore;
  return a;
}
function payloadFrom(a: A, age: boolean, step: number) {
  const year = Number(given(a, "year")?.slice(5));
  const band = bandOf(given(a, "budget"));
  const sat = satOf(given(a, "sat"));
  const score = Number(given(a, "score"));
  let timeZone = "UTC";
  try {
    timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {}
  return {
    ...(given(a, "name") ? { preferredName: a.name!.trim() } : {}),
    ...(age ? { ageConfirmed: true } : {}),
    ...(given(a, "grade") ? { gradeLevel: a.grade } : {}),
    ...(year ? { graduationYear: year } : {}),
    ...(given(a, "country") ? { country: a.country } : {}),
    ...(band ? { budgetBand: band } : {}),
    ...(given(a, "major") ? { intendedMajor: a.major } : {}),
    ...(sat
      ? { satStatus: sat, satTestDate: sat === "BOOKED" && a.date ? a.date : null }
      : a.sat === SKIP
        ? { satTestDate: null }
        : {}),
    timeZone,
    satTakenScore: sat === "TAKEN" && Number.isInteger(score) && score >= 400 && score <= 1600 ? score : null,
    onboardingStep: step,
  };
}

type Step = number | "finding" | "recap";

/* Pages enter in layers: the page slides in the way you're going, then its parts rise in one after another. */
const PAGE: Variants = {
  enter: (d: number) => ({ opacity: 0, x: d * 40 }),
  center: { opacity: 1, x: 0, transition: { duration: 0.32, ease: EO, staggerChildren: 0.045, delayChildren: 0.04 } },
  exit: (d: number) => ({ opacity: 0, x: d * -28, transition: { duration: 0.18, ease: [0.4, 0, 1, 1] } }),
};
const RISE: Variants = {
  enter: { opacity: 0, y: 10 },
  center: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 420, damping: 34 } },
  exit: { opacity: 0, transition: { duration: 0.12 } },
};

function ChoiceList({ name, options, picked, onPick, onLook, meta, layout, lineFor }: { name: string; options: string[]; picked?: string; onPick: (v: string) => void; onLook?: (el: Element | null) => void; meta?: Record<string, Opt>; layout?: "tiles"; lineFor?: (v?: string) => string }) {
  // letter keys: press A, B, C… to answer (not while typing in a field)
  React.useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement)?.closest?.("input, textarea, [role=slider], [role=checkbox]")) return;
      const n = e.key.toLowerCase().charCodeAt(0) - 97;
      if (e.key.length === 1 && n >= 0 && n < options.length) onPick(options[n]!);
    };
    addEventListener("keydown", on);
    return () => removeEventListener("keydown", on);
  }, [options, onPick]);
  const [hover, setHover] = React.useState<string>();
  const lookAt = (o: string | undefined, el: Element | null) => {
    setHover(o);
    onLook?.(el);
  };
  const hand = (o: string) => ({
    onClick: () => onPick(o),
    onPointerEnter: (e: React.PointerEvent) => lookAt(o, e.currentTarget),
    onPointerLeave: () => lookAt(undefined, null),
    onFocus: (e: React.FocusEvent) => lookAt(o, e.currentTarget),
    onBlur: () => lookAt(undefined, null),
  });
  const ring = (on: boolean) =>
    cn(
      "outline-none shadow-[0_0_0_1px_var(--border)] transition-[background-color,box-shadow,transform] duration-150",
      "hover:shadow-[0_0_0_1px_rgba(23,23,23,.28)] focus-visible:shadow-[0_0_0_2px_var(--ink),0_0_0_5px_rgba(23,23,23,.08)]",
      on && "shadow-[0_0_0_1.5px_var(--ink)] hover:shadow-[0_0_0_1.5px_var(--ink)]",
    );

  if (layout === "tiles")
    // grade as a row of tiles, with one line under it that says what the answer means
    return (
      <div className="flex flex-col gap-3">
        <div role="radiogroup" aria-label={name} className="grid grid-cols-4 gap-2.5">
          {options.map((o) => {
            const on = picked === o;
            const grade=o.startsWith("Grade ");
            return (
              <motion.button key={o} variants={RISE} type="button" role="radio" aria-checked={on} aria-label={o==="In college"?"Transfer":o} data-choice={o} whileTap={{ scale: 0.97 }} {...hand(o)} className={cn("relative flex flex-col items-center justify-center gap-1 rounded-xl bg-white py-3 text-ink",!grade && "col-span-2 min-h-[58px]", ring(on))}>
                {grade && <span className="text-xs font-medium text-ink-2">Grade</span>}
                <span className={cn("font-semibold tracking-tight", grade ? "text-2xl tabular-nums" : "text-base")}>{grade ? o.slice(6) : o === "In college" ? "Transfer" : o}</span>
                {on && <Check aria-hidden className="absolute right-1 top-1 size-3" bold />}
              </motion.button>
            );
          })}
        </div>
        {lineFor && (
          <motion.p variants={RISE} aria-live="polite" className="min-h-6 text-body text-ink-2 max-lg:text-center">
            {lineFor(hover ?? picked)}
          </motion.p>
        )}
      </div>
    );

  return (
    <div role="radiogroup" aria-label={name} className="flex flex-col gap-2.5">
      {options.map((o, n) => {
        const on = picked === o;
        const m = meta?.[o];
        return (
          <motion.button
            key={o}
            variants={RISE}
            type="button"
            role="radio"
            aria-checked={on}
            data-choice={o}
            {...hand(o)}
            whileTap={{ scale: 0.985 }}
            className={cn("group/opt flex min-h-[60px] items-center gap-3 rounded-xl bg-white px-3 py-2 text-left text-ink", ring(on))}
          >
            {m?.icon ? (
              <span aria-hidden className="grid w-8 shrink-0 place-items-center">
                {m.icon}
              </span>
            ) : (
              <span
                aria-hidden
                className={cn(
                  "hidden lg:grid size-8 shrink-0 place-items-center rounded-[10px] text-label font-semibold transition-colors duration-150",
                  on ? "bg-ink text-white" : "bg-muted text-ink-2 group-hover/opt:bg-ink group-hover/opt:text-white",
                )}
              >
                {String.fromCharCode(65 + n)}
              </span>
            )}
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-field font-semibold">{o}</span>
              {m?.line && <span className="text-label text-muted-foreground">{m.line}</span>}
            </span>
            <motion.span
              aria-hidden
              initial={false}
              animate={{ scale: on ? 1 : 0.4, opacity: on ? 1 : 0 }}
              transition={{ type: "spring", stiffness: 600, damping: 28 }}
              className="grid size-6 place-items-center rounded-full bg-ink text-white"
            >
              <Check className="size-3.5" bold />
            </motion.span>
          </motion.button>
        );
      })}
    </div>
  );
}

/* Score picker: a row of bars, taller for higher scores. Tap or drag across them, or use the arrow keys. */
function ScorePicker({ min, max, step, bar, start, onDone, onLook }: { min: number; max: number; step: number; bar: number; start: number; onDone: (v: number) => void; onLook?: (el: Element | null) => void }) {
  const [v, setV] = React.useState(start);
  const bars = Math.round((max - min) / bar) + 1;
  const clamp = (x: number) => Math.max(min, Math.min(max, x));
  const at = (x: number, el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    const k = Math.max(0, Math.min(bars - 1, Math.floor(((x - r.left) / r.width) * bars)));
    setV(min + k * bar);
  };
  const key = (e: React.KeyboardEvent) => {
    const d = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: bar, PageDown: -bar }[e.key];
    if (d) setV((x) => clamp(x + d));
    else if (e.key === "Home") setV(min);
    else if (e.key === "End") setV(max);
    else if (e.key === "Enter") onDone(v);
    else return;
    e.preventDefault();
  };
  return (
    <div className="flex flex-col gap-5">
      <motion.div variants={RISE} className="flex items-center gap-3 max-lg:justify-center">
        <Button variant="secondary" size="icon" aria-label={`${step} lower`} onClick={() => setV((x) => clamp(x - step))} disabled={v <= min}>
          <Minus />
        </Button>
        <div className="flex min-w-[150px] items-baseline justify-center gap-2" aria-live="polite">
          <span className="text-[44px] leading-[48px] font-semibold tracking-[-.03em] text-ink tabular-nums">{v}</span>
          <span className="text-body text-muted-foreground">of {max}</span>
        </div>
        <Button variant="secondary" size="icon" aria-label={`${step} higher`} onClick={() => setV((x) => clamp(x + step))} disabled={v >= max}>
          <Plus />
        </Button>
      </motion.div>
      <motion.div variants={RISE} className="flex flex-col gap-2">
        <div
          role="slider"
          tabIndex={0}
          aria-label="Your SAT total"
          aria-valuemin={min}
          aria-valuemax={max}
          aria-valuenow={v}
          data-choice="score"
          onKeyDown={key}
          onFocus={(e) => onLook?.(e.currentTarget)}
          onBlur={() => onLook?.(null)}
          onPointerDown={(e) => (e.currentTarget.setPointerCapture(e.pointerId), at(e.clientX, e.currentTarget))}
          onPointerMove={(e) => e.buttons && at(e.clientX, e.currentTarget)}
          className="flex h-[132px] cursor-pointer touch-none items-end gap-[5px] rounded-xl outline-2 outline-offset-4 outline-transparent focus-visible:outline-ring"
        >
          {Array.from({ length: bars }, (_, n) => {
            const score = min + n * bar;
            return (
              <motion.span
                key={n}
                aria-hidden
                className={cn("flex-1 rounded-[5px]", score <= v ? "bg-ink" : "bg-track")}
                initial={false}
                animate={{ height: `${28 + (n / (bars - 1)) * 72}%`, opacity: v - score < bar && score <= v ? 1 : score < v ? 0.75 : 1 }}
                transition={{ type: "spring", stiffness: 500, damping: 32 }}
              />
            );
          })}
        </div>
        <div className="flex justify-between text-caption text-muted-foreground tabular-nums" aria-hidden>
          <span>{min}</span>
          <span>{(min + max) / 2}</span>
          <span>{max}</span>
        </div>
      </motion.div>
      <motion.div variants={RISE}>
        <Button size="lg" className="w-full" onClick={() => onDone(v)}>
          Continue

        </Button>
      </motion.div>
    </div>
  );
}

/* Step header: one segment per question, the current one filling. */
function Steps({ at, total }: { at: number; total: number }) {
  return (
    <div className="flex items-center gap-1.5" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={Math.min(at + 1, total)} aria-label={at < total ? `Question ${at + 1} of ${total}` : "All questions answered"}>
      {Array.from({ length: total }, (_, n) => (
        <span key={n} className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-track">
          <motion.span
            className="absolute inset-0 origin-left rounded-full bg-ink"
            initial={false}
            animate={{ scaleX: n <= at ? 1 : 0 }}
            transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1], delay: n === at ? 0.08 : 0 }}
          />
        </span>
      ))}
    </div>
  );
}

function PageTitle({ children, hint, refEl, step }: { children: React.ReactNode; hint?: React.ReactNode; refEl: React.Ref<HTMLHeadingElement>; step?: string }) {
  return (
    <div className="flex flex-col items-center gap-2.5 text-center lg:items-start lg:text-left">
      {step && (
        <motion.div variants={RISE} className="sr-only">
          {step}
        </motion.div>
      )}
      <motion.h1 variants={RISE} ref={refEl} tabIndex={-1} className="max-w-[22ch] text-h2 font-semibold tracking-[-0.02em] text-balance text-ink outline-none sm:text-[30px] sm:leading-[38px] lg:text-[34px] lg:leading-[42px]">
        {children}
      </motion.h1>
      {hint && (
        <motion.p variants={RISE} className="max-w-[40ch] text-body text-pretty text-ink-2 lg:text-lead">
          {hint}
        </motion.p>
      )}
    </div>
  );
}

function StudentCard({answers,recap}:{answers:A;recap:boolean}){
  const fields=[["Grade", given(answers,"grade")==="In college"?"Transfer":given(answers,"grade")?.replace("Grade ","")],["Start",given(answers,"year")],["Subject",given(answers,"major")],["SAT",answers.sat==="Yes"?given(answers,"score")||"Taken":answers.sat==="It's booked"?given(answers,"date")||"Booked":given(answers,"sat")]];
  return <motion.section variants={RISE} aria-label="Your student card" className={cn("relative mx-auto mt-2 w-full max-w-[300px] lg:ml-0 rounded-[20px] border border-line bg-surface px-4 pt-5 pb-4", !recap&&"max-lg:hidden")}>
    <svg aria-hidden viewBox="0 0 86 17" className="absolute top-0 left-1/2 w-20 -translate-x-1/2"><path d="M1 0Q6 0 9 6T19 12H67Q74 12 77 6T85 0" fill="var(--surface-2)" stroke="var(--line)"/><rect x="29" y="3" width="28" height="3" rx="1.5" fill="var(--ink)" opacity=".22"/></svg>
    <div className="flex gap-3 items-center"><span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full border-2 border-white bg-linear-to-br from-blue-50 to-blue-200 font-semibold ring-1 ring-line">{answers.name?.[0]?.toUpperCase()}</span><div className="min-w-0"><p className="truncate font-semibold">{answers.name}</p><p className="text-xs text-ink-2">{given(answers,"country")}</p></div></div>
    <dl className="mt-3 grid grid-cols-2 gap-2">{fields.map(([label,value])=><div key={label} className="min-w-0"><dt className="text-xs text-ink-2">{label}</dt><dd className="truncate text-sm font-medium">{value||<span className="mt-2 block h-px max-w-20 bg-line"><span className="sr-only">Not added</span></span>}</dd></div>)}</dl>
  </motion.section>
}

export function OnboardingChat({
  initial,
  nextPath = "/home",
}: {
  initial: InitialOnboardingData;
  nextPath?: string;
}) {
  const router = useRouter();
  const safeNext = safeNextPath(nextPath, "/home");
  const [answers, setAnswers] = React.useState<A>(() => answersFrom(initial));
  const [age, setAge] = React.useState(initial.ageConfirmed);
  const [step, setStep] = React.useState<Step>(() => {
    const s = Math.max(0, Math.min(RECAP_STEP, initial.onboardingStep));
    if (!initial.ageConfirmed || !initial.preferredName.trim()) return 0;
    if (s >= RECAP_STEP) return "finding";
    const qs = activeQuestions(answersFrom(initial));
    const n = qs.findIndex((q) => q.step === s);
    return n < 0 ? 0 : n;
  });
  const [dir, setDir] = React.useState(1);
  const [draft, setDraft] = React.useState(initial.preferredName);
  const [nameError, setNameError] = React.useState("");
  const [finishError, setFinishError] = React.useState("");
  const [saving, setSaving] = React.useState(false);
  const [picked, setPicked] = React.useState<string>();
  const [searching, setSearching] = React.useState(false);
  const [colleges,setColleges] = React.useState<CollegePreviewRow[]>([]);
  const [previewFailed,setPreviewFailed]=React.useState(false);
  const [date,setDate]=React.useState(initial.satTestDate);
  const heading = React.useRef<HTMLHeadingElement>(null);
  const cal = useCalStage(88);
  const reduced = useReducedMotion();
  const moving = React.useRef(false);
  const ans = React.useRef(answers);
  ans.current = answers;
  const ageRef = React.useRef(age);
  ageRef.current = age;
  const QS = activeQuestions(answers);

  const [detectedCountry, setDetectedCountry] = React.useState<string | undefined>(undefined);
  React.useEffect(() => {
    setDetectedCountry(guessCountry());
  }, []);
  const i = typeof step === "number" ? step : QS.length;
  const q = typeof step === "number" ? QS[step] : undefined;
  const seg = q ? SEGMENTS.indexOf(q.segment ?? q.key) : SEGMENTS.length;
  const base = q?.options?.(answers, detectedCountry);
  const prev = q ? answers[q.key] : undefined;
  const opts = base && prev && prev !== SKIP && q?.search && !base.includes(prev) ? [prev, ...base.slice(0, -1)] : base;

  // answers are saved in the background after every step, so a reload carries on where you were
  const pendingSave = React.useRef(Promise.resolve());
  const save = (savedStep: number) => {
    const body=JSON.stringify(payloadFrom(ans.current, ageRef.current, savedStep));
    pendingSave.current=pendingSave.current.then(async()=>{await fetch("/api/onboarding", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body,
    });}).catch(() => {});
  };

  const go = (to: Step, d: number) => {
    window.scrollTo({top:0,behavior:"instant"});
    setDir(d);
    setPicked(undefined);
    setSearching(false);
    setStep(to);
    const a = ans.current;
    const t = typeof to === "number" ? activeQuestions(a)[to] : undefined;
    if (t?.typed) setDraft(a[t.key] && a[t.key] !== SKIP ? a[t.key]! : "");
    save(t ? t.step : RECAP_STEP);
  };

  const look = (el: Element | null) => {
    poke();
    if (!cal.busy.current) cal.lookAt(el);
  };

  // quiet time: after 8 s Cal glances at the answers and back; after 20 s one idle move, once per page
  const quiet = React.useRef<number[]>([]);
  const poke = React.useCallback(() => {
    quiet.current.forEach(clearTimeout);
    if (typeof step !== "number") return;
    quiet.current = [
      window.setTimeout(() => {
        if (cal.busy.current) return;
        cal.lookAt(document.querySelector("[data-choice], #onboarding-name"));
        quiet.current.push(window.setTimeout(() => cal.lookAt(null), 1600));
      }, 8000),
      window.setTimeout(() => void cal.play(step % 2 ? "stretch" : "lookAround"), 20000),
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  // a new page: Cal reads the question, then looks down at the answers, then back at the student
  React.useEffect(() => {
    if (typeof step !== "number") return;
    const t = [
      window.setTimeout(() => !cal.busy.current && cal.lookAt(heading.current), 380),
      window.setTimeout(() => !cal.busy.current && cal.lookAt(document.querySelector("[data-choice], #onboarding-name")), 1150),
      window.setTimeout(() => !cal.busy.current && cal.lookAt(null), 2300),
    ];
    poke();
    return () => (t.forEach(clearTimeout), quiet.current.forEach(clearTimeout));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

  // A resumed recap and a new one both read the current catalog. Preview never completes setup.
  React.useEffect(() => {
    if (step !== "finding") return;
    const controller=new AbortController();
    const timeout=window.setTimeout(()=>controller.abort(),7000);
    let active=true;
    cal.setLoading(true);
    void (async()=>{
      try {
        const response=await fetch("/api/onboarding/preview",{
          method:"POST",headers:{"Content-Type":"application/json"},
          body:JSON.stringify(payloadFrom(ans.current,ageRef.current,RECAP_STEP)), signal:controller.signal,
        });
        if(!response.ok) throw new Error();
        const data=await response.json();
        if(!Array.isArray(data?.colleges)) throw new Error();
        if(active) {
          setColleges(data.colleges);
          setPreviewFailed(false);
        }
      }catch{
        if(active){setColleges([]);setPreviewFailed(true);}
      }finally{
        if(active){
          cal.setLoading(false);
          setStep("recap");
          moving.current=false;
        }
      }
    })();
    return ()=>{active=false;clearTimeout(timeout);controller.abort();};
    // Cal is a mutable animation controller, not a dependency of the search.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[step]);

  const answer = async (text: string) => {
    if (!q || moving.current) return;
    moving.current = true;
    let handedOffToLoad = false;
    try {
      quiet.current.forEach(clearTimeout);
      setPicked(text);
      ans.current = { ...ans.current, [q.key]: text, ...(q.key==="sat" ? {date:text==="It's booked"?date:""}:{}) };
      setAnswers(ans.current);
      const skip = text === SKIP;
      const beat = skip ? "nod" : q.beat(text);
      const last = i === activeQuestions(ans.current).length - 1;
      if (beat === "load" || (skip && last)) {
        handedOffToLoad = true;
        cal.lookAt(null);
        go("finding", 1);
        return;
      }

      const choice = !skip && document.querySelector(`[data-choice="${CSS.escape(text)}"]`);
      cal.lookAt(choice || null);
      void cal.play(beat);
      await pause(reduced ? 0 : 250);
      cal.lookAt(null);
      go(i + 1, 1);
    } finally {
      if (!handedOffToLoad) moving.current = false;
    }
  };

  // the first page: a name and the 13+ confirmation
  const submitName = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) {
      setNameError("Tell Cal what to call you.");
      void cal.play("oops");
      return;
    }
    if (!age) {
      setNameError("Tick the box to continue");
      void cal.play("oops");
      return;
    }
    setNameError("");
    void answer(draft.trim());
  };

  const cta = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    if (step !== "recap") return;
    const timer = window.setTimeout(() => {
      cal.lookAt(cta.current);
      cal.setMood("content");
    }, reduced ? 0 : 1100);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, reduced]);

  const back = () => {
    if (typeof step !== "number" || step === 0 || moving.current) return;
    cal.lookAt(null);
    void cal.play("nod");
    go(step - 1, -1);
  };

  const change = (key: string) => {
    cal.lookAt(null);
    cal.setMood("calm");
    const n = activeQuestions(ans.current).findIndex((x) => x.key === key);
    go(Math.max(0, n), -1);
  };

  const finish = async () => {
    setFinishError("");
    if (!age) {
      setFinishError(en.onboarding.ageGateRequired);
      return void change("name");
    }
    setSaving(true);
    void cal.play("greet");
    try {
      await pendingSave.current;
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payloadFrom(ans.current, true, RECAP_STEP), ageConfirmed: true, next: safeNext }),
      });
      if (!res.ok) {
        setFinishError("We couldn't finish setting up. Try again.");
        void cal.play("oops");
        return;
      }
      const data = (await res.json().catch(() => ({}))) as { redirectTo?: string };
      router.push(safeNextPath(data.redirectTo, safeNext));
      router.refresh();
    } catch {
      setFinishError("Couldn’t save your answers. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const name = given(answers, "name");
  const skipped = Object.keys(SKIP_NAMES).filter((k) => answers[k] === SKIP || !answers[k]);
  const booked = q?.key==="sat" && (picked??answers.sat)==="It's booked";

  return (
    <MotionConfig reducedMotion="user"><div className="flex min-h-dvh flex-col overflow-x-clip bg-white">
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md">
        <div className="mx-auto grid h-16 max-w-[1040px] grid-cols-[1fr_minmax(0,2fr)_1fr] items-center gap-2 px-4">
          <div className="flex items-center gap-1">
            <Link href="/" aria-label="Caliber home" className={cn("grid size-9 place-items-center rounded-[10px]",step!==0 && "max-sm:hidden")}>
              <CaliberMark />
            </Link>
            {typeof step==="number" && step>0 && <Button variant="ghost" className="min-h-11 px-2" onClick={back}>Back</Button>}
          </div>
          <div className="mx-auto w-full max-w-[420px]">
            <Steps at={seg} total={SEGMENTS.length} />
          </div>
          {typeof step==="number" && step>0 && <Button variant="ghost" className="min-h-11 justify-self-end px-2" onClick={() => void answer(SKIP)}>Skip</Button>}
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-[900px] flex-1 grid-cols-1 content-start gap-x-20 px-5 pt-3 pb-12 sm:pt-10 lg:grid-cols-[360px_420px] lg:pt-[clamp(32px,calc(28dvh-64px),260px)]">
        {/* left: Cal and the question */}
        <div className="flex flex-col items-center lg:items-start">
          <div data-cal-lane className="isolate flex w-full justify-center lg:justify-start">
            <CalStage stage={cal} follow={false} title={step === "finding" ? "Cal is finding colleges" : "Cal"} />
          </div>
          <div className="mt-3 w-full sm:mt-6" aria-live="polite">
            <AnimatePresence mode="wait" custom={dir} initial={false}>
              <motion.section
                key={"t" + String(step)}
                custom={dir}
                variants={PAGE}
                initial="enter"
                animate="center"
                exit="exit"
                onAnimationComplete={(d) => d === "center" && heading.current?.focus({ preventScroll: true })}
              >
                {q && (
                  <PageTitle refEl={heading} step={`Step ${seg + 1} of ${SEGMENTS.length}`} hint={q.hint?.(answers)}>
                    {q.ask(answers)}
                  </PageTitle>
                )}
                {step === "finding" && (
                  <div role="status">
                    <PageTitle refEl={heading} hint="Looking through the college directory.">
                      Finding colleges
                    </PageTitle>
                  </div>
                )}
                {step === "recap" && (
                  <>
                  <PageTitle refEl={heading} hint="Here's what I have. You can change it any time in your profile.">
                    {name ? `You're all set, ${name}` : "You're all set"}
                  </PageTitle>
                  <div className="mt-5"><StudentCard answers={answers} recap /></div>
                  </>
                )}
              </motion.section>
            </AnimatePresence>
          </div>
        </div>

        {/* right: the answers */}
        <div className="mt-6 w-full min-w-0 lg:mt-0">
          <AnimatePresence mode="wait" custom={dir} initial={false}>
            <motion.section key={"a" + String(step)} custom={dir} variants={PAGE} initial="enter" animate="center" exit="exit" className="mx-auto flex max-w-[520px] flex-col gap-3 lg:mx-0">
              {q?.search && (
                <motion.div variants={RISE}>
                  <SearchPick key={q.key} label={q.search.label} placeholder={q.search.placeholder} search={q.search.find} free={q.search.free} empty={q.search.empty} maxLength={q.key === "major" ? 80 : undefined} onPick={(it) => void answer(it.value)} onLook={look} onQuery={(t) => setSearching(t.length > 0)} />
                </motion.div>
              )}
              {q?.search && !searching && (
                <motion.p variants={RISE} className="mt-1 text-label font-medium text-muted-foreground max-lg:text-center">
                  {q.key === "country" ? "Or pick one" : "Popular picks"}
                </motion.p>
              )}
              {q && opts && !searching && (
                <>
                  <ChoiceList name={q.ask(answers)} options={opts} meta={q.meta?.(answers, detectedCountry)} layout={q.layout} lineFor={q.key === "grade" ? applyLine : undefined} picked={picked ?? answers[q.key]} onPick={(v) => { if(q.key==="sat" && v==="It's booked") {setPicked(v);return;} void answer(v); }} onLook={look} />
                  {booked && (
                    <form className="grid gap-2 rounded-xl bg-surface-2 p-4" onSubmit={(event)=>{event.preventDefault();void answer("It's booked");}}>
                      <Label htmlFor="sat-test-date">Test date (optional)</Label>
                      <Input className="min-w-0 w-full" id="sat-test-date" type="date" value={date} onChange={e=>setDate(e.target.value)} />
                      <Button type="submit" className="min-h-11">Continue</Button>
                    </form>
                  )}
                  {!q.meta && !q.layout && !q.search && (
                    <motion.p variants={RISE} className="mt-1 text-caption text-muted-foreground max-sm:hidden">
                      Tip: press <Kbd>A</Kbd> to <Kbd>{String.fromCharCode(64 + opts.length)}</Kbd> to answer.
                    </motion.p>
                  )}
                </>
              )}
              {q?.picker && <ScorePicker key={q.key} {...q.picker} start={Number(given(answers, q.key)) || q.picker.start} onDone={(v) => void answer(String(v))} onLook={look} />}
              {q?.typed && (
                <motion.form variants={RISE} noValidate className="flex flex-col gap-3 rounded-[16px] bg-white p-5 shadow-[0_0_0_1px_var(--border)]" onSubmit={submitName}>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="onboarding-name">{q.typed.label}</Label>
                    <Input
                      id="onboarding-name"
                      value={draft}
                      onChange={(e) => {
                        setDraft(e.target.value);
                        setNameError("");
                        poke();
                      }}
                      onFocus={(e) => look(e.currentTarget)}
                      onBlur={() => look(null)}
                      placeholder={q.typed.placeholder}
                      autoComplete="given-name"
                      maxLength={80}
                      aria-invalid={Boolean(nameError) || undefined}
                      aria-describedby="onboarding-name-err"
                      className="h-12 text-field"
                    />
                  </div>
                  <label htmlFor="age-gate-checkbox" className="flex min-h-11 cursor-pointer items-center gap-3 text-body text-ink-2">
                    <Checkbox
                      id="age-gate-checkbox"
                      checked={age}
                      onCheckedChange={(c) => {
                        setAge(c === true);
                        setNameError("");
                      }}
                    />
                    I&apos;m 13 or older
                  </label>
                  <FieldError id="onboarding-name-err" msg={nameError} />
                  <Button size="lg" type="submit">
                    Continue

                  </Button>
                </motion.form>
              )}
              {typeof step === "number" && step > 0 && <StudentCard answers={answers} recap={false} />}
              {step === "finding" && (
                <div className="flex flex-col gap-2.5" aria-hidden>
                  {[0, 1, 2].map((n) => (
                    <motion.div key={n} variants={RISE} className="flex items-center gap-3.5 rounded-[18px] bg-white p-4 shadow-[0_0_0_1px_var(--border)]">
                      <Skeleton className="size-11 rounded-[12px]" />
                      <div className="flex flex-1 flex-col gap-2">
                        <Skeleton className="h-3.5 w-[55%]" />
                        <Skeleton className="h-3 w-[35%]" />
                      </div>
                      <Skeleton className="h-6 w-14 rounded-full" />
                    </motion.div>
                  ))}
                </div>
              )}
              {step === "recap" && (
                <>
                  {colleges.length ? <section className="space-y-3"><h2 className="text-xl font-semibold">{colleges.length===1?"1 college":colleges.length+" colleges"} to start with</h2><CollegePreview colleges={colleges}/></section>
                  : <p className="text-sm text-ink-2">{previewFailed?"The college directory is unavailable right now. You can explore later.":"Explore the full college directory from your plan."}</p>}
                  {recapChips(answers).length > 0 && (
                    <details>
                      <summary className="cursor-pointer py-3 text-sm font-medium">Edit individual answers</summary>
                  <motion.ul variants={RISE} aria-label="Your answers" className="flex flex-wrap gap-x-5 gap-y-1 max-lg:justify-center">
                    {recapChips(answers).map(([k, icon, text]) => (
                      <li key={k}>
                        <button
                          type="button"
                          onClick={() => void change(k)}
                          aria-label={`Change ${SKIP_NAMES[k] ?? k}: ${text}`}
                          className="inline-flex min-h-11 items-center gap-2 rounded-md text-label text-ink-2 underline decoration-transparent underline-offset-4 outline-none transition-colors hover:text-ink hover:decoration-ink/25 focus-visible:ring-2 focus-visible:ring-ink [&_svg]:h-3 [&_svg]:w-[18px]"
                        >
                          {icon}
                          {text}
                        </button>
                      </li>
                    ))}
                  </motion.ul>
                    </details>
                  )}
                  {skipped.length > 0 && (
                    <motion.p variants={RISE} className="text-label text-muted-foreground max-lg:text-center">
                      Skipped: {skipped.map((k) => SKIP_NAMES[k]).join(", ")}. You can add {skipped.length === 1 ? "it" : "them"} in your profile.
                    </motion.p>
                  )}
                  <details>
                    <summary className="cursor-pointer py-3 text-sm font-medium">Your timeline</summary>
                  <motion.ol data-recap variants={RISE} aria-label="Your plan, from today to college" className="relative flex flex-col rounded-[16px] bg-white px-5 py-2 shadow-[0_0_0_1px_var(--border)]">
                    {planSteps(answers).map((st, n, all) => (
                      <li key={st.title} className="relative flex gap-4 py-3">
                        {n < all.length - 1 && <span aria-hidden className="absolute top-[30px] bottom-[-14px] left-[5px] w-[2px] rounded-full bg-track" />}
                        <span aria-hidden className={cn("relative mt-1.5 size-3 shrink-0 rounded-full", st.done ? "bg-ink" : "bg-white shadow-[inset_0_0_0_2px_var(--input)]")} />
                        <div className="flex min-w-0 flex-1 items-baseline justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-body font-semibold text-ink">{st.title}</div>
                            <div className="text-label text-muted-foreground">{st.line}</div>
                          </div>
                          <div className="shrink-0 text-label font-medium text-ink-2 tabular-nums">{st.when.trim()}</div>
                        </div>
                      </li>
                    ))}
                  </motion.ol>
                  </details>
                  <FieldError msg={finishError} />
                  <motion.div variants={RISE} className="mt-2 flex flex-col gap-2">
                    <Button ref={cta} size="lg" onClick={() => void finish()} disabled={saving} aria-busy={saving || undefined}>
                      {saving ? <Spinner /> : null}
                      Go to my plan
                    </Button>
                    <Button variant="ghost" size="lg" onClick={() => void change("name")} disabled={saving}>
                      Change answers
                    </Button>
                  </motion.div>
                </>
              )}
            </motion.section>
          </AnimatePresence>
        </div>
      </main>
    </div></MotionConfig>
  );
}
