"use client";

import { TaskArt } from "@/components/ui/task-art";
import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge, Card, Input, Label, Textarea, NativeSelect } from "@/components/ui/controls";
import { MeterBar } from "@/components/ui/data";
import { EmptyState } from "@/components/ui/states";
import { SectionHead } from "@/components/ui/section-head";
import { PromptPicker } from "./prompt-picker";
import { PlatformLogo, PlatformLogoChoice, platformIdForStored } from "./platform-logo";
import { findLibraryPromptByText, platformLabel } from "@/lib/essays/library";

type CustomPlatform = "COMMON_APP" | "COALITION" | "UC";
import { limitState } from "@/lib/essays/text";

export type EssayRow = {
  id: string;
  title: string;
  prompt: string;
  platform: string;
  wordLimit: number | null;
  status: "NOT_STARTED" | "DRAFTING" | "REVIEWING" | "FINAL";
  wordCount: number;
  dueLabel: string | null;
  college: { name: string } | null;
};

const STATUS_LABEL = {
  NOT_STARTED: "Not started",
  DRAFTING: "Drafting",
  REVIEWING: "Reviewing",
  FINAL: "Final",
} as const;
const STATUS_VARIANT = { NOT_STARTED: "muted", DRAFTING: "warn", REVIEWING: "cal", FINAL: "ok" } as const;

// Prompt actions and the controlled form need their handlers before first input.
const subscribeHydration = () => () => {};

export function EssayLibrary({
  essays,
  listColleges,
}: {
  essays: EssayRow[];
  listColleges: { id: string; name: string }[];
}) {
  const router = useRouter();
  const hydrated = React.useSyncExternalStore(subscribeHydration, () => true, () => false);
  const [busy, setBusy] = React.useState<string | null>(null);
  const inFlightRef = React.useRef(false);

  async function post(body: unknown, key: string) {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setBusy(key);
    try {
      const res = await fetch("/api/essays", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        toast.error(data.error === "limit_reached" ? "You have reached the essay limit." : "Could not start that essay.");
        return;
      }
      router.push(`/essays/${data.id}`);
    } catch {
      toast.error("Could not start that essay.");
    } finally {
      inFlightRef.current = false;
      setBusy(null);
    }
  }

  const [title, setTitle] = React.useState("");
  const [prompt, setPrompt] = React.useState("");
  const [limit, setLimit] = React.useState("");
  const [collegeId, setCollegeId] = React.useState("");
  const [customPlatform, setCustomPlatform] = React.useState<CustomPlatform | null>(null);

  return (
    <div className="space-y-7 md:space-y-10">
      <section aria-label="My essays">
        {essays.length > 0 && <SectionHead id="my-essays" icon="essay" title="My essays" />}
        {essays.length === 0 ? (
          <EmptyState
            art={<TaskArt name="essay" className="w-full max-w-[260px]" />}
            title="No essays yet"
            description="Pick a prompt below, or start from your memories."
            action={
              <Button asChild variant="secondary">
                <Link href="/essays/build">Build my essay</Link>
              </Button>
            }
          />
        ) : (
          <ul className="grid gap-3 md:grid-cols-2" data-testid="essay-list">
            {essays.map((e) => {
              const st = limitState(e.wordCount, e.wordLimit);
              return (
                <li key={e.id}>
                  <Card className="h-full gap-3 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="flex min-w-0 items-center gap-2 text-label font-medium text-muted-foreground">
                        {(() => {
                          if (e.college) return null;
                          const hit = findLibraryPromptByText(e.prompt);
                          const id = hit?.group.kind === "platform" ? hit.group.id : platformIdForStored(e.platform);
                          return id ? <PlatformLogo id={id} size="xs" decorative /> : null;
                        })()}
                        {platformLabel(e.platform, e.prompt, e.college?.name)}
                      </span>
                      <Badge variant={STATUS_VARIANT[e.status]}>{STATUS_LABEL[e.status]}</Badge>
                    </div>
                    <Link href={`/essays/${e.id}`} className="text-base font-semibold text-ink hover:underline">
                      {e.title}
                    </Link>
                    <p className="mb-auto line-clamp-2 text-sm text-muted-foreground">{e.prompt}</p>
                    {e.wordLimit && e.wordLimit > 0 ? (
                      <MeterBar value={(e.wordCount / e.wordLimit) * 100} label={`${e.title} word count`} />
                    ) : null}
                    <p className="text-xs text-muted-foreground tabular-nums" aria-live="polite">
                      {e.wordCount}
                      {e.wordLimit ? ` / ${e.wordLimit}` : ""} words
                      {st === "over" ? " (over the limit)" : ""}
                      {e.dueLabel ? ` · due ${e.dueLabel}` : ""}
                    </p>
                  </Card>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="start" inert={!hydrated}>
        <SectionHead id="start" icon="prompts" title="Start from a prompt" />
        <PromptPicker
          listCollegeNames={listColleges.map((c) => c.name)}
          busyKey={busy}
          onStart={(key) => void post({ catalogKey: key }, key)}
        />
      </section>

      <section aria-labelledby="custom" inert={!hydrated}>
        <SectionHead id="custom" icon="recommendations" title="Add another prompt" />
        <Card>
          <form
            className="space-y-4"
            onSubmit={(ev) => {
              ev.preventDefault();
              let parsedLimit: number | null = null;
              if (limit.trim() !== "") {
                const n = Number(limit);
                if (!Number.isInteger(n) || n < 1 || n > 5000) {
                  toast.error("Word limit must be a whole number between 1 and 5000.");
                  return;
                }
                parsedLimit = n;
              }
              void post(
                {
                  title,
                  prompt,
                  wordLimit: parsedLimit,
                  collegeId: collegeId || null,
                  platform: collegeId ? null : customPlatform,
                },
                "custom",
              );
            }}
          >
            <div className="space-y-1.5">
              <p className="text-sm font-medium text-ink">Application (optional)</p>
              <PlatformLogoChoice<CustomPlatform>
                label="Application this prompt is for"
                value={customPlatform}
                onChange={setCustomPlatform}
                options={[
                  { value: "COMMON_APP", platform: "COMMON_APP", text: "Common App" },
                  { value: "COALITION", platform: "COALITION", text: "Coalition on Scoir" },
                  { value: "UC", platform: "UC", text: "University of California" },
                ]}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="e-title">Title</Label>
              <Input id="e-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="e-prompt">Prompt (paste the exact wording)</Label>
              <Textarea id="e-prompt" value={prompt} onChange={(e) => setPrompt(e.target.value)} maxLength={2000} required />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="e-limit">Word limit (optional)</Label>
                <Input id="e-limit" type="number" min={1} max={5000} value={limit} onChange={(e) => setLimit(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="e-college">College (optional)</Label>
                <NativeSelect
                  id="e-college"
                  value={collegeId}
                  onChange={(e) => setCollegeId(e.target.value)}

                >
                  <option value="">No college</option>
                  {listColleges.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </NativeSelect>
              </div>
            </div>
            <Button type="submit" disabled={busy === "custom" || !title.trim() || !prompt.trim()}>
              Add essay
            </Button>
          </form>
        </Card>
      </section>
    </div>
  );
}
