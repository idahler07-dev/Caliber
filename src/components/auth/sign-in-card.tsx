"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { ArrowLeft, Mail, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/c-ring";
import { Card, FieldError, Input, Label } from "@/components/ui/controls";
import { en } from "@/messages/en";

type SignInCardProps = {
  nextPath: string;
  googleEnabled: boolean;
  demoEnabled: boolean;
  initialEmail?: string;
  initialCode?: string;
};

export function SignInCard({
  nextPath,
  googleEnabled,
  demoEnabled,
  initialEmail = "",
  initialCode = "",
}: SignInCardProps) {
  const router = useRouter();
  const postLoginUrl = `/api/post-login?next=${encodeURIComponent(nextPath)}`;

  const [step, setStep] = React.useState<"method" | "code">(
    initialEmail && /^\d{6}$/.test(initialCode) ? "code" : "method",
  );
  const [email, setEmail] = React.useState(initialEmail);
  const [digits, setDigits] = React.useState<string[]>(() => {
    if (/^\d{6}$/.test(initialCode)) {
      return initialCode.split("");
    }
    return ["", "", "", "", "", ""];
  });
  const [busy, setBusy] = React.useState<null | "email" | "verify" | "google" | "demo">(null);
  const [errorMsg, setErrorMsg] = React.useState<string>("");
  const [cooldown, setCooldown] = React.useState<number>(0);

  const digitRefs = React.useRef<Array<HTMLInputElement | null>>([]);
  const autoSubmittedRef = React.useRef(false);

  React.useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const requestCode = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setErrorMsg("");
    const trimmed = email.trim().toLowerCase();
    if (!trimmed || !trimmed.includes("@")) {
      setErrorMsg("Enter a valid email address.");
      return;
    }

    setBusy("email");
    try {
      const res = await fetch("/api/auth/otp/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed, next: nextPath }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        message?: string;
        retryAfterSeconds?: number;
        resendAfterSeconds?: number;
      };

      if (!res.ok) {
        if (data.error === "disposable_email") {
          setErrorMsg(en.auth.disposableEmail);
        } else if (data.error === "cooldown") {
          setCooldown(data.retryAfterSeconds ?? 30);
          setStep("code");
        } else if (data.error === "rate_limited") {
          setErrorMsg(en.auth.tooManyTries);
        } else {
          setErrorMsg(data.message ?? "Could not send a sign-in code. Try again.");
        }
        return;
      }

      setEmail(trimmed);
      setStep("code");
      setDigits(["", "", "", "", "", ""]);
      setCooldown(data.resendAfterSeconds ?? 30);
      window.setTimeout(() => digitRefs.current[0]?.focus(), 50);
    } finally {
      setBusy(null);
    }
  };

  const verifyCode = React.useCallback(
    async (fullCode: string) => {
      if (!/^\d{6}$/.test(fullCode)) {
        setErrorMsg("Enter all 6 digits from your email.");
        return;
      }

      setErrorMsg("");
      setBusy("verify");
      try {
        const res = await signIn("email", {
          redirect: false,
          email: email.trim().toLowerCase(),
          code: fullCode,
          redirectTo: postLoginUrl,
        });

        if (res?.error) {
          if (res.code === "expired") {
            setErrorMsg(en.auth.expiredCode);
          } else if (res.code === "rate_limited") {
            setErrorMsg(en.auth.tooManyTries);
          } else {
            setErrorMsg(en.auth.wrongCode);
          }
          return;
        }

        router.push(postLoginUrl);
        router.refresh();
      } finally {
        setBusy(null);
      }
    },
    [email, postLoginUrl, router],
  );

  // Auto-verify if user arrived directly from the sign-in email link
  React.useEffect(() => {
    if (
      !autoSubmittedRef.current &&
      initialEmail &&
      /^\d{6}$/.test(initialCode)
    ) {
      autoSubmittedRef.current = true;
      void verifyCode(initialCode);
    }
  }, [initialCode, initialEmail, verifyCode]);

  const handleDigitChange = (index: number, raw: string) => {
    setErrorMsg("");
    const cleaned = raw.replace(/\D/g, "");
    if (!cleaned) {
      setDigits((prev) => {
        const next = [...prev];
        next[index] = "";
        return next;
      });
      return;
    }

    // Handle multi-digit paste or fast typing inside a single box
    if (cleaned.length > 1) {
      const chars = cleaned.slice(0, 6).split("");
      const next = ["", "", "", "", "", ""];
      chars.forEach((ch, i) => {
        next[i] = ch;
      });
      setDigits(next);
      const focusIdx = Math.min(chars.length, 5);
      digitRefs.current[focusIdx]?.focus();
      if (chars.length === 6) {
        void verifyCode(next.join(""));
      }
      return;
    }

    const next = [...digits];
    next[index] = cleaned;
    setDigits(next);

    if (index < 5) {
      digitRefs.current[index + 1]?.focus();
    } else if (next.every((d) => d.length === 1)) {
      void verifyCode(next.join(""));
    }
  };

  const handleDigitKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      e.preventDefault();
      digitRefs.current[index - 1]?.focus();
    }
    if (e.key === "ArrowLeft" && index > 0) {
      e.preventDefault();
      digitRefs.current[index - 1]?.focus();
    }
    if (e.key === "ArrowRight" && index < 5) {
      e.preventDefault();
      digitRefs.current[index + 1]?.focus();
    }
  };

  const handleDigitPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    e.preventDefault();
    const next = ["", "", "", "", "", ""];
    pasted.split("").forEach((ch, i) => {
      next[i] = ch;
    });
    setDigits(next);
    setErrorMsg("");
    const focusIdx = Math.min(pasted.length, 5);
    digitRefs.current[focusIdx]?.focus();
    if (pasted.length === 6) {
      void verifyCode(next.join(""));
    }
  };

  const handleGoogle = async () => {
    if (!googleEnabled) return;
    setBusy("google");
    await signIn("google", { redirectTo: postLoginUrl });
  };

  const handleDemo = async () => {
    if (!demoEnabled) return;
    setErrorMsg("");
    setBusy("demo");
    try {
      const res = await signIn("demo", {
        redirect: false,
        email: "demo@caliber.example",
        redirectTo: postLoginUrl,
      });
      if (res?.error) {
        setErrorMsg("Demo sign-in failed.");
        return;
      }
      router.push(postLoginUrl);
      router.refresh();
    } finally {
      setBusy(null);
    }
  };

  return (
    <Card className="w-full max-w-[440px] gap-6 p-6 sm:p-8">
      <div className="space-y-1.5">
        <h1 className="text-2xl font-extrabold tracking-[-0.025em] text-ink">
          {step === "method" ? en.auth.heading : "Check your email"}
        </h1>
        <p className="text-sm text-ink-2">
          {step === "method"
            ? en.auth.subheading
            : `We sent a 6-digit code to ${email}. It expires in 10 minutes.`}
        </p>
      </div>

      {step === "method" ? (
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Button
              type="button"
              variant="secondary"
              size="lg"
              className="w-full"
              disabled={!googleEnabled || busy !== null}
              onClick={handleGoogle}
            >
              {busy === "google" ? <Spinner /> : null}
              {en.auth.googleButton}
            </Button>
            {!googleEnabled ? (
              <p className="text-xs text-muted-foreground">
                Google OAuth is off in this local environment—use email code below.
              </p>
            ) : null}
          </div>

          <div className="relative flex items-center py-1">
            <div className="grow border-t" />
            <span className="px-3 text-xs font-semibold uppercase tracking-[0.06em] text-muted-foreground">
              or
            </span>
            <div className="grow border-t" />
          </div>

          <form onSubmit={requestCode} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="signin-email">Email address</Label>
              <Input
                id="signin-email"
                type="email"
                autoComplete="email"
                placeholder={en.auth.emailPlaceholder}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errorMsg) setErrorMsg("");
                }}
                aria-invalid={Boolean(errorMsg) || undefined}
                disabled={busy !== null}
              />
              <FieldError msg={errorMsg} />
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={busy !== null}
            >
              {busy === "email" ? (
                <>
                  <Spinner />
                  Sending code...
                </>
              ) : (
                <>
                  <Mail className="size-4" aria-hidden="true" />
                  {en.auth.emailButton}
                </>
              )}
            </Button>
          </form>

          {demoEnabled ? (
            <div className="rounded-xl border border-dashed bg-subtle p-3">
              <p className="mb-2 text-xs font-semibold text-ink-2">
                Local development shortcut
              </p>
              <Button
                type="button"
                variant="soft"
                size="lg"
                className="w-full"
                disabled={busy !== null}
                onClick={handleDemo}
              >
                {busy === "demo" ? <Spinner /> : null}
                Sign in as demo student
              </Button>
            </div>
          ) : null}
        </div>
      ) : (
        <div className="space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void verifyCode(digits.join(""));
            }}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Label htmlFor="otp-digit-0">6-digit sign-in code</Label>
              <div className="grid grid-cols-6 gap-2" role="group" aria-label="6-digit verification code">
                {digits.map((digit, index) => (
                  <input
                    key={index}
                    id={`otp-digit-${index}`}
                    ref={(el) => {
                      digitRefs.current[index] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    autoComplete={index === 0 ? "one-time-code" : "off"}
                    maxLength={6}
                    aria-label={`Digit ${index + 1}`}
                    value={digit}
                    disabled={busy !== null}
                    onChange={(e) => handleDigitChange(index, e.target.value)}
                    onKeyDown={(e) => handleDigitKeyDown(index, e)}
                    onPaste={handleDigitPaste}
                    className="h-12 w-full rounded-[10px] bg-white text-center text-lg font-bold text-ink shadow-[0_0_0_1px_var(--input),var(--sh-xs)] outline-none transition-[box-shadow] duration-150 focus-visible:shadow-[0_0_0_2px_var(--ink),0_0_0_5px_rgba(11,27,43,.08)] disabled:bg-muted disabled:text-dis"
                  />
                ))}
              </div>
              <FieldError msg={errorMsg} />
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={busy !== null || digits.some((d) => !d)}
            >
              {busy === "verify" ? (
                <>
                  <Spinner />
                  Verifying...
                </>
              ) : (
                "Verify and continue"
              )}
            </Button>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <Button
              type="button"
              variant="ghost"
              className="min-h-11 px-3"
              onClick={() => {
                setStep("method");
                setErrorMsg("");
              }}
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              Use another email
            </Button>

            <Button
              type="button"
              variant="secondary"
              className="min-h-11 px-4"
              disabled={cooldown > 0 || busy !== null}
              onClick={() => void requestCode()}
            >
              {cooldown > 0 ? en.auth.resendIn(cooldown) : en.auth.resendReady}
            </Button>
          </div>
        </div>
      )}

      <div className="space-y-1.5 border-t pt-4 text-xs leading-relaxed text-muted-foreground">
        <p>
          By continuing you agree to the{" "}
          <Link href="/terms" className="text-ink underline underline-offset-4">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="text-ink underline underline-offset-4">
            Privacy Policy
          </Link>
          .
        </p>
        <p className="flex items-center gap-1.5 font-medium text-ink-2">
          <ShieldCheck className="size-3.5 text-cal" aria-hidden="true" />
          {en.auth.ageLine}
        </p>
      </div>
    </Card>
  );
}
