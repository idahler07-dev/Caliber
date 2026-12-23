"use client";

import * as React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Check } from "@/components/ui/icons";

/* While checkout is closed: ask to hear when a plan opens. Saved on the server; tap again to undo. */
export function WaitlistButton({ tier, initialOn, label }: { tier: "PLUS" | "SEASON_PASS"; initialOn: boolean; label: string }) {
  const [on, setOn] = React.useState(initialOn);
  const [busy, setBusy] = React.useState(false);
  async function toggle() {
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ tier, on: !on }),
      });
      if (!res.ok) {
        toast.error("Could not save. Try again.");
        return;
      }
      setOn(!on);
    } catch {
      toast.error("Could not save. Try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <Button variant={on ? "secondary" : "default"} onClick={toggle} disabled={busy} aria-pressed={on} className="w-full">
      {on ? (
        <>
          <Check className="size-4" aria-hidden="true" />
          We&apos;ll email you
        </>
      ) : (
        label
      )}
    </Button>
  );
}
