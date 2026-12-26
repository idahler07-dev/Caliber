"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Input, Segmented } from "@/components/ui/controls";
import { ChevronDown } from "@/components/ui/icons";
import { CollegeLogo } from "@/components/ui/data";
import { CollegeLogoPlaceholder } from "@/components/colleges/college-logo-placeholder";
import {
  PLATFORM_GROUPS, SOURCE_CHECKED, orderSupplements, supplementForCollegeName,
  type LibraryPrompt, type PlatformId, type Source,
} from "@/lib/essays/library";
import { cn } from "@/lib/utils";
import { PlatformLogo } from "./platform-logo";

const labels = { COMMON_APP: "Common App", COALITION: "Coalition", UC: "UC", APPLYTEXAS: "ApplyTexas" };
const panel = "divide-y divide-line-subtle rounded-2xl border border-line bg-surface";
const trigger = "flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-left text-sm font-medium hover:bg-surface-2 sm:px-4";

function Chevron({ open }: { open: boolean }) {
  return <ChevronDown aria-hidden className={cn("ml-auto size-4 shrink-0 text-ink-2 motion-safe:transition-transform", open && "rotate-180")} />;
}

export function PromptPicker({ listColleges, busyKey, onStart, mode, onCustom }: {
  listColleges: { name: string; slug: string }[];
  busyKey: string | null;
  onStart: (key: string) => void;
  mode?: "main" | "college";
  onCustom: () => void;
}) {
  const [platformId, setPlatformId] = React.useState<PlatformId>("COMMON_APP");
  const [active, setActive] = React.useState<string | null>(null);
  const [college, setCollege] = React.useState<string | null>(null);
  const [query, setQuery] = React.useState("");
  const [queryAll, setQueryAll] = React.useState(false);
  const group = PLATFORM_GROUPS.find(g => g.id === platformId) ?? PLATFORM_GROUPS[0];
  const supplements = orderSupplements(listColleges.map(c => c.name));
  const search = query.trim().toLowerCase();
  const matches = supplements.filter(({ supplement: s, onList }) => search
    ? [s.name, s.shortName, ...s.matchNames].some(name => name?.toLowerCase().includes(search))
    : onList);
  const showAll = !search && (queryAll || (!matches.length && mode === "college"));
  const results = showAll ? supplements : matches;

  function prompts(rows: LibraryPrompt[], source: Source) {
    return (
      <ol className={panel}>
        {rows.map((p, i) => {
          const open = active === p.key;
          return (
            <li key={p.key}>
              <button type="button" className={trigger} aria-expanded={open} onClick={() => setActive(open ? null : p.key)}>
                <span aria-hidden className="text-xs tabular-nums text-ink-muted">{String(i + 1).padStart(2, "0")}</span>
                {p.title}
                <Chevron open={open} />
              </button>
              {open && <div className="space-y-3 px-3 pb-4 sm:px-4">
                <blockquote className="text-sm leading-relaxed text-ink-2">{p.prompt}</blockquote>
                <p className="text-sm font-medium">{p.limitNote ?? (p.wordLimit ? `Up to ${p.wordLimit} words` : "No word limit given")}</p>
                <p className="text-xs leading-5 text-ink-2 [overflow-wrap:anywhere]">Official wording from{" "}
                  <a href={source.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                    {source.label}<span className="sr-only"> (opens in a new tab)</span>
                  </a>
                  {source.cycle !== "current" && ` · ${source.cycle}`} · checked {SOURCE_CHECKED}
                </p>
                <Button disabled={!!busyKey} loading={busyKey === p.key} onClick={() => onStart(p.key)}
                  aria-label={`${mode ? "Start writing" : "Start essay"}: ${p.title}`}>{mode ? "Start writing" : "Start essay"}</Button>
              </div>}
            </li>
          );
        })}
      </ol>
    );
  }

  return (
    <div className="min-w-0 space-y-6" data-testid="prompt-picker">
      {mode !== "college" && <section className="space-y-3">
        <h2 className="text-lg font-semibold tracking-tight">Main essay prompts</h2>
        <Segmented<PlatformId> label="Application" value={platformId}
          className={cn("grid h-auto! grid-cols-2 [&_button]:min-h-10 [&_button]:px-1.5 [&_button]:text-[13px]", !mode && "sm:grid-cols-4")}
          options={PLATFORM_GROUPS.map(g => ({ value: g.id, label: labels[g.id] }))}
          onChange={id => { setPlatformId(id); setActive(null); }} />
        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-2">
          <PlatformLogo id={group.id} />
          {group.rule}
        </div>
        {prompts(group.prompts, group.source)}
      </section>}
      {mode !== "main" && <section className="space-y-3">
        <h2 className="text-lg font-semibold tracking-tight">College essays</h2>
        <Input aria-label="Search college prompts" type="search" placeholder="Search college prompts"
          value={query} onChange={e => { setQuery(e.target.value); setCollege(null); }} />
        {!!results.length && <ul className={panel} aria-label="College supplements">
          {results.map(({ supplement: s, onList }) => {
            const saved = listColleges.find(c => supplementForCollegeName(c.name)?.id === s.id);
            const rows = s.sections.flatMap(sec => sec.prompts);
            const limit = rows[0]?.wordLimit;
            const uniform = limit && rows.every(p => !p.limitNote && p.wordLimit === limit);
            const open = college === s.id;
            return (
              <li key={s.id}>
                <button type="button" aria-expanded={open} className={trigger}
                  onClick={() => { setCollege(open ? null : s.id); setActive(null); }}>
                  {saved ? <CollegeLogo name={saved.name} slug={saved.slug} size={32} />
                    : <CollegeLogoPlaceholder name={s.name} shortName={s.shortName} size="md" />}
                  <span className="min-w-0">
                    {s.name}
                    <span className="block text-xs font-normal text-ink-2">
                      {rows.length} {rows.length === 1 ? "prompt" : "prompts"}
                      {uniform ? ` · ${limit} words${rows.length > 1 ? " each" : ""}` : ""}
                      {onList && " · On your list"}
                    </span>
                  </span>
                  <Chevron open={open} />
                </button>
                {open && <div className="space-y-4 px-2 pb-3 sm:px-4">
                  <p className="text-xs text-ink-2">{s.appliesVia}</p>
                  {s.sections.map((sec, i) => <div key={i} className="space-y-2">
                    <h3 className="text-sm font-semibold">{sec.label}</h3>
                    {sec.note && <p className="text-sm text-ink-2">{sec.note}</p>}
                    {prompts(sec.prompts, s.source)}
                  </div>)}
                </div>}
              </li>
            );
          })}
        </ul>}
        {!results.length && <p className="text-sm text-ink-2" role="status">
          {search ? "No matching prompts." : "No published prompts for your list yet."}
        </p>}
        <div className="flex flex-wrap items-center gap-x-4">
          {!search && !showAll && <Button variant="ghost" size="sm" onClick={() => setQueryAll(true)}>Browse all colleges</Button>}
          <Button variant="ghost" size="sm" onClick={onCustom}>Paste a prompt</Button>
        </div>
      </section>}
    </div>
  );
}
