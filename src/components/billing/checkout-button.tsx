"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { checkoutConfig, type PaidTier } from "@/lib/checkout";

type PaddleGlobal = {
  Environment: { set: (e: string) => void };
  Initialize: (o: { token: string }) => void;
  Checkout: { open: (o: object) => void };
};

let paddleScriptPromise: Promise<void> | null = null;
let initializedKey: string | null = null;

function loadPaddleScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("ssr"));
  const w = window as unknown as { Paddle?: PaddleGlobal };
  if (w.Paddle) return Promise.resolve();
  if (!paddleScriptPromise) {
    paddleScriptPromise = new Promise<void>((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "https://cdn.paddle.com/paddle/v2/paddle.js";
      s.onload = () => resolve();
      s.onerror = () => {
        paddleScriptPromise = null;
        reject(new Error("load"));
      };
      document.head.appendChild(s);
    });
  }
  return paddleScriptPromise;
}

/** Opens Paddle's hosted checkout. The server learns about payment only through the signed webhook. */
export function CheckoutButton({
  tier,
  userId,
  label,
  successUrl,
}: {
  tier: PaidTier;
  userId: string;
  label: string;
  successUrl?: string;
}) {
  const cfg = checkoutConfig(tier);
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  if (!cfg) return <Button disabled>{label} (not open yet)</Button>;

  async function open() {
    if (!cfg || busy) return;
    setBusy(true);
    setError(null);
    try {
      await loadPaddleScript();
      const w = window as unknown as { Paddle?: PaddleGlobal };
      const P = w.Paddle;
      if (!P) {
        setError("Could not load checkout. Try again.");
        return;
      }
      const resolvedSuccessUrl = successUrl
        ? successUrl.startsWith("/") && !successUrl.startsWith("//")
          ? `${window.location.origin}${successUrl}`
          : successUrl
        : `${window.location.origin}/settings/plan?paid=1`;
      const key = `${cfg.sandbox ? "sandbox" : "live"}:${cfg.token}`;
      if (initializedKey !== key) {
        if (cfg.sandbox) P.Environment.set("sandbox");
        P.Initialize({ token: cfg.token });
        initializedKey = key;
      }
      P.Checkout.open({
        items: [{ priceId: cfg.priceId, quantity: 1 }],
        customData: { userId, tier },
        settings: { displayMode: "overlay", successUrl: resolvedSuccessUrl },
      });
    } catch {
      setError("Could not open checkout. Try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-1">
      <Button onClick={open} disabled={busy} loading={busy}>{label}</Button>
      {error ? <p role="alert" className="text-sm text-bad-ink">{error}</p> : null}
    </div>
  );
}
