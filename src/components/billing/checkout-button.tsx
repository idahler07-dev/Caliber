"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { checkoutConfig, type PaidTier } from "@/lib/checkout";

type PaddleGlobal = {
  Environment: { set: (e: string) => void };
  Initialize: (o: { token: string }) => void;
  Checkout: { open: (o: object) => void };
};

/** Opens Paddle's hosted checkout. The server learns about payment only through the signed webhook. */
export function CheckoutButton({ tier, userId, label }: { tier: PaidTier; userId: string; label: string }) {
  const cfg = checkoutConfig(tier);
  const [error, setError] = React.useState<string | null>(null);
  if (!cfg) return <Button disabled>{label} (not open yet)</Button>;

  async function open() {
    if (!cfg) return;
    setError(null);
    const w = window as unknown as { Paddle?: PaddleGlobal };
    if (!w.Paddle) {
      await new Promise<void>((resolve, reject) => {
        const s = document.createElement("script");
        s.src = "https://cdn.paddle.com/paddle/v2/paddle.js";
        s.onload = () => resolve();
        s.onerror = () => reject(new Error("load"));
        document.head.appendChild(s);
      }).catch(() => setError("Could not load checkout. Try again."));
    }
    const P = w.Paddle;
    if (!P) return;
    if (cfg.sandbox) P.Environment.set("sandbox");
    P.Initialize({ token: cfg.token });
    P.Checkout.open({
      items: [{ priceId: cfg.priceId, quantity: 1 }],
      customData: { userId, tier },
      settings: { displayMode: "overlay", successUrl: `${window.location.origin}/settings/plan?paid=1` },
    });
  }
  return (
    <div className="space-y-1">
      <Button onClick={open}>{label}</Button>
      {error ? <p role="alert" className="text-sm text-bad">{error}</p> : null}
    </div>
  );
}
