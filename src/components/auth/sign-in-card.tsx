"use client";

/*
 * Sign-in (PLAN 5.1), drawn exactly as the kit's sign-in screen (design/preview, SignInScreen):
 * one card on the dotted canvas, Cal peeking over its top edge, the logo inside the card,
 * "Continue with Google", "or", the email field, then "Check your inbox" with the six-box code,
 * a shortcut to the mailbox and "Resend in 0:30". Cal reads along as you type the email,
 * looks away while you type the code, and reacts to the result.
 */
import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Check, Mail, MailOpen } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/c-ring";
import { Card, FieldError, Input, Label } from "@/components/ui/controls";
import { CodeInput, type CodeState } from "@/components/ui/code-input";
import { CalStage, useCalStage } from "@/components/ui/cal-stage";
import { CalPeek } from "@/components/ui/cal-peek";
import { CaliberLogo } from "@/components/ui/logo";
import { cn } from "@/lib/utils";
import { en } from "@/messages/en";

const EO = [0.16, 1, 0.3, 1] as const;

const MAILBOX: [RegExp, string, string][] = [
  [/@(gmail|googlemail)\.com$/i, "Open Gmail", "https://mail.google.com/"],
  [/@(outlook|hotmail|live|msn)\./i, "Open Outlook", "https://outlook.live.com/mail/"],
  [/@(yahoo|ymail)\./i, "Open Yahoo Mail", "https://mail.yahoo.com/"],
];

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

function Divider() {
  return (
    <div className="my-5 flex items-center gap-3 text-xs font-medium text-muted-foreground" aria-hidden="true">
      <span className="h-px flex-1 bg-border" />
      or
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}

type SignInCardProps = {
  nextPath: string;
  googleEnabled: boolean;
  demoEnabled: boolean;
  initialEmail?: string;
};

export function SignInCard({ nextPath, googleEnabled, demoEnabled, initialEmail = "" }: SignInCardProps) {
  const router = useRouter();
  const postLoginUrl = `/api/post-login?next=${encodeURIComponent(nextPath)}`;
  const [step, setStep] = React.useState<"start" | "code">(initialEmail.includes("@") ? "code" : "start");
  const [email, setEmail] = React.useState(initialEmail);
  const [touched, setTouched] = React.useState(false);
  const [sendError, setSendError] = React.useState("");
  const [busy, setBusy] = React.useState<null | "email" | "google" | "demo">(null);
  const [code, setCode] = React.useState("");
  const [state, setState] = React.useState<CodeState>("idle");
  const [codeError, setCodeError] = React.useState("");
  const [wait, setWait] = React.useState(0);

  React.useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const trimmed = email.trim().toLowerCase();
  const valid = /^\S+@\S+\.\S+$/.test(trimmed);
  const mailbox = MAILBOX.find(([re]) => re.test(trimmed));
  const emailMsg = sendError || (touched && !valid ? (email ? "Enter a valid email address." : "Enter your email address.") : undefined);

  // Cal peeks over the card: reads along as you type, looks away from your code, reacts to the result
  const cal = useCalStage(60);
  const followText = (el: HTMLInputElement | null) => {
    if (!el) return;
    const b = el.getBoundingClientRect();
    const typed = Math.min(b.width - 24, 12 + el.value.length * 8.4);
    cal.lookAt(null, { x: b.left + typed, y: b.top + b.height / 2 });
  };
  React.useEffect(() => {
    if (step === "code" && state === "idle") {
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

  const requestCode = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setTouched(true);
    setSendError("");
    if (!valid) {
      void cal.play("oops");
      return;
    }
    setBusy("email");
    try {
      const res = await fetch("/api/auth/otp/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed, next: nextPath }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; message?: string; retryAfterSeconds?: number; resendAfterSeconds?: number };
      if (!res.ok) {
        if (data.error === "disposable_email") setSendError(en.auth.disposableEmail);
        else if (data.error === "cooldown") {
          setWait(data.retryAfterSeconds ?? 30);
          setStep("code");
        } else if (data.error === "rate_limited") setSendError(en.auth.tooManyTries);
        else setSendError(data.message ?? "We couldn't send a code. Try again.");
        if (data.error !== "cooldown") void cal.play("oops");
        return;
      }
      void cal.play("nod");
      setEmail(trimmed);
      setStep("code");
      setCode("");
      setState("idle");
      setCodeError("");
      setWait(data.resendAfterSeconds ?? 30);
    } finally {
      setBusy(null);
    }
  };

  const check = React.useCallback(
    async (v: string) => {
      if (!/^\d{6}$/.test(v)) return;
      setState("checking");
      setCodeError("");
      const res = await signIn("email", { redirect: false, email: trimmed, code: v, redirectTo: postLoginUrl });
      if (res?.error) {
        setState("error");
        setCodeError(res.code === "expired" ? en.auth.expiredCode : res.code === "rate_limited" ? en.auth.tooManyTries : en.auth.wrongCode);
        return;
      }
      setState("success");
      router.push(postLoginUrl);
      router.refresh();
    },
    [trimmed, postLoginUrl, router],
  );

  const google = async () => {
    if (!googleEnabled) return;
    void cal.play("nod");
    setBusy("google");
    await signIn("google", { redirectTo: postLoginUrl });
  };

  const demo = async () => {
    if (!demoEnabled) return;
    setBusy("demo");
    try {
      const res = await signIn("demo", { redirect: false, email: "demo@caliber.example", redirectTo: postLoginUrl });
      if (res?.error) {
        setSendError("Demo sign-in failed.");
        return;
      }
      router.push(postLoginUrl);
      router.refresh();
    } finally {
      setBusy(null);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EO }} className="w-full max-w-[420px]">
      {/* Cal peeks over the card's top edge, holding on: never on the form itself */}
      <CalPeek size={60} cal={<CalStage stage={cal} follow={false} behind />}>
        <Card className="relative gap-0 rounded-[24px] p-8 max-sm:p-6">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0, transition: { duration: 0.24, ease: EO } }}
              exit={{ opacity: 0, x: -16, transition: { duration: 0.15 } }}
            >
              {step === "start" ? (
                <>
                  <Link href="/" aria-label="Caliber home" className="inline-flex">
                    <CaliberLogo className="h-7" />
                  </Link>
                  <h1 className="mt-8 text-[28px] leading-9 font-semibold tracking-[-.025em]">{en.auth.heading}</h1>
                  <p className="mt-1.5 text-body leading-6 text-ink-2">New here? Signing in creates your account.</p>
                  <Button
                    variant="secondary"
                    size="lg"
                    className="mt-7 w-full"
                    disabled={!googleEnabled || busy !== null}
                    aria-busy={busy === "google" || undefined}
                    onPointerEnter={(e) => cal.lookAt(e.currentTarget)}
                    onPointerLeave={() => cal.lookAt(null)}
                    onClick={google}
                  >
                    {busy === "google" ? <Spinner /> : <GoogleG />}
                    {en.auth.googleButton}
                  </Button>
                  {!googleEnabled && <p className="mt-2 text-center text-caption text-muted-foreground">Google sign-in isn&apos;t on yet. Use your email.</p>}
                  <Divider />
                  <form onSubmit={requestCode} noValidate>
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="signin-email">Email address</Label>
                      <Input
                        id="signin-email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        value={email}
                        disabled={busy !== null}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setSendError("");
                          followText(e.currentTarget);
                        }}
                        onFocus={(e) => followText(e.currentTarget)}
                        onBlur={() => {
                          if (email) setTouched(true);
                          cal.lookAt(null);
                        }}
                        aria-invalid={Boolean(emailMsg) || undefined}
                        aria-describedby="signin-email-err"
                        placeholder="name@example.com"
                        className="h-12"
                      />
                      <FieldError id="signin-email-err" msg={emailMsg} />
                    </div>
                    <Button size="lg" className="mt-3 w-full" type="submit" disabled={busy !== null && busy !== "email"} aria-busy={busy === "email" || undefined}>
                      {busy === "email" ? (
                        <>
                          <Spinner />
                          <span className="sr-only">Sending code</span>
                        </>
                      ) : (
                        en.auth.emailButton
                      )}
                    </Button>
                  </form>
                  {demoEnabled && (
                    <Button variant="ghost" size="lg" className="mt-2 w-full" disabled={busy !== null} onClick={demo}>
                      {busy === "demo" && <Spinner />}
                      Sign in as demo student
                    </Button>
                  )}
                </>
              ) : (
                <>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="-ml-2"
                    onClick={() => {
                      void cal.play("rollBack");
                      setStep("start");
                      setState("idle");
                      setCodeError("");
                    }}
                  >
                    <ArrowLeft />
                    Back
                  </Button>
                  <MailOpen className="mt-6 size-8 text-ink" aria-hidden="true" />
                  <h1 className="mt-4 text-[28px] leading-9 font-semibold tracking-[-.025em]">Check your inbox</h1>
                  <p className="mt-1.5 text-body leading-6 text-ink-2">
                    Enter the code we sent to <b className="font-semibold text-ink [overflow-wrap:anywhere]">{email}</b>.
                  </p>
                  <div className="mt-6">
                    <CodeInput
                      value={code}
                      state={state}
                      autoFocus
                      aria-describedby="signin-code-msg"
                      onChange={(v) => {
                        setCode(v);
                        if (state === "error") {
                          setState("idle");
                          setCodeError("");
                        }
                      }}
                      onComplete={(v) => void check(v)}
                    />
                    <p
                      id="signin-code-msg"
                      role="status"
                      className={cn(
                        "mt-3 flex min-h-5 items-center gap-1.5 text-label leading-5",
                        state === "error" ? "font-medium text-bad" : state === "success" ? "font-medium text-ok-dark" : "text-muted-foreground",
                      )}
                    >
                      {state === "checking" && (
                        <>
                          <Spinner className="size-3.5" />
                          Verifying…
                        </>
                      )}
                      {state === "error" && codeError}
                      {state === "success" && (
                        <>
                          <Check className="size-3.5" bold />
                          You&apos;re signed in.
                        </>
                      )}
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
                      <span className="font-medium text-muted-foreground tabular-nums">Resend in 0:{String(wait).padStart(2, "0")}</span>
                    ) : (
                      <Button variant="link" size="sm" disabled={busy !== null} onClick={() => void requestCode()}>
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
            <Link href="/terms" className="font-medium text-ink-2 underline decoration-ink/25 underline-offset-2 hover:decoration-current">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="font-medium text-ink-2 underline decoration-ink/25 underline-offset-2 hover:decoration-current">
              Privacy Policy
            </Link>
            . For students 13 and older.
          </p>
        </Card>
      </CalPeek>
    </motion.div>
  );
}
