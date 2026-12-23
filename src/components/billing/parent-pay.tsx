"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";

export function ParentPayLink() {
  const [url, setUrl] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  async function make() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const r = await fetch("/api/pay", { method: "POST" });
      const d = (await r.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!r.ok || !d.url) {
        if (r.status === 503) setError("Paid plans are not open yet.");
        else if (r.status === 409) setError("Your account already has an active paid plan.");
        else setError("Could not make a link. Try again.");
        return;
      }
      setUrl(d.url);
    } catch {
      setError("Could not make a link. Try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-2">
      <Button variant="secondary" onClick={make} disabled={busy}>
        {busy ? "Making link..." : "Make a link for a parent to pay"}
      </Button>
      {url ? (
        <div className="rounded-xl bg-subtle p-3" data-testid="pay-link">
          <p className="text-sm font-medium">Send this to your parent. It works for 14 days and only lets them pay.</p>
          <code className="block break-all text-xs">{url}</code>
        </div>
      ) : null}
      {error ? <p role="alert" className="text-sm text-bad">{error}</p> : null}
    </div>
  );
}
