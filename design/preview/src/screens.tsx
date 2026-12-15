import * as React from "react";
import { AnimatePresence, motion, type Variants } from "motion/react";
import { ArrowLeft, ArrowRight, Book, Calendar, Chat, Check, CheckCircle, ChevronRight, Clock, File, Globe, GraduationCap, Grid, Home, Mail, MailOpen, User, Wallet } from "../../components/icons";
import { BR, IN, NG, UZ, VN } from "country-flag-icons/react/3x2";
import { Button } from "../../components/button";
import { ConfirmButton, PlayButton } from "../../components/confirm-button";
import { Card, FieldError, Input, Kbd, Label, ListRow, Overline, Progress, Segmented } from "../../components/controls";
import { Spinner } from "../../components/c-ring";
import { CRing } from "../../components/c-ring";
import { Cal, CalHero } from "../../components/cal";
import { CalStage, useCalStage, type CalReact } from "../../components/cal-stage";
import { CalPeek } from "../../components/cal-peek";
import { AskCal, QuickReplies, type ChatMessage } from "../../components/cal-chat";
import { CaliberLogo, CaliberMark } from "../../components/logo";
import { AppFrame, PageHeader, type NavGroup, type NavLink } from "../../components/layout";
import { EmptyState, Loading, Skeleton, toast } from "../../components/feedback";
import { DateTile, DueIn, FocusStat, ScoreRange, StepsBar } from "../../components/data";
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
        <Card className="relative gap-0 rounded-[28px] p-8 shadow-[0_0_0_1px_var(--border),var(--sh-md)] max-sm:p-6">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={step} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0, transition: { duration: 0.24, ease: EO } }} exit={{ opacity: 0, x: -16, transition: { duration: 0.15 } }}>
              {step === "start" ? (
                <>
                  <CaliberLogo className="h-7" />
                  <h1 className="mt-8 text-[28px] font-extrabold leading-9 tracking-[-.025em]">Sign in to Caliber</h1>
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
                  <h1 className="mt-4 text-[28px] font-extrabold leading-9 tracking-[-.025em]">Check your inbox</h1>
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
  options?: string[];
  layout?: "tiles"; // a row of tiles in place of the list
  meta?: Record<string, Opt>; // an icon or flag, and one line, per answer
  typed?: { label: string; placeholder: string; prefill?: string };
  picker?: { min: number; max: number; step: number; start: number }; // tap-a-bar score picker
  when?: (a: Record<string, string>) => boolean; // asked only when this is true
  segment?: string; // shares this question's segment of the progress bar
  beat: (answer: string) => Beat;
};

/* Real flag pictures (country-flag-icons, MIT): emoji flags don't draw on Windows. */
const flag = (F: React.ComponentType<React.SVGProps<SVGSVGElement>>) => <F aria-hidden className="h-[18px] w-[27px] rounded-[3px] shadow-[0_0_0_1px_rgba(11,27,43,.12)]" />;
const OPT_ICON = "grid size-8 place-items-center rounded-[10px] bg-muted text-ink-2 [&>svg]:size-[18px]";

// the preview's "today" is Monday, December 14, 2026 (school year 2026 to 2027)
const APPLY_YEAR: Record<string, number> = { "Grade 9": 2029, "Grade 10": 2028, "Grade 11": 2027, "Grade 12": 2026, "Gap year": 2026 };
const applyLine = (g?: string) =>
  !g || !(g in APPLY_YEAR) ? "Pick one and I'll show when you'd apply." : APPLY_YEAR[g] === 2026 ? `You're applying now, to start in fall ${APPLY_YEAR[g]! + 1}.` : `You'd apply in fall ${APPLY_YEAR[g]}.`;

const QUESTIONS: Q[] = [
  { key: "name", ask: () => "Hi, I'm Cal. What should I call you?", hint: "I'll help you find and get into US colleges.", typed: { label: "Your first name", placeholder: "First name", prefill: "Priya" }, beat: () => ({ kind: "bow" }) },
  { key: "grade", ask: (a) => `Nice to meet you, ${a.name}. What grade are you in?`, options: ["Grade 9", "Grade 10", "Grade 11", "Grade 12", "Gap year"], layout: "tiles", beat: () => ({ kind: "peek" }) },
  {
    key: "country",
    ask: () => "Where do you live?",
    hint: "I'll only show aid that's open to students from your country.",
    options: ["India", "Nigeria", "Vietnam", "Brazil", "Uzbekistan", "Somewhere else"],
    meta: { India: { icon: flag(IN) }, Nigeria: { icon: flag(NG) }, Vietnam: { icon: flag(VN) }, Brazil: { icon: flag(BR) }, Uzbekistan: { icon: flag(UZ) }, "Somewhere else": { icon: <span className={OPT_ICON}><Globe /></span>, line: "You'll choose it from the full list" } },
    beat: () => ({ kind: "roll", face: "nod" }),
  },
  {
    key: "sat",
    ask: () => "Have you taken the SAT?",
    options: ["Yes", "It's booked", "Not yet"],
    meta: {
      Yes: { icon: <span className={OPT_ICON}><CheckCircle /></span>, line: "I have a score" },
      "It's booked": { icon: <span className={OPT_ICON}><Calendar /></span>, line: "I have a test date" },
      "Not yet": { icon: <span className={OPT_ICON}><Clock /></span>, line: "We'll pick a date that fits your plan" },
    },
    beat: (a) => ({ kind: "leap", face: a === "Yes" ? "excited" : a === "Not yet" ? "lean" : "nod" }),
  },
  { key: "score", ask: () => "Nice. What did you score?", hint: "Your best total. You can change it later.", picker: { min: 800, max: 1600, step: 50, start: 1200 }, when: (a) => a.sat === "Yes", segment: "sat", beat: () => ({ kind: "peek" }) },
  { key: "major", ask: () => "What do you want to study?", options: ["Computer science", "Business", "Biology", "Economics", "Not sure yet"], beat: () => ({ kind: "load" }) },
];
const activeQuestions = (a: Record<string, string>) => QUESTIONS.filter((q) => !q.when || q.when(a));
const SEGMENTS = QUESTIONS.filter((q) => !q.segment).map((q) => q.key);

// the summary: the answers as small chips, then a simple timeline from today to college
const given = (a: Record<string, string>, k: string) => (a[k] && a[k] !== "Skip for now" ? a[k] : undefined);
function recapChips(a: Record<string, string>): [string, React.ReactNode, string][] {
  const country = given(a, "country");
  const sat = given(a, "sat");
  const out: [string, React.ReactNode, string][] = [];
  if (given(a, "grade")) out.push(["grade", <GraduationCap key="i" />, given(a, "grade")!]);
  if (country) out.push(["country", QUESTIONS[2]!.meta?.[country]?.icon ?? <Globe key="i" />, country === "Somewhere else" ? "Country to add" : country]);
  if (sat) out.push(["sat", <Book key="i" />, sat === "Yes" && given(a, "score") ? `SAT ${a.score}` : sat === "Yes" ? "SAT taken" : sat === "It's booked" ? "SAT booked" : "No SAT yet"]);
  if (given(a, "major")) out.push(["major", <File key="i" />, given(a, "major")!]);
  return out;
}
function planSteps(a: Record<string, string>) {
  const year = APPLY_YEAR[given(a, "grade") ?? ""] ?? 2027;
  const now = year === 2026;
  const sat = given(a, "sat");
  return [
    { when: "Today", title: "Build your list", line: "Colleges that fit your answers", done: true },
    sat === "Yes"
      ? { when: "Done", title: given(a, "score") ? `SAT ${a.score}` : "SAT taken", line: "Your score is in your profile", done: true }
      : sat === "It's booked"
        ? { when: "Booked", title: "Take the SAT", line: "I'll plan your practice up to test day", done: false }
        : { when: now ? "Jan" : `By Oct ${year}`, title: "Take the SAT", line: "We'll pick a test date together", done: false },
    { when: now ? "By early Jan" : `Fall ${year}`, title: now ? "Send your applications" : "Apply", line: now ? "Most deadlines fall in early January" : "Early deadlines are usually Nov 1", done: false },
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
      "hover:-translate-y-px hover:shadow-[0_0_0_1px_rgba(11,27,43,.22),0_6px_16px_-10px_rgba(11,27,43,.3)] focus-visible:shadow-[0_0_0_2px_var(--ink),0_0_0_5px_rgba(11,27,43,.08)]",
      on && "shadow-[0_0_0_2px_var(--cal-strong)] hover:translate-y-0 hover:shadow-[0_0_0_2px_var(--cal-strong)]",
    );

  if (layout === "tiles")
    // grade as a row of tiles, with one line under it that says what the answer means
    return (
      <div className="flex flex-col gap-3">
        <div role="radiogroup" aria-label={name} className="grid grid-cols-5 gap-2 max-[359px]:grid-cols-3">
          {options.map((o) => {
            const on = picked === o;
            const [a, b] = o.startsWith("Grade ") ? ["Grade", o.slice(6)] : o.split(" ");
            return (
              <motion.button key={o} variants={RISE} type="button" role="radio" aria-checked={on} aria-label={o} data-choice={o} whileTap={{ scale: 0.97 }} {...hand(o)} className={cn("flex h-[88px] flex-col items-center justify-center gap-0.5 rounded-[18px] bg-white text-ink max-sm:h-20", ring(on))}>
                <span className="text-label font-medium text-muted-foreground">{a}</span>
                <span className="text-[26px] leading-8 font-semibold tracking-[-.02em] tabular-nums max-sm:text-[22px] max-sm:leading-7">{b === "year" ? "Gap" : b}</span>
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
function ScorePicker({ min, max, step, start, onDone, onLook }: { min: number; max: number; step: number; start: number; onDone: (v: number) => void; onLook?: (el: Element | null) => void }) {
  const [v, setV] = React.useState(start);
  const bars = Math.round((max - min) / step) + 1;
  const at = (x: number, el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    const k = Math.max(0, Math.min(bars - 1, Math.floor(((x - r.left) / r.width) * bars)));
    setV(min + k * step);
  };
  const key = (e: React.KeyboardEvent) => {
    const d = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: 2 * step, PageDown: -2 * step }[e.key];
    if (d) setV((x) => Math.max(min, Math.min(max, x + d)));
    else if (e.key === "Home") setV(min);
    else if (e.key === "End") setV(max);
    else if (e.key === "Enter") onDone(v);
    else return;
    e.preventDefault();
  };
  return (
    <div className="flex flex-col gap-5">
      <motion.div variants={RISE} className="flex items-baseline gap-2 max-lg:justify-center">
        <span className="text-[44px] leading-[48px] font-semibold tracking-[-.03em] text-ink tabular-nums">{v}</span>
        <span className="text-body text-muted-foreground">of {max}</span>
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
            const score = min + n * step;
            return (
              <motion.span
                key={n}
                aria-hidden
                className={cn("flex-1 rounded-[5px]", score <= v ? "bg-cal-strong" : "bg-track")}
                initial={false}
                animate={{ height: `${28 + (n / (bars - 1)) * 72}%`, opacity: score === v ? 1 : score < v ? 0.75 : 1 }}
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
      <motion.h1 variants={RISE} ref={refEl} tabIndex={-1} className="max-w-[22ch] text-h2 font-extrabold tracking-[-0.02em] text-balance text-ink outline-none sm:text-[30px] sm:leading-[38px] lg:text-[34px] lg:leading-[42px]">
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
  const [small, setSmall] = React.useState(false);
  const heading = React.useRef<HTMLHeadingElement>(null);
  const cal = useCalStage(small ? 64 : 76); // smaller than before (was 96): the question leads, Cal helps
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

  const go = (to: Step, d: number) => {
    setDir(d);
    setPicked(undefined);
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
    const pickEl = q.options && !skip ? document.querySelector(`[data-choice="${CSS.escape(text)}"]`) : null;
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
              {q?.options && (
                <>
                  <ChoiceList name={q.ask(answers)} options={q.options} meta={q.meta} layout={q.layout} picked={picked ?? answers[q.key]} onPick={answer} onLook={look} />
                  {!q.meta && !q.layout && (
                    <motion.p variants={RISE} className="mt-1 text-caption text-muted-foreground max-sm:hidden">
                      Tip: press <Kbd>A</Kbd> to <Kbd>{String.fromCharCode(64 + q.options.length)}</Kbd> to answer.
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
                  <motion.ul variants={RISE} aria-label="Your answers" className="flex flex-wrap gap-2 max-lg:justify-center">
                    {recapChips(answers).map(([k, icon, text]) => (
                      <li key={k} className="inline-flex h-8 items-center gap-2 rounded-full bg-white px-3 text-label font-medium text-ink shadow-[inset_0_0_0_1px_var(--input)] [&_svg]:h-3 [&_svg]:w-[18px]">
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
  return <span className="grid size-9 place-items-center rounded-full bg-tile text-label font-bold text-ink-2 shadow-[inset_0_0_0_1px_var(--border)]" aria-label="Priya, account">P</span>;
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
      <PageHeader kicker="Monday, December 14" title="Good afternoon, Priya" lede={mode === "new" ? "Let's finish setting you up." : "One thing matters most today."} />

      <div className="grid grid-cols-[minmax(0,1fr)_300px] gap-6 pt-8 max-lg:grid-cols-1 max-md:pt-6">
        <div className="flex flex-col gap-5">
          {/* Next step: the one primary action of the page */}
          <Card className="gap-4 bg-ink p-6 text-white shadow-[var(--sh-md)] max-md:p-5">
            <div className="text-sm font-medium text-white/70">Next step</div>
            {mode === "loading" ? (
              <Loading label="Loading your next step">
                <div className="h-7 w-2/3 rounded-lg bg-white/12" />
              </Loading>
            ) : (
              <div className="text-h3 font-semibold leading-8 tracking-[-.015em]">{mode === "new" ? "Add your activities" : "Finish your Why Brown essay"}</div>
            )}
            {mode === "filled" && (
              <div className="grid grid-cols-2 gap-6 border-t border-white/12 pt-4 max-sm:gap-4">
                <FocusStat dark label="Words" value="120" unit="/ 250" progress={120 / 250} />
                <FocusStat dark label="Due" value="9" unit="days left" line="Wednesday, Dec 23" className="border-l border-white/12 pl-6 max-sm:pl-4" />
              </div>
            )}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button size="lg" className="bg-white text-ink shadow-none hover:bg-white/90">
                {mode === "new" ? "Add activities" : "Open essay"}
                <ArrowRight />
              </Button>
              {mode === "new" && <span className="text-sm text-white/70">About 10 minutes</span>}
            </div>
          </Card>

          {mode !== "loading" && mode === "new" && (
            <Card>
              <div className="flex flex-col gap-3">
                <h2 className="text-lg font-semibold tracking-[-.01em]">Finish setting up</h2>
                <StepsBar done={2} total={5} line="2 of 5 done" />
              </div>
              <div className="-mx-2 -my-2 flex flex-col">
                {SETUP.map(([t, , ok]) => (
                  <ListRow key={t} className="cursor-pointer">
                    <span className={cn("grid size-6 place-items-center rounded-full", ok ? "bg-ink text-white" : "shadow-[inset_0_0_0_1.5px_var(--input)]")}>{ok && <Check className="size-3.5" bold />}</span>
                    <span className={cn("flex-1 text-sm font-semibold", ok && "text-muted-foreground line-through decoration-1")}>{t}</span>
                    {!ok && <ChevronRight className="size-4 text-muted-foreground" aria-hidden="true" />}
                  </ListRow>
                ))}
              </div>
            </Card>
          )}

          <Card>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold tracking-[-.01em]">Deadlines</h2>
              <Button variant="link" size="sm">See all</Button>
            </div>
            {mode === "loading" && (
              <Loading label="Loading deadlines">
                <div className="flex flex-col gap-4">
                  {[0, 1, 2].map((k) => (
                    <div key={k} className="flex items-center gap-3">
                      <Skeleton className="size-10 rounded-[10px]" />
                      <div className="flex flex-1 flex-col gap-2"><Skeleton className="h-3.5 w-1/2" /><Skeleton className="h-3 w-1/3" /></div>
                      <Skeleton className="h-6 w-20 rounded-full" />
                    </div>
                  ))}
                </div>
              </Loading>
            )}
            {mode === "new" && (
              <EmptyState className="py-6" icon={GraduationCap} title="No deadlines yet" line="Add colleges to your list and their deadlines show up here." action={<Button variant="secondary">Build your list</Button>} />
            )}
            {mode === "filled" && (
              <div className="-mx-2 -my-2 flex flex-col">
                {[...DEADLINES].sort((a, b) => a[4] - b[4]).map(([college, what, round, date, days]) => (
                  <ListRow key={what} className="cursor-pointer">
                    <DateTile date={date} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium leading-5 text-ink">{what}</div>
                      <div className="truncate text-label text-muted-foreground">
                        {college.replace(/^University of /, "").replace(/ University$/, "")} · {round}
                      </div>
                    </div>
                    <DueIn days={days} date={date} />
                  </ListRow>
                ))}
              </div>
            )}
          </Card>

          <Card className="gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold tracking-[-.01em]">SAT today</h2>
            </div>
            {mode === "loading" ? (
              <Loading label="Loading today's set"><Skeleton className="h-14 w-full rounded-xl" /></Loading>
            ) : (
              <div className="flex items-center gap-4">
                <PlayButton label="Practise today's set" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-body font-semibold">12 questions</div>
                  <div className="text-label text-muted-foreground">Algebra and Transitions · about 15 min</div>
                </div>
                <ConfirmButton variant="secondary" size="sm" label="Save for later" leadKind="bookmark" kind="bookmark" doneLabel="Saved" className="max-sm:hidden" />
              </div>
            )}
            {mode === "filled" && <ScoreRange low={1310} high={1380} />}
          </Card>
        </div>

        {/* Right rail */}
        <aside aria-label="Shortcuts" className="flex flex-col gap-5">
          <Card className="gap-3">
            <div className="flex items-center gap-3">
              <CRing value={0.6} size={56} label title="Profile strength 60%" />
              <div>
                <h2 className="text-base font-semibold">Profile strength</h2>
                <p className="text-label text-muted-foreground">Top fix: add 2 activities</p>
              </div>
            </div>
            <Button variant="soft" size="sm" className="self-start">
              Improve profile
            </Button>
          </Card>
        </aside>
      </div>
    </AppFrame>
    </div>
  );
}
