import { prisma } from "@/lib/db";

export type RateLimitResult = {
  allowed: boolean;
  count: number;
  remaining: number;
  resetAt: Date;
  retryAfterSeconds: number;
};

export async function checkRateLimit({
  key,
  limit,
}: {
  key: string;
  limit: number;
}): Promise<RateLimitResult> {
  const now = new Date();
  const row = await prisma.rateLimit.findUnique({ where: { key } });
  if (!row || row.resetAt <= now) {
    return {
      allowed: true,
      count: 0,
      remaining: limit,
      resetAt: now,
      retryAfterSeconds: 0,
    };
  }

  const remaining = Math.max(0, limit - row.count);
  const retryAfterSeconds = Math.max(
    1,
    Math.ceil((row.resetAt.getTime() - now.getTime()) / 1000),
  );

  return {
    allowed: row.count < limit,
    count: row.count,
    remaining,
    resetAt: row.resetAt,
    retryAfterSeconds,
  };
}

export async function checkAndIncrementRateLimit({
  key,
  limit,
  windowMs,
}: {
  key: string;
  limit: number;
  windowMs: number;
}): Promise<RateLimitResult> {
  const now = new Date();
  const nextReset = new Date(now.getTime() + windowMs);

  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`rl:${key}`}::text))`;
    const existing = await tx.rateLimit.findUnique({ where: { key } });

    if (!existing || existing.resetAt <= now) {
      const created = await tx.rateLimit.upsert({
        where: { key },
        update: { count: 1, resetAt: nextReset },
        create: { key, count: 1, resetAt: nextReset },
      });
      return {
        allowed: true,
        count: created.count,
        remaining: Math.max(0, limit - created.count),
        resetAt: created.resetAt,
        retryAfterSeconds: Math.ceil(windowMs / 1000),
      };
    }

    if (existing.count >= limit) {
      return {
        allowed: false,
        count: existing.count,
        remaining: 0,
        resetAt: existing.resetAt,
        retryAfterSeconds: Math.max(
          1,
          Math.ceil((existing.resetAt.getTime() - now.getTime()) / 1000),
        ),
      };
    }

    const updated = await tx.rateLimit.update({
      where: { key },
      data: { count: { increment: 1 } },
    });

    return {
      allowed: true,
      count: updated.count,
      remaining: Math.max(0, limit - updated.count),
      resetAt: updated.resetAt,
      retryAfterSeconds: Math.max(
        1,
        Math.ceil((updated.resetAt.getTime() - now.getTime()) / 1000),
      ),
    };
  });
}

export async function resetRateLimit(key: string): Promise<void> {
  await prisma.rateLimit.deleteMany({ where: { key } });
}
