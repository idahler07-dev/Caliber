import * as React from "react";
import { AnimatePresence, motion, type Variants } from "motion/react";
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
import { CalStage, useCalStage, type CalReact } from "../../components/cal-stage";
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
      className="fixed bottom-4 left-4 z-40 flex h-9 items-center gap-1.5 rounded-full bg-ink px-3.5 text-label font-semibold text-white no-underline shadow-[var(--sh-md)] outline-2 outline-offset-2 outline-transparent focus-visible:outline-ring max-md:top-[68px] max-md:right-3 max-md:bottom-auto max-md:left-auto"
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
                  <p className="mt-1.5 text-body leading-6 text-ink-2">New to Caliber? An account is created when you sign in.</p>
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
                  <p className="mt-1.5 text-body leading-6 text-ink-2">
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
                    <p id="si-code-msg" role="status" className={cn("mt-3 flex min-h-5 items-center gap-1.5 text-label leading-5", state === "error" ? "font-medium text-bad" : state === "success" ? "font-medium text-ok-dark" : "text-muted-foreground")}>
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
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t pt-4 text-label">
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

/* ---------------- Onboarding (PLAN 5.2): one question per page ---------------- */
/* What Cal does after each answer (see design/MASTER-PLAN.md, round 6 choreography map). */
type Beat = { move: CalReact } | { trip: true; then?: "rollOff" };
type Q = { key: string; ask: (a: Record<string, string>) => string; hint?: string; options?: string[]; typed?: { label: string; placeholder: string; prefill?: string }; beat: (answer: string) => Beat };
const QUESTIONS: Q[] = [
  { key: "name", ask: () => "Hi, I'm Cal. What should I call you?", hint: "I'll help you find and get into US colleges.", typed: { label: "Your first name", placeholder: "First name", prefill: "Priya" }, beat: () => ({ move: "nod" }) },
  { key: "grade", ask: (a) => `Nice to meet you, ${a.name}. What grade are you in?`, options: ["Grade 9", "Grade 10", "Grade 11", "Grade 12", "Gap year"], beat: () => ({ move: "nod" }) },
  { key: "country", ask: () => "Where do you live?", hint: "I'll only show aid that's open to students from your country.", options: ["India", "Uzbekistan", "Nigeria", "Vietnam", "Brazil", "Somewhere else"], beat: () => ({ trip: true }) },
  { key: "sat", ask: () => "Have you taken the SAT?", options: ["Yes", "It's booked", "Not yet"], beat: (a) => ({ move: a === "Yes" ? "peek" : a === "Not yet" ? "lean" : "nod" }) },
  { key: "major", ask: () => "What do you want to study?", options: ["Computer science", "Business", "Biology", "Economics", "Not sure yet"], beat: () => ({ trip: true, then: "rollOff" }) },
];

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

function ChoiceList({ name, options, picked, onPick, onLook }: { name: string; options: string[]; picked?: string; onPick: (v: string) => void; onLook?: (el: Element | null) => void }) {
  return (
    <div role="radiogroup" aria-label={name} className="flex flex-col gap-2">
      {options.map((o) => {
        const on = picked === o;
        return (
          <motion.button
            key={o}
            variants={RISE}
            type="button"
            role="radio"
            aria-checked={on}
            data-choice={o}
            onClick={() => onPick(o)}
            onPointerEnter={(e) => onLook?.(e.currentTarget)}
            onPointerLeave={() => onLook?.(null)}
            onFocus={(e) => onLook?.(e.currentTarget)}
            onBlur={() => onLook?.(null)}
            whileTap={{ scale: 0.985 }}
            className={cn(
              "flex h-14 items-center justify-between rounded-2xl border bg-white px-4 text-left text-field font-medium text-ink outline-none transition-[border-color,background-color,box-shadow] duration-150 max-sm:h-[52px]",
              "hover:border-ink/25 hover:bg-subtle focus-visible:ring-[3px] focus-visible:ring-ring/50",
              on ? "border-cal-strong bg-cal-bg shadow-[inset_0_0_0_1px_var(--cal-strong)] hover:border-cal-strong hover:bg-cal-bg" : "border-border",
            )}
          >
            {o}
            <motion.span
              aria-hidden
              initial={false}
              animate={{ scale: on ? 1 : 0.4, opacity: on ? 1 : 0 }}
              transition={{ type: "spring", stiffness: 600, damping: 28 }}
              className="grid size-6 place-items-center rounded-full bg-cal-strong text-white"
            >
              <Check className="size-3.5" strokeWidth={3} />
            </motion.span>
          </motion.button>
        );
      })}
    </div>
  );
}

function PageTitle({ children, hint, refEl, step }: { children: React.ReactNode; hint?: React.ReactNode; refEl: React.Ref<HTMLHeadingElement>; step?: string }) {
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      {step && (
        <motion.div variants={RISE} className="text-overline font-semibold uppercase text-muted-foreground">
          {step}
        </motion.div>
      )}
      <motion.h1 variants={RISE} ref={refEl} tabIndex={-1} className="max-w-[24ch] text-h2 font-bold tracking-[-0.015em] text-balance text-ink outline-none sm:text-[28px] sm:leading-9">
        {children}
      </motion.h1>
      {hint && (
        <motion.p variants={RISE} className="max-w-[42ch] text-body text-pretty text-ink-2">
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
  const cal = useCalStage(small ? 84 : 108);
  const moving = React.useRef(false);

  React.useEffect(() => {
    const m = window.matchMedia("(max-width: 639px)");
    const on = () => setSmall(m.matches);
    on();
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);

  const i = typeof step === "number" ? step : QUESTIONS.length;
  const q = typeof step === "number" ? QUESTIONS[step] : undefined;

  const go = (to: Step, d: number) => {
    setDir(d);
    setPicked(undefined);
    setStep(to);
    if (typeof to === "number") setDraft(answers[QUESTIONS[to]!.key] && !QUESTIONS[to]!.options ? answers[QUESTIONS[to]!.key]! : (QUESTIONS[to]!.typed?.prefill ?? ""));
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

  const answer = async (text: string) => {
    if (!q || moving.current) return;
    moving.current = true;
    quiet.current.forEach(clearTimeout);
    setPicked(text);
    const next = { ...answers, [q.key]: text };
    setAnswers(next);
    const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
    try {
      const skip = text === "Skip for now";
      const pickEl = q.options && !skip ? document.querySelector(`[data-choice="${CSS.escape(text)}"]`) : null;
      const beat: Beat = skip ? { move: "nod" } : q.beat(text);
      cal.lookAt(pickEl);
      const last = i === QUESTIONS.length - 1;

      if (skip) {
        cal.setMood("thinking");
        await pause(450);
        cal.setMood("calm");
      } else if ("trip" in beat && pickEl) {
        // jump onto the picked answer (the kind of jump comes from the distance)
        await cal.jumpTo(cal.offsetOnto(pickEl)!);
        cal.lookAt(null);
        await pause(250);
        if (beat.then === "rollOff") {
          // the last answer starts the search: Cal rolls off toward the results and comes back as the loader
          go("finding", 1);
          await cal.play("rollAcross");
          cal.setLoading(true);
          await pause(2600);
          cal.setLoading(false);
          await pause(800);
          go("recap", 1);
          return;
        }
        // ride back up with the next page
        go(i + 1, 1);
        await pause(380);
        await cal.jumpTo({ x: 0, y: 0 });
        return;
      } else if ("move" in beat) {
        await Promise.all([cal.play(beat.move), pause(320)]);
      }
      cal.lookAt(null);
      if (last) {
        go("finding", 1);
        await cal.play("rollAcross");
        cal.setLoading(true);
        await pause(2600);
        cal.setLoading(false);
        await pause(800);
        go("recap", 1);
      } else go(i + 1, 1);
    } finally {
      moving.current = false;
    }
  };

  // recap: Cal drops down onto the main button and looks at it
  const cta = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    if (step !== "recap") return;
    const t = window.setTimeout(async () => {
      const to = cal.offsetOnto(cta.current);
      if (!to) return;
      await cal.jumpTo(to);
      cal.lookAt(cta.current);
      cal.setMood("happy");
    }, 700);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  const back = () => {
    if (typeof step !== "number" || step === 0 || moving.current) return;
    void cal.play("rollBack");
    go(step - 1, -1);
  };

  const restart = async () => {
    await cal.jumpTo({ x: 0, y: 0 });
    cal.setMood("calm");
    cal.lookAt(null);
    setAnswers({});
    go(0, -1);
  };

  const shown = (k: string) => (answers[k] && answers[k] !== "Skip for now" ? answers[k] : undefined);
  const name = shown("name");

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-white">
      <BackToKit />
      <header className="sticky top-0 z-40 bg-white/92 backdrop-blur-md">
        <div className="mx-auto grid h-14 max-w-[720px] grid-cols-[auto_1fr_auto] items-center gap-3 px-3">
          <Button variant="ghost" size="sm" onClick={back} disabled={typeof step !== "number" || step === 0} aria-label="Previous question">
            <ArrowLeft />
            <span className="max-sm:hidden">Back</span>
          </Button>
          <Progress value={(i / QUESTIONS.length) * 100} aria-label={typeof step === "number" ? `Question ${i + 1} of ${QUESTIONS.length}` : "All questions answered"} className="h-1.5" />
          <Button variant="ghost" size="sm" onClick={() => answer("Skip for now")} disabled={typeof step !== "number" || step === 0}>
            Skip
          </Button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[520px] flex-1 flex-col px-5 pt-8 pb-12 sm:pt-14">
        <div className="flex justify-center">
          <CalStage stage={cal} follow={false} title={step === "finding" ? "Cal is finding colleges" : "Cal"} />
        </div>

        <div className="relative mt-7 flex-1 sm:mt-8" aria-live="polite">
          <AnimatePresence mode="wait" custom={dir} initial={false}>
            <motion.section
              key={String(step)}
              custom={dir}
              variants={PAGE}
              initial="enter"
              animate="center"
              exit="exit"
              onAnimationComplete={(d) => d === "center" && heading.current?.focus({ preventScroll: true })}
              className="flex flex-col gap-7"
            >
              {q && (
                <>
                  <PageTitle refEl={heading} step={`${i + 1} of ${QUESTIONS.length}`} hint={q.hint}>
                    {q.ask(answers)}
                  </PageTitle>
                  {q.options && <ChoiceList name={q.ask(answers)} options={q.options} picked={picked ?? answers[q.key]} onPick={answer} onLook={look} />}
                  {q.typed && (
                    <motion.form
                      variants={RISE}
                      className="flex flex-col gap-3"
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
                </>
              )}

              {step === "finding" && (
                <div role="status">
                  <PageTitle refEl={heading} hint="Checking costs, aid and your chances. This takes a few seconds.">
                    Finding colleges that fit you
                  </PageTitle>
                </div>
              )}

              {step === "recap" && (
                <>
                  <PageTitle refEl={heading} hint="Here's what I have. You can change it any time in your profile.">
                    {name ? `You're all set, ${name}` : "You're all set"}
                  </PageTitle>
                  <motion.dl variants={RISE} className="divide-y rounded-[20px] bg-white px-5 shadow-[0_0_0_1px_var(--border),var(--sh-sm)]">
                    {QUESTIONS.slice(1).map((qq) => (
                      <div key={qq.key} className="flex items-center justify-between gap-4 py-3.5 text-body">
                        <dt className="text-ink-2">{{ grade: "Grade", country: "Lives in", sat: "SAT", major: "Wants to study" }[qq.key]}</dt>
                        <dd className={cn("text-right font-semibold", shown(qq.key) ? "text-ink" : "text-muted-foreground")}>{shown(qq.key) ?? "Not given"}</dd>
                      </div>
                    ))}
                  </motion.dl>
                  <motion.div variants={RISE} className="flex flex-col gap-2">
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
  return <span className="grid size-9 place-items-center rounded-full bg-tile text-label font-bold text-ink-2 shadow-[inset_0_0_0_1px_var(--border)]" aria-label="Priya, account">P</span>;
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
              <div className="truncate text-label font-semibold text-ink">Priya Sharma</div>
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
              <div className="text-h3 font-bold leading-8 tracking-[-.015em]">{mode === "new" ? "Add your SAT score" : "Finish your Why Brown essay"}</div>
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
                <span className="text-label font-medium tabular-nums text-muted-foreground">2 of 5</span>
              </div>
              <div className="-mx-2 -my-2 flex flex-col">
                {SETUP.map(([t, min, ok]) => (
                  <ListRow key={t} className="cursor-pointer">
                    <span className={cn("grid size-6 place-items-center rounded-full", ok ? "bg-ink text-white" : "shadow-[inset_0_0_0_1.5px_var(--input)]")}>{ok && <Check className="size-3.5" strokeWidth={3} />}</span>
                    <span className={cn("flex-1 text-sm font-semibold", ok && "text-muted-foreground line-through decoration-1")}>{t}</span>
                    <span className="text-label tabular-nums text-muted-foreground">{min} min</span>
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
                      <div className="truncate text-label text-muted-foreground">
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
              <span className="text-label font-medium text-muted-foreground">Estimate 1310–1380</span>
            </div>
            {mode === "loading" ? (
              <Loading label="Loading today's set"><Skeleton className="h-14 w-full rounded-xl" /></Loading>
            ) : (
              <div className="flex items-center gap-4 rounded-2xl bg-tile p-4">
                <PlayButton label="Practise today's set" />
                <div className="min-w-0 flex-1">
                  <div className="text-body font-semibold">12 questions · 15 min</div>
                  <div className="text-label text-muted-foreground">Algebra and Transitions</div>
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
                <p className="text-label text-muted-foreground">Top fix: add 2 activities</p>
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
