import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Verifies a Paddle Billing webhook. Header format: `ts=<unix>;h1=<hex hmac>` where the
 * HMAC-SHA256 is over `${ts}:${rawBody}` with the notification secret.
 */
export function verifyPaddleSignature(
  rawBody: string,
  header: string | null,
  secret: string,
  opts: { toleranceSeconds?: number; now?: number } = {},
): boolean {
  if (!header || !secret) return false;
  const parts = Object.fromEntries(
    header.split(";").map((kv) => {
      const i = kv.indexOf("=");
      return [kv.slice(0, i).trim(), kv.slice(i + 1).trim()];
    }),
  );
  const ts = parts.ts;
  const h1 = parts.h1;
  if (!ts || !h1 || !/^\d+$/.test(ts) || !/^[0-9a-f]{64}$/i.test(h1)) return false;
  const now = opts.now ?? Math.floor(Date.now() / 1000);
  const tol = opts.toleranceSeconds ?? 300;
  if (Math.abs(now - Number(ts)) > tol) return false;
  const expected = createHmac("sha256", secret).update(`${ts}:${rawBody}`).digest();
  const given = Buffer.from(h1, "hex");
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export type PaddleEvent = {
  event_type?: string;
  data?: {
    id?: string;
    status?: string;
    customer_id?: string;
    custom_data?: { userId?: string; tier?: string; regionTier?: string } | null;
    current_billing_period?: { ends_at?: string } | null;
  };
};

export type SubscriptionUpdate = {
  userId: string;
  tier: "FREE" | "PLUS" | "SEASON_PASS";
  status: "ACTIVE" | "PAST_DUE" | "CANCELED" | "EXPIRED";
  paddleCustomerId: string | null;
  paddleSubscriptionId: string | null;
  regionTier: string | null;
  currentPeriodEnd: Date | null;
};

const SEASON_MONTHS = 6;

/** Pure mapping from a verified event to the subscription row we should store (or null to ignore). */
export function subscriptionFromEvent(ev: PaddleEvent, now = new Date()): SubscriptionUpdate | null {
  const d = ev.data;
  const type = ev.event_type ?? "";
  const userId = d?.custom_data?.userId;
  const tierRaw = d?.custom_data?.tier;
  if (!d || !userId || (tierRaw !== "PLUS" && tierRaw !== "SEASON_PASS")) return null;
  const base = {
    userId,
    paddleCustomerId: d.customer_id ?? null,
    regionTier: d.custom_data?.regionTier ?? null,
  };
  if (type === "transaction.completed" && tierRaw === "SEASON_PASS") {
    const end = new Date(now);
    end.setUTCMonth(end.getUTCMonth() + SEASON_MONTHS);
    return { ...base, tier: "SEASON_PASS", status: "ACTIVE", paddleSubscriptionId: null, currentPeriodEnd: end };
  }
  if (type.startsWith("subscription.") && tierRaw === "PLUS") {
    const end = d.current_billing_period?.ends_at ? new Date(d.current_billing_period.ends_at) : null;
    const validEnd = end && !Number.isNaN(end.getTime()) ? end : null;
    const status =
      type === "subscription.canceled" || d.status === "canceled"
        ? "CANCELED"
        : d.status === "past_due"
          ? "PAST_DUE"
          : d.status === "active" || d.status === "trialing"
            ? "ACTIVE"
            : null;
    if (!status) return null;
    return { ...base, tier: "PLUS", status, paddleSubscriptionId: d.id ?? null, currentPeriodEnd: validEnd };
  }
  return null;
}
