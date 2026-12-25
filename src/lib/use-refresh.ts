"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

/**
 * Save something, then show the page with the server's new data.
 * `busy` stays true until that data is on the page, not only until it is saved.
 *
 * React can miss the moment a refresh's data arrives and leave the update
 * waiting for ever (about 1 start in 100 on Applications). Any state change
 * makes it look again, so this makes a small one while an update is waiting.
 */
export function useRefresh() {
  const router = useRouter();
  const [busy, startTransition] = React.useTransition();
  const [, nudge] = React.useState(0);

  React.useEffect(() => {
    if (!busy) return;
    const t = window.setInterval(() => nudge((n) => n + 1), 300);
    return () => window.clearInterval(t);
  }, [busy]);

  /** Runs `save` first, if given; refreshes only when it returns true. */
  function refresh(save?: () => Promise<boolean>) {
    startTransition(async () => {
      if (!save || (await save())) startTransition(() => router.refresh());
    });
  }

  return [refresh, busy] as const;
}
