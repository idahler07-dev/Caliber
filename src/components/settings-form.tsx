"use client";

import * as React from "react";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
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

function zoneOptions(initial: string, device: string, now: Date | null): SelectOption<string>[] {
  const all: string[] =
    now && typeof Intl.supportedValuesOf === "function" ? Intl.supportedValuesOf("timeZone") : ["UTC"];
  const zones = Array.from(new Set(["UTC", ...all, initial, device].filter(Boolean)));
  return zones.map((z) => {
    const city = z.split("/").pop()!.replace(/_/g, " ");
    const off = now ? offsetOf(z, now) : "";
    return { value: z, label: z === "UTC" ? "UTC" : `${city} (${z.split("/")[0]})`, hint: off, keywords: `${z} ${off}` };
  });
}

type Status = "idle" | "saving" | "saved" | "error" | "blank";

function SaveStatus({ status }: { status: Status }) {
  return (
    <span role="status" className="text-sm text-ink-muted">
      {status === "saving" ? "Saving…" : status === "saved" ? "Saved" : ""}
    </span>
  );
}

function SaveError({ field, retry }: { field: string; retry: () => void }) {
  return (
    <div role="alert" className="flex flex-wrap items-center gap-x-2 text-sm text-bad-ink">
      Could not save {field}.
      <button type="button" onClick={retry} className="min-h-11 min-w-11 font-medium underline underline-offset-4">
        Retry
      </button>
    </div>
  );
}

function useSaveStatus() {
  const [status, setStatus] = React.useState<Status>("idle");
  const revision = React.useRef(0);

  React.useEffect(() => {
    if (status !== "saved") return;
    const timer = window.setTimeout(() => setStatus("idle"), 2000);
    return () => window.clearTimeout(timer);
  }, [status]);

  function change(next: Status) {
    setStatus(next);
    return ++revision.current;
  }

  return { status, change, revision };
}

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
  const [deviceZone, setDeviceZone] = React.useState("");
  const [now, setNow] = React.useState<Date | null>(null);
  const options = React.useMemo(() => zoneOptions(initialTimeZone, deviceZone, now), [initialTimeZone, deviceZone, now]);
  const nameSave = useSaveStatus();
  const zoneSave = useSaveStatus();
  const confirmed = React.useRef({ name: initialName.trim(), timeZone });
  const queue = React.useRef(Promise.resolve());
  const at = email.lastIndexOf("@") + 1;

  React.useEffect(() => {
    setDeviceZone(Intl.DateTimeFormat().resolvedOptions().timeZone || "");
    setNow(new Date());
  }, []);

  // The API requires a zone even for name edits. Read the last successful
  // zone when the write starts, after any earlier requests have settled.
  function save(field: "name" | "timeZone", value: string) {
    const state = field === "name" ? nameSave : zoneSave;
    const revision = state.change("saving");
    queue.current = queue.current.then(async () => {
      if (confirmed.current[field] === value) {
        if (state.revision.current === revision) state.change("idle");
        return;
      }
      try {
        const res = await fetch("/api/settings", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ timeZone: confirmed.current.timeZone, [field]: value }),
        });
        if (!res.ok) throw new Error("Settings update failed");
        confirmed.current[field] = value;
        if (state.revision.current === revision) state.change("saved");
        router.refresh();
      } catch {
        if (state.revision.current === revision) state.change("error");
      }
    });
  }

  function saveName() {
    const trimmed = name.trim();
    setName(trimmed);
    if (!trimmed) {
      if (name || confirmed.current.name) nameSave.change("blank");
      return;
    }
    save("name", trimmed);
  }

  function selectZone(zone: string) {
    setTimeZone(zone);
    save("timeZone", zone);
  }

  return (
    <>
      <dl className="divide-y divide-line rounded-[20px] border border-line bg-surface px-4 sm:px-6">
        <div className="py-5 sm:py-6">
          <dt className="mb-2 flex items-center justify-between gap-2">
            <Label htmlFor="settings-name" className="text-sm font-medium">Display name</Label>
            <SaveStatus status={nameSave.status} />
          </dt>
          <dd>
            <Input
              id="settings-name"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                nameSave.change("idle");
              }}
              onBlur={saveName}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.nativeEvent.isComposing) e.currentTarget.blur();
              }}
              aria-invalid={nameSave.status === "blank"}
              aria-describedby={nameSave.status === "blank" ? "settings-name-error" : undefined}
              placeholder="Preferred name"
              maxLength={80}
              className="rounded-[12px] px-3.5 text-base md:h-11"
            />
            {nameSave.status === "blank" && (
              <p id="settings-name-error" role="alert" className="mt-2 text-sm text-bad-ink">Enter a display name.</p>
            )}
            {nameSave.status === "error" && <SaveError field="display name" retry={saveName} />}
          </dd>
        </div>
        <div className="py-5 sm:py-6">
          <dt className="mb-1 text-sm font-medium text-ink">Email</dt>
          <dd className="text-base text-ink-2 [overflow-wrap:anywhere]">{email.slice(0, at)}<wbr />{email.slice(at)}</dd>
        </div>
        <div className="py-5 sm:py-6">
          <dt className="mb-2 flex items-center justify-between gap-2">
            <span className="text-sm font-medium text-ink">Time zone</span>
            <SaveStatus status={zoneSave.status} />
          </dt>
          <dd>
            <SelectSheet
              label="Time zone"
              value={timeZone}
              options={options}
              onChange={selectZone}
              searchable
              searchPlaceholder="City or UTC offset"
              data-testid="tz-select"
              className="h-11 rounded-[12px] px-3.5 text-base font-normal"
            />
            {zoneSave.status === "error" && <SaveError field="time zone" retry={() => selectZone(timeZone)} />}
            {deviceZone && (
              <button
                type="button"
                onClick={() => selectZone(deviceZone)}
                className="mt-2 flex min-h-11 w-full flex-wrap items-center justify-between gap-x-3 text-left text-sm"
              >
                <span className="font-medium text-ink underline underline-offset-4">Use device time zone</span>
                <span className="text-ink-muted [overflow-wrap:anywhere]">{deviceZone.replace(/_/g, " ")}</span>
              </button>
            )}
          </dd>
        </div>
      </dl>
      <button
        type="button"
        className="mt-4 min-h-12 w-full rounded-[16px] border border-line bg-surface px-4 text-left text-sm font-medium text-ink md:hidden"
        onClick={() => void queue.current.then(() => signOut({ redirectTo: "/" }))}
      >
        Sign out
      </button>
    </>
  );
}
