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
  let ts: string | undefined;
  const h1s: string[] = [];
  for (const kv of header.split(";")) {
    const i = kv.indexOf("=");
    if (i <= 0) continue;
    const k = kv.slice(0, i).trim();
    const v = kv.slice(i + 1).trim();
    if (k === "ts") ts = v;
    else if (k === "h1" && v) h1s.push(v);
  }
  if (!ts || h1s.length === 0 || !/^\d+$/.test(ts)) return false;
  const now = opts.now ?? Math.floor(Date.now() / 1000);
  const tol = opts.toleranceSeconds ?? 300;
  if (Math.abs(now - Number(ts)) > tol) return false;
  const expected = createHmac("sha256", secret).update(`${ts}:${rawBody}`).digest();
  return h1s.some((h1) => {
    if (!/^[0-9a-f]{64}$/i.test(h1)) return false;
    const given = Buffer.from(h1, "hex");
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
}

export type PaddleEvent = {
  event_type?: string;
  occurred_at?: string;
  data?: {
    id?: string;
    status?: string;
    customer_id?: string;
    items?: { price?: { id?: string } | null }[];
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
  if (!d || !userId) return null;

  const plusPrice = (process.env.PADDLE_PRICE_PLUS || process.env.NEXT_PUBLIC_PADDLE_PRICE_PLUS)?.trim() || null;
  const seasonPrice = (process.env.PADDLE_PRICE_SEASON || process.env.NEXT_PUBLIC_PADDLE_PRICE_SEASON)?.trim() || null;
  let tier: "PLUS" | "SEASON_PASS" | null =
    tierRaw === "PLUS" || tierRaw === "SEASON_PASS" ? tierRaw : null;

  if (plusPrice || seasonPrice) {
    if (!d.items || d.items.length === 0) return null;
    const priceIds = d.items
      .map((it) => it?.price?.id?.trim())
      .filter((id): id is string => Boolean(id));
    if (priceIds.length === 0) return null;
    const matched = priceIds.map((pid) =>
      plusPrice && pid === plusPrice
        ? "PLUS"
        : seasonPrice && pid === seasonPrice
          ? "SEASON_PASS"
          : null,
    );
    if (matched.some((t) => t === null)) return null;
    const unique = new Set(matched);
    if (unique.size !== 1) return null;
    const priceTier = matched[0]!;
    if (tierRaw && tierRaw !== priceTier) return null;
    tier = priceTier;
  }

  if (!tier) return null;

  const base = {
    userId,
    paddleCustomerId: d.customer_id ?? null,
    regionTier: d.custom_data?.regionTier ?? null,
  };
  if (type === "transaction.completed" && tier === "SEASON_PASS") {
    if (d.status && d.status !== "completed") return null;
    const occurredAt = ev.occurred_at ? new Date(ev.occurred_at) : null;
    const anchor = occurredAt && !Number.isNaN(occurredAt.getTime()) ? occurredAt : now;
    const end = new Date(anchor);
    end.setUTCMonth(end.getUTCMonth() + SEASON_MONTHS);
    return { ...base, tier: "SEASON_PASS", status: "ACTIVE", paddleSubscriptionId: null, currentPeriodEnd: end };
  }
  if (type.startsWith("subscription.") && tier === "PLUS") {
    const end = d.current_billing_period?.ends_at ? new Date(d.current_billing_period.ends_at) : null;
    const validEnd = end && !Number.isNaN(end.getTime()) ? end : null;
    const status =
      type === "subscription.canceled" || d.status === "canceled" || d.status === "paused"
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
