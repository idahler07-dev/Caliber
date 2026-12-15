"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge, Card, Input, Label, Overline, Textarea } from "@/components/ui/controls";
import { MeterBar } from "@/components/ui/data";
import { EmptyState } from "@/components/ui/states";
import { FileText } from "@/components/ui/icons";
import { PROMPT_CATALOG, similarPrompts } from "@/lib/essays/prompts";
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

export function EssayLibrary({
  essays,
  listColleges,
}: {
  essays: EssayRow[];
  listColleges: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [busy, setBusy] = React.useState<string | null>(null);

  async function post(body: unknown, key: string) {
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
    } finally {
      setBusy(null);
    }
  }

  const [title, setTitle] = React.useState("");
  const [prompt, setPrompt] = React.useState("");
  const [limit, setLimit] = React.useState("");
  const [collegeId, setCollegeId] = React.useState("");

  return (
    <div className="space-y-10">
      <section aria-labelledby="my-essays" className="space-y-3">
        <h2 id="my-essays" className="text-lg font-semibold text-ink">
          My essays
        </h2>
        {essays.length === 0 ? (
          <EmptyState
            icon={<FileText className="size-5" aria-hidden="true" />}
            title="No essays yet"
            description="Pick a prompt below to start. You can also build your essay from your own memories first."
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
                  <Card className="gap-3 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-label font-medium text-muted-foreground">
                        {e.college ? e.college.name : e.platform === "UC" ? "UC" : "Common App"}
                      </span>
                      <Badge variant={STATUS_VARIANT[e.status]}>{STATUS_LABEL[e.status]}</Badge>
                    </div>
                    <Link href={`/essays/${e.id}`} className="text-base font-semibold text-ink hover:underline">
                      {e.title}
                    </Link>
                    <p className="line-clamp-2 text-sm text-muted-foreground">{e.prompt}</p>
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

      <section aria-labelledby="start" className="space-y-3">
        <h2 id="start" className="text-lg font-semibold">
          Start from a prompt
        </h2>
        <p className="text-sm text-muted-foreground">
          Paraphrased prompts. Always confirm the exact wording on the application portal.
        </p>
        {(["COMMON_APP", "UC"] as const).map((platform) => (
          <div key={platform}>
            <Overline>{platform === "UC" ? "UC personal insight questions" : "Common App"}</Overline>
            <ul className="space-y-2">
              {PROMPT_CATALOG.filter((p) => p.platform === platform).map((p) => {
                const similar = similarPrompts(p.theme, p.key).filter((s) => s.platform !== p.platform);
                return (
                  <li key={p.key}>
                    <Card className="flex-row items-center gap-4 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="font-medium">{p.title}</p>
                        <p className="text-sm text-muted-foreground">
                          Up to {p.wordLimit} words
                          {similar.length ? ` · similar to ${similar.map((s) => s.title).join(", ")}` : ""}
                        </p>
                      </div>
                      <Button
                        variant="secondary"
                        disabled={busy === p.key}
                        onClick={() => post({ catalogKey: p.key }, p.key)}
                        aria-label={`Start essay: ${p.title}`}
                      >
                        Start
                      </Button>
                    </Card>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </section>

      <section aria-labelledby="custom" className="space-y-3">
        <h2 id="custom" className="text-lg font-semibold">
          Add a college supplement
        </h2>
        <Card>
          <form
            className="space-y-4"
            onSubmit={(ev) => {
              ev.preventDefault();
              void post(
                {
                  title,
                  prompt,
                  wordLimit: limit ? Number(limit) : null,
                  collegeId: collegeId || null,
                },
                "custom",
              );
            }}
          >
            <div className="space-y-1.5">
              <Label htmlFor="e-title">Title</Label>
              <Input id="e-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="e-prompt">Prompt (paste from the college)</Label>
              <Textarea id="e-prompt" value={prompt} onChange={(e) => setPrompt(e.target.value)} maxLength={2000} required />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="e-limit">Word limit (optional)</Label>
                <Input id="e-limit" type="number" min={1} max={5000} value={limit} onChange={(e) => setLimit(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="e-college">College (optional)</Label>
                <select
                  id="e-college"
                  value={collegeId}
                  onChange={(e) => setCollegeId(e.target.value)}
                  className="h-10 w-full rounded-[10px] bg-white px-3 text-sm text-ink shadow-[0_0_0_1px_var(--input)]"
                >
                  <option value="">No college</option>
                  {listColleges.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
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
