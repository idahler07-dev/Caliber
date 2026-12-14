"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Badge,
  Card,
  Input,
  Label,
  Overline,
  Textarea,
} from "@/components/ui/controls";
import {
  assembleStoryOutline,
  BUILD_TRACKS,
  type BuildTrackId,
} from "@/lib/essays/build-tracks";
import type { EssayPlatformKey } from "@/lib/essays/prompts";
import type { EssayListCollegeOption } from "@/server/essays";

export function BuildEssayFlow({
  listColleges,
}: {
  listColleges: EssayListCollegeOption[];
}) {
  const router = useRouter();
  const [trackId, setTrackId] =
    React.useState<BuildTrackId>("roots-identity");
  const [answersByTrack, setAnswersByTrack] = React.useState<
    Record<string, Record<string, string>>
  >({});
  const [platform, setPlatform] =
    React.useState<EssayPlatformKey>("COMMON_APP");
  const [collegeId, setCollegeId] = React.useState<string>("");
  const [customTitle, setCustomTitle] = React.useState("");
  const [creating, setCreating] = React.useState(false);

  const selectedTrack =
    BUILD_TRACKS.find((t) => t.id === trackId) ?? BUILD_TRACKS[0];
  const answers = React.useMemo(
    () => answersByTrack[trackId] ?? {},
    [answersByTrack, trackId],
  );

  const outline = React.useMemo(
    () =>
      assembleStoryOutline({
        trackId,
        answers,
        targetPlatform: platform,
        customTitle: customTitle.trim() || undefined,
      }),
    [trackId, answers, platform, customTitle],
  );

  const answeredCount = selectedTrack.questions.filter(
    (q) => (answers[q.id] ?? "").trim().length > 0,
  ).length;

  const setAnswer = (questionId: string, value: string) => {
    setAnswersByTrack((prev) => ({
      ...prev,
      [trackId]: {
        ...(prev[trackId] ?? {}),
        [questionId]: value,
      },
    }));
  };

  const handleCreateDraft = async () => {
    if (answeredCount === 0) {
      toast.error("Answer at least one question in your own words first.");
      return;
    }

    setCreating(true);
    try {
      const selectedCollege = listColleges.find((c) => c.id === collegeId);
      const res = await fetch("/api/essays", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          collegeId: collegeId || null,
          platform: selectedCollege ? selectedCollege.platform : platform,
          title: selectedCollege
            ? `${selectedCollege.name} · ${selectedTrack.title}`
            : outline.title,
          prompt: outline.prompt,
          wordLimit: outline.wordLimit,
          content: outline.htmlContent,
          initialVersionLabel: `Outline · ${selectedTrack.title}`,
        }),
      });
      if (!res.ok) {
        toast.error("Could not create draft from your outline.");
        return;
      }
      const created = (await res.json()) as { id: string };
      toast.success("Outline moved to the editor.");
      router.push(`/essays/${created.id}`);
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="ghost" className="min-h-11 px-3">
          <Link href="/essays">
            <ArrowLeft className="size-4" aria-hidden="true" />
            All essays
          </Link>
        </Button>
        <Badge variant="muted">Nothing is written for you</Badge>
      </div>

      {/* Step 1: Pick one of the 3 tracks */}
      <section className="space-y-3">
        <div>
          <Overline className="mb-1">Step 1 · Choose a track</Overline>
          <h2 className="text-xl font-bold text-ink">
            Which angle fits the story you want to tell?
          </h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {BUILD_TRACKS.map((track) => {
            const active = track.id === trackId;
            return (
              <button
                key={track.id}
                type="button"
                aria-pressed={active}
                onClick={() => setTrackId(track.id)}
                className={`flex min-h-11 cursor-pointer flex-col justify-between gap-3 rounded-[20px] p-5 text-left transition-all ${
                  active
                    ? "bg-white shadow-[0_0_0_2px_var(--ink),var(--sh-sm)]"
                    : "bg-subtle shadow-[0_0_0_1px_var(--border)] hover:bg-white"
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-base font-bold text-ink">
                      {track.title}
                    </span>
                    {active ? (
                      <span className="grid size-6 place-items-center rounded-full bg-ink text-white">
                        <Check className="size-3.5" aria-hidden="true" />
                      </span>
                    ) : null}
                  </div>
                  <p className="text-sm leading-relaxed text-ink-2">
                    {track.subtitle}
                  </p>
                </div>
                <p className="text-xs font-medium text-muted-foreground">
                  {track.bestFor}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Step 2 + Live Outline */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <Overline className="mb-1">Step 2 · Five quick notes</Overline>
              <h2 className="text-xl font-bold text-ink">
                {selectedTrack.title}
              </h2>
            </div>
            <Badge variant={answeredCount >= 3 ? "ok" : "muted"}>
              {answeredCount} of 5 answered
            </Badge>
          </div>

          <div className="space-y-4">
            {selectedTrack.questions.map((q, index) => (
              <Card key={q.id} className="gap-2 p-4 sm:p-5">
                <Label htmlFor={`build-q-${q.id}`}>
                  {index + 1}. {q.question}
                </Label>
                <p className="text-xs text-muted-foreground">{q.helper}</p>
                <Textarea
                  id={`build-q-${q.id}`}
                  rows={3}
                  value={answers[q.id] ?? ""}
                  onChange={(e) => setAnswer(q.id, e.target.value)}
                  placeholder={q.placeholder}
                />
              </Card>
            ))}
          </div>
        </section>

        <aside className="space-y-4">
          <Card className="gap-4 p-4 sm:p-5">
            <div>
              <Overline className="mb-1">Step 3 · Your outline</Overline>
              <h2 className="text-lg font-bold text-ink">
                Outline in your own words
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-ink-2">
                Your answers drop straight into four clear essay beats—zero
                AI-generated prose.
              </p>
            </div>

            <div className="space-y-3 border-t pt-3">
              <div className="space-y-1">
                <Label htmlFor="build-platform">Target application</Label>
                <select
                  id="build-platform"
                  value={platform}
                  onChange={(e) =>
                    setPlatform(e.target.value as EssayPlatformKey)
                  }
                  className="h-11 w-full rounded-[10px] border bg-white px-3 text-sm text-ink"
                >
                  <option value="COMMON_APP">Common App (650 words)</option>
                  <option value="UC">UC PIQ (350 words)</option>
                  <option value="COALITION">Coalition (650 words)</option>
                  <option value="DIRECT">Direct (500 words)</option>
                </select>
              </div>

              {listColleges.length > 0 ? (
                <div className="space-y-1">
                  <Label htmlFor="build-college">
                    Link to college (optional)
                  </Label>
                  <select
                    id="build-college"
                    value={collegeId}
                    onChange={(e) => setCollegeId(e.target.value)}
                    className="h-11 w-full rounded-[10px] border bg-white px-3 text-sm text-ink"
                  >
                    <option value="">Platform essay (not school-specific)</option>
                    {listColleges.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}

              <div className="space-y-1">
                <Label htmlFor="build-title">Draft title (optional)</Label>
                <Input
                  id="build-title"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder={outline.title}
                  className="h-11"
                />
              </div>
            </div>

            <div className="space-y-3 border-t pt-3">
              {outline.beats.map((beat) => (
                <div
                  key={beat.heading}
                  className="space-y-1 rounded-xl bg-subtle p-3 text-xs"
                >
                  <p className="font-bold text-ink">{beat.heading}</p>
                  <p className="whitespace-pre-line text-ink-2">
                    {beat.studentNotes}
                  </p>
                </div>
              ))}
            </div>

            <Button
              type="button"
              className="min-h-11 w-full"
              disabled={creating || answeredCount === 0}
              onClick={() => void handleCreateDraft()}
            >
              {creating ? "Creating draft..." : "Create draft in editor"}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          </Card>
        </aside>
      </div>
    </div>
  );
}
