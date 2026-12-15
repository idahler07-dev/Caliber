import * as React from "react";
import { AnimatePresence, motion, type Variants } from "motion/react";
import { ArrowLeft, ArrowRight, Book, Calendar, Chalkboard, Clipboard, Funnel, TrendUp, type Icon, Chat, Check, CheckCircle, ChevronRight, Clock, File, Globe, GraduationCap, Grid, Home, Lightning, Mail, MailOpen, Minus, Pencil, Plus, Target, User, Wallet } from "../../components/icons";
import { Flag, allCountries, countryName, searchCountries } from "../../components/countries";
import { SearchPick, type PickItem } from "../../components/search-pick";
import { Button } from "../../components/button";
import { ConfirmButton, PlayButton } from "../../components/confirm-button";
import { Badge, Card, FieldError, Input, Kbd, Label, ListRow, Overline, Progress, Segmented } from "../../components/controls";
import { Spinner } from "../../components/c-ring";
import { CRing } from "../../components/c-ring";
import { Cal, CalHero } from "../../components/cal";
import { CalStage, useCalStage, type CalReact } from "../../components/cal-stage";
import { CalPeek } from "../../components/cal-peek";
import { AskCal, QuickReplies, type ChatMessage } from "../../components/cal-chat";
import { CaliberLogo, CaliberMark } from "../../components/logo";
import { AppFrame, PageHeader, type NavGroup, type NavLink } from "../../components/layout";
import { EmptyState, Loading, Skeleton, toast } from "../../components/feedback";
import { CardTitle, CategoryTag, CollegeHeader, ScoreEstimate, StepsBar } from "../../components/data";
import { CodeInput, type CodeState } from "../../components/code-input";
import { cn } from "@/lib/utils";

const EO = [0.16, 1, 0.3, 1] as const;

/*
 * The preview's own strip: a thin bar above the page, in the page's flow, so it
 * never sits on the screen it previews. Holds the way back to the kit and any
 * preview-only switch (like the home page's sample states).
 */
function PreviewBar({ children }: { children?: React.ReactNode }) {
  return (
    <div className="flex h-10 items-center gap-3 border-b bg-subtle px-3 text-label text-muted-foreground sm:px-4">
      <a href="#kit" className="flex items-center gap-1.5 rounded-md px-1.5 py-1 font-semibold text-ink no-underline outline-2 outline-offset-2 outline-transparent hover:bg-soft focus-visible:outline-ring">
        <ArrowLeft className="size-3.5" />
        Kit
      </a>
      <span className="max-sm:hidden">Design preview</span>
      {children && <div className="ml-auto">{children}</div>}
    </div>
  );
}

function GoogleG() {
  return (
    <svg viewBox="0 0 24 24" className="size-[18px]" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.44.34-2.1V7.06H2.18A11 11 0 0 0 1 12c0 1.77.42 3.45 1.18 4.94l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.9 10.9 0 0 0 12 1 11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38z" />
    </svg>
  );
}

/* ---------------- Sign-in (PLAN 5.1) ----------------
 * Wording follows Google's branding rules ("Continue with Google") and the
 * pattern Linear, Vercel and Notion use: one screen with Google and email,
 * then "Check your inbox" with the address shown and a shortcut to the mailbox.
 */
const MAILBOX: [RegExp, string, string][] = [
  [/@(gmail|googlemail)\.com$/i, "Open Gmail", "https://mail.google.com/"],
  [/@(outlook|hotmail|live|msn)\./i, "Open Outlook", "https://outlook.live.com/mail/"],
  [/@(yahoo|ymail)\./i, "Open Yahoo Mail", "https://mail.yahoo.com/"],
];

function Divider() {
  return (
    <div className="my-5 flex items-center gap-3 text-xs font-medium text-muted-foreground" aria-hidden="true">
      <span className="h-px flex-1 bg-border" />
      or
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}

export function SignInScreen() {
  const [step, setStep] = React.useState<"start" | "code">("start");
  const [email, setEmail] = React.useState("");
  const [touched, setTouched] = React.useState(false);
  const [sending, setSending] = React.useState(false);
  const [code, setCode] = React.useState("");
  const [state, setState] = React.useState<CodeState>("idle");
  const [wait, setWait] = React.useState(0);
  React.useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);
  const valid = /^\S+@\S+\.\S+$/.test(email);
  const mailbox = MAILBOX.find(([re]) => re.test(email));

  /* Cal perches on the card: he reads along as you type the email, looks away
     while you type the code (it's yours), and reacts to the result. */
  const cal = useCalStage(60);
  const emailRef = React.useRef<HTMLInputElement>(null);
  const followText = (el: HTMLInputElement | null) => {
    if (!el) return;
    const b = el.getBoundingClientRect();
    const typed = Math.min(b.width - 24, 12 + el.value.length * 8.4); // where the caret is, roughly
    cal.lookAt(null, { x: b.left + typed, y: b.top + b.height / 2 });
  };
  React.useEffect(() => {
    if (step === "code" && state === "idle") {
      // turned away to the side with closed, smiling eyes: he isn't peeking at your code
      cal.setMood("content");
      cal.gaze(0.42, 0.14);
    }
    if (state === "checking") {
      cal.setMood("thinking");
      cal.gaze(0, 0);
    }
    if (state === "error") {
      cal.setMood("calm");
      void cal.play("oops");
    }
    if (state === "success") {
      cal.setMood("excited");
      void cal.play("cheer");
    }
    if (step === "start") {
      cal.setMood("calm");
      cal.gaze(0, 0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, state]);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!valid) {
      void cal.play("oops");
      return;
    }
    void cal.play("nod"); // got it: the code is on its way
    setSending(true);
    setTimeout(() => {
      setSending(false);
      setStep("code");
      setWait(30);
      setCode("");
      setState("idle");
    }, 700);
  };
  const check = (v: string) => {
    setState("checking");
    setTimeout(() => {
      if (v === "123456") {
        setState("success");
        setTimeout(() => toast("Signed in"), 500);
      } else setState("error");
    }, 650);
  };

  return (
    <>
    <PreviewBar />
    <div className="dots grid min-h-[calc(100dvh-40px)] place-items-center px-4 py-10">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EO }} className="w-full max-w-[420px]">
        {/* Cal peeks over the card's top edge, holding on: never on the form itself */}
        <CalPeek size={60} cal={<CalStage stage={cal} follow={false} behind />}>
        <Card className="relative gap-0 rounded-[24px] p-8 max-sm:p-6">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={step} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0, transition: { duration: 0.24, ease: EO } }} exit={{ opacity: 0, x: -16, transition: { duration: 0.15 } }}>
              {step === "start" ? (
                <>
                  <CaliberLogo className="h-7" />
                  <h1 className="mt-8 text-[28px] font-semibold leading-9 tracking-[-.025em]">Sign in to Caliber</h1>
                  <p className="mt-1.5 text-body leading-6 text-ink-2">New here? Signing in creates your account.</p>
                  <Button
                    variant="secondary"
                    size="lg"
                    className="mt-7 w-full"
                    onPointerEnter={(e) => cal.lookAt(e.currentTarget)}
                    onPointerLeave={() => cal.lookAt(null)}
                    onClick={() => {
                      void cal.play("nod");
                      toast("Google's sign-in window opens here");
                    }}
                  >
                    <GoogleG />
                    Continue with Google
                  </Button>
                  <Divider />
                  <form onSubmit={send} noValidate>
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="si-email">Email address</Label>
                      <Input
                        id="si-email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        value={email}
                        ref={emailRef}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          followText(e.currentTarget);
                        }}
                        onFocus={(e) => followText(e.currentTarget)}
                        onBlur={() => {
                          if (email) setTouched(true);
                          cal.lookAt(null);
                        }}
                        aria-invalid={(touched && !valid) || undefined}
                        aria-describedby="si-email-err"
                        placeholder="name@example.com"
                        className="h-12"
                      />
                      <FieldError id="si-email-err" msg={touched && !valid ? (email ? "Enter a valid email address." : "Enter your email address.") : undefined} />
                    </div>
                    <Button size="lg" className="mt-3 w-full" type="submit" aria-busy={sending || undefined}>
                      {sending ? <Spinner /> : "Continue with email"}
                    </Button>
                  </form>
                </>
              ) : (
                <>
                  <Button variant="ghost" size="sm" className="-ml-2" onClick={() => { void cal.play("rollBack"); setStep("start"); }}>
                    <ArrowLeft />
                    Back
                  </Button>
                  <MailOpen className="mt-6 size-8 text-ink" aria-hidden="true" />
                  <h1 className="mt-4 text-[28px] font-semibold leading-9 tracking-[-.025em]">Check your inbox</h1>
                  <p className="mt-1.5 text-body leading-6 text-ink-2">
                    Enter the code we sent to <b className="font-semibold text-ink [overflow-wrap:anywhere]">{email}</b>.
                  </p>
                  <div className="mt-6">
                    <CodeInput
                      value={code}
                      state={state}
                      autoFocus
                      aria-describedby="si-code-msg"
                      onChange={(v) => {
                        setCode(v);
                        if (state === "error") setState("idle");
                      }}
                      onComplete={check}
                    />
                    <p id="si-code-msg" role="status" className={cn("mt-3 flex min-h-5 items-center gap-1.5 text-label leading-5", state === "error" ? "font-medium text-bad" : state === "success" ? "font-medium text-ok-dark" : "text-muted-foreground")}>
                      {state === "checking" && <><Spinner className="size-3.5" />Verifying…</>}
                      {state === "error" && "Incorrect code. Try again or request a new one."}
                      {state === "success" && <><Check className="size-3.5" bold />You're signed in.</>}
                      {state === "idle" && "The code expires in 10 minutes."}
                    </p>
                  </div>
                  {mailbox && (
                    <Button asChild variant="secondary" className="mt-5 w-full">
                      <a href={mailbox[2]} target="_blank" rel="noreferrer">
                        <Mail />
                        {mailbox[1]}
                      </a>
                    </Button>
                  )}
                  <div className="mt-4 flex justify-center text-label">
                    {wait > 0 ? (
                      <span className="font-medium tabular-nums text-muted-foreground">Resend in 0:{String(wait).padStart(2, "0")}</span>
                    ) : (
                      <Button variant="link" size="sm" onClick={() => { setWait(30); setCode(""); setState("idle"); toast("A new code has been sent"); }}>
                        Resend code
                      </Button>
                    )}
                  </div>
                </>
              )}
            </motion.div>
          </AnimatePresence>
          <p className="mt-7 border-t pt-5 text-[12.5px] leading-5 text-muted-foreground">
            By continuing, you agree to the{" "}
            <a href="#sign-in" className="font-medium text-ink-2 underline decoration-ink/25 underline-offset-2 hover:decoration-current">Terms</a> and{" "}
            <a href="#sign-in" className="font-medium text-ink-2 underline decoration-ink/25 underline-offset-2 hover:decoration-current">Privacy Policy</a>. For students 13 and older.
          </p>
        </Card>
        </CalPeek>
        <p className="mt-4 text-center text-xs text-muted-foreground">Preview: code 123456 signs you in.</p>
      </motion.div>
    </div>
    </>
  );
}

/* ---------------- Onboarding (PLAN 5.2): one question per page ---------------- */
/* What Cal does after each answer (see design/MASTER-PLAN.md, round 6 choreography map). */
/*
 * One planned move per step, each a different kind, so the five questions feel like a little story:
 * name: a bow · grade: a nod, then a peek over the new answers · country: a roll off with the page, back in, and dizzy
 * SAT: a quick leap onto the answer you chose, then home · major: a roll that turns into the loader.
 */
type Beat = { kind: "bow" | "peek" | "roll" | "leap" | "load"; face?: CalReact };
type Opt = { icon?: React.ReactNode; line?: string };
type Q = {
  key: string;
  ask: (a: Record<string, string>) => string;
  hint?: string;
  options?: string[] | (() => string[]); // the answers to tap; a function when they depend on the browser
  layout?: "tiles"; // a row of tiles in place of the list
  meta?: Record<string, Opt> | (() => Record<string, Opt>); // an icon or flag, and one line, per answer
  search?: { label: string; placeholder: string; find: (q: string) => PickItem[]; free?: (q: string) => string; empty?: (q: string) => string };
  typed?: { label: string; placeholder: string; prefill?: string };
  picker?: { min: number; max: number; step: number; bar: number; start: number }; // tap-a-bar score picker
  when?: (a: Record<string, string>) => boolean; // asked only when this is true
  segment?: string; // shares this question's segment of the progress bar
  beat: (answer: string) => Beat;
};
const optionsOf = (q: Q) => (typeof q.options === "function" ? q.options() : q.options);
const metaOf = (q: Q) => (typeof q.meta === "function" ? q.meta() : q.meta);

const OPT_ICON = "grid size-8 place-items-center rounded-[10px] bg-muted text-ink-2 [&>svg]:size-[18px]";
const flagOf = (name: string) => allCountries().find((c) => c.name === name)?.code;

/*
 * Country: a search over every country, with five quick picks under it. The first quick pick is a
 * guess from the browser's time zone or language ("Looks like you're here"), so most students tap
 * once; the other four are where most international applicants come from.
 */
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
    const region = navigator.languages?.map((l) => l.split("-")[1]).find((r) => r && r.length === 2 && r !== "US");
    return region && allCountries().some((c) => c.code === region) ? region : undefined;
  } catch {
    return undefined;
  }
}
const POPULAR = ["IN", "CN", "NG", "VN", "BR"];
const quickCountries = () => {
  const g = guessCountry();
  return [...new Set([...(g ? [g] : []), ...POPULAR])].slice(0, 5);
};
const countryMeta = (): Record<string, Opt> => {
  const g = guessCountry();
  return Object.fromEntries(allCountries().map((c) => [c.name, { icon: <Flag code={c.code} />, line: c.code === g ? "Looks like you're here" : undefined }]));
};

// Majors: a few quick picks, a search over the common ones, and you can always type your own.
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

// the preview's "today" is Monday, December 14, 2026 (school year 2026 to 2027)
const APPLY_YEAR: Record<string, number> = { "Grade 9": 2029, "Grade 10": 2028, "Grade 11": 2027, "Grade 12": 2026, "Gap year": 2026, "In college": 2026 };
const applyLine = (g?: string) =>
  !g || !(g in APPLY_YEAR)
    ? "Pick one and I'll show when you'd apply."
    : g === "In college"
      ? "You'd apply as a transfer student, by spring, to start in fall 2027."
      : APPLY_YEAR[g] === 2026
        ? `You're applying now, to start in fall ${APPLY_YEAR[g]! + 1}.`
        : `You'd apply in fall ${APPLY_YEAR[g]}.`;

// SAT test months after today (December 2026); the exact day comes from the College Board later
const TEST_MONTHS = ["March 2027", "May 2027", "June 2027", "August or later"];

const QUESTIONS: Q[] = [
  { key: "name", ask: () => "Hi, I'm Cal. What should I call you?", hint: "I'll help you find and get into US colleges.", typed: { label: "Your first name", placeholder: "First name", prefill: "Priya" }, beat: () => ({ kind: "bow" }) },
  {
    key: "grade",
    ask: (a) => `Nice to meet you, ${a.name}. What grade are you in?`,
    options: ["Grade 9", "Grade 10", "Grade 11", "Grade 12", "Gap year", "In college"],
    layout: "tiles",
    beat: () => ({ kind: "peek" }),
  },
  {
    key: "country",
    ask: () => "Where do you live?",
    hint: "I'll only show aid that's open to students from your country.",
    search: { label: "Search for your country", placeholder: "Search all countries", find: (q) => searchCountries(q).map((c) => ({ value: c.name, label: c.name, icon: <Flag code={c.code} /> })), empty: (q) => `No country matches “${q}”. Try another spelling.` },
    options: () => quickCountries().map(countryName),
    meta: countryMeta,
    beat: () => ({ kind: "roll", face: "nod" }),
  },
  {
    key: "sat",
    ask: () => "Have you taken the SAT?",
    options: ["Yes", "It's booked", "Not yet", "I'm not taking it"],
    meta: {
      Yes: { icon: <span className={OPT_ICON}><CheckCircle /></span>, line: "I have a score" },
      "It's booked": { icon: <span className={OPT_ICON}><Calendar /></span>, line: "I have a test date" },
      "Not yet": { icon: <span className={OPT_ICON}><Clock /></span>, line: "We'll pick a date that fits your plan" },
      "I'm not taking it": { icon: <span className={OPT_ICON}><Globe /></span>, line: "Many colleges are test-optional" },
    },
    beat: (a) => ({ kind: "leap", face: a === "Yes" ? "excited" : a === "Not yet" ? "lean" : "nod" }),
  },
  { key: "score", ask: () => "Nice. What did you score?", hint: "Your best total. You can change it later.", picker: { min: 400, max: 1600, step: 10, bar: 50, start: 1200 }, when: (a) => a.sat === "Yes", segment: "sat", beat: () => ({ kind: "peek" }) },
  { key: "testDate", ask: () => "When is your test?", hint: "I'll plan your practice up to test day.", options: TEST_MONTHS, when: (a) => a.sat === "It's booked", segment: "sat", beat: () => ({ kind: "peek" }) },
  {
    key: "budget",
    ask: () => "How much can your family pay each year?",
    hint: "For everything: tuition, housing and food. This stays private and helps me find aid.",
    options: ["I'll need full aid", "Up to $15,000", "$15,000 to $40,000", "More than $40,000", "Not sure yet"],
    beat: () => ({ kind: "peek" }),
  },
  {
    key: "major",
    ask: () => "What do you want to study?",
    hint: "It's fine to change your mind. Most students do.",
    search: { label: "Search for a subject", placeholder: "Search subjects, or type your own", find: findMajors, free: (q) => `Use “${q}”` },
    options: ["Computer science", "Business", "Biology", "Economics", "Not sure yet"],
    beat: () => ({ kind: "load" }),
  },
];
const activeQuestions = (a: Record<string, string>) => QUESTIONS.filter((q) => !q.when || q.when(a));
const SEGMENTS = QUESTIONS.filter((q) => !q.segment).map((q) => q.key);

// the summary: the answers as small chips, then a simple timeline from today to college
const given = (a: Record<string, string>, k: string) => (a[k] && a[k] !== "Skip for now" ? a[k] : undefined);
function recapChips(a: Record<string, string>): [string, React.ReactNode, string][] {
  const country = given(a, "country");
  const sat = given(a, "sat");
  const code = country ? flagOf(country) : undefined;
  const out: [string, React.ReactNode, string][] = [];
  if (given(a, "grade")) out.push(["grade", <GraduationCap key="i" />, a.grade === "In college" ? "Transfer" : given(a, "grade")!]);
  if (country) out.push(["country", code ? <Flag key="i" code={code} /> : <Globe key="i" />, country]);
  if (sat)
    out.push([
      "sat",
      <Book key="i" />,
      sat === "Yes" && given(a, "score") ? `SAT ${a.score}` : sat === "Yes" ? "SAT taken" : sat === "It's booked" ? (given(a, "testDate") && a.testDate !== "August or later" ? `SAT in ${a.testDate!.split(" ")[0]}` : "SAT booked") : sat === "Not yet" ? "No SAT yet" : "Test-optional",
    ]);
  if (given(a, "budget")) out.push(["budget", <Wallet key="i" />, a.budget === "I'll need full aid" ? "Full aid" : a.budget === "Not sure yet" ? "Budget to decide" : `${a.budget} a year`]);
  if (given(a, "major")) out.push(["major", <File key="i" />, given(a, "major")!]);
  return out;
}
function planSteps(a: Record<string, string>) {
  const grade = given(a, "grade") ?? "";
  const year = APPLY_YEAR[grade] ?? 2027;
  const now = year === 2026;
  const transfer = grade === "In college";
  const sat = given(a, "sat");
  const aid = given(a, "budget") !== "More than $40,000";
  const test =
    sat === "Yes"
      ? { when: "Done", title: given(a, "score") ? `SAT ${a.score}` : "SAT taken", line: "Your score is in your profile", done: true }
      : sat === "It's booked"
        ? { when: !given(a, "testDate") ? "Booked" : a.testDate === "August or later" ? "Aug or later" : a.testDate!.slice(0, 3), title: "Take the SAT", line: "I'll plan your practice up to test day", done: false }
        : sat === "I'm not taking it"
          ? { when: "Today", title: "Go test-optional", line: "I'll mark the colleges that don't need a score", done: true }
          : { when: now ? "Mar" : `By Oct ${year}`, title: "Take the SAT", line: "We'll pick a test date together", done: false };
  return [
    { when: "Today", title: "Build your list", line: "Colleges that fit your answers", done: true },
    test,
    transfer
      ? { when: "By Mar 1", title: "Send transfer applications", line: "Most transfer deadlines fall in spring", done: false }
      : { when: now ? "By early Jan" : `Fall ${year}`, title: now ? "Send your applications" : "Apply", line: now ? "Most deadlines fall in early January" : "Early deadlines are usually Nov 1", done: false },
    ...(aid ? [{ when: transfer ? "By Mar 1" : now ? "By Feb" : `Fall ${year}`, title: "Apply for aid", line: "The CSS Profile and each college's own form", done: false }] : []),
    { when: `Fall ${year + 1}`, title: "Start college", line: "Your first term in the US", done: false },
  ];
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

function ChoiceList({ name, options, picked, onPick, onLook, meta, layout }: { name: string; options: string[]; picked?: string; onPick: (v: string) => void; onLook?: (el: Element | null) => void; meta?: Record<string, Opt>; layout?: "tiles" }) {
  // letter keys: press A, B, C… to answer (not while typing in a field)
  React.useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement)?.closest?.("input, textarea, [role=slider]")) return;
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
      on && "shadow-[0_0_0_1.5px_var(--cal-strong)] hover:shadow-[0_0_0_1.5px_var(--cal-strong)]",
    );

  if (layout === "tiles")
    // grade as a row of tiles, with one line under it that says what the answer means
    return (
      <div className="flex flex-col gap-3">
        <div role="radiogroup" aria-label={name} className="grid grid-cols-6 gap-2 max-sm:grid-cols-3">
          {options.map((o) => {
            const on = picked === o;
            // a small label over one big word or number: Grade 9 · After school Gap · Transfer College
            const [a, b] = o.startsWith("Grade ") ? ["Grade", o.slice(6)] : o === "Gap year" ? ["After school", "Gap year"] : o === "In college" ? ["Transfer", "College"] : ["", o];
            const word = !/^\d+$/.test(b!);
            return (
              <motion.button key={o} variants={RISE} type="button" role="radio" aria-checked={on} aria-label={o} data-choice={o} whileTap={{ scale: 0.97 }} {...hand(o)} className={cn("flex h-[88px] flex-col items-center justify-center gap-1 rounded-[18px] bg-white px-1 text-center text-ink max-sm:h-20", ring(on))}>
                <span className="text-caption font-medium text-muted-foreground">{a}</span>
                <span className={cn("font-semibold tracking-[-.02em] tabular-nums", word ? "text-body leading-5" : "text-[26px] leading-8 max-sm:text-[22px] max-sm:leading-7")}>{b}</span>
              </motion.button>
            );
          })}
        </div>
        <motion.p variants={RISE} aria-live="polite" className="min-h-6 text-body text-ink-2 max-lg:text-center">
          {applyLine(hover ?? picked)}
        </motion.p>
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
            className={cn("group/opt flex items-center gap-3.5 rounded-[18px] bg-white pr-4 pl-3 text-left text-ink", m?.line ? "min-h-[64px] py-2.5" : "h-[58px] max-sm:h-14", ring(on))}
          >
            {m?.icon ? (
              <span aria-hidden className="grid w-8 shrink-0 place-items-center">{m.icon}</span>
            ) : (
              <span
                aria-hidden
                className={cn(
                  "grid size-8 shrink-0 place-items-center rounded-[10px] text-label font-semibold transition-colors duration-150",
                  on ? "bg-cal-strong text-white" : "bg-muted text-ink-2 group-hover/opt:bg-ink group-hover/opt:text-white",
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
              className="grid size-6 place-items-center rounded-full bg-cal-strong text-white"
            >
              <Check className="size-3.5" bold />
            </motion.span>
          </motion.button>
        );
      })}
    </div>
  );
}

/*
 * Score picker (like 1609's goal step): a row of bars, taller for higher scores. Tap or drag across
 * the bars, or use the arrow keys (it is one slider to a screen reader: 50 a step, Page Up/Down 100).
 */
function ScorePicker({ min, max, step, bar, start, onDone, onLook }: { min: number; max: number; step: number; bar: number; start: number; onDone: (v: number) => void; onLook?: (el: Element | null) => void }) {
  // SAT totals go from 400 to 1600 in steps of 10: the bars pick to the nearest 50, the arrows and the - and + buttons fine-tune by 10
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
                className={cn("flex-1 rounded-[5px]", score <= v ? "bg-cal-strong" : "bg-track")}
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
          <ArrowRight />
        </Button>
      </motion.div>
    </div>
  );
}

/* Step header: one segment per question, the current one filling. */
function Steps({ at, total }: { at: number; total: number }) {
  return (
    <div className="flex items-center gap-1.5" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={Math.min(at + 1, total)} aria-label={at < total ? `Question ${at + 1} of ${total}` : "All questions answered"}>
      {/* one segment per question; the current question's segment is full (question 2 of 5 = two full segments), never a half bar */}
      {Array.from({ length: total }, (_, n) => (
        <span key={n} className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-track">
          <motion.span
            className="absolute inset-0 origin-left rounded-full bg-cal-strong"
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

export function OnboardingScreen() {
  const [answers, setAnswers] = React.useState<Record<string, string>>({});
  const [step, setStep] = React.useState<Step>(0);
  const [dir, setDir] = React.useState(1);
  const [draft, setDraft] = React.useState(QUESTIONS[0]!.typed?.prefill ?? "");
  const [picked, setPicked] = React.useState<string>();
  const [searching, setSearching] = React.useState(false);
  const [small, setSmall] = React.useState(false);
  const heading = React.useRef<HTMLHeadingElement>(null);
  const cal = useCalStage(small ? 92 : 120); // Dec 15: bigger again ("make him bigger"); the soft finish carries the size without looking loud
  const moving = React.useRef(false);
  const ans = React.useRef(answers); // the newest answers, for moves that run before the next render
  ans.current = answers;
  const QS = activeQuestions(answers);

  React.useEffect(() => {
    const m = window.matchMedia("(max-width: 639px)");
    const on = () => setSmall(m.matches);
    on();
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);

  const i = typeof step === "number" ? step : QS.length;
  const q = typeof step === "number" ? QS[step] : undefined;
  const seg = q ? SEGMENTS.indexOf(q.segment ?? q.key) : SEGMENTS.length; // the score shares the SAT question's segment
  // the quick answers; an answer picked from search earlier shows first, so Back keeps it on screen
  const base = q ? optionsOf(q) : undefined;
  const prev = q ? answers[q.key] : undefined;
  const opts = base && prev && prev !== "Skip for now" && q?.search && !base.includes(prev) ? [prev, ...base.slice(0, -1)] : base;

  const go = (to: Step, d: number) => {
    setDir(d);
    setPicked(undefined);
    setSearching(false);
    setStep(to);
    const a = ans.current;
    const t = typeof to === "number" ? activeQuestions(a)[to] : undefined;
    if (t) setDraft(a[t.key] && t.typed ? a[t.key]! : (t.typed?.prefill ?? ""));
  };

  // Cal's gaze: follows what the student points at or types in, unless he is busy moving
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
        cal.lookAt(document.querySelector("[data-choice], #ob-name"));
        window.setTimeout(() => cal.lookAt(null), 1600);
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
      window.setTimeout(() => !cal.busy.current && cal.lookAt(document.querySelector("[data-choice], #ob-name")), 1150),
      window.setTimeout(() => !cal.busy.current && cal.lookAt(null), 2300),
    ];
    poke();
    return () => (t.forEach(clearTimeout), quiet.current.forEach(clearTimeout));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  // the last answer: Cal rolls off with the page, rolls back in and turns into the loader, then the summary shows
  /*
   * Timing: the next page always comes about 0.2 s after an answer (0.5 s at most, for the leap), and Cal's
   * move runs alongside the page change, never in front of it. Answering again while he is still moving is
   * fine: he simply skips what he was doing.
   */
  const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

  // the last answer: Cal rolls off with the page, rolls back in and turns into the loader, then the summary shows
  const toSummary = async () => {
    cal.lookAt(null);
    const ride = cal.play("rollAcross", { calm: true });
    await pause(420);
    go("finding", 1);
    await ride;
    cal.setLoading(true);
    await pause(1800);
    cal.setLoading(false);
    await pause(700);
    go("recap", 1);
  };

  // after the page has changed: a quick peek over the new answers, eyes on them, then home
  const peekNewAnswers = async () => {
    await pause(420); // the new answers are in
    const list = document.querySelector("[role=radiogroup]");
    const first = list?.querySelector("[data-choice]") ?? null;
    const ok = (await cal.peekOver(list)) || (await cal.peekOver(first));
    if (!ok) return void (await cal.play("lookAround"));
    await pause(900);
    if (!moving.current) await cal.leaveTo({ x: 0, y: 0 });
  };

  const answer = async (text: string) => {
    if (!q || moving.current) return;
    moving.current = true;
    quiet.current.forEach(clearTimeout);
    setPicked(text);
    ans.current = { ...answers, [q.key]: text };
    setAnswers(ans.current);
    const peeking = !Number.isNaN(cal.line.get()); // still peeking over these answers from the last step
    const skip = text === "Skip for now";
    const pickEl = (q.options || q.search) && !skip ? document.querySelector(`[data-choice="${CSS.escape(text)}"]`) : null;
    const beat: Beat = skip ? { kind: "bow" } : q.beat(text);
    const last = i === activeQuestions(ans.current).length - 1;
    const next1 = () => {
      go(i + 1, 1);
      moving.current = false;
    };
    cal.lookAt(pickEl);
    if (peeking) {
      // the push-off out of the peek is this step's move: the page changes as he lifts off
      if (beat.kind === "load" || (skip && last)) {
        await cal.leaveTo({ x: 0, y: 0 });
        moving.current = false;
        return void toSummary();
      }
      void cal.leaveTo({ x: 0, y: 0 });
      await pause(420);
      return next1();
    }
    if (beat.kind === "load" || (skip && last)) {
      moving.current = false;
      return void toSummary();
    }
    if (skip) {
      cal.setMood("thinking");
      await pause(450);
      cal.setMood("calm");
      next1();
    } else if (beat.kind === "bow") {
      void cal.play("bow");
      await pause(480);
      next1();
    } else if (beat.kind === "peek") {
      // a nod at your answer as the page changes, then a peek over the new answers
      void cal.play("nod");
      await pause(450);
      next1();
      void peekNewAnswers();
    } else if (beat.kind === "roll") {
      // a roll off with the page, back in with the next one, and dizzy as he rocks to a stop
      cal.lookAt(null);
      void cal.play("rollAcross");
      await pause(420);
      next1();
    } else if (beat.kind === "leap") {
      // a quick big leap onto the answer you chose; the page changes as he lands, and he leaps home
      // (it takes over from any move still running, so it always plays)
      // the page waits for him: it changes only as he takes off for home, so he's never left on the new page's answers
      const leapt = await cal.bounceOn(pickEl, { onTakeoff: next1 });
      if (!leapt) next1();
    }
  };

  // recap: Cal points at the next step. With free room he hops down beside the main
  // button; without it he stays put, looks at it with open eyes and gives a small bounce.
  const cta = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    if (step !== "recap") return;
    const t = window.setTimeout(async () => {
      // a big leap down to peek over the summary, eyes on the next step
      const ok = await cal.peekOver(document.querySelector("[data-recap]"), { point: cta.current });
      cal.setMood("happy");
      if (!ok) cal.lookAt(cta.current); // no free room over the summary: he looks at the button from his own row
    }, 700);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const back = () => {
    if (typeof step !== "number" || step === 0 || moving.current) return;
    void cal.unpoint();
    if (!Number.isNaN(cal.line.get())) void cal.leaveTo({ x: 0, y: 0 }, { onLift: () => go(step - 1, -1) });
    else {
      void cal.play("rollBack");
      go(step - 1, -1);
    }
  };

  const restart = async () => {
    cal.lookAt(null);
    await cal.unpoint();
    await cal.leaveTo({ x: 0, y: 0 }, { onLift: () => (setAnswers({}), go(0, -1)) });
    cal.setMood("calm");
  };

  const shown = (k: string) => (answers[k] && answers[k] !== "Skip for now" ? answers[k] : undefined);
  const name = shown("name");

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-white">
      <PreviewBar />
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md">
        <div className="mx-auto grid h-16 max-w-[1040px] grid-cols-[auto_1fr_auto] items-center gap-4 px-4">
          <Button variant="ghost" size="sm" onClick={back} disabled={typeof step !== "number" || step === 0} aria-label="Previous question">
            <ArrowLeft />
            <span className="max-sm:hidden">Back</span>
          </Button>
          <div className="mx-auto w-full max-w-[420px]">
            <Steps at={seg} total={SEGMENTS.length} />
          </div>
          <Button variant="ghost" size="sm" onClick={() => answer("Skip for now")} disabled={typeof step !== "number" || step === 0}>
            Skip
          </Button>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-[1040px] flex-1 grid-cols-1 content-start gap-x-20 px-5 pt-8 pb-14 sm:pt-12 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:content-center lg:pt-6">
        {/* left: Cal and the question */}
        <div className="flex flex-col items-center lg:items-start">
          <div data-cal-lane className="flex w-full justify-center lg:justify-start">
            <CalStage stage={cal} follow={false} title={step === "finding" ? "Cal is finding colleges" : "Cal"} />
          </div>
          <div className="mt-6 w-full sm:mt-8" aria-live="polite">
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
                  <PageTitle refEl={heading} step={`Step ${seg + 1} of ${SEGMENTS.length}`} hint={q.hint}>
                    {q.ask(answers)}
                  </PageTitle>
                )}
                {step === "finding" && (
                  <div role="status">
                    <PageTitle refEl={heading} hint="Checking costs, aid and your chances. This takes a few seconds.">
                      Finding colleges that fit you
                    </PageTitle>
                  </div>
                )}
                {step === "recap" && (
                  <PageTitle refEl={heading} hint="Here's what I have. You can change it any time in your profile.">
                    {name ? `You're all set, ${name}` : "You're all set"}
                  </PageTitle>
                )}
              </motion.section>
            </AnimatePresence>
          </div>
        </div>

        {/* right: the answers */}
        <div className="mt-7 w-full sm:mt-8 lg:mt-0 lg:self-center">
          <AnimatePresence mode="wait" custom={dir} initial={false}>
            <motion.section key={"a" + String(step)} custom={dir} variants={PAGE} initial="enter" animate="center" exit="exit" className="mx-auto flex max-w-[520px] flex-col gap-3 lg:mx-0">
              {q?.search && (
                <motion.div variants={RISE}>
                  <SearchPick key={q.key} label={q.search.label} placeholder={q.search.placeholder} search={q.search.find} free={q.search.free} empty={q.search.empty} onPick={(it) => void answer(it.value)} onLook={look} onQuery={(t) => setSearching(t.length > 0)} />
                </motion.div>
              )}
              {q?.search && !searching && (
                <motion.p variants={RISE} className="mt-1 text-label font-medium text-muted-foreground max-lg:text-center">
                  {q.key === "country" ? "Or pick one" : "Popular picks"}
                </motion.p>
              )}
              {q && opts && !searching && (
                <>
                  <ChoiceList name={q.ask(answers)} options={opts} meta={metaOf(q)} layout={q.layout} picked={picked ?? answers[q.key]} onPick={answer} onLook={look} />
                  {!q.meta && !q.layout && !q.search && (
                    <motion.p variants={RISE} className="mt-1 text-caption text-muted-foreground max-sm:hidden">
                      Tip: press <Kbd>A</Kbd> to <Kbd>{String.fromCharCode(64 + opts.length)}</Kbd> to answer.
                    </motion.p>
                  )}
                </>
              )}
              {q?.picker && <ScorePicker key={q.key} {...q.picker} start={Number(answers[q.key]) || q.picker.start} onDone={(v) => void answer(String(v))} onLook={look} />}
              {q?.typed && (
                <motion.form
                  variants={RISE}
                  className="flex flex-col gap-3 rounded-[22px] bg-white p-5 shadow-[0_0_0_1px_var(--border)]"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (draft.trim()) void answer(draft.trim());
                  }}
                >
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor={"ob-" + q.key}>{q.typed.label}</Label>
                    <Input id={"ob-" + q.key} value={draft} onChange={(e) => { setDraft(e.target.value); poke(); }} onFocus={(e) => look(e.currentTarget)} onBlur={() => look(null)} placeholder={q.typed.placeholder} autoComplete="given-name" className="h-12 text-field" />
                  </div>
                  <Button size="lg" type="submit" disabled={!draft.trim()}>
                    Continue
                    <ArrowRight />
                  </Button>
                </motion.form>
              )}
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
                  <motion.ul variants={RISE} aria-label="Your answers" className="flex flex-wrap gap-x-5 gap-y-2 max-lg:justify-center">
                    {recapChips(answers).map(([k, icon, text]) => (
                      <li key={k} className="inline-flex h-6 items-center gap-2 text-label text-ink-2 [&_svg]:h-3 [&_svg]:w-[18px]">
                        {icon}
                        {text}
                      </li>
                    ))}
                  </motion.ul>
                  <motion.ol data-recap variants={RISE} aria-label="Your plan, from today to college" className="relative flex flex-col rounded-[22px] bg-white px-5 py-2 shadow-[0_0_0_1px_var(--border)]">
                    {planSteps(answers).map((st, n, all) => (
                      <li key={st.when} className="relative flex gap-4 py-3">
                        {/* the line from one step to the next */}
                        {n < all.length - 1 && <span aria-hidden className="absolute top-[30px] bottom-[-14px] left-[5px] w-[2px] rounded-full bg-track" />}
                        <span aria-hidden className={cn("relative mt-1.5 size-3 shrink-0 rounded-full", st.done ? "bg-cal-strong" : "bg-white shadow-[inset_0_0_0_2px_var(--input)]")} />
                        <div className="flex min-w-0 flex-1 items-baseline justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-body font-semibold text-ink">{st.title}</div>
                            <div className="text-label text-muted-foreground">{st.line}</div>
                          </div>
                          <div className="shrink-0 text-label font-medium text-ink-2 tabular-nums">{st.when}</div>
                        </div>
                      </li>
                    ))}
                  </motion.ol>
                  <motion.div variants={RISE} className="mt-2 flex flex-col gap-2">
                    <Button ref={cta} size="lg" onClick={() => (location.hash = "#home")}>
                      Show my colleges
                      <ArrowRight />
                    </Button>
                    <Button variant="ghost" size="lg" onClick={restart}>
                      Change answers
                    </Button>
                  </motion.div>
                </>
              )}
            </motion.section>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

/* ---------------- Home (PLAN 6) ---------------- */
const GROUPS: NavGroup[] = [
  { links: [{ href: "#home", label: "Home", icon: Home }] },
  {
    title: "Apply",
    links: [
      { href: "#colleges", label: "Colleges", icon: GraduationCap },
      { href: "#applications", label: "Applications", icon: Grid },
      { href: "#essays", label: "Essays", icon: File },
      { href: "#money", label: "Money", icon: Wallet },
    ],
  },
  {
    title: "Prepare",
    links: [
      { href: "#sat", label: "SAT", icon: Book },
      { href: "#profile", label: "Profile", icon: User },
    ],
  },
  { links: [{ href: "#cal", label: "Cal", icon: Chat }] },
];
const TABS: NavLink[] = [
  { href: "#home", label: "Home", icon: Home },
  { href: "#colleges", label: "Colleges", icon: GraduationCap },
  { href: "#applications", label: "Apply", icon: Grid },
  { href: "#sat", label: "SAT", icon: Book },
  { href: "#cal", label: "Cal", icon: Chat },
];

const SETUP = [
  ["Add grades", 3, true],
  ["Add test scores", 5, true],
  ["Add activities", 10, false],
  ["Add awards", 5, false],
  ["Build your list", 10, false],
] as const;

// sample data, counted from the preview's "today" (Monday, December 14): every countdown matches its date
// (the Why Brown essay, due Dec 23, is the Next step card, so the list leaves it out: no number shows twice)
const DEADLINES = [
  ["University of Rochester", "CSS Profile", "RD", "Dec 24", 10],
  ["Brown University", "Send SAT scores", "RD", "Dec 16", 2],
  ["Tufts University", "Recommendation letter", "ED II", "Jan 4", 21],
] as const;

function Avatar() {
  return <span className="grid size-9 place-items-center rounded-full bg-tile text-label font-semibold text-ink-2 shadow-[inset_0_0_0_1px_var(--border)]" aria-label="Priya, account">P</span>;
}

/* ---------- Home, Quiet bento (Dec 15) ----------
 * Same rules as the college page: one idea per tile, a number or a simple
 * true-scale chart first, few words, no stock icons. */
const WEEK_MIN = [
  { label: "T", value: 20 },
  { label: "W", value: 15 },
  { label: "T", value: 0 },
  { label: "F", value: 25 },
  { label: "S", value: 0 },
  { label: "S", value: 30 },
  { label: "M", value: 0 },
];

const SCORE_HISTORY = [
  { label: "Dec 1", value: 1305 },
  { label: "Dec 4", value: 1300 },
  { label: "Dec 7", value: 1320 },
  { label: "Dec 10", value: 1315 },
  { label: "Dec 13", value: 1335 },
  { label: "Today", value: 1345 },
];

function HomeScore() {
  const sections = [
    { label: "Reading and Writing", low: 650, high: 690, change: 10 },
    { label: "Math", low: 660, high: 690, change: 30 },
  ];
  return (
    <div className="flex flex-1 flex-col gap-5">
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <Big>1310–1380</Big>
          <div className="mt-1 text-[13px] text-muted-foreground">For your March test</div>
        </div>
        <span className="mb-1 shrink-0 text-sm font-medium text-ok-dark tabular-nums">
          ↑ 40<span className="font-normal text-muted-foreground"> since Dec 1</span>
        </span>
      </div>
      <Columns
        label="Practice test scores from 1305 on Dec 1 to 1345 today, goal 1450"
        data={SCORE_HISTORY}
        min={1200}
        max={1500}
        height={132}
        values="highlight"
        axis="ends"
        highlight={(i) => i === SCORE_HISTORY.length - 1}
        refLine={{ value: 1450, label: "Goal 1450" }}
      />
      <dl className="mt-auto flex flex-col divide-y border-t">
        {sections.map((x) => (
          <div key={x.label} className="flex items-center gap-3 py-3 last:pb-0">
            <dt className="min-w-0 flex-1 truncate text-sm text-ink-2">{x.label}</dt>
            <dd className="flex shrink-0 items-baseline gap-2 tabular-nums">
              <span className="text-sm font-medium text-ink">{x.low}–{x.high}</span>
              <span className="w-9 text-right text-[13px] font-medium text-ok-dark">↑ {x.change}</span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function HomeBento() {
  const words = 120, target = 250;
  const deadlines = [...DEADLINES].sort((a, b) => a[4] - b[4]);
  return (
    <div className="grid grid-cols-1 gap-3 pt-8 max-md:pt-5 sm:grid-flow-row-dense sm:grid-cols-2 lg:grid-cols-3">
      {/* Next step: the one dark tile, the one main action */}
      <section aria-label="Next step" className="flex min-w-0 flex-col gap-5 rounded-[20px] bg-ink p-6 text-white max-sm:p-5 sm:col-span-2">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-sm font-medium text-white/70">Next step</h2>
          <span className="text-[13px] text-white/60">Brown · Regular Decision</span>
        </div>
        <div className="text-[26px] font-medium leading-8 tracking-[-.025em] max-sm:text-[22px] max-sm:leading-7">Finish your Why Brown essay</div>
        <div className="grid grid-cols-2 gap-6 border-t border-white/15 pt-4 max-sm:gap-4">
          <div className="flex min-w-0 flex-col gap-2">
            <div className="flex items-baseline gap-1.5"><span className="text-[22px] font-medium tracking-[-.02em] tabular-nums">{words}</span><span className="text-[13px] text-white/60">of {target} words</span></div>
            <div role="img" aria-label={`${Math.round((words / target) * 100)}% written`} className="relative h-1.5 overflow-hidden rounded-full bg-white/15"><Grow to={(words / target) * 100} className="bg-white" /></div>
          </div>
          <div className="flex min-w-0 flex-col gap-0.5 border-l border-white/15 pl-6 max-sm:pl-4">
            <div className="flex items-baseline gap-1.5"><span className="text-[22px] font-medium tracking-[-.02em] tabular-nums">9</span><span className="text-[13px] text-white/60">days left</span></div>
            <span className="text-[13px] text-white/60">Due Wed, Dec 23</span>
          </div>
        </div>
        <div>
          <Button size="lg" className="bg-white text-ink shadow-none hover:bg-white/90 max-sm:w-full">
            Open essay
            <ArrowRight />
          </Button>
        </div>
      </section>

      {/* Score estimate: practice tests as columns, goal as a dashed line */}
      <Tile icon={TrendUp} title="Score estimate" className="lg:row-span-2">
        <HomeScore />
      </Tile>

      {/* Deadlines as rows: date, what, when */}
      <Tile icon={Calendar} title="Deadlines" className="sm:col-span-2">
        <ul className="-mt-1 flex flex-col divide-y">
          {deadlines.map(([college, what, round, date, days]) => {
            const soon = days <= 3;
            return (
              <li key={what} className="flex items-center gap-4 py-3 last:pb-0">
                <span className="w-16 shrink-0 text-[17px] font-medium tracking-[-.01em] tabular-nums text-ink">{date}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm text-ink">{what}</span>
                  <span className="block truncate text-[13px] text-muted-foreground">{college.replace(/^University of /, "").replace(/ University$/, "")} · {round}</span>
                </span>
                <span className={cn("flex shrink-0 items-center gap-1.5 text-[13px] tabular-nums", soon ? "font-medium text-bad-dark" : "text-muted-foreground")}>
                  {soon && <span aria-hidden="true" className="size-2 rounded-full bg-bad-dot" />}
                  In {days} days
                </span>
              </li>
            );
          })}
        </ul>
      </Tile>

      {/* SAT practice today, with the week as minute columns */}
      <Tile icon={Lightning} title="SAT today">
        <Big unit="questions · 15 min">12</Big>
        <div className="text-[13px] text-muted-foreground">Algebra and transitions</div>
        <div className="mt-auto flex flex-col gap-1">
          <Columns
            label="Minutes practised each day this week: 90 minutes on 4 of 7 days"
            data={WEEK_MIN}
            max={30}
            height={72}
            values="none"
            axis="all"
            tone={(i) => (i === WEEK_MIN.length - 1 ? "bg-track shadow-[inset_0_0_0_1.5px_var(--ink)]" : WEEK_MIN[i].value ? "bg-ink" : "bg-track")}
            highlight={(i) => i === WEEK_MIN.length - 1}
          />
          <div className="text-[13px] text-muted-foreground"><span className="font-medium text-ink tabular-nums">90 min</span> this week · 4 of 7 days</div>
        </div>
        <Button variant="secondary" className="w-full">Start today's set</Button>
      </Tile>

      {/* Profile strength */}
      <Tile icon={User} title="Profile strength">
        <div className="flex items-center gap-4">
          <CRing value={0.6} size={64} label title="Profile strength 60%" />
          <div className="flex flex-col gap-0.5">
            <span className="text-[17px] font-medium text-ink">3 of 5 parts</span>
            <span className="text-[13px] text-muted-foreground">Activities and awards left</span>
          </div>
        </div>
        <a href="#profile" className="mt-auto flex items-center justify-between gap-3 border-t pt-4 text-sm text-ink no-underline hover:text-ink-2">
          <span>Add 2 activities</span>
          <span className="flex items-center gap-1 text-[13px] text-muted-foreground">10 min <ChevronRight className="size-4" aria-hidden="true" /></span>
        </a>
      </Tile>
    </div>
  );
}

export function HomeScreen() {
  const [mode, setMode] = React.useState<"filled" | "new" | "loading">("filled");
  // Ask Cal's chat (a sample: Cal answers with a short canned line)
  const [chat, setChat] = React.useState<ChatMessage[]>([{ id: 0, from: "cal", text: "Hi Priya. Your Why Brown essay is next. Want to work on it together?" }]);
  const [typing, setTyping] = React.useState(false);
  const say = (text: string) => {
    setChat((m) => [...m, { id: m.length, from: "me", text }]);
    setTyping(true);
    window.setTimeout(() => {
      setTyping(false);
      setChat((m) => [...m, { id: m.length, from: "cal", text: "Good plan. Start with the one thing you'd miss most if you didn't go." }]);
    }, 1200);
  };
  // Only Home is built in this preview: other nav links say so instead of leaving.
  const notYet = (e: React.MouseEvent) => {
    const a = (e.target as HTMLElement).closest("a");
    const h = a?.getAttribute("href");
    if (h === "#colleges") {
      e.preventDefault();
      location.hash = "#college";
      return;
    }
    if (h && h !== "#home" && h !== "#kit" && h.startsWith("#")) {
      e.preventDefault();
      toast(`${a!.textContent?.trim() || "This page"} comes in Phase 1`);
    }
  };
  return (
    <div onClickCapture={notYet}>
    <PreviewBar>
      <Segmented
        label="Preview state"
        value={mode}
        onChange={setMode}
        options={[
          { value: "filled", label: "Sample" },
          { value: "new", label: "New student" },
          { value: "loading", label: "Loading" },
        ]}
      />
    </PreviewBar>
    <AppFrame
      logo={<CaliberLogo className="h-6" />}
      mark={<CaliberMark className="h-7" />}
      brand="Caliber"
      groups={GROUPS}
      tabs={TABS}
      current="#home"
      actions={
        <>
          <AskCal size="default" anchor="right" chat={{ messages: chat, typing, onSend: say }} />
          <Avatar />
        </>
      }
      footer={
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2.5 rounded-xl p-1.5 hover:bg-soft">
            <Avatar />
            <div className="min-w-0">
              <div className="truncate text-label font-semibold text-ink">Priya Sharma</div>
              <div className="text-xs">Free plan</div>
            </div>
          </div>
        </div>
      }
    >
      <PageHeader kicker="Monday, December 14" title="Good afternoon, Priya" lede={mode === "new" ? "Let's finish setting you up." : undefined} />

      {mode === "filled" ? <HomeBento /> : (
      <div className="grid grid-cols-[minmax(0,1fr)_320px] gap-5 pt-8 max-lg:grid-cols-1 max-md:gap-4 max-md:pt-5">
        <div className="flex flex-col gap-5 max-md:gap-4">
          {/* Next step: the one primary action of the page */}
          <Card className="gap-4 bg-ink p-6 text-white shadow-[var(--sh-md)] max-md:p-5">
            <div className="flex items-center gap-2.5">
              <span aria-hidden="true" className="grid size-7 place-items-center rounded-lg bg-white/10 text-white">
                {mode === "new" ? <Plus className="size-4" /> : <Pencil className="size-4" />}
              </span>
              <span className="flex-1 text-sm font-medium text-white/70">Next step</span>
            </div>
            {mode === "loading" ? (
              <Loading label="Loading your next step">
                <div className="h-7 w-2/3 rounded-lg bg-white/12" />
              </Loading>
            ) : (
              <div className="text-h3 font-semibold leading-8 tracking-[-.015em] max-md:text-title max-md:leading-7">{mode === "new" ? "Add your activities" : "Finish your Why Brown essay"}</div>
            )}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button size="lg" className="bg-white text-ink shadow-none hover:bg-white/90 max-sm:w-full">
                {mode === "new" ? "Add activities" : "Open essay"}
                <ArrowRight />
              </Button>
              {mode === "new" && (
                <span className="flex items-center gap-1.5 text-sm text-white/70">
                  <Clock className="size-4" aria-hidden="true" />
                  About 10 minutes
                </span>
              )}
            </div>
          </Card>

          {mode !== "loading" && mode === "new" && (
            <Card className="gap-4">
              <CardTitle icon={CheckCircle} title="Finish setting up" aside={<span className="text-label text-muted-foreground tabular-nums">2 of 5</span>} />
              <StepsBar done={2} total={5} />
              <div className="-mx-3 -mb-2 flex flex-col">
                {SETUP.map(([t, min, ok]) => (
                  <ListRow key={t} className="cursor-pointer">
                    <span className={cn("grid size-6 place-items-center rounded-full", ok ? "bg-ink text-white" : "shadow-[inset_0_0_0_1.5px_var(--input)]")}>{ok && <Check className="size-3.5" bold />}</span>
                    <span className={cn("flex-1 text-sm font-semibold", ok && "text-muted-foreground line-through decoration-1")}>{t}</span>
                    {!ok && <span className="text-label text-muted-foreground tabular-nums">{min} min</span>}
                    {!ok && <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />}
                  </ListRow>
                ))}
              </div>
            </Card>
          )}

          <Card className="gap-3">
            <CardTitle icon={Calendar} title="Deadlines" aside={<Button variant="link" size="sm">See all</Button>} />
            {mode === "loading" && (
              <Loading label="Loading deadlines">
                <div className="flex flex-col gap-4 py-1">
                  {[0, 1, 2].map((k) => (
                    <div key={k} className="flex items-center gap-3">
                      <Skeleton className="size-10 rounded-[10px]" />
                      <div className="flex flex-1 flex-col gap-2"><Skeleton className="h-3.5 w-1/2" /><Skeleton className="h-3 w-1/3" /></div>
                      <Skeleton className="h-4 w-14 rounded-full" />
                    </div>
                  ))}
                </div>
              </Loading>
            )}
            {mode === "new" && (
              <EmptyState className="py-6" icon={GraduationCap} title="No deadlines yet" line="Add colleges to your list and their deadlines show up here." action={<Button variant="secondary">Build your list</Button>} />
            )}
          </Card>

          <Card className="gap-4">
            <CardTitle icon={Lightning} title="SAT today" />
            {mode === "loading" ? (
              <Loading label="Loading today's set"><Skeleton className="h-14 w-full rounded-xl" /></Loading>
            ) : (
              <div className="flex items-center gap-3.5">
                <PlayButton label="Practise today's set" className="max-sm:size-12" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-body font-semibold">12 questions</div>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    {["Algebra", "Transitions"].map((t) => (
                      <span key={t} className="rounded-md bg-tile px-1.5 py-0.5 text-caption font-medium text-ink-2">{t}</span>
                    ))}
                    <span className="flex items-center gap-1 text-caption text-muted-foreground">
                      <Clock className="size-3.5" aria-hidden="true" />
                      15 min
                    </span>
                  </div>
                </div>
                <ConfirmButton variant="secondary" size="sm" label="Save for later" leadKind="bookmark" kind="bookmark" doneLabel="Saved" className="max-sm:hidden" />
              </div>
            )}
          </Card>
        </div>

        {/* Right rail (under the main column on phone) */}
        <aside aria-label="Your progress" className="flex flex-col gap-5 max-md:gap-4">
          <Card className="gap-3">
            <div className="flex items-center gap-3.5 border-b pb-4">
              <CRing value={mode === "new" ? 0.2 : 0.6} size={52} label title={`Profile strength ${mode === "new" ? 20 : 60}%`} />
              <div className="min-w-0">
                <h2 className="text-body font-semibold tracking-[-.01em]">Profile strength</h2>
                <p className="text-label text-muted-foreground">{mode === "new" ? "1 of 5 parts done" : "3 of 5 parts done"}</p>
              </div>
            </div>
            <a href="#profile" className="-mx-3 -mb-2 flex items-center gap-3 rounded-xl px-3 py-2.5 text-ink no-underline outline-2 -outline-offset-2 outline-transparent transition-colors duration-100 hover:bg-subtle focus-visible:outline-ring">
              <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-lg bg-tile text-ink-2">
                <Plus className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-medium text-muted-foreground">Top fix</span>
                <span className="block truncate text-sm font-semibold">Add 2 activities</span>
              </span>
              <span className="text-label text-muted-foreground tabular-nums">10 min</span>
              <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />
            </a>
          </Card>
        </aside>
      </div>
      )}
    </AppFrame>
    </div>
  );
}


/* ---------- College page (Quiet style, Dec 15) ----------
 * Bento of small visual tiles instead of rows of text (Daler: "visuals, not
 * lines of text"). Each tile shows one idea as a drawing first and a number
 * second: your fit as a ring and a band, net cost as a split bar, admit rate
 * as 100 dots, deadlines on a month track, class size as dots, majors as
 * bars, students as a share bar. Bars and dots ease in once when they scroll
 * into view (reduced motion: static). No stock icons. Sample figures.
 */
const EASE = [0.16, 1, 0.3, 1] as const;

function Tile({ title, icon: I, className, children }: { title: string; icon?: Icon; className?: string; children: React.ReactNode }) {
  return (
    <section aria-label={title} className={cn("flex min-w-0 flex-col gap-4 rounded-[20px] bg-white p-5 max-sm:p-4 shadow-[0_0_0_1px_var(--border)]", className)}>
      <h2 className="flex items-center gap-2 text-sm font-medium text-ink-2">
        {I && <I className="size-[18px] text-muted-foreground" aria-hidden="true" />}
        {title}
      </h2>
      {children}
    </section>
  );
}

function Big({ children, unit }: { children: React.ReactNode; unit?: string }) {
  return (
    <div className="flex items-baseline gap-1.5">
      <span className="text-[32px] font-medium leading-9 tracking-[-.035em] text-ink tabular-nums">{children}</span>
      {unit && <span className="text-label text-muted-foreground">{unit}</span>}
    </div>
  );
}

/* A bar that grows from the left once it is on screen. */
function Grow({ to, className, delay = 0 }: { to: number; className?: string; delay?: number }) {
  return (
    <motion.span
      className={cn("absolute inset-y-0 left-0 rounded-full", className)}
      initial={{ width: 0 }}
      whileInView={{ width: `${to}%` }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.9, delay, ease: EASE }}
    />
  );
}

/* A proper column chart: true-scale bars from a zero (or given) baseline,
 * one highlighted, an optional dashed reference line, labels under the axis.
 * Bars grow up once on scroll; static with reduced motion. */
function Columns({
  data,
  min = 0,
  max,
  height = 112,
  highlight,
  values = "highlight",
  refLine,
  fmt = (v: number) => String(v),
  label,
  axis = "all",
  tone,
}: {
  data: { label: string; value: number }[];
  min?: number;
  max: number;
  height?: number;
  highlight?: (i: number) => boolean;
  values?: "all" | "highlight" | "none";
  refLine?: { value: number; label: string };
  fmt?: (v: number) => string;
  label: string;
  axis?: "all" | "ends" | "none";
  tone?: (i: number) => string;
}) {
  const pct = (v: number) => Math.max(0, Math.min(1, (v - min) / (max - min))) * 100;
  const gap = data.length > 10 ? "gap-[3px]" : "gap-2";
  // room at the top for value labels, so bars keep their true scale below it
  const top = values === "none" ? 0 : 20;
  return (
    <figure aria-label={label} className="flex flex-col gap-2">
      <div className="relative" style={{ height }}>
        <div className="absolute inset-x-0 bottom-0" style={{ top }}>
          {refLine && (
            <div className="absolute inset-x-0 z-10 flex items-center" style={{ bottom: `${pct(refLine.value)}%` }} aria-hidden="true">
              <span className="h-px flex-1 border-t border-dashed border-ink/40" />
              <span className="w-14 pl-2 text-[11px] font-medium text-muted-foreground tabular-nums">{refLine.label}</span>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 h-px bg-border" aria-hidden="true" />
          <ol className={cn("relative flex h-full items-end", gap, refLine && "pr-14")}>
            {data.map((d, i) => {
              const on = highlight?.(i) ?? false;
              const show = values === "all" || (values === "highlight" && on);
              const h = pct(d.value);
              return (
                <li key={i} className="relative flex h-full min-w-0 flex-1 flex-col justify-end" aria-label={`${d.label}: ${fmt(d.value)}`}>
                  <motion.span
                    className={cn("relative block w-full rounded-t-[5px] rounded-b-[2px]", tone ? tone(i) : on ? "bg-ink" : "bg-input")}
                    style={{ height: h > 0 ? `${h}%` : 3, originY: 1 }}
                    initial={{ scaleY: 0 }}
                    whileInView={{ scaleY: 1 }}
                    viewport={{ once: true, margin: "-30px" }}
                    transition={{ delay: i * 0.04, duration: 0.7, ease: EASE }}
                  >
                    {show && (
                      <span className={cn("absolute inset-x-[-8px] bottom-full mb-1 text-center text-[12px] whitespace-nowrap tabular-nums", on ? "font-medium text-ink" : "text-muted-foreground")}>
                        {fmt(d.value)}
                      </span>
                    )}
                  </motion.span>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
      {axis !== "none" && (
        <div className={cn("flex text-[12px] text-muted-foreground tabular-nums", gap, refLine && "pr-14")} aria-hidden="true">
          {axis === "all" ? (
            data.map((d, i) => (
              <span key={i} className={cn("min-w-0 flex-1 truncate text-center", highlight?.(i) && "font-medium text-ink")}>
                {d.label}
              </span>
            ))
          ) : (
            <>
              <span className="flex-1">{data[0].label}</span>
              <span>{data[data.length - 1].label}</span>
            </>
          )}
        </div>
      )}
    </figure>
  );
}

function FitTile() {
  // Admitted students' SAT as a histogram (25-point bins): the middle 50% is
  // darker and your bin is ink.
  const you = 1480, low = 1420, high = 1540;
  const bins = Array.from({ length: 16 }, (_, i) => 1200 + i * 25);
  const share = (b: number) => Math.round(100 * Math.exp(-((b + 12.5 - 1480) ** 2) / (2 * 62 ** 2)));
  const data = bins.map((b) => ({ label: String(b), value: share(b) }));
  const mine = bins.findIndex((b) => you >= b && you < b + 25);
  return (
    <Tile title="Your fit" icon={Target}>
      <div className="flex items-center gap-4">
        <CRing value={0.71} size={56} label title="Fit 71%" />
        <div className="flex flex-col gap-0.5">
          <CategoryTag category="match" className="text-ink" />
          <span className="text-[13px] text-muted-foreground">Your 1480 is inside their middle 50%</span>
        </div>
      </div>
      <div className="mt-auto flex flex-col gap-1">
        <Columns
          label={`SAT scores of admitted students, middle 50% ${low} to ${high}; you ${you}`}
          data={data}
          max={100}
          height={84}
          values="none"
          axis="ends"
          highlight={(i) => i === mine}
          tone={(i) => (i === mine ? "bg-ink" : bins[i] >= low && bins[i] < high ? "bg-input" : "bg-track")}
        />
        <div className="text-center text-[12px] text-muted-foreground">Admitted students' SAT, <span className="font-medium text-ink">you 1480</span></div>
      </div>
    </Tile>
  );
}

function CostTile() {
  const sticker = 84200, aid = 68400, net = sticker - aid;
  const aidShare = (aid / sticker) * 100;
  // average net price a year by family income (sample)
  const byIncome = [
    { label: "<$30k", value: 3200 },
    { label: "$30–48k", value: 5100 },
    { label: "$48–75k", value: 9800 },
    { label: "$75–110k", value: 19400 },
    { label: "$110k+", value: 41600 },
  ];
  const k = (v: number) => `$${v >= 10000 ? Math.round(v / 1000) : (v / 1000).toFixed(1)}k`;
  return (
    <Tile title="What families pay" icon={Wallet} className="sm:col-span-2">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <Big unit="a year, on average">${net.toLocaleString("en-US")}</Big>
        <Badge variant="ok" className="text-ink-2">Full need met, internationals too</Badge>
      </div>
      <div className="flex flex-col gap-1.5">
        <div role="img" aria-label={`Full cost $${sticker.toLocaleString("en-US")}: aid covers $${aid.toLocaleString("en-US")}, families pay $${net.toLocaleString("en-US")}`} className="flex h-8 gap-[3px] overflow-hidden rounded-[8px] text-[12px] font-medium">
          <motion.span className="flex items-center overflow-hidden whitespace-nowrap bg-input px-2.5 text-ink" initial={{ width: 0 }} whileInView={{ width: `${aidShare}%` }} viewport={{ once: true }} transition={{ duration: 0.9, ease: EASE }}>
            Aid ${aid.toLocaleString("en-US")}
          </motion.span>
          <span className="flex flex-1 items-center justify-center whitespace-nowrap bg-ink px-1 text-white">You</span>
        </div>
        <div className="flex justify-between text-[12px] text-muted-foreground"><span>Full cost ${sticker.toLocaleString("en-US")}</span><span>You pay {Math.round(100 - aidShare)}%</span></div>
      </div>
      <div className="flex flex-col gap-3 border-t pt-4">
        <div className="text-sm text-ink-2">Net price by family income</div>
        <Columns label="Average net price a year by family income" data={byIncome} max={45000} height={112} values="all" fmt={k} highlight={(i) => i === 1} />
      </div>
    </Tile>
  );
}

function AdmitTile() {
  const years = [
    { label: "2020", value: 22 },
    { label: "2021", value: 20 },
    { label: "2022", value: 19 },
    { label: "2023", value: 18 },
    { label: "2024", value: 17 },
  ];
  return (
    <Tile title="Admit rate" icon={Funnel}>
      <Big unit="get in">1 in 6</Big>
      <div className="mt-auto">
        <Columns label="Admit rate by year, 2020 to 2024: 22, 20, 19, 18 and 17 percent" data={years} max={25} height={104} values="all" fmt={(v) => `${v}%`} highlight={(i) => i === years.length - 1} />
      </div>
    </Tile>
  );
}

function DeadlineTile() {
  // a month track from Sep 1 to Feb 28, with today marked
  const months = ["Sep", "Oct", "Nov", "Dec", "Jan", "Feb"];
  const pos = (m: number, d: number) => ((m + (d - 1) / 31) / months.length) * 100;
  const today = pos(3, 15);
  const groups = [
    { date: "Nov 1", at: pos(2, 1), what: "Early Decision, CSS Profile", note: "Passed", past: true },
    { date: "Jan 2", at: pos(4, 2), what: "Regular Decision", note: "In 18 days", past: false },
  ];
  return (
    <Tile icon={Calendar} title="Deadlines" className="sm:col-span-2">
      <div role="img" aria-label="Early Decision and CSS Profile were due Nov 1; Regular Decision is due Jan 2, 18 days from today" className="relative pt-6 pb-1">
        <div className="relative h-1 rounded-full bg-track">
          <Grow to={today} className="bg-input" />
          {groups.map((g) => (
            <span key={g.date} className={cn("absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-[3px] ring-white", g.past ? "bg-input" : "bg-ink")} style={{ left: `${g.at}%` }} />
          ))}
          <motion.span
            className="absolute -top-5 flex -translate-x-1/2 flex-col items-center"
            style={{ left: `${today}%` }}
            initial={{ opacity: 0, y: -4 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.7, duration: 0.4, ease: EASE }}
          >
            <span className="text-[11px] font-medium leading-3 text-ink">Today</span>
            <span className="mt-1 h-3.5 w-px bg-ink" />
          </motion.span>
        </div>
        <div className="mt-2.5 grid grid-cols-6 text-[13px] text-muted-foreground">
          {months.map((m) => <span key={m}>{m}</span>)}
        </div>
      </div>
      <ul className="flex flex-col divide-y border-t">
        {groups.map((g) => (
          <li key={g.date} className="flex items-center gap-4 py-3 last:pb-0">
            <span className={cn("w-16 shrink-0 text-[17px] font-medium tracking-[-.01em] tabular-nums", g.past ? "text-muted-foreground" : "text-ink")}>{g.date}</span>
            <span className={cn("min-w-0 flex-1 text-sm", g.past ? "text-muted-foreground line-through decoration-ink-2 decoration-[1.5px]" : "text-ink")}>{g.what}</span>
            <span className={cn("shrink-0 text-[13px] tabular-nums", g.past ? "text-muted-foreground" : "font-medium text-ink")}>{g.note}</span>
          </li>
        ))}
      </ul>
    </Tile>
  );
}

/* What an application needs. A filled dot means required, a ring means optional:
   one shape to read, no icons. */
function ApplyTile() {
  const needs: { label: string; value: string; sub: string; required: boolean }[] = [
    { label: "SAT or ACT", value: "Optional", sub: "Send if it helps", required: false },
    { label: "Essays", value: "2", sub: "250 words each", required: true },
    { label: "Interview", value: "Optional", sub: "Online, 30 min", required: false },
    { label: "Fee", value: "$75", sub: "Waiver available", required: true },
  ];
  return (
    <Tile icon={Clipboard} title="What they ask for" className="sm:col-span-2 lg:col-span-3">
      <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-[14px] bg-border shadow-[0_0_0_1px_var(--border)] lg:grid-cols-4">
        {needs.map((n, i) => (
          <motion.li
            key={n.label}
            className="flex flex-col gap-1 bg-white p-4"
            initial={{ opacity: 0, y: 6 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.07, duration: 0.5, ease: EASE }}
          >
            <span className="flex items-center gap-2 text-sm text-ink-2">
              <span aria-hidden="true" className={cn("size-2 rounded-full", n.required ? "bg-ink" : "shadow-[inset_0_0_0_1.5px_var(--muted-foreground)]")} />
              {n.label}
            </span>
            <span className={cn("text-[22px] font-medium tracking-[-.02em]", n.required ? "text-ink" : "text-ink-2")}>{n.value}</span>
            <span className="text-[13px] text-muted-foreground">{n.sub}</span>
          </motion.li>
        ))}
      </ul>
      <div className="flex gap-4 text-[13px] text-muted-foreground">
        <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-ink" />Required</span>
        <span className="flex items-center gap-1.5"><span className="size-2 rounded-full shadow-[inset_0_0_0_1.5px_var(--muted-foreground)]" />Optional</span>
      </div>
    </Tile>
  );
}

function ClassTile() {
  return (
    <Tile icon={Chalkboard} title="Class size">
      <Big unit="students per teacher">6:1</Big>
      <div aria-hidden="true" className="mt-auto flex items-end gap-1.5">
        <span className="h-10 w-3 rounded-full bg-ink" />
        <span className="mx-1.5 h-10 w-px bg-border" />
        {Array.from({ length: 6 }, (_, n) => (
          <motion.span
            key={n}
            className="h-6 w-3 rounded-full bg-input"
            style={{ originY: 1 }}
            initial={{ scaleY: 0.3, opacity: 0 }}
            whileInView={{ scaleY: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 + n * 0.06, duration: 0.5, ease: EASE }}
          />
        ))}
      </div>
      <div className="text-[13px] text-muted-foreground">Open curriculum: you pick your own classes</div>
    </Tile>
  );
}

function MajorsTile() {
  // one bar for all students, each major sized to its true share
  const majors: [string, number, string][] = [["Economics", 18, "bg-ink"], ["Computer Science", 14, "bg-muted-foreground"], ["Biology", 11, "bg-input"]];
  const other = 100 - majors.reduce((s, [, p]) => s + p, 0);
  return (
    <Tile icon={Book} title="Popular majors">
      <div role="img" aria-label={majors.map(([m, p]) => `${m} ${p}%`).join(", ") + `, other majors ${other}%`} className="flex h-3 gap-[2px] overflow-hidden rounded-full">
        {majors.map(([m, p, c], n) => (
          <motion.span
            key={m}
            className={cn("h-full", c)}
            initial={{ width: 0 }}
            whileInView={{ width: `${p}%` }}
            viewport={{ once: true }}
            transition={{ delay: n * 0.12, duration: 0.7, ease: EASE }}
          />
        ))}
        <span className="h-full flex-1 bg-track" />
      </div>
      <ul className="flex flex-col gap-2.5">
        {majors.map(([m, p, c]) => (
          <li key={m} className="flex items-center gap-2 text-sm">
            <span className={cn("size-2 rounded-full", c)} />
            <span className="flex-1 text-ink">{m}</span>
            <span className="tabular-nums text-muted-foreground">{p}%</span>
          </li>
        ))}
        <li className="flex items-center gap-2 text-sm">
          <span className="size-2 rounded-full bg-track shadow-[inset_0_0_0_1px_var(--input)]" />
          <span className="flex-1 text-muted-foreground">Other majors</span>
          <span className="tabular-nums text-muted-foreground">{other}%</span>
        </li>
      </ul>
    </Tile>
  );
}

function StudentsTile() {
  return (
    <Tile icon={Globe} title="Students">
      <Big unit="undergraduates">6,800</Big>
      <div className="mt-auto flex flex-col gap-2">
        <div role="img" aria-label="12% international" className="relative h-3 overflow-hidden rounded-full bg-track"><Grow to={12} className="bg-ink" /></div>
        <div className="flex justify-between text-[13px] text-muted-foreground"><span><span className="font-medium text-ink">12%</span> international</span><span>City campus</span></div>
      </div>
    </Tile>
  );
}

export function CollegeScreen() {
  const [saved, setSaved] = React.useState(false);
  const notYet = (e: React.MouseEvent) => {
    const a = (e.target as HTMLElement).closest("a");
    const h = a?.getAttribute("href");
    if (h && h !== "#home" && h !== "#kit" && h !== "#college" && h.startsWith("#")) {
      e.preventDefault();
      toast(`${a!.textContent?.trim() || "This page"} comes in Phase 1`);
    }
  };
  return (
    <div onClickCapture={notYet}>
      <PreviewBar />
      <AppFrame
        logo={<CaliberLogo className="h-6" />}
        mark={<CaliberMark className="h-7" />}
        brand="Caliber"
        groups={GROUPS}
        tabs={TABS}
        current="#colleges"
        actions={<Avatar />}
      >
        <div className="pt-6 max-md:pt-4">
          <a href="#colleges" className="inline-flex items-center gap-1 text-label text-muted-foreground no-underline hover:text-ink">
            <ArrowLeft className="size-4" />
            Colleges
          </a>
        </div>
        <div className="pt-4 pb-6">
          <CollegeHeader
            name="Halden University"
            meta="Private · Northeast US · 6,800 students"
            aside={
              <Button variant={saved ? "ghost" : "secondary"} size="sm" onClick={() => { setSaved((v) => !v); toast(saved ? "Removed from your list" : "Added to your list"); }}>
                {saved ? <Check /> : <Plus />}
                <span className="max-sm:hidden">{saved ? "On your list" : "Add to list"}</span>
              </Button>
            }
          />
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-flow-row-dense sm:grid-cols-2 lg:grid-cols-3">
          <FitTile />
          <CostTile />
          <AdmitTile />
          <DeadlineTile />
          <ApplyTile />
          <ClassTile />
          <MajorsTile />
          <StudentsTile />
        </div>
        <p className="pt-4 pb-14 text-xs text-muted-foreground">Sample figures. Real pages name each source and the date it was checked.</p>
      </AppFrame>
    </div>
  );
}
