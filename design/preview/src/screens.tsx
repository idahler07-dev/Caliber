import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpenText,
  Check,
  FileText,
  GraduationCap,
  House,
  LayoutGrid,
  Mail,
  MessageCircleMore,
  Sparkles,
  Target,
  UserRound,
  Wallet,
} from "lucide-react";
import { Button } from "../../components/button";
import { ConfirmButton, PlayButton } from "../../components/confirm-button";
import { Card, FieldError, Input, Label, ListRow, Overline, Progress, Segmented } from "../../components/controls";
import { Spinner } from "../../components/c-ring";
import { CRing } from "../../components/c-ring";
import { Cal, CalHero } from "../../components/cal";
import { AskCalButton, QuickReplies } from "../../components/cal-chat";
import { CaliberLogo, CaliberMark } from "../../components/logo";
import { AppFrame, PageHeader, type NavGroup, type NavLink } from "../../components/layout";
import { EmptyState, Loading, Skeleton, toast } from "../../components/feedback";
import { CollegeLogo, DeadlinePill } from "../../components/data";
import { CodeInput, type CodeState } from "../../components/code-input";
import { cn } from "@/lib/utils";

const EO = [0.16, 1, 0.3, 1] as const;

function BackToKit() {
  return (
    <a
      href="#kit"
      className="fixed bottom-4 left-4 z-40 flex h-9 items-center gap-1.5 rounded-full bg-ink px-3.5 text-[13px] font-semibold text-white no-underline shadow-[var(--sh-md)] outline-2 outline-offset-2 outline-transparent focus-visible:outline-ring max-md:top-[68px] max-md:right-3 max-md:bottom-auto max-md:left-auto"
    >
      <ArrowLeft className="size-3.5" />
      Kit
    </a>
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

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!valid) return;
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
    <div className="dots grid min-h-dvh place-items-center px-4 py-10">
      <BackToKit />
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EO }} className="w-full max-w-[420px]">
        <Card className="gap-0 rounded-[28px] p-8 shadow-[0_0_0_1px_var(--border),var(--sh-md)] max-sm:p-6">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={step} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0, transition: { duration: 0.24, ease: EO } }} exit={{ opacity: 0, x: -16, transition: { duration: 0.15 } }}>
              {step === "start" ? (
                <>
                  <CaliberLogo className="h-7" />
                  <h1 className="mt-8 text-[28px] font-extrabold leading-9 tracking-[-.025em]">Sign in to Caliber</h1>
                  <p className="mt-1.5 text-[15px] leading-6 text-ink-2">New to Caliber? An account is created when you sign in.</p>
                  <Button variant="secondary" size="lg" className="mt-7 w-full" onClick={() => toast("Google's sign-in window opens here")}>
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
                        onChange={(e) => setEmail(e.target.value)}
                        onBlur={() => email && setTouched(true)}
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
                  <Button variant="ghost" size="sm" className="-ml-2" onClick={() => setStep("start")}>
                    <ArrowLeft />
                    Back
                  </Button>
                  <div className="mt-6 grid size-12 place-items-center rounded-[14px] bg-cal-bg text-cal-text shadow-[inset_0_0_0_1px_var(--cal-line)]">
                    <Mail className="size-[22px]" aria-hidden="true" />
                  </div>
                  <h1 className="mt-5 text-[28px] font-extrabold leading-9 tracking-[-.025em]">Check your inbox</h1>
                  <p className="mt-1.5 text-[15px] leading-6 text-ink-2">
                    Enter the 6-digit code sent to <b className="font-semibold text-ink [overflow-wrap:anywhere]">{email}</b>. The code expires in 10 minutes.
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
                    <p id="si-code-msg" role="status" className={cn("mt-3 flex min-h-5 items-center gap-1.5 text-[13px] leading-5", state === "error" ? "font-medium text-bad" : state === "success" ? "font-medium text-ok-dark" : "text-muted-foreground")}>
                      {state === "checking" && <><Spinner className="size-3.5" />Verifying…</>}
                      {state === "error" && "Incorrect code. Try again or request a new one."}
                      {state === "success" && <><Check className="size-3.5" strokeWidth={3} />You're signed in.</>}
                      {state === "idle" && "Type or paste the code."}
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
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t pt-4 text-[13px]">
                    <span className="text-muted-foreground">Didn't receive it?</span>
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
            By continuing, you agree to Caliber's{" "}
            <a href="#sign-in" className="font-medium text-ink-2 underline decoration-ink/25 underline-offset-2 hover:decoration-current">Terms of Service</a> and{" "}
            <a href="#sign-in" className="font-medium text-ink-2 underline decoration-ink/25 underline-offset-2 hover:decoration-current">Privacy Policy</a>. Caliber is for students 13 and older.
          </p>
        </Card>
        <p className="mt-4 text-center text-xs text-muted-foreground">Preview: the code 123456 signs you in; any other code shows the error.</p>
      </motion.div>
    </div>
  );
}

/* ---------------- Onboarding chat (PLAN 5.2) ---------------- */
type Q = { key: string; ask: (a: Record<string, string>) => string; options?: string[]; typed?: { label: string; placeholder: string; prefill?: string } };
const QUESTIONS: Q[] = [
  { key: "name", ask: () => "Hi, I'm Cal. I'll help you get into a US college. First, what should I call you?", typed: { label: "Your name", placeholder: "First name", prefill: "Priya" } },
  { key: "grade", ask: (a) => `Nice to meet you, ${a.name}. What grade are you in?`, options: ["Grade 9", "Grade 10", "Grade 11", "Grade 12", "Gap year"] },
  { key: "country", ask: () => "Where do you live?", options: ["India", "Uzbekistan", "Nigeria", "Vietnam", "Brazil", "Somewhere else"] },
  { key: "sat", ask: (a) => `Good to know. I'll show aid that's open to students from ${a.country}. Have you taken the SAT?`, options: ["Yes", "It's booked", "Not yet"] },
  { key: "major", ask: () => "What do you want to study?", options: ["Computer science", "Business", "Biology", "Economics", "Not sure yet"] },
];

type Bubble = { id: string; from: "cal" | "me"; text: string };

export function OnboardingScreen() {
  const [answers, setAnswers] = React.useState<Record<string, string>>({});
  const [i, setI] = React.useState(0);
  const [typing, setTyping] = React.useState(false);
  const [bubbles, setBubbles] = React.useState<Bubble[]>([{ id: "q0", from: "cal", text: QUESTIONS[0]!.ask({}) }]);
  const [draft, setDraft] = React.useState(QUESTIONS[0]!.typed?.prefill ?? "");
  const end = React.useRef<HTMLDivElement>(null);
  const done = i >= QUESTIONS.length;
  const q = QUESTIONS[i];

  React.useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [bubbles, typing, done]);

  const answer = (text: string) => {
    if (!q || typing) return;
    const next = { ...answers, [q.key]: text };
    setAnswers(next);
    setBubbles((b) => [...b, { id: "a" + i, from: "me", text }]);
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      const n = QUESTIONS[i + 1];
      if (n) {
        setBubbles((b) => [...b, { id: "q" + (i + 1), from: "cal", text: n.ask(next) }]);
        setDraft(n.typed?.prefill ?? "");
      }
      setI(i + 1);
    }, 700);
  };

  const back = () => {
    if (i === 0 || typing) return;
    const prev = i - 1;
    setBubbles((b) => b.slice(0, Math.max(1, b.findIndex((x) => x.id === "a" + prev))));
    setI(prev);
    setDraft(QUESTIONS[prev]!.typed?.prefill ?? "");
  };

  return (
    <div className="flex min-h-dvh flex-col bg-white">
      <BackToKit />
      <header className="sticky top-0 z-20 bg-white/92 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[720px] items-center gap-2 px-3">
          <Button variant="ghost" size="sm" onClick={back} disabled={i === 0 || done}>
            <ArrowLeft />
            Back
          </Button>
          <div className="flex-1 px-2">
            <Progress value={(Math.min(i, QUESTIONS.length) / QUESTIONS.length) * 100} aria-label={`Question ${Math.min(i + 1, QUESTIONS.length)} of ${QUESTIONS.length}`} className="h-1.5" />
          </div>
          <Button variant="ghost" size="sm" onClick={() => answer("Skip for now")} disabled={done}>
            Skip for now
          </Button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[720px] flex-1 flex-col px-4 pb-10">
        <div className="flex flex-col items-center pt-6 pb-4 max-md:hidden">
          <CalHero size={96} />
        </div>
        <div role="log" aria-live="polite" aria-label="Chat with Cal" className="flex flex-col gap-2.5">
          <AnimatePresence initial={false}>
            {bubbles.map((b, bi) => (
              <motion.div
                key={b.id}
                layout
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ type: "spring", stiffness: 480, damping: 34 }}
                className={cn("flex max-w-[85%] items-end gap-2", b.from === "me" ? "self-end" : "self-start")}
              >
                {b.from === "cal" && (bi === bubbles.map((x) => x.from).lastIndexOf("cal") ? <Cal size={26} className="mb-0.5 md:hidden" /> : <span className="w-[26px] shrink-0 md:hidden" />)}
                <div className={cn("rounded-[20px] px-4 py-2.5 text-[15px] leading-[22px]", b.from === "me" ? "rounded-br-md bg-ink text-white" : "rounded-bl-md bg-muted text-ink")}>{b.text}</div>
              </motion.div>
            ))}
            {typing && (
              <motion.div key="typing" role="status" aria-label="Cal is typing" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} className="flex gap-1 self-start rounded-[20px] rounded-bl-md bg-muted px-4 py-3.5">
                {[0, 1, 2].map((d) => (
                  <motion.span key={d} className="size-1.5 rounded-full bg-ink/45" animate={{ y: [0, -3, 0] }} transition={{ repeat: Infinity, duration: 0.8, delay: d * 0.12 }} />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="mt-5">
          {!typing && q?.options && <QuickReplies key={q.key} label={q.ask(answers)} options={q.options} onPick={answer} />}
          {!typing && q?.typed && (
            <form
              key={q.key}
              className="flex items-end gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (draft.trim()) answer(draft.trim());
              }}
            >
              <div className="flex flex-1 flex-col gap-1.5">
                <Label htmlFor={"ob-" + q.key} className="sr-only">{q.typed.label}</Label>
                <Input id={"ob-" + q.key} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={q.typed.placeholder} className="h-12" autoFocus />
              </div>
              <Button size="lg" type="submit" disabled={!draft.trim()}>
                Next
                <ArrowRight />
              </Button>
            </form>
          )}
          {done && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EO }}>
              <Card className="gap-4 rounded-[24px]">
                <div className="flex items-center gap-2.5">
                  <Cal size={32} react="right" />
                  <div className="text-sm font-semibold">Here's what I have</div>
                </div>
                <p className="text-[15px] leading-6 text-ink">
                  {[answers.name, answers.grade, answers.country, answers.major, answers.sat === "Yes" ? "SAT taken" : answers.sat === "It's booked" ? "SAT booked" : "SAT not yet"].filter((x) => x && x !== "Skip for now").join(" · ")}
                </p>
                <div className="flex gap-2 max-sm:flex-col">
                  <Button size="lg" onClick={() => (location.hash = "#home")}>
                    Looks right, show my colleges
                    <ArrowRight />
                  </Button>
                  <Button variant="secondary" size="lg" onClick={() => { setI(0); setAnswers({}); setBubbles([{ id: "q0", from: "cal", text: QUESTIONS[0]!.ask({}) }]); setDraft("Priya"); }}>
                    Change something
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}
          <div ref={end} />
        </div>
      </main>
    </div>
  );
}

/* ---------------- Home (PLAN 6) ---------------- */
const GROUPS: NavGroup[] = [
  { links: [{ href: "#home", label: "Home", icon: House }] },
  {
    title: "Apply",
    links: [
      { href: "#colleges", label: "Colleges", icon: GraduationCap },
      { href: "#applications", label: "Applications", icon: LayoutGrid },
      { href: "#essays", label: "Essays", icon: FileText },
      { href: "#money", label: "Money", icon: Wallet },
    ],
  },
  {
    title: "Prepare",
    links: [
      { href: "#sat", label: "SAT", icon: BookOpenText },
      { href: "#profile", label: "Profile", icon: UserRound },
    ],
  },
  { links: [{ href: "#cal", label: "Cal", icon: MessageCircleMore }] },
];
const TABS: NavLink[] = [
  { href: "#home", label: "Home", icon: House },
  { href: "#colleges", label: "Colleges", icon: GraduationCap },
  { href: "#applications", label: "Apply", icon: LayoutGrid },
  { href: "#sat", label: "SAT", icon: BookOpenText },
  { href: "#cal", label: "Cal", icon: MessageCircleMore },
];

const SETUP = [
  ["Add grades", 3, true],
  ["Add test scores", 5, true],
  ["Add activities", 10, false],
  ["Add awards", 5, false],
  ["Build your list", 10, false],
] as const;

const DEADLINES = [
  ["Brown University", "Why Brown essay", "ED", "Nov 1, 9:59 AM", 9],
  ["University of Rochester", "CSS Profile", "EA", "Nov 15, 9:59 AM", 23],
  ["Tufts University", "Recommendation letter", "ED II", "Jan 4, 9:59 AM", 2],
] as const;

function Avatar() {
  return <span className="grid size-9 place-items-center rounded-full bg-tile text-[13px] font-bold text-ink-2 shadow-[inset_0_0_0_1px_var(--border)]" aria-label="Priya, account">P</span>;
}

export function HomeScreen() {
  const [mode, setMode] = React.useState<"filled" | "new" | "loading">("filled");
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
    <AppFrame
      logo={<CaliberLogo className="h-6" />}
      mark={<CaliberMark className="h-7" />}
      brand="Caliber"
      groups={GROUPS}
      tabs={TABS}
      current="#home"
      actions={
        <>
          <Button variant="secondary" size="sm" shape="round" className="pl-1.5" aria-label="Ask Cal">
            <Cal size={22} />
            Ask Cal
          </Button>
          <Avatar />
        </>
      }
      footer={
        <div className="flex flex-col gap-3">
          <div>
            <div className="mb-1.5 flex justify-between font-medium"><span>Profile</span><span className="tabular-nums">60%</span></div>
            <Progress value={60} aria-label="Profile 60% complete" className="h-1.5" />
          </div>
          <div className="flex items-center gap-2.5 rounded-xl p-1.5 hover:bg-soft">
            <Avatar />
            <div className="min-w-0">
              <div className="truncate text-[13px] font-semibold text-ink">Priya Sharma</div>
              <div className="text-xs">Free plan</div>
            </div>
          </div>
        </div>
      }
    >
      <BackToKit />
      <PageHeader
        kicker="Sunday, December 14"
        title="Good afternoon, Priya"
        lede="Here's what to do today."
        aside={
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
        }
      />

      <div className="grid grid-cols-[minmax(0,1fr)_300px] gap-6 pt-8 max-lg:grid-cols-1 max-md:pt-6">
        <div className="flex flex-col gap-5">
          {/* Next step: the one primary action of the page */}
          <Card className="gap-4 bg-ink p-6 text-white shadow-[var(--sh-md)] max-md:p-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[.06em] text-white/70">
              <Target className="size-3.5" aria-hidden="true" />
              Next step
            </div>
            {mode === "loading" ? (
              <Loading label="Loading your next step">
                <div className="h-7 w-2/3 rounded-lg bg-white/12" />
              </Loading>
            ) : (
              <div className="text-[22px] font-bold leading-8 tracking-[-.015em]">{mode === "new" ? "Add your SAT score" : "Finish your Why Brown essay"}</div>
            )}
            <div className="flex flex-wrap items-center gap-3">
              <Button size="lg" className="bg-white text-ink shadow-none hover:bg-white/90">
                {mode === "new" ? "Add score" : "Open essay"}
                <ArrowRight />
              </Button>
              <span className="text-sm text-white/70">{mode === "new" ? "5 min" : "120 of 250 words · due in 9 days"}</span>
            </div>
          </Card>

          {mode !== "loading" && mode === "new" && (
            <Card>
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold tracking-[-.01em]">Finish setting up</h2>
                <span className="text-[13px] font-medium tabular-nums text-muted-foreground">2 of 5</span>
              </div>
              <div className="-mx-2 -my-2 flex flex-col">
                {SETUP.map(([t, min, ok]) => (
                  <ListRow key={t} className="cursor-pointer">
                    <span className={cn("grid size-6 place-items-center rounded-full", ok ? "bg-ink text-white" : "shadow-[inset_0_0_0_1.5px_var(--input)]")}>{ok && <Check className="size-3.5" strokeWidth={3} />}</span>
                    <span className={cn("flex-1 text-sm font-semibold", ok && "text-muted-foreground line-through decoration-1")}>{t}</span>
                    <span className="text-[13px] tabular-nums text-muted-foreground">{min} min</span>
                  </ListRow>
                ))}
              </div>
            </Card>
          )}

          <Card>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold tracking-[-.01em]">Upcoming deadlines</h2>
              <Button variant="link" size="sm">See all</Button>
            </div>
            {mode === "loading" && (
              <Loading label="Loading deadlines">
                <div className="flex flex-col gap-4">
                  {[0, 1, 2].map((k) => (
                    <div key={k} className="flex items-center gap-3">
                      <Skeleton className="size-10 rounded-full" />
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
                  <ListRow key={what} className="cursor-pointer items-start">
                    <CollegeLogo name={college} />
                    <div className="min-w-0 flex-1 pt-0.5">
                      <div className="line-clamp-2 text-sm font-semibold leading-5">{what}</div>
                      <div className="truncate text-[13px] text-muted-foreground">
                        {college} · {round} · {date} your time
                      </div>
                    </div>
                    <span className="pt-2"><DeadlinePill daysLeft={days} /></span>
                  </ListRow>
                ))}
              </div>
            )}
          </Card>

          <Card className="gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold tracking-[-.01em]">SAT today</h2>
              <span className="text-[13px] font-medium text-muted-foreground">Estimate 1310–1380</span>
            </div>
            {mode === "loading" ? (
              <Loading label="Loading today's set"><Skeleton className="h-14 w-full rounded-xl" /></Loading>
            ) : (
              <div className="flex items-center gap-4 rounded-2xl bg-tile p-4">
                <PlayButton label="Practise today's set" />
                <div className="min-w-0 flex-1">
                  <div className="text-[15px] font-semibold">12 questions · 15 min</div>
                  <div className="text-[13px] text-muted-foreground">Algebra and Transitions</div>
                </div>
                <ConfirmButton variant="secondary" size="sm" label="Save for later" leadKind="bookmark" kind="bookmark" doneLabel="Saved" className="max-sm:hidden" />
              </div>
            )}
          </Card>
        </div>

        {/* Right rail */}
        <aside aria-label="Shortcuts" className="flex flex-col gap-5">
          <Card className="items-start gap-3 max-md:hidden">
            <div>
              <h2 className="text-base font-bold">Not sure where to start?</h2>
              <p className="mt-1 text-sm leading-[22px] text-ink-2">Cal knows your list and deadlines.</p>
            </div>
            <AskCalButton size="default" />
          </Card>
          <Card className="gap-3">
            <div className="flex items-center gap-3">
              <CRing value={0.6} size={56} label title="Profile strength 60%" />
              <div>
                <h2 className="text-base font-bold">Profile strength</h2>
                <p className="text-[13px] text-muted-foreground">Top fix: add 2 activities</p>
              </div>
            </div>
            <Button variant="soft" size="sm" className="self-start">
              <Sparkles />
              Improve profile
            </Button>
          </Card>
        </aside>
      </div>
    </AppFrame>
    </div>
  );
}
