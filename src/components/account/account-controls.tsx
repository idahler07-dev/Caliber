"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, Input, Label, FieldError } from "@/components/ui/controls";
import { CardTitle } from "@/components/ui/data";
import { Database } from "@/components/ui/icons";

export function AccountControls({ email, purgeAt }: { email: string; purgeAt: string | null }) {
  const router = useRouter();
  const [confirm, setConfirm] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  async function post(action: string, extra?: object) {
    return fetch("/api/account", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ action, ...extra }),
    });
  }
  async function download() {
    setBusy(true);
    try {
      const r = await post("export");
      if (!r.ok) return setError("Could not prepare your data.");
      const url = URL.createObjectURL(await r.blob());
      const a = document.createElement("a");
      a.href = url; a.download = "caliber-data.json"; a.click();
      URL.revokeObjectURL(url);
    } finally { setBusy(false); }
  }
  async function del() {
    setError(null);
    const r = await post("delete", { confirmEmail: confirm });
    if (!r.ok) return setError("The email does not match.");
    router.refresh();
  }
  async function undo() {
    await post("undo-delete");
    router.refresh();
  }

  return (
    <Card className="gap-4 p-5 sm:p-7" aria-labelledby="data-heading">
      <div id="data-heading">
        <CardTitle icon={Database} title="Your data" />
      </div>
      <div className="flex flex-col-reverse items-start gap-3 sm:flex-row-reverse sm:items-center sm:justify-end">
        <Button variant="secondary" onClick={download} disabled={busy}>Download my data</Button>
        <p className="text-sm text-muted-foreground">A JSON file with everything we store about you.</p>
      </div>
      {purgeAt ? (
        <div className="flex flex-col items-start gap-3 rounded-[14px] bg-subtle p-4" data-testid="deletion-pending">
          <p className="text-sm font-medium">
            Your account is scheduled for deletion on {new Date(purgeAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}.
          </p>
          <Button onClick={undo}>Undo deletion</Button>
        </div>
      ) : (
        <div className="mt-2 flex flex-col gap-3 border-t pt-6">
          <h2 className="text-base font-semibold text-bad-ink">Delete my account</h2>
          <p className="text-sm text-ink-2">You have 7 days to undo deletion. After that, your data is permanently deleted.</p>
          <Label htmlFor="del-confirm">Type your email to confirm</Label>
          <Input id="del-confirm" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder={email} autoComplete="off" />
          <div><Button variant="destructive" onClick={del} disabled={!confirm.trim()}>Delete my account</Button></div>

        </div>
      )}
      <FieldError msg={error ?? undefined} />
    </Card>
  );
}
