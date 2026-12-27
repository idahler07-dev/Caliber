"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Check } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/c-ring";
import { FieldError, Input, Label } from "@/components/ui/controls";
import { CodeInput, type CodeState } from "@/components/ui/code-input";
import { CaliberLogo } from "@/components/ui/logo";
import { cn } from "@/lib/utils";
import { en } from "@/messages/en";

const legalLink = "inline-flex min-h-11 items-center justify-center font-medium text-ink underline underline-offset-[3px]";
const textAction = "min-h-11 text-body-sm underline disabled:text-ink-muted disabled:no-underline";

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

  const locked = busy !== null || state === "checking" || state === "success";
  const emailInput = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => {
    if (step === "start" && !busy && emailInput.current?.value) emailInput.current?.focus();
  }, [step, busy]);

  const requestCode = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (locked || (step === "code" && wait > 0)) return;
    setTouched(true);
    setSendError("");
    if (!valid) {
      emailInput.current?.focus();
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
        return;
      }
      setEmail(trimmed);
      setStep("code");
      setCode("");
      setState("idle");
      setCodeError("");
      setWait(data.resendAfterSeconds ?? 30);
    } catch {
      setSendError("We couldn't send a code. Try again.");
    } finally {
      setBusy(null);
    }
  };

  const check = async (v: string) => {
    if (locked || !/^\d{6}$/.test(v)) return;
    setState("checking");
    setCodeError("");
    setSendError("");
    try {
      const res = await signIn("email", { redirect: false, email: trimmed, code: v, redirectTo: postLoginUrl });
      if (res?.ok && !res.error) {
        setState("success");
        router.push(postLoginUrl);
        router.refresh();
        return;
      }
      if (res?.code === "expired") setCodeError(en.auth.expiredCode);
      else if (res?.code === "rate_limited") setCodeError(en.auth.tooManyTries);
      else setCodeError("That code didn't work. Check it or send a new one.");
    } catch {
      setCodeError("We couldn't verify the code. Try again.");
    }
    setCode("");
    setState("error");
  };

  const google = async () => {
    if (!googleEnabled || locked) return;
    setBusy("google");
    try {
      await signIn("google", { redirectTo: postLoginUrl });
    } catch {
      setSendError("Google sign-in failed. Try again.");
      setBusy(null);
    }
  };

  const demo = async () => {
    if (!demoEnabled || locked) return;
    setBusy("demo");
    try {
      const res = await signIn("demo", { redirect: false, email: "demo@caliber.example", redirectTo: postLoginUrl });
      if (res?.error) {
        setSendError("Demo sign-in failed.");
        return;
      }
      router.push(postLoginUrl);
      router.refresh();
    } catch {
      setSendError("Demo sign-in failed.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[480px]">
      <div className="flex items-center justify-between">
        <Link href="/" aria-label="Caliber home" className="inline-flex min-h-11 items-center">
          <CaliberLogo />
        </Link>
        <Image src="/review-art/campus.svg" width={400} height={240} alt="" className="h-auto w-[42%] max-w-44 lg:hidden" />
      </div>
      <h1 className="mt-4 text-[28px] leading-9 font-semibold tracking-tight lg:mt-10 lg:text-[32px] lg:leading-10">
        {step === "start" ? "Welcome back" : "Check your inbox"}
      </h1>
      {step === "start" ? (
        <>
          <p className="mt-2 text-body text-ink-muted">New here? Signing in creates your account.</p>
          <form onSubmit={requestCode} noValidate className="mt-7">
            <div className="flex flex-col gap-2">
              <Label htmlFor="signin-email" className="text-body-sm font-medium">Email address</Label>
              <Input
                ref={emailInput}
                id="signin-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                disabled={locked}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setSendError("");
                }}
                onBlur={() => { if (email) setTouched(true); }}
                aria-invalid={Boolean(emailMsg) || undefined}
                aria-describedby={emailMsg ? "signin-email-err" : undefined}
                placeholder="name@example.com"
                className="rounded-[12px] px-3.5 md:h-11"
              />
              <FieldError id="signin-email-err" msg={emailMsg} />
            </div>
            <Button size="lg" className="mt-4 w-full text-body-sm" type="submit" disabled={locked} loading={busy === "email"}>
              {busy === "email" ? "Sending code" : en.auth.emailButton}
            </Button>
          </form>
          {googleEnabled && (
            <>
              <Divider />
              <Button variant="secondary" size="lg" className="w-full text-body-sm" disabled={locked} loading={busy === "google"} onClick={google}>
                {busy !== "google" && <GoogleG />}
                {en.auth.googleButton}
              </Button>
            </>
          )}
          {demoEnabled && (
            <Button variant="ghost" className="mt-2 min-h-11 w-full" disabled={locked} loading={busy === "demo"} onClick={demo}>
              Sign in as demo student
            </Button>
          )}
        </>
      ) : (
        <>
          <p className="mt-2 text-body text-ink-muted">
            Enter the code we sent to <b className="font-medium text-ink [overflow-wrap:anywhere]">{email}</b>.
          </p>
          <div className="mt-7">
            <CodeInput
              value={code}
              state={state}
              disabled={busy !== null}
              autoFocus
              aria-describedby="signin-code-msg"
              onChange={(v) => {
                setCode(v);
                setSendError("");
                setState("idle");
                setCodeError("");
              }}
              onComplete={check}
            />
            <p
              id="signin-code-msg"
              role="status"
              className={cn(
                "mt-3 flex min-h-5 items-center gap-2 text-body-sm text-ink-muted",
                (codeError || sendError) && "text-bad-ink",
                state === "success" && "text-ok-ink",
              )}
            >
              {sendError || codeError || (
                state === "checking" ? <><Spinner className="size-4" /> Verifying…</> :
                state === "success" ? <><Check className="size-4" bold /> You&apos;re signed in.</> :
                "The code expires in 10 minutes."
              )}
            </p>
          </div>
          <div className="mt-3 flex max-w-[328px] flex-wrap items-center justify-between gap-x-4">
            <Button
              variant="link"
              className={cn(textAction, "tabular-nums")}
              disabled={locked || wait > 0}
              onClick={() => void requestCode()}
            >
              {busy === "email" ? "Sending code…" : wait > 0 ? `Send again in ${wait}s` : "Send again"}
            </Button>
            <Button
              variant="link"
              className={textAction}
              disabled={locked}
              onClick={() => {
                setStep("start");
                setTouched(true);
                setState("idle");
                setCode("");
                setCodeError("");
                setSendError("");
                setWait(0);
              }}
            >
              Use another email
            </Button>
          </div>
          {mailbox && (
            <Button asChild variant="secondary" className="mt-3 min-h-11 w-full">
              <a href={mailbox[2]} target="_blank" rel="noreferrer">{mailbox[1]}</a>
            </Button>
          )}
        </>
      )}
      <p className="mt-7 text-label font-normal text-ink-muted">
        By continuing, you agree to the{" "}
        <span className="inline-block">
          <Link href="/terms" className={cn(legalLink, "min-w-11")}>Terms</Link>{" "}
          and{" "}
          <Link href="/privacy" className={legalLink}>Privacy Policy</Link>.
        </span>{" "}
        <span className="block">For students 13 and older.</span>
      </p>
    </div>
  );
}
