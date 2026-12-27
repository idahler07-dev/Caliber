"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export const FREE_CHECK_RESULT_KEY = "caliber:free-check-result";

/**
 * After sign-in, saves a free SAT check taken while signed out (issue 62). Runs once:
 * the stored result is removed whether it saves or has expired.
 */
export function ClaimFreeCheck() {
  const router = useRouter();
  React.useEffect(() => {
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(FREE_CHECK_RESULT_KEY);
    } catch {
      return;
    }
    if (!raw) return;
    let token: string | null = null;
    try {
      token = (JSON.parse(raw) as { resultToken?: string }).resultToken ?? null;
    } catch {
      token = null;
    }
    if (!token) {
      try {
        localStorage.removeItem(FREE_CHECK_RESULT_KEY);
      } catch {
        /* ignore */
      }
      return;
    }
    void fetch("/api/sat/diagnostic/claim", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ resultToken: token }),
    })
      .then(async (r) => {
        if (!r.ok && r.status !== 400 && r.status !== 404) return;
        const d = await r.json().catch(() => ({}));
        try {
          localStorage.removeItem(FREE_CHECK_RESULT_KEY);
        } catch {
          /* ignore */
        }
        if (r.ok && d.claimed) {
          toast("Your free SAT check is saved to your SAT progress.");
          router.refresh();
        }
      })
      .catch(() => {
        /* Keep stored result so we retry after reconnect. */
      });
  }, [router]);
  return null;
}
