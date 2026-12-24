"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Compass } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/controls";
import { SelectSheet, type SelectOption } from "@/components/ui/SelectSheet";

/* "GMT+5" for a zone, now. */
function offsetOf(zone: string, now: Date): string {
  try {
    const part = new Intl.DateTimeFormat("en-US", { timeZone: zone, timeZoneName: "shortOffset" })
      .formatToParts(now)
      .find((p) => p.type === "timeZoneName");
    return part?.value.replace("GMT", "UTC") || "UTC";
  } catch {
    return "";
  }
}

function zoneOptions(): SelectOption<string>[] {
  const now = new Date();
  const all: string[] =
    typeof Intl.supportedValuesOf === "function" ? Intl.supportedValuesOf("timeZone") : ["UTC"];
  const zones = all.includes("UTC") ? all : ["UTC", ...all];
  return zones.map((z) => {
    const city = z.split("/").pop()!.replace(/_/g, " ");
    const off = offsetOf(z, now);
    return { value: z, label: z === "UTC" ? "UTC" : `${city} (${z.split("/")[0]})`, hint: off, keywords: `${z} ${off}` };
  });
}

/* General settings as one card: email, display name, time zone. */
export function SettingsForm({
  email,
  initialName,
  initialTimeZone,
}: {
  email: string;
  initialName: string;
  initialTimeZone: string;
}) {
  const router = useRouter();
  const [name, setName] = React.useState(initialName);
  const [timeZone, setTimeZone] = React.useState(initialTimeZone || "UTC");
  const [saving, setSaving] = React.useState(false);
  const options = React.useMemo(zoneOptions, []);
  const dirty = name.trim() !== initialName.trim() || timeZone !== initialTimeZone;

  function detect() {
    try {
      const z = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (z) setTimeZone(z);
    } catch {
      toast.error("Could not detect your time zone.");
    }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...(name.trim() ? { name: name.trim() } : {}), timeZone }),
      });
      if (!res.ok) {
        toast.error("Could not save. Check the time zone and try again.");
        return;
      }
      toast.success("Saved. Deadlines now show in your time zone.");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="overflow-hidden rounded-2xl border border-line bg-surface">
      <dl className="divide-y divide-line">
        <div className="grid gap-2 px-4 py-4 sm:grid-cols-[200px_minmax(0,1fr)] sm:px-6 sm:py-5 sm:items-center">
          <dt className="text-sm font-medium text-ink">Email</dt>
          <dd className="min-w-0 text-sm break-all text-ink-2">{email}</dd>
        </div>
        <div className="grid gap-2 px-4 py-4 sm:grid-cols-[200px_minmax(0,1fr)] sm:px-6 sm:py-5 sm:items-center">
          <dt>
            <Label htmlFor="settings-name">Display name</Label>
          </dt>
          <dd>
            <Input
              id="settings-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Preferred name"
              maxLength={80}
              className="max-w-md"
            />
          </dd>
        </div>
        <div className="grid gap-2 px-4 py-4 sm:grid-cols-[200px_minmax(0,1fr)] sm:px-6 sm:py-5 sm:items-start">
          <dt className="sm:pt-2.5">
            <span className="text-sm font-medium text-ink">Time zone</span>
            <span className="block text-[13px] text-muted-foreground">Deadlines and reminders</span>
          </dt>
          <dd className="flex max-w-md min-w-0 flex-col gap-2">
            <SelectSheet
              label="Time zone"
              value={timeZone}
              options={options}
              onChange={setTimeZone}
              searchable
              searchPlaceholder="City or UTC offset"
              data-testid="tz-select"
              footer={
                <button
                  type="button"
                  onClick={detect}
                  className="flex min-h-11 w-full items-center gap-2 rounded-[8px] px-3 text-sm font-medium text-ink hover:bg-subtle"
                >
                  <Compass className="size-4" aria-hidden="true" />
                  Detect automatically
                </button>
              }
            />
            <button
              type="button"
              onClick={detect}
              className="inline-flex min-h-11 items-center gap-2 self-start text-[13px] text-ink-2 underline underline-offset-4 hover:text-ink"
            >
              <Compass className="size-4" aria-hidden="true" />
              Detect automatically
            </button>
          </dd>
        </div>
      </dl>
      <div className="flex justify-end border-t border-line bg-subtle px-5 py-3">
        <Button type="submit" className="min-h-11 max-sm:w-full" disabled={saving || !dirty} aria-busy={saving}>
          {saving ? "Saving…" : "Save"}
        </Button>
      </div>
    </form>
  );
}
