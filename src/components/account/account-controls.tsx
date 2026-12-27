"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Dialog } from "radix-ui";
import { Button } from "@/components/ui/button";
import { Card, Input, Label, FieldError } from "@/components/ui/controls";

type Action = "export" | "delete" | "undo-delete";

function Shield() {
  const id = React.useId();
  return (
    <svg aria-hidden="true" viewBox="0 0 320 360" className="pointer-events-none absolute -right-[3%] -bottom-5 hidden w-[38%] max-w-44 rotate-12 @min-[280px]:block">
      <defs>
        <linearGradient id={id} x2=".85" y2="1">
          <stop stopColor="var(--surface-2)" />
          <stop offset=".55" stopColor="var(--surface-3)" />
          <stop offset="1" stopColor="var(--line-strong)" />
        </linearGradient>
      </defs>
      <path fill="var(--line-strong)" d="M160 6Q230 44 296 53Q311 55 311 71V150Q311 283 160 355Q9 283 9 150V71Q9 55 24 53Q90 44 160 6Z" />
      <path fill={`url(#${id})`} d="M155 5Q224 42 288 51Q303 53 303 69V146Q303 277 155 347Q7 277 7 146V69Q7 53 22 51Q86 42 155 5Z" />
      <path fill="none" stroke="var(--surface)" strokeWidth="5" d="M155 29Q216 60 281 71V146Q281 259 155 322Q29 259 29 146V71Q94 60 155 29Z" />
      <path fill="var(--brand)" d="M49 211H261Q234 263 155 303Q76 263 49 211Z" />
      <path fill="var(--brand-deep)" d="M155 211H261Q234 263 155 303Z" />
      <path fill="var(--surface)" d="M138 147A36 36 0 1 1 172 147L180 187Q181 195 173 195H137Q129 195 130 187Z" />
    </svg>
  );
}

export function AccountControls({ email, purgeAt }: { email: string; purgeAt: string | null }) {
  const router = useRouter();
  const [scheduled, setScheduled] = React.useState(purgeAt);
  const [open, setOpen] = React.useState(false);
  const [confirm, setConfirm] = React.useState("");
  const [error, setError] = React.useState<{ action: Action; message: string; mismatch?: boolean }>();
  const [busy, setBusy] = React.useState<Action | null>(null);
  const locked = React.useRef(false);
  const undo = React.useRef<HTMLButtonElement>(null);
  const trigger = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => setScheduled(purgeAt), [purgeAt]);

  async function run(action: Action) {
    if (locked.current) return;
    locked.current = true;
    setBusy(action);
    setError(undefined);
    try {
      const response = await fetch("/api/account", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(action === "delete" ? { action, confirmEmail: confirm } : { action }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        const mismatch = action === "delete" && body?.error === "confirm_mismatch";
        const message = response.status === 401 ? "Your session expired. Sign in again."
          : response.status === 429 ? "Too many requests. Try again in an hour."
          : mismatch ? "Enter the email shown above."
          : "Something went wrong. Please try again.";
        setError({ action, message, mismatch });
        return;
      }
      if (action === "export") {
        const url = URL.createObjectURL(await response.blob());
        const link = document.createElement("a");
        link.href = url;
        link.download = "caliber-data.json";
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        return;
      }
      const result = await response.json();
      if (!result?.ok || (action === "delete" && !result.purgeAt)) {
        setError({ action, message: "Couldn’t confirm the change. Refresh to check your account." });
        return;
      }
      setScheduled(action === "delete" ? result.purgeAt : null);
      setOpen(false);
      setConfirm("");
      if (action === "undo-delete") requestAnimationFrame(() => trigger.current?.focus());
      router.refresh();
    } catch {
      setError({ action, message: "Couldn’t reach Caliber. Check your connection and try again." });
    } finally {
      locked.current = false;
      setBusy(null);
    }
  }

  return (
    <div className="space-y-4">
      <Card className="@container relative isolate overflow-hidden">
        <Shield />
        <div className="flex flex-col items-start gap-5 @min-[280px]:w-[62%]">
          <div className="space-y-1.5">
            <h2 className="text-h3">Download my data</h2>
            <p className="text-body-sm text-ink-2">Get a JSON file with your profile, college list, essays and practice history.</p>
          </div>
          <Button onClick={() => run("export")} disabled={!!busy} loading={busy === "export"}>Download</Button>
          <FieldError msg={error?.action === "export" ? error.message : undefined} />
        </div>
      </Card>

      <Dialog.Root open={open} onOpenChange={(next) => {
        if (locked.current) return;
        setOpen(next);
        setConfirm("");
        setError(undefined);
      }}>
        {scheduled ? (
          <Card data-testid="deletion-pending" className="items-start">
            <div className="space-y-1.5">
              <h2 className="text-title" role="status">
                Your account is scheduled for deletion on {new Date(scheduled).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })} (UTC).
              </h2>
              <p className="text-body-sm text-ink-2">Parent links are off and will stay off if you undo deletion.</p>
            </div>
            <Button ref={undo} onClick={() => run("undo-delete")} disabled={!!busy} loading={busy === "undo-delete"}>Undo deletion</Button>
            <FieldError msg={error?.action === "undo-delete" ? error.message : undefined} />
          </Card>
        ) : (
          <Card className="flex-row flex-wrap items-center justify-between gap-2 py-4 md:py-4">
            <p className="text-body-sm text-ink-2">You have 7 days to undo deletion.</p>
            <Dialog.Trigger asChild>
              <Button ref={trigger} variant="danger" disabled={!!busy}>Delete account</Button>
            </Dialog.Trigger>
          </Card>
        )}
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[70] bg-ink/30" />
          <Dialog.Content
            className="fixed top-1/2 left-1/2 z-[70] max-h-[90dvh] w-[min(440px,calc(100vw-32px))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-[16px] border border-line bg-surface p-5 shadow-[var(--sh-lg)] sm:p-6"
            onCloseAutoFocus={(event) => {
              if (undo.current) {
                event.preventDefault();
                undo.current.focus();
              }
            }}
          >
            <Dialog.Title className="text-h3">Delete account?</Dialog.Title>
            <Dialog.Description className="mt-2 text-body-sm text-ink-2">
              You have 7 days to undo deletion. After that, your account and data are permanently deleted. Parent links stop working immediately and stay off even if you undo deletion.
            </Dialog.Description>
            <form className="mt-5 space-y-2" onSubmit={(event) => {
              event.preventDefault();
              if (confirm.trim()) void run("delete");
            }}>
              <Label htmlFor="del-confirm" className="block select-text">
                Type your email to confirm
                <span className="mt-1 block text-body-sm font-semibold [overflow-wrap:anywhere]">{email}</span>
              </Label>
              <Input
                id="del-confirm" inputMode="email" autoComplete="off" autoCapitalize="none" spellCheck={false}
                value={confirm} readOnly={!!busy} aria-invalid={error?.mismatch}
                aria-describedby={error?.action === "delete" ? "del-error" : undefined}
                onChange={(event) => { setConfirm(event.target.value); setError(undefined); }}
              />
              <FieldError id="del-error" msg={error?.action === "delete" ? error.message : undefined} />
              <div className="flex flex-col-reverse justify-end gap-2 pt-4 sm:flex-row">
                <Dialog.Close asChild><Button type="button" variant="secondary" disabled={!!busy}>Cancel</Button></Dialog.Close>
                <Button type="submit" variant="danger" loading={busy === "delete"} disabled={!confirm.trim() || !!busy}>Delete account</Button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
