"use client";

import { TaskArt } from "@/components/ui/task-art";
import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea, NativeSelect } from "@/components/ui/controls";
import { Sheet } from "@/components/ui/overlays";
import { cn } from "@/lib/utils";
import { PromptPicker } from "./prompt-picker";
import { PlatformLogoChoice } from "./platform-logo";
import { platformLabel } from "@/lib/essays/library";

type CustomPlatform = "COMMON_APP" | "COALITION" | "UC";
import { limitState } from "@/lib/essays/text";

export type EssayRow = {
  id: string;
  title: string;
  prompt: string;
  excerpt: string;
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
type Step = "new" | "main" | "college" | "custom";

// Prompt actions and the controlled form need their handlers before first input.
const subscribeHydration = () => () => {};

export function EssayLibrary({
  essays,
  listColleges,
}: {
  essays: EssayRow[];
  listColleges: { id: string; name: string; slug: string }[];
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
      if (!res.ok || !data.id) {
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

  const [step, setStep] = React.useState<Step | null>(null);
  const picker = {
    listColleges,
    busyKey: busy,
    onStart: (key: string) => void post({ catalogKey: key }, key),
    onCustom: () => setStep("custom"),
  };
  const tile = "flex w-full min-w-0 flex-col rounded-xl border border-line bg-surface px-4 py-3 text-left motion-safe:transition hover:border-line-strong hover:shadow-sm motion-safe:hover:-translate-y-0.5 sm:h-[280px] sm:py-4";
  return (
    <div className="mx-auto grid max-w-[1060px] min-w-0 gap-6 xl:grid-cols-[minmax(0,1fr)_280px]">
      {essays.length ? <>
        <ul className="grid min-w-0 content-start gap-3 sm:grid-cols-3" data-testid="essay-list">
          <li className="min-w-0">
            <button type="button" disabled={!hydrated} onClick={() => setStep("new")}
              className={cn(tile, "min-h-14 cursor-pointer items-center justify-center border-dashed border-line-strong bg-surface-2 text-sm font-semibold hover:bg-surface")}>
              New essay
            </button>
          </li>
          {essays.map(e => (
            <li key={e.id} className="min-w-0">
              <Link href={`/essays/${e.id}`} className={cn(tile, "min-h-[88px] justify-center gap-1 no-underline sm:gap-3")}>
                <span className="truncate text-xs text-ink-2">{platformLabel(e.platform, e.prompt, e.college?.name)}</span>
                <span className="line-clamp-2 text-base leading-5 font-semibold tracking-tight [overflow-wrap:anywhere]">{e.title}</span>
                <span className="hidden flex-1 overflow-hidden font-passage text-[13px] leading-5 whitespace-pre-line text-ink-2 [overflow-wrap:anywhere] sm:block">{e.excerpt}</span>
                <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-2 sm:border-t sm:border-line-subtle sm:pt-3">
                  <span className="tabular-nums">
                    {e.wordCount}{e.wordLimit ? ` of ${e.wordLimit}` : ""} words
                    {limitState(e.wordCount, e.wordLimit) === "over" && <strong className="text-bad-ink"> (over limit)</strong>}
                  </span>
                  <span className="ml-auto">{STATUS_LABEL[e.status]}</span>
                  {e.dueLabel && <span className="w-full">Due {e.dueLabel}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <aside className="relative isolate self-start overflow-hidden rounded-2xl border border-line bg-linear-to-br from-surface via-surface to-brand-tint p-4 xl:pb-28">
          <TaskArt name="essay" className="pointer-events-none absolute right-0 bottom-0 -z-10 w-[42%] max-w-[210px] xl:w-4/5" />
          <h2 className="max-w-[62%] text-lg leading-6 font-semibold tracking-tight xl:max-w-none">Not sure what to write?</h2>
          <Button asChild variant="secondary" className="mt-4"><Link href="/essays/build">Find my topic</Link></Button>
        </aside>
      </> : (
        <section className="relative isolate overflow-hidden rounded-[20px] border border-line bg-linear-to-br from-surface via-surface to-brand-tint p-4 sm:p-6 xl:col-span-2">
          <TaskArt name="essay" className="pointer-events-none absolute right-0 bottom-0 -z-10 w-[46%] max-w-[310px]" />
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">Write your first essay</h2>
          <div className="mt-5 flex flex-col items-start gap-2 sm:flex-row">
            <Button disabled={!hydrated} className="max-sm:px-3 transition-transform! motion-reduce:transition-none!" onClick={() => setStep("new")}>Start with a prompt</Button>
            <Button asChild variant="secondary" className="max-sm:px-3"><Link href="/essays/build">Find my topic</Link></Button>
          </div>
        </section>
      )}
      <div inert={!hydrated} className="min-w-0 xl:col-start-1">
        <PromptPicker {...picker} />
      </div>
      <Sheet open={!!step} onOpenChange={open => { if (!open) setStep(null); }} title="New essay">
        {step === "new" ? <div className="grid gap-3">
          <Button variant="secondary" onClick={() => setStep("main")}>Main essay</Button>
          <Button variant="secondary" onClick={() => setStep("college")}>College essay</Button>
          <Button variant="secondary" onClick={() => setStep("custom")}>Own prompt</Button>
        </div> : <div className="min-w-0 space-y-3">
          <Button variant="ghost" size="sm" onClick={() => setStep("new")}>Back</Button>
          {(step === "main" || step === "college") && <PromptPicker {...picker} mode={step} />}
          {step === "custom" && (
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
                  { value: "COMMON_APP", text: "Common App" },
                  { value: "COALITION", text: "Coalition on Scoir" },
                  { value: "UC", text: "University of California" },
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
              Start writing
            </Button>
          </form>
          )}
        </div>}
      </Sheet>
    </div>
  );
}
