"use client";

import * as React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

/* While checkout is closed: ask to hear when a plan opens. Saved on the server; tap again to undo. */
export function WaitlistButton({ tier, initialOn }: { tier: "PLUS" | "SEASON_PASS"; initialOn: boolean }) {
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
    <Button variant={on ? "secondary" : "default"} onClick={toggle} disabled={busy} aria-pressed={on} className="w-full shadow-none md:h-11">
      {on ? "You’re on the list" : "Join the waitlist"}
    </Button>
  );
}
