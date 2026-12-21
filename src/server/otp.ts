import crypto from "node:crypto";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { isDisposableEmail, normalizeEmail } from "@/lib/disposable-emails";
import { safeNextPath } from "@/lib/safe-redirect";
import { MailSendError, sendOtpEmail } from "@/server/mail";
import {
  checkAndIncrementRateLimit,
  checkRateLimit,
  resetRateLimit,
} from "@/server/rate-limit";

const OTP_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 30 * 1000;
const SEND_WINDOW_MS = 10 * 60 * 1000;
const VERIFY_WINDOW_MS = 10 * 60 * 1000;
const IP_SEND_WINDOW_MS = 60 * 60 * 1000;
const MAX_SENDS_PER_WINDOW = 5;
const MAX_SENDS_PER_IP_PER_HOUR = 20;
const MAX_VERIFY_ATTEMPTS = 5;

const emailSchema = z.string().email();

function getOtpSecret(): string {
  return (
    process.env.AUTH_SECRET ??
    "caliber-dev-otp-fallback-secret-change-in-production"
  );
}

export function hashOtp(email: string, code: string): string {
  return crypto
    .createHmac("sha256", getOtpSecret())
    .update(`${normalizeEmail(email)}:${code}`)
    .digest("hex");
}

function otpIdentifier(email: string): string {
  return `otp:${normalizeEmail(email)}`;
}

export type RequestOtpResult =
  | { ok: true; email: string; resendAfterSeconds: number }
  | {
      ok: false;
      reason: "invalid_email" | "disposable_email" | "cooldown" | "rate_limited" | "send_failed";
      retryAfterSeconds?: number;
    };

export async function requestEmailOtp({
  email: rawEmail,
  nextPath,
  clientIp,
}: {
  email: string;
  nextPath?: string | null;
  clientIp?: string | null;
}): Promise<RequestOtpResult> {
  if (clientIp) {
    const ipLimit = await checkAndIncrementRateLimit({
      key: `otp:ip:${clientIp}`,
      limit: MAX_SENDS_PER_IP_PER_HOUR,
      windowMs: IP_SEND_WINDOW_MS,
    });
    if (!ipLimit.allowed) {
      return {
        ok: false,
        reason: "rate_limited",
        retryAfterSeconds: ipLimit.retryAfterSeconds,
      };
    }
  }

  const email = normalizeEmail(rawEmail);
  if (!emailSchema.safeParse(email).success) {
    return { ok: false, reason: "invalid_email" };
  }

  if (isDisposableEmail(email)) {
    return { ok: false, reason: "disposable_email" };
  }

  const cooldown = await checkAndIncrementRateLimit({
    key: `otp:cooldown:${email}`,
    limit: 1,
    windowMs: RESEND_COOLDOWN_MS,
  });
  if (!cooldown.allowed) {
    return {
      ok: false,
      reason: "cooldown",
      retryAfterSeconds: cooldown.retryAfterSeconds,
    };
  }

  const sendWindow = await checkAndIncrementRateLimit({
    key: `otp:send:${email}`,
    limit: MAX_SENDS_PER_WINDOW,
    windowMs: SEND_WINDOW_MS,
  });
  if (!sendWindow.allowed) {
    return {
      ok: false,
      reason: "rate_limited",
      retryAfterSeconds: sendWindow.retryAfterSeconds,
    };
  }

  const code = crypto.randomInt(0, 1_000_000).toString().padStart(6, "0");
  const identifier = otpIdentifier(email);
  const hashed = hashOtp(email, code);
  const expires = new Date(Date.now() + OTP_TTL_MS);

  await prisma.$transaction([
    prisma.verificationToken.deleteMany({ where: { identifier } }),
    prisma.verificationToken.create({
      data: { identifier, token: hashed, expires },
    }),
  ]);

  // The link in the email. On Vercel without AUTH_URL, use the project's production address, never localhost.
  const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
  const baseUrl =
    process.env.AUTH_URL ??
    process.env.NEXT_PUBLIC_APP_URL ??
    (vercelUrl ? `https://${vercelUrl}` : "http://localhost:3000");
  const safeNext = safeNextPath(nextPath, "/home");
  const signInUrl = `${baseUrl}/sign-in?email=${encodeURIComponent(email)}&next=${encodeURIComponent(safeNext)}`;

  // No account with this email yet means the code creates one (sign-up), so the email says so.
  const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });

  try {
    await sendOtpEmail({ to: email, code, signInUrl, newAccount: !existing });
  } catch (error) {
    if (!(error instanceof MailSendError)) throw error;
    // The email never left: drop the unused code and the 30 s wait so the student can try again at once.
    console.error("OTP email not sent:", error.message);
    await prisma.verificationToken.deleteMany({ where: { identifier } });
    await resetRateLimit(`otp:cooldown:${email}`);
    return { ok: false, reason: "send_failed" };
  }

  return { ok: true, email, resendAfterSeconds: 30 };
}

export type VerifyOtpResult =
  | {
      ok: true;
      user: {
        id: string;
        email: string;
        name: string | null;
        image: string | null;
        role: string;
      };
    }
  | { ok: false; reason: "invalid" | "expired" | "rate_limited" };

export async function verifyEmailOtp({
  email: rawEmail,
  code: rawCode,
}: {
  email: string;
  code: string;
}): Promise<VerifyOtpResult> {
  const email = normalizeEmail(rawEmail);
  const code = rawCode.replace(/\s+/g, "");

  if (!emailSchema.safeParse(email).success || !/^\d{6}$/.test(code)) {
    return { ok: false, reason: "invalid" };
  }

  const verifyKey = `otp:verify:${email}`;
  const currentLimit = await checkRateLimit({
    key: verifyKey,
    limit: MAX_VERIFY_ATTEMPTS,
  });
  if (!currentLimit.allowed) {
    return { ok: false, reason: "rate_limited" };
  }

  const identifier = otpIdentifier(email);
  const tokenRecord = await prisma.verificationToken.findFirst({
    where: { identifier },
    orderBy: { expires: "desc" },
  });

  if (!tokenRecord) {
    await checkAndIncrementRateLimit({
      key: verifyKey,
      limit: MAX_VERIFY_ATTEMPTS,
      windowMs: VERIFY_WINDOW_MS,
    });
    return { ok: false, reason: "invalid" };
  }

  if (tokenRecord.expires <= new Date()) {
    await prisma.verificationToken.deleteMany({ where: { identifier } });
    return { ok: false, reason: "expired" };
  }

  const expectedHash = hashOtp(email, code);
  const a = Buffer.from(tokenRecord.token, "hex");
  const b = Buffer.from(expectedHash, "hex");
  const matches = a.length === b.length && crypto.timingSafeEqual(a, b);

  if (!matches) {
    const incremented = await checkAndIncrementRateLimit({
      key: verifyKey,
      limit: MAX_VERIFY_ATTEMPTS,
      windowMs: VERIFY_WINDOW_MS,
    });
    if (!incremented.allowed) {
      return { ok: false, reason: "rate_limited" };
    }
    return { ok: false, reason: "invalid" };
  }

  await prisma.verificationToken.deleteMany({ where: { identifier } });
  await resetRateLimit(verifyKey);

  const user = await prisma.user.upsert({
    where: { email },
    update: { emailVerified: new Date() },
    create: {
      email,
      emailVerified: new Date(),
      timeZone: "UTC",
    },
    select: {
      id: true,
      email: true,
      name: true,
      image: true,
      role: true,
    },
  });

  return { ok: true, user };
}
