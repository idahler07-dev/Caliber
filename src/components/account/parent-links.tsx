"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, Input, Label, FieldError } from "@/components/ui/controls";
import { CardTitle } from "@/components/ui/data";
import { Users } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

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
    <div className="flex flex-col gap-5">
      <Card className="gap-4">
        <CardTitle icon={Users} title="New parent link" />
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="pl-label">Who is it for? (optional)</Label>
            <Input id="pl-label" value={label} maxLength={60} onChange={(e) => setLabel(e.target.value)} placeholder="Mom" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="pl-email">Email for a weekly summary (optional)</Label>
            <Input id="pl-email" type="email" value={email} maxLength={120} onChange={(e) => setEmail(e.target.value)} placeholder="parent@example.com" />
          </div>
        </div>
        <div>
          <Button onClick={create}>Create a read-only link</Button>
        </div>
        <FieldError msg={error ?? undefined} />
        {url ? (
          <div className="flex flex-col gap-1.5 rounded-[14px] bg-subtle p-4" data-testid="new-link">
            <p className="text-sm font-medium text-ink">Copy this link now. It&apos;s shown only once.</p>
            <code className="block font-mono text-[13px] break-all text-ink-2">{url}</code>
          </div>
        ) : null}
      </Card>
      {links.length > 0 ? (
        <Card className="gap-1 py-2">
          <ul className="flex flex-col divide-y" data-testid="parent-links">
            {links.map((l) => {
              const expired = new Date(l.expiresAt).getTime() <= now;
              const status = l.revokedAt ? "Revoked" : expired ? "Expired" : "Active";
              return (
                <li key={l.id} className="flex items-center gap-3 py-3">
                  <span className={cn("size-2 shrink-0 rounded-full", status === "Active" ? "bg-ok-dot" : "bg-input")} aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-ink">{l.label || "Parent link"}</span>
                    <span className="block truncate text-[13px] text-muted-foreground">
                      {status}
                      {l.lastViewedAt ? ` · last viewed ${new Date(l.lastViewedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}` : ""}
                    </span>
                  </span>
                  {status === "Active" ? (
                    <Button variant="ghost" size="sm" onClick={() => void revoke(l.id)}>
                      Revoke
                    </Button>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </Card>
      ) : null}
    </div>
  );
}
