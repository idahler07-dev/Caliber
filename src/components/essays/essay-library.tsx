"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  FileText,
  Layers,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { CollegeLogoPlaceholder } from "@/components/colleges/college-logo-placeholder";
import { Button } from "@/components/ui/button";
import {
  Badge,
  Card,
  Input,
  Label,
  Overline,
  Textarea,
} from "@/components/ui/controls";
import { EmptyState } from "@/components/ui/states";
import type { EssayStatus } from "@/generated/prisma/client";
import {
  COLLEGE_SUPPLEMENT_PRESETS,
  PLATFORM_ESSAY_PRESETS,
  type EssayPlatformKey,
} from "@/lib/essays/prompts";
import { evaluateWordLimit } from "@/lib/essays/word-count";
import type {
  EssaySummaryItem,
  EssayWorkspaceData,
} from "@/server/essays";

const STATUS_META: Record<
  EssayStatus,
  { label: string; variant: "muted" | "streak" | "cal" | "ok" }
> = {
  NOT_STARTED: { label: "Not started", variant: "muted" },
  DRAFTING: { label: "Drafting", variant: "streak" },
  REVIEWING: { label: "Reviewing", variant: "cal" },
  FINAL: { label: "Final", variant: "ok" },
};

const PLATFORM_LABEL: Record<EssayPlatformKey, string> = {
  COMMON_APP: "Common App",
  UC: "UC Application",
  COALITION: "Coalition",
  DIRECT: "Direct",
  OTHER: "Other",
};

const STATUS_FILTERS: Array<{ value: "ALL" | EssayStatus; label: string }> = [
  { value: "ALL", label: "All" },
  { value: "NOT_STARTED", label: "Not started" },
  { value: "DRAFTING", label: "Drafting" },
  { value: "REVIEWING", label: "Reviewing" },
  { value: "FINAL", label: "Final" },
];

export function EssayLibrary({
  initialData,
}: {
  initialData: EssayWorkspaceData;
}) {
  const router = useRouter();
  const [data, setData] = React.useState(initialData);
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<"ALL" | EssayStatus>(
    "ALL",
  );
  const [showNewForm, setShowNewForm] = React.useState(false);
  const [syncing, setSyncing] = React.useState(false);
  const [creating, setCreating] = React.useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(
    null,
  );
  const [deletingId, setDeletingId] = React.useState<string | null>(null);

  // New essay form state
  const [targetScope, setTargetScope] = React.useState<"PLATFORM" | "COLLEGE">(
    "PLATFORM",
  );
  const [collegeId, setCollegeId] = React.useState<string>(
    initialData.listColleges[0]?.id ?? "",
  );
  const [platform, setPlatform] =
    React.useState<EssayPlatformKey>("COMMON_APP");
  const [title, setTitle] = React.useState(PLATFORM_ESSAY_PRESETS[0].title);
  const [prompt, setPrompt] = React.useState(PLATFORM_ESSAY_PRESETS[0].prompt);
  const [wordLimit, setWordLimit] = React.useState<string>(
    String(PLATFORM_ESSAY_PRESETS[0].wordLimit),
  );
  const [dueDate, setDueDate] = React.useState<string>("");

  const refreshLibrary = React.useCallback(async () => {
    const res = await fetch("/api/essays", { cache: "no-store" });
    if (res.ok) {
      const next = (await res.json()) as EssayWorkspaceData;
      setData(next);
    }
  }, []);

  const handleSyncFromList = async () => {
    setSyncing(true);
    try {
      const res = await fetch("/api/essays", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "sync_from_list" }),
      });
      if (!res.ok) {
        toast.error("Could not load essays from your college list.");
        return;
      }
      const json = (await res.json()) as { createdCount: number };
      await refreshLibrary();
      router.refresh();
      if (json.createdCount > 0) {
        toast.success(
          `Added ${json.createdCount} ${json.createdCount === 1 ? "essay" : "essays"} from your list.`,
        );
      } else {
        toast.success("All listed college essays are already set up.");
      }
    } finally {
      setSyncing(false);
    }
  };

  const handlePresetPick = (presetId: string) => {
    if (targetScope === "PLATFORM") {
      const p = PLATFORM_ESSAY_PRESETS.find((item) => item.id === presetId);
      if (!p) return;
      setPlatform(p.platform);
      setTitle(p.title);
      setPrompt(p.prompt);
      setWordLimit(String(p.wordLimit));
      return;
    }

    const college = data.listColleges.find((c) => c.id === collegeId);
    const s = COLLEGE_SUPPLEMENT_PRESETS.find((item) => item.id === presetId);
    if (!s) return;
    setTitle(college ? `${college.name} · ${s.title}` : s.title);
    setPrompt(s.promptTemplate(college?.name ?? "this college"));
    setWordLimit(String(s.wordLimit));
  };

  const handleScopeChange = (nextScope: "PLATFORM" | "COLLEGE") => {
    setTargetScope(nextScope);
    if (nextScope === "PLATFORM") {
      const first = PLATFORM_ESSAY_PRESETS[0];
      setPlatform(first.platform);
      setTitle(first.title);
      setPrompt(first.prompt);
      setWordLimit(String(first.wordLimit));
    } else {
      const college =
        data.listColleges.find((c) => c.id === collegeId) ??
        data.listColleges[0];
      if (college) {
        setCollegeId(college.id);
        setPlatform(college.platform);
      }
      const supp = COLLEGE_SUPPLEMENT_PRESETS[0];
      setTitle(college ? `${college.name} · ${supp.title}` : supp.title);
      setPrompt(supp.promptTemplate(college?.name ?? "this college"));
      setWordLimit(String(supp.wordLimit));
    }
  };

  const handleCreateEssay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !prompt.trim()) {
      toast.error("Add both a title and a prompt.");
      return;
    }
    const parsedLimit = Number(wordLimit);
    setCreating(true);
    try {
      const res = await fetch("/api/essays", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          collegeId: targetScope === "COLLEGE" && collegeId ? collegeId : null,
          platform,
          title: title.trim(),
          prompt: prompt.trim(),
          wordLimit:
            Number.isFinite(parsedLimit) && parsedLimit >= 10
              ? Math.round(parsedLimit)
              : null,
          dueAt: dueDate
            ? new Date(`${dueDate}T23:59:00.000Z`).toISOString()
            : null,
        }),
      });
      if (!res.ok) {
        toast.error("Could not create essay. Check the fields and try again.");
        return;
      }
      const created = (await res.json()) as { id: string };
      toast.success("Essay created.");
      router.push(`/essays/${created.id}`);
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteEssay = async (essayId: string) => {
    setDeletingId(essayId);
    try {
      const res = await fetch(`/api/essays/${essayId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        toast.error("Could not delete essay.");
        return;
      }
      setConfirmDeleteId(null);
      await refreshLibrary();
      router.refresh();
      toast.success("Essay removed.");
    } finally {
      setDeletingId(null);
    }
  };

  const matchesFilters = React.useCallback(
    (item: EssaySummaryItem) => {
      if (statusFilter !== "ALL" && item.status !== statusFilter) {
        return false;
      }
      const q = search.trim().toLowerCase();
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.prompt.toLowerCase().includes(q) ||
        (item.collegeName?.toLowerCase().includes(q) ?? false)
      );
    },
    [search, statusFilter],
  );

  const filteredPlatformEssays = React.useMemo(
    () => data.platformEssays.filter(matchesFilters),
    [data.platformEssays, matchesFilters],
  );

  const filteredCollegeGroups = React.useMemo(
    () =>
      data.collegeGroups
        .map((group) => ({
          ...group,
          essays: group.essays.filter(matchesFilters),
        }))
        .filter((group) => group.essays.length > 0),
    [data.collegeGroups, matchesFilters],
  );

  const renderEssayRow = (essay: EssaySummaryItem) => {
    const status = STATUS_META[essay.status];
    const wordEval = evaluateWordLimit(essay.wordCount, essay.wordLimit);
    const confirming = confirmDeleteId === essay.id;

    return (
      <div
        key={essay.id}
        className="flex flex-col gap-3 rounded-2xl border bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/essays/${essay.id}`}
              className="text-base font-bold text-ink underline-offset-4 hover:underline"
            >
              {essay.title}
            </Link>
            <Badge variant={status.variant}>{status.label}</Badge>
            <Badge variant="muted">{PLATFORM_LABEL[essay.platform]}</Badge>
          </div>
          <p className="line-clamp-2 text-sm text-ink-2">{essay.prompt}</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span
              className={
                wordEval.status === "over" ? "font-semibold text-bad" : undefined
              }
            >
              {wordEval.label}
            </span>
            {essay.dueDisplay ? (
              <span>Due {essay.dueDisplay}</span>
            ) : (
              <span>No due date set</span>
            )}
            <span>
              {essay.versionCount}{" "}
              {essay.versionCount === 1 ? "version" : "versions"}
            </span>
            <span>
              {essay.feedbackCount}{" "}
              {essay.feedbackCount === 1 ? "review" : "reviews"}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button asChild variant="secondary" className="min-h-11">
            <Link href={`/essays/${essay.id}`}>Open editor</Link>
          </Button>
          {confirming ? (
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="destructive"
                className="min-h-11"
                disabled={deletingId === essay.id}
                onClick={() => void handleDeleteEssay(essay.id)}
              >
                {deletingId === essay.id ? "Deleting..." : "Confirm delete"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="min-h-11"
                onClick={() => setConfirmDeleteId(null)}
              >
                Cancel
              </Button>
            </div>
          ) : (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Delete ${essay.title}`}
              className="size-11 text-muted-foreground hover:text-bad"
              onClick={() => setConfirmDeleteId(essay.id)}
            >
              <Trash2 className="size-4" aria-hidden="true" />
            </Button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8">
      {/* Action toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Button asChild className="min-h-11">
            <Link href="/essays/build">
              <Sparkles className="size-4" aria-hidden="true" />
              Build my essay
            </Link>
          </Button>
          <Button
            type="button"
            variant="secondary"
            className="min-h-11"
            onClick={() => setShowNewForm((prev) => !prev)}
          >
            <Plus className="size-4" aria-hidden="true" />
            {showNewForm ? "Close form" : "New essay"}
          </Button>
          <Button
            type="button"
            variant="secondary"
            className="min-h-11"
            disabled={syncing}
            onClick={() => void handleSyncFromList()}
          >
            <RefreshCw
              className={syncing ? "size-4 animate-spin" : "size-4"}
              aria-hidden="true"
            />
            {syncing ? "Adding from list..." : "Add from my list"}
          </Button>
        </div>

        <p className="text-xs font-medium text-muted-foreground">
          {data.feedbackAllowance.tier === "FREE"
            ? `Free plan: ${data.feedbackAllowance.remaining} of ${data.feedbackAllowance.limit} AI essay check left this month`
            : `Plus plan: ${data.feedbackAllowance.remaining} of ${data.feedbackAllowance.limit} AI essay checks left this month`}
          {" · Essays stay private"}
        </p>
      </div>

      {/* Collapsible New Essay Form */}
      {showNewForm ? (
        <Card>
          <form onSubmit={handleCreateEssay} className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-ink">Create essay</h2>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  className="min-h-11"
                  variant={targetScope === "PLATFORM" ? "default" : "secondary"}
                  onClick={() => handleScopeChange("PLATFORM")}
                >
                  Platform essay
                </Button>
                <Button
                  type="button"
                  size="sm"
                  className="min-h-11"
                  variant={targetScope === "COLLEGE" ? "default" : "secondary"}
                  disabled={data.listColleges.length === 0}
                  onClick={() => handleScopeChange("COLLEGE")}
                >
                  College supplement
                </Button>
              </div>
            </div>

            {targetScope === "COLLEGE" && data.listColleges.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="essay-college">College</Label>
                  <select
                    id="essay-college"
                    value={collegeId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setCollegeId(nextId);
                      const col = data.listColleges.find(
                        (c) => c.id === nextId,
                      );
                      if (col) setPlatform(col.platform);
                    }}
                    className="h-11 w-full rounded-[10px] border bg-white px-3 text-sm text-ink"
                  >
                    {data.listColleges.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="essay-preset-college">Quick prompt template</Label>
                  <select
                    id="essay-preset-college"
                    defaultValue=""
                    onChange={(e) => handlePresetPick(e.target.value)}
                    className="h-11 w-full rounded-[10px] border bg-white px-3 text-sm text-ink"
                  >
                    <option value="">Choose a supplement template...</option>
                    {COLLEGE_SUPPLEMENT_PRESETS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title} ({p.wordLimit}w)
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="essay-platform">Platform</Label>
                  <select
                    id="essay-platform"
                    value={platform}
                    onChange={(e) =>
                      setPlatform(e.target.value as EssayPlatformKey)
                    }
                    className="h-11 w-full rounded-[10px] border bg-white px-3 text-sm text-ink"
                  >
                    <option value="COMMON_APP">Common App</option>
                    <option value="UC">UC Application</option>
                    <option value="COALITION">Coalition</option>
                    <option value="DIRECT">Direct</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="essay-preset-platform">Quick prompt template</Label>
                  <select
                    id="essay-preset-platform"
                    defaultValue={PLATFORM_ESSAY_PRESETS[0].id}
                    onChange={(e) => handlePresetPick(e.target.value)}
                    className="h-11 w-full rounded-[10px] border bg-white px-3 text-sm text-ink"
                  >
                    {PLATFORM_ESSAY_PRESETS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title} ({p.wordLimit}w)
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="essay-title">Essay title</Label>
                <Input
                  id="essay-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Common App · Challenge or growth"
                  className="h-11"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="essay-word-limit">Word limit</Label>
                <Input
                  id="essay-word-limit"
                  type="number"
                  min={10}
                  max={5000}
                  value={wordLimit}
                  onChange={(e) => setWordLimit(e.target.value)}
                  placeholder="650"
                  className="h-11"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="essay-prompt">Prompt</Label>
              <Textarea
                id="essay-prompt"
                rows={3}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 sm:items-end">
              <div className="space-y-1.5">
                <Label htmlFor="essay-due-date">Target due date (optional)</Label>
                <Input
                  id="essay-due-date"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="h-11"
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  className="min-h-11"
                  onClick={() => setShowNewForm(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" className="min-h-11" disabled={creating}>
                  {creating ? "Creating..." : "Create & open editor"}
                </Button>
              </div>
            </div>
          </form>
        </Card>
      ) : null}

      {/* Similar prompts reuse card */}
      {data.reuseGroups.length > 0 ? (
        <Card className="gap-4 bg-subtle">
          <div className="flex items-start gap-3">
            <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-white shadow-[0_0_0_1px_var(--border)]">
              <Layers className="size-5 text-cal" aria-hidden="true" />
            </div>
            <div className="min-w-0 space-y-1">
              <Overline className="mb-0">Shared stories across colleges</Overline>
              <h2 className="text-base font-bold text-ink">
                {data.reuseGroups[0].summary}
              </h2>
              <p className="text-sm text-ink-2">
                Adapt one strong core story across prompts that ask about the
                same theme, rather than starting from zero for each school.
              </p>
            </div>
          </div>
          <div className="grid gap-2 md:grid-cols-2">
            {data.reuseGroups.map((group) => (
              <div
                key={group.theme}
                className="rounded-xl border bg-white p-3 text-sm"
              >
                <p className="font-semibold text-ink">{group.summary}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {group.essays.map((e) => e.collegeName).join(" · ")}
                </p>
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      {/* Search and status filters */}
      {data.totalCount > 0 ? (
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-sm">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search titles, prompts, or colleges..."
              aria-label="Search essays"
              className="h-11 pl-9"
            />
          </div>
          <div
            className="flex flex-wrap gap-1.5"
            role="group"
            aria-label="Filter by status"
          >
            {STATUS_FILTERS.map((f) => {
              const active = statusFilter === f.value;
              return (
                <Button
                  key={f.value}
                  type="button"
                  size="sm"
                  variant={active ? "default" : "secondary"}
                  className="min-h-11"
                  onClick={() => setStatusFilter(f.value)}
                >
                  {f.label}
                </Button>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Empty state vs grouped workspace */}
      {data.totalCount === 0 ? (
        <EmptyState
          icon={<FileText className="size-5" aria-hidden="true" />}
          title="Start your first essay or pull prompts from your list"
          description="Keep your Common App statement, UC PIQs, and college supplements in one private space. Caliber tracks word limits and versions—never writes for you."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button asChild className="min-h-11">
                <Link href="/essays/build">Build my essay</Link>
              </Button>
              <Button
                type="button"
                variant="secondary"
                className="min-h-11"
                onClick={() => void handleSyncFromList()}
              >
                Add from my list
              </Button>
              <Button
                type="button"
                variant="secondary"
                className="min-h-11"
                onClick={() => setShowNewForm(true)}
              >
                New essay
              </Button>
            </div>
          }
        />
      ) : filteredPlatformEssays.length === 0 &&
        filteredCollegeGroups.length === 0 ? (
        <EmptyState
          icon={<Search className="size-5" aria-hidden="true" />}
          title="No essays match this filter"
          description="Try clearing your search box or switching status filters."
          action={
            <Button
              type="button"
              variant="secondary"
              className="min-h-11"
              onClick={() => {
                setSearch("");
                setStatusFilter("ALL");
              }}
            >
              Reset filters
            </Button>
          }
        />
      ) : (
        <div className="space-y-8">
          {filteredPlatformEssays.length > 0 ? (
            <section className="space-y-3">
              <div>
                <Overline className="mb-1">Main statements</Overline>
                <h2 className="text-xl font-bold text-ink">Your platforms</h2>
              </div>
              <div className="space-y-3">
                {filteredPlatformEssays.map(renderEssayRow)}
              </div>
            </section>
          ) : null}

          {filteredCollegeGroups.length > 0 ? (
            <section className="space-y-4">
              <div>
                <Overline className="mb-1">Supplements</Overline>
                <h2 className="text-xl font-bold text-ink">Your colleges</h2>
              </div>
              <div className="space-y-6">
                {filteredCollegeGroups.map((group) => (
                  <Card key={group.collegeId} className="gap-4 bg-subtle p-4 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <CollegeLogoPlaceholder
                          name={group.collegeName}
                          shortName={group.collegeShortName}
                          size="sm"
                        />
                        <div>
                          <Link
                            href={`/colleges/${group.collegeSlug}`}
                            className="font-bold text-ink underline-offset-4 hover:underline"
                          >
                            {group.collegeName}
                          </Link>
                          <p className="text-xs text-muted-foreground">
                            {PLATFORM_LABEL[group.platform]} ·{" "}
                            {group.essays.length}{" "}
                            {group.essays.length === 1 ? "essay" : "essays"}
                          </p>
                        </div>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        className="min-h-11"
                        onClick={() => {
                          setTargetScope("COLLEGE");
                          setCollegeId(group.collegeId);
                          setPlatform(group.platform);
                          const preset = COLLEGE_SUPPLEMENT_PRESETS[0];
                          setTitle(`${group.collegeName} · ${preset.title}`);
                          setPrompt(preset.promptTemplate(group.collegeName));
                          setWordLimit(String(preset.wordLimit));
                          setShowNewForm(true);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                      >
                        <Plus className="size-4" aria-hidden="true" />
                        Add supplement
                      </Button>
                    </div>
                    <div className="space-y-3">
                      {group.essays.map(renderEssayRow)}
                    </div>
                  </Card>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      )}
    </div>
  );
}
