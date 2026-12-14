export type PaidTier = "PLUS" | "SEASON_PASS";

export type CheckoutConfig = { token: string; priceId: string; sandbox: boolean };

/** Checkout is available only when the public Paddle token and that tier's price id are both set. */
export function checkoutConfig(
  tier: PaidTier,
  env: Record<string, string | undefined> = {
    token: process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN,
    plus: process.env.NEXT_PUBLIC_PADDLE_PRICE_PLUS,
    season: process.env.NEXT_PUBLIC_PADDLE_PRICE_SEASON,
    env: process.env.NEXT_PUBLIC_PADDLE_ENV,
  },
): CheckoutConfig | null {
  const token = env.token?.trim();
  const priceId = (tier === "PLUS" ? env.plus : env.season)?.trim();
  if (!token || !priceId || !/^pri_[A-Za-z0-9]+$/.test(priceId)) return null;
  return { token, priceId, sandbox: env.env !== "production" };
}
