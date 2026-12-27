"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, Input, Label, FieldError } from "@/components/ui/controls";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/components/ui/kit";

type LinkRow = {
  id: string;
  name: string;
  status: "Active" | "Expired" | "Revoked";
  expires: string;
  viewed: string | null;
};

function Voices() {
  const id = React.useId();
  return (
    <svg aria-hidden="true" viewBox="0 0 108 84" className="pointer-events-none absolute top-0 right-0 w-16 sm:w-24">
      <defs>
        <linearGradient id={id} x2=".3" y2="1">
          <stop stopColor="var(--ink-2)" />
          <stop offset="1" stopColor="var(--ink)" />
        </linearGradient>
        <linearGradient id={id + "-front"} x2=".25" y2="1">
          <stop stopColor="var(--color-brand-tint-line)" />
          <stop offset=".55" stopColor="var(--brand)" />
          <stop offset="1" stopColor="var(--brand-deep)" />
        </linearGradient>
      </defs>
      <g transform="rotate(8 77 22)">
        <path fill={`url(#${id})`} d="M62 -3h34q12 0 12 12v18q0 10-9 12v10q0 4-4 1L81 39H62q-12 0-12-12V9Q50-3 62-3Z" />
        <path stroke="var(--surface)" strokeOpacity=".65" strokeWidth="3" strokeLinecap="round" d="M63 11h29m-16 9h16" />
      </g>
      <g transform="rotate(-7 43 46)">
        <path fill={`url(#${id}-front)`} stroke="var(--surface)" strokeWidth="3" d="M20 17h45q14 0 14 14v24q0 14-14 14H37L21 80q-4 3-4-2V69Q6 67 6 55V31q0-14 14-14Z" />
        <path d="M11 34q0-12 11-12h38" stroke="var(--surface)" strokeOpacity=".32" strokeWidth="2" strokeLinecap="round" fill="none" />
        {[27, 42, 57].map((x) => <circle key={x} cx={x} cy="43" r="4" fill="var(--surface)" />)}
      </g>
    </svg>
  );
}

function NewLink({ url, onHide }: { url: string; onHide: () => void }) {
  const input = React.useRef<HTMLInputElement>(null);
  const [copy, setCopy] = React.useState<"ready" | "pending" | "copied" | "manual">("ready");

  async function copyLink() {
    setCopy("pending");
    try {
      await navigator.clipboard.writeText(url);
      setCopy("copied");
    } catch {
      input.current?.focus();
      input.current?.select();
      setCopy("manual");
    }
  }

  return (
    <div data-testid="new-link" className="grid min-w-0 gap-3">
      <p role="status" className="text-body-sm font-medium">Copy this link now. It’s shown only once.</p>
      <Input ref={input} aria-label="Read-only parent link" readOnly value={url} onFocus={(e) => e.target.select()} />
      <div className="flex flex-wrap gap-2">
        <Button disabled={copy === "pending"} onClick={copyLink} aria-live="polite">
          {copy === "copied" ? "Copied" : "Copy"}
        </Button>
        <Button variant="ghost" disabled={copy === "pending"} onClick={onHide}>Hide link</Button>
      </div>
      <FieldError msg={copy === "manual" ? "Clipboard unavailable. Copy the selected link manually." : undefined} />
    </div>
  );
}

export function ParentLinks({ links, limit }: { links: LinkRow[]; limit: number }) {
  const router = useRouter();
  const [refreshing, startRefresh] = React.useTransition();
  const [pending, setPending] = React.useState<string | null>(null);
  const [error, setError] = React.useState<{ action: string; message: string } | null>(null);
  // Only the POST response contains the URL. Keep it through a list refresh, never in storage.
  const [created, setCreated] = React.useState<{ id: string; url: string } | null>(null);
  const busy = pending !== null || refreshing;
  const full = links.filter((link) => link.status === "Active").length >= limit;
  const limitMessage = `You have ${limit} active links. Turn one off to create another.`;

  async function update(action: string, form?: FormData) {
    if (busy) return;
    setError(null);
    setPending(action);
    try {
      const body = form
        ? { label: form.get("label"), parentEmail: String(form.get("email")).trim() || null }
        : { id: action };
      const response = await fetch("/api/parent", {
        method: form ? "POST" : "DELETE",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json();
      if (response.ok && form && data.id && data.url) {
        setCreated({ id: data.id, url: data.url });
      } else if (response.ok && !form && data.ok) {
        setCreated((current) => current?.id === action ? null : current);
      } else if (data.error === "limit_reached") {
        setError({ action, message: limitMessage });
      } else if (response.status === 401) {
        setError({ action, message: "Sign in again to manage parent links." });
        return;
      } else if (form && response.status === 400) {
        setError({ action, message: "Enter a valid email address or leave it blank." });
        return;
      } else {
        throw new Error("Parent link update failed");
      }
      startRefresh(() => router.refresh());
    } catch {
      setError({ action, message: form ? "Couldn’t create the link. Try again." : "Couldn’t turn off this link. Try again." });
    } finally {
      setPending(null);
    }
  }

  return (
    <div className="flex max-w-[640px] flex-col gap-6">
      <Card className="relative gap-5 overflow-hidden rounded-[20px]">
        <Voices />
        <div className="space-y-1">
          <h2 className="pr-12 text-h3 sm:pr-24">Share your progress</h2>
          <p className="text-body-sm text-ink-2 sm:pr-24">
            Anyone with this read-only link can see your colleges, application steps and dates. Essays and budget stay private.
          </p>
        </div>
        {created ? (
          <NewLink url={created.url} onHide={() => setCreated(null)} />
        ) : full ? (
          <p role="status" className="text-body-sm text-ink-2">{limitMessage}</p>
        ) : (
          <form className="flex flex-col gap-4" onSubmit={(event) => {
            event.preventDefault();
            void update("create", new FormData(event.currentTarget));
          }}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="pl-label">Name <span className="font-normal text-ink-muted">(optional)</span></Label>
                <Input id="pl-label" name="label" disabled={busy} maxLength={60} placeholder="Mom" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="pl-email">Email <span className="font-normal text-ink-muted">(optional)</span></Label>
                <Input id="pl-email" name="email" type="email" disabled={busy} maxLength={120} placeholder="parent@example.com" aria-describedby="pl-weekly" />
                <p className="text-caption text-ink-muted" id="pl-weekly">For a weekly progress summary.</p>
              </div>
            </div>
            <FieldError msg={error?.action === "create" ? error.message : undefined} />
            <Button type="submit" className="w-full sm:w-fit" disabled={busy} loading={pending === "create"}>Create link</Button>
          </form>
        )}
      </Card>
      {links.length > 0 && (
        <section aria-label="Parent links">
          <h3 className="mb-1 text-title">Parent links</h3>
          <ul className="divide-y divide-line-subtle" data-testid="parent-links">
            {links.map((link) => (
              <li key={link.id} className="flex min-h-14 items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-body font-medium [overflow-wrap:anywhere]">{link.name}</p>
                  <p className="text-caption text-ink-muted">
                    {link.status === "Active" ? `Active until ${link.expires}` : link.status}
                    {link.viewed && ` · Last viewed ${link.viewed}`}
                  </p>
                  <FieldError msg={error?.action === link.id ? error.message : undefined} />
                </div>
                {link.status === "Active" && (
                  <Menu>
                    <MenuTrigger asChild>
                      <Button variant="ghost" size="icon" disabled={busy} aria-label={`More options for ${link.name}`}>
                        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          {[5, 12, 19].map((x) => <circle key={x} cx={x} cy="12" r="2" />)}
                        </svg>
                      </Button>
                    </MenuTrigger>
                    <MenuContent align="end">
                      <MenuItem danger className="h-11" onSelect={() => void update(link.id)}>Turn off</MenuItem>
                    </MenuContent>
                  </Menu>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
