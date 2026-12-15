"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Badge, Card, Segmented } from "@/components/ui/controls";
import { ChevronDown, ExternalLink } from "@/components/ui/icons";
import { CollegeLogoPlaceholder } from "@/components/colleges/college-logo-placeholder";
import {
  COLLEGES_LEFT_OUT,
  PLATFORM_GROUPS,
  PROMPT_CYCLE,
  SOURCE_CHECKED,
  orderSupplements,
  similarLibraryPrompts,
  type LibraryPrompt,
  type PlatformId,
  type Source,
} from "@/lib/essays/library";
import { cn } from "@/lib/utils";

type Mode = "main" | "supplements";

function limitText(p: LibraryPrompt): string {
  if (p.limitNote) return p.limitNote;
  return p.wordLimit ? `Up to ${p.wordLimit} words` : "No word limit given";
}

function SourceLine({ source }: { source: Source }) {
  return (
    <p className="text-caption text-muted-foreground">
      Official wording from{" "}
      <a href={source.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 font-medium text-ink-2 underline-offset-2 hover:underline">
        {source.label}
        <ExternalLink className="size-3" aria-hidden="true" />
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
      {source.cycle !== "current" ? ` · ${source.cycle}` : ""} · checked {SOURCE_CHECKED}
    </p>
  );
}

function PromptRow({
  index,
  prompt,
  busy,
  onStart,
}: {
  index: number;
  prompt: LibraryPrompt;
  busy: boolean;
  onStart: () => void;
}) {
  const similar = similarLibraryPrompts(prompt.key).slice(0, 2);
  return (
    <li>
      <Card className="flex-row items-start gap-4 p-4 sm:p-5">
        <span aria-hidden="true" className="mt-0.5 w-5 shrink-0 text-label font-medium text-muted-foreground tabular-nums">
          {index}
        </span>
        <div className="min-w-0 flex-1 space-y-1.5">
          <p className="font-medium text-ink">{prompt.title}</p>
          <blockquote className="text-body-sm text-ink-2">{prompt.prompt}</blockquote>
          <p className="text-caption text-muted-foreground">
            {limitText(prompt)}
            {similar.length ? ` · same story could fit ${similar.map((s) => `${s.group.name}: ${s.title}`).join("; ")}` : ""}
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          className="shrink-0"
          disabled={busy}
          onClick={onStart}
          aria-label={`Start essay: ${prompt.title}`}
        >
          Start
        </Button>
      </Card>
    </li>
  );
}

export function PromptPicker({
  listCollegeNames,
  busyKey,
  onStart,
}: {
  listCollegeNames: string[];
  busyKey: string | null;
  onStart: (key: string) => void;
}) {
  const [mode, setMode] = React.useState<Mode>("main");
  const [platformId, setPlatformId] = React.useState<PlatformId>("COMMON_APP");
  const supplements = React.useMemo(() => orderSupplements(listCollegeNames), [listCollegeNames]);
  const [open, setOpen] = React.useState<string | null>(() => {
    const first = orderSupplements(listCollegeNames)[0];
    return first?.onList ? first.supplement.id : null;
  });
  const group = PLATFORM_GROUPS.find((g) => g.id === platformId) ?? PLATFORM_GROUPS[0];
  const onListCount = supplements.filter((s) => s.onList).length;

  return (
    <div className="space-y-5" data-testid="prompt-picker">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Official prompts for the {PROMPT_CYCLE} cycle, copied from each platform&apos;s and college&apos;s own site.
        </p>
        <Segmented<Mode>
          label="Prompt type"
          value={mode}
          onChange={setMode}
          options={[
            { value: "main", label: "Main essay" },
            { value: "supplements", label: onListCount ? `Supplements · ${onListCount} on your list` : "Supplements" },
          ]}
        />
      </div>

      {mode === "main" ? (
        <div className="space-y-4">
          <div role="group" aria-label="Application platform" className="grid grid-cols-2 gap-2 lg:grid-cols-4">
            {PLATFORM_GROUPS.map((g) => {
              const on = g.id === platformId;
              return (
                <button
                  key={g.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setPlatformId(g.id)}
                  className={cn(
                    "flex cursor-pointer flex-col items-start gap-3 rounded-[16px] bg-white p-4 text-left shadow-[0_0_0_1px_var(--border)] outline-2 outline-offset-2 outline-transparent transition-shadow duration-150 hover:shadow-[0_0_0_1px_rgba(23,23,23,.22)] focus-visible:outline-ring",
                    on && "shadow-[0_0_0_1.5px_var(--ink)] hover:shadow-[0_0_0_1.5px_var(--ink)]",
                  )}
                >
                  <span className={cn("flex h-9 items-center", g.logo.onDark && "overflow-hidden rounded-md")}>
                    {/* Official logo from the organisation's own site; see public/brand/platforms/SOURCES.md. */}
                    <img src={g.logo.src} alt={g.logo.alt} width={g.logo.width} height={g.logo.height} className="h-full w-auto max-w-[140px] object-contain" />
                  </span>
                  <span className="space-y-0.5">
                    <span className="block text-label font-semibold text-ink">{g.name}</span>
                    <span className="block text-caption text-muted-foreground">{g.rule}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="space-y-3" aria-live="polite">
            <SourceLine source={group.source} />
            <ol className="space-y-2" aria-label={`${group.name} prompts`}>
              {group.prompts.map((pr, i) => (
                <PromptRow key={pr.key} index={i + 1} prompt={pr} busy={busyKey === pr.key} onStart={() => onStart(pr.key)} />
              ))}
            </ol>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <ul className="space-y-2" aria-label="College supplements">
            {supplements.map(({ supplement: s, onList }) => {
              const count = s.sections.reduce((n, sec) => n + sec.prompts.length, 0);
              const isOpen = open === s.id;
              const starts = s.sections.map((_, i) => s.sections.slice(0, i).reduce((t, sec) => t + sec.prompts.length, 0));
              return (
                <li key={s.id}>
                  <Card className="gap-0 p-0">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`supp-${s.id}`}
                      onClick={() => setOpen(isOpen ? null : s.id)}
                      className="flex w-full cursor-pointer items-center gap-3 rounded-[20px] p-4 text-left outline-2 outline-offset-2 outline-transparent focus-visible:outline-ring sm:p-5"
                    >
                      <CollegeLogoPlaceholder name={s.name} shortName={s.shortName} size="md" />
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-ink">{s.name}</span>
                          {onList ? <Badge variant="cal">On your list</Badge> : null}
                        </span>
                        <span className="block text-caption text-muted-foreground">
                          {s.appliesVia} · {count} {count === 1 ? "prompt" : "prompts"}
                        </span>
                      </span>
                      <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform duration-150", isOpen && "rotate-180")} aria-hidden="true" />
                    </button>
                    {isOpen ? (
                      <div id={`supp-${s.id}`} className="space-y-4 border-t border-border px-4 pt-4 pb-4 sm:px-5">
                        <SourceLine source={s.source} />
                        {s.sections.map((sec, si) => (
                          <div key={`${s.id}-${si}`} className="space-y-2">
                            <div>
                              <p className="text-label font-semibold text-ink">{sec.label}</p>
                              {sec.note ? <p className="text-caption text-muted-foreground">{sec.note}</p> : null}
                            </div>
                            <ol className="space-y-2">
                              {sec.prompts.map((pr, pi) => (
                                <PromptRow key={pr.key} index={starts[si] + pi + 1} prompt={pr} busy={busyKey === pr.key} onStart={() => onStart(pr.key)} />
                              ))}
                            </ol>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </Card>
                </li>
              );
            })}
          </ul>
          <p className="text-caption text-muted-foreground">
            Not here yet: {COLLEGES_LEFT_OUT.join(", ")}. We only add a college once we can read its prompts for this cycle on its own
            site. Paste any other prompt below.
          </p>
        </div>
      )}

      <p className="text-caption text-muted-foreground">
        Logos belong to Common App, Coalition for College, the University of California and ApplyTexas. Caliber is not affiliated with them.
      </p>
    </div>
  );
}
