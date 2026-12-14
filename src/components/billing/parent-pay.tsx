"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";

export function ParentPayLink() {
  const [url, setUrl] = React.useState<string | null>(null);
  const [error, setError] = React.useState(false);
  async function make() {
    setError(false);
    const r = await fetch("/api/pay", { method: "POST" });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) return setError(true);
    setUrl(d.url);
  }
  return (
    <div className="space-y-2">
      <Button variant="secondary" onClick={make}>Make a link for a parent to pay</Button>
      {url ? (
        <div className="rounded-xl bg-subtle p-3" data-testid="pay-link">
          <p className="text-sm font-medium">Send this to your parent. It works for 14 days and only lets them pay.</p>
          <code className="block break-all text-xs">{url}</code>
        </div>
      ) : null}
      {error ? <p role="alert" className="text-sm text-bad">Could not make a link. Try again.</p> : null}
    </div>
  );
}
