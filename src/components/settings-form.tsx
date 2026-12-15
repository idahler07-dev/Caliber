"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Compass, Globe } from "@/components/ui/icons";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, Input, Label } from "@/components/ui/controls";

const COMMON_TIME_ZONES = [
  "UTC",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Toronto",
  "America/Sao_Paulo",
  "Europe/London",
  "Europe/Berlin",
  "Europe/Istanbul",
  "Africa/Lagos",
  "Africa/Cairo",
  "Asia/Dubai",
  "Asia/Karachi",
  "Asia/Kolkata",
  "Asia/Dhaka",
  "Asia/Almaty",
  "Asia/Bangkok",
  "Asia/Singapore",
  "Asia/Shanghai",
  "Asia/Seoul",
  "Asia/Tokyo",
  "Australia/Sydney",
] as const;

export function SettingsForm({
  initialName,
  initialTimeZone,
}: {
  initialName: string;
  initialTimeZone: string;
}) {
  const router = useRouter();
  const [name, setName] = React.useState(initialName);
  const [timeZone, setTimeZone] = React.useState(initialTimeZone || "UTC");
  const [saving, setSaving] = React.useState(false);

  const isPreset = (COMMON_TIME_ZONES as readonly string[]).includes(timeZone);

  function detectBrowserZone() {
    try {
      const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (detected) {
        setTimeZone(detected);
        toast(`Detected ${detected}. Click Save to apply.`);
      }
    } catch {
      toast.error("Could not detect browser time zone.");
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(name.trim() ? { name: name.trim() } : {}),
          timeZone: timeZone.trim() || "UTC",
        }),
      });
      if (!res.ok) {
        toast.error("Enter a valid IANA time zone (e.g. UTC or America/New_York).");
        return;
      }
      toast.success("Settings saved and deadlines updated to your time zone.");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="p-6">
      <form onSubmit={handleSave} className="space-y-5">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-ink">Display name &amp; time zone</h2>
          <p className="text-sm text-ink-2">
            Deadlines, home greetings, and email reminders use this time zone. Updating it
            recalculates Applicant Local deadlines right away.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="settings-name">Display name</Label>
            <Input
              id="settings-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Preferred name"
              maxLength={80}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="settings-tz-preset">Common time zones</Label>
            <select
              id="settings-tz-preset"
              className="h-11 w-full rounded-lg border border-border bg-white px-3 text-sm text-ink"
              value={isPreset ? timeZone : "__custom__"}
              onChange={(e) => {
                if (e.target.value !== "__custom__") {
                  setTimeZone(e.target.value);
                }
              }}
            >
              {COMMON_TIME_ZONES.map((z) => (
                <option key={z} value={z}>
                  {z}
                </option>
              ))}
              <option value="__custom__">Other IANA time zone...</option>
            </select>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
          <div className="space-y-1.5">
            <Label htmlFor="settings-tz-iana">IANA time zone identifier</Label>
            <div className="relative">
              <Globe
                className="pointer-events-none absolute top-3.5 left-3 size-4 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="settings-tz-iana"
                value={timeZone}
                onChange={(e) => setTimeZone(e.target.value)}
                placeholder="UTC"
                className="pl-9"
                maxLength={80}
                required
              />
            </div>
          </div>

          <Button
            type="button"
            variant="secondary"
            className="min-h-11 px-4"
            onClick={detectBrowserZone}
          >
            <Compass className="size-4" aria-hidden="true" />
            Use my browser time zone
          </Button>
        </div>

        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={saving}
            aria-busy={saving}
            className="min-h-11 px-5"
          >
            {saving ? "Saving..." : "Save settings"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
