import crypto from "node:crypto";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { isDisposableEmail, normalizeEmail } from "@/lib/disposable-emails";
import { safeNextPath } from "@/lib/safe-redirect";
import { sendOtpEmail } from "@/server/mail";
import { checkAndIncrementRateLimit } from "@/server/rate-limit";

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
  const secret = process.env.AUTH_SECRET;
  if (secret) return secret;
  if (process.env.NODE_ENV === "production" && process.env.VERCEL_ENV === "production") {
    throw new Error("AUTH_SECRET is required for OTP hashing in production.");
  }
  return "caliber-dev-otp-fallback-secret-change-in-production";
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
      reason: "invalid_email" | "disposable_email" | "cooldown" | "rate_limited";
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

  const previousTokens = await prisma.verificationToken.findMany({
    where: { identifier },
  });

  await prisma.$transaction(async (tx) => {
    await tx.verificationToken.deleteMany({ where: { identifier } });
    await tx.verificationToken.create({
      data: { identifier, token: hashed, expires },
    });
  });

  const baseUrl =
    process.env.AUTH_URL ??
    process.env.NEXT_PUBLIC_APP_URL ??
    "http://localhost:3000";
  const safeNext = safeNextPath(nextPath, "/home");
  const signInUrl = `${baseUrl}/sign-in?email=${encodeURIComponent(email)}&next=${encodeURIComponent(safeNext)}`;

  try {
    await sendOtpEmail({ to: email, code, signInUrl });
  } catch (err) {
    // Roll back the token replacement and refund cooldown/send quota on transient mail failure.
    await prisma.$transaction(async (tx) => {
      await tx.verificationToken.deleteMany({ where: { identifier, token: hashed } });
      for (const prev of previousTokens) {
        if (prev.token !== hashed && prev.expires > new Date()) {
          await tx.verificationToken.upsert({
            where: { identifier_token: { identifier: prev.identifier, token: prev.token } },
            create: { identifier: prev.identifier, token: prev.token, expires: prev.expires },
            update: { expires: prev.expires },
          });
        }
      }
      await tx.rateLimit.deleteMany({ where: { key: `otp:cooldown:${email}` } });
      const sendKey = `otp:send:${email}`;
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`rl:${sendKey}`}::text))`;
      const row = await tx.rateLimit.findUnique({ where: { key: sendKey } });
      if (row && row.count > 0) {
        await tx.rateLimit.update({ where: { key: sendKey }, data: { count: row.count - 1 } });
      }
    }).catch(() => {});
    throw err;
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
  const identifier = otpIdentifier(email);
  const now = new Date();
  const nextReset = new Date(now.getTime() + VERIFY_WINDOW_MS);

  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`rl:${verifyKey}`}::text))`;

    const rl = await tx.rateLimit.findUnique({ where: { key: verifyKey } });
    if (rl && rl.resetAt > now && rl.count >= MAX_VERIFY_ATTEMPTS) {
      return { ok: false as const, reason: "rate_limited" as const };
    }

    const recordFailure = async (): Promise<VerifyOtpResult> => {
      if (!rl || rl.resetAt <= now) {
        await tx.rateLimit.upsert({
          where: { key: verifyKey },
          create: { key: verifyKey, count: 1, resetAt: nextReset },
          update: { count: 1, resetAt: nextReset },
        });
        return { ok: false, reason: "invalid" };
      }
      const updated = await tx.rateLimit.update({
        where: { key: verifyKey },
        data: { count: { increment: 1 } },
      });
      if (updated.count >= MAX_VERIFY_ATTEMPTS) {
        return { ok: false, reason: "rate_limited" };
      }
      return { ok: false, reason: "invalid" };
    };

    const tokenRecord = await tx.verificationToken.findFirst({
      where: { identifier },
      orderBy: { expires: "desc" },
    });

    if (!tokenRecord) {
      return recordFailure();
    }

    if (tokenRecord.expires <= now) {
      await tx.verificationToken.deleteMany({ where: { identifier } });
      return { ok: false as const, reason: "expired" as const };
    }

    const expectedHash = hashOtp(email, code);
    const a = Buffer.from(tokenRecord.token, "hex");
    const b = Buffer.from(expectedHash, "hex");
    const matches = a.length === b.length && crypto.timingSafeEqual(a, b);

    if (!matches) {
      return recordFailure();
    }

    const consumed = await tx.verificationToken.deleteMany({
      where: { identifier, token: tokenRecord.token },
    });
    if (consumed.count !== 1) {
      return { ok: false as const, reason: "invalid" as const };
    }
    await tx.verificationToken.deleteMany({ where: { identifier } });
    await tx.rateLimit.deleteMany({ where: { key: verifyKey } });

    const existing = await tx.user.findUnique({
      where: { email },
      select: { id: true, deletedAt: true },
    });
    if (existing?.deletedAt) {
      return { ok: false as const, reason: "invalid" as const };
    }

    const user = existing
      ? await tx.user.update({
          where: { id: existing.id },
          data: { emailVerified: now },
          select: {
            id: true,
            email: true,
            name: true,
            image: true,
            role: true,
          },
        })
      : await tx.user.create({
          data: {
            email,
            emailVerified: now,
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

    return { ok: true as const, user };
  });
}
