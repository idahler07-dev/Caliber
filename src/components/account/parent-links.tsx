"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, Input, Label } from "@/components/ui/controls";

export type LinkRow = { id: string; label: string | null; expiresAt: string; revokedAt: string | null; lastViewedAt: string | null };

export function ParentLinks({ links }: { links: LinkRow[] }) {
  const router = useRouter();
  const [label, setLabel] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [url, setUrl] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  async function create() {
    setError(null);
    const r = await fetch("/api/parent", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ label, parentEmail: email.trim() || null }) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) return setError(r.status === 403 ? "You can have 3 active links. Revoke one first." : "Could not create the link.");
    setUrl(d.url);
    setLabel("");
    setEmail("");
    router.refresh();
  }
  async function revoke(id: string) {
    await fetch("/api/parent", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ id }) });
    router.refresh();
  }
  const now = Date.now();
  return (
    <div className="space-y-6">
      <Card className="gap-3">
        <Label htmlFor="pl-label">Who is this link for? (optional)</Label>
        <Input id="pl-label" value={label} maxLength={60} onChange={(e) => setLabel(e.target.value)} placeholder="Mom" />
        <Label htmlFor="pl-email">Parent email for a weekly summary (optional)</Label>
        <Input id="pl-email" type="email" value={email} maxLength={120} onChange={(e) => setEmail(e.target.value)} placeholder="parent@example.com" />
        <Button onClick={create}>Create a read-only link</Button>
        {error ? <p role="alert" className="text-sm text-bad">{error}</p> : null}
        {url ? (
          <div className="space-y-1 rounded-xl bg-subtle p-3" data-testid="new-link">
            <p className="text-sm font-medium">Copy this link now. It is shown only once.</p>
            <code className="block break-all text-xs">{url}</code>
          </div>
        ) : null}
      </Card>
      <ul className="space-y-2" data-testid="parent-links">
        {links.map((l) => {
          const expired = new Date(l.expiresAt).getTime() <= now;
          const status = l.revokedAt ? "Revoked" : expired ? "Expired" : "Active";
          return (
            <li key={l.id}><Card className="flex-row items-center justify-between py-3">
              <span className="text-sm">{l.label || "Parent link"} · {status}
                {l.lastViewedAt ? ` · last viewed ${new Date(l.lastViewedAt).toLocaleDateString()}` : ""}</span>
              {status === "Active" ? <Button variant="secondary" onClick={() => void revoke(l.id)}>Revoke</Button> : null}
            </Card></li>
          );
        })}
      </ul>
    </div>
  );
}
