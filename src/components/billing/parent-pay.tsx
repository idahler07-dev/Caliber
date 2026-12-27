"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";

export function ParentPayLink() {
  const [url, setUrl] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState<boolean | null>(null);

  async function copyLink() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      let link = url;
      if (!link) {
        const r = await fetch("/api/pay", { method: "POST" });
        const d = await r.json() as { url?: string };
        if (!r.ok || !d.url) {
          if (r.status === 503) setError("Parent payment links are unavailable.");
          else if (r.status === 409) setError("Your account already has an active paid plan.");
          else setError("Could not make a link. Try again.");
          return;
        }
        link = d.url;
        setUrl(link);
      }
      try {
        await navigator.clipboard.writeText(link);
        setCopied(true);
      } catch {
        setCopied(false);
      }
    } catch {
      setError("Could not make a link. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3 rounded-card border border-line bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-title text-ink">Ask a parent to pay</h2>
          <p className="text-body-sm text-ink-2">The Season Pass payment link expires in 14 days.</p>
        </div>
        <Button variant="secondary" onClick={copyLink} disabled={busy} loading={busy} className="md:h-11">
          Copy link
        </Button>
      </div>
      <div role="status" className="text-body-sm text-ink-2 empty:hidden">
        {copied === true && "Link copied."}
        {copied === false && "Select and copy the link below."}
      </div>
      {url && copied === false && (
        <input
          readOnly
          value={url}
          data-testid="pay-link"
          aria-label="Season Pass payment link"
          className="h-11 w-full rounded-control border border-line px-3 text-body-sm"
          onFocus={(event) => event.currentTarget.select()}
        />
      )}
      {error && <p role="alert" className="text-body-sm text-bad-ink">{error}</p>}
    </div>
  );
}
