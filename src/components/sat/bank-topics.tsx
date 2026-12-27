"use client";

import * as React from "react";
import Link from "next/link";
import { MotionConfig, motion } from "motion/react";
import { ChevronDown, ChevronLeft, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox, Chip, Switch } from "@/components/ui/controls";
import { EmptyState } from "@/components/ui/feedback";
import { Tooltip } from "@/components/ui/overlays";
import type { BankSource, BankStatus } from "@/lib/sat/qb-structure";
import { cn } from "@/lib/utils";

export type BankTopic = {
  slug: string;
  name: string;
  blurb: string;
  total: number;
  levels: [number, number, number];
  done: number;
};

const toggle = <T,>(values: T[], value: T) =>
  values.includes(value)
    ? values.filter((v) => v !== value)
    : [...values, value];
const questions = (count: number) =>
  count.toLocaleString("en-US") + (count === 1 ? " question" : " questions");

type MatchResult = { query: string; counts: Record<string, number> | null };

// One grouped request for the entire section, only when filters need the student's history or question refs.
function useTopicCounts(query: string) {
  const [result, setResult] = React.useState<MatchResult>();
  const [retry, setRetry] = React.useState(0);
  React.useEffect(() => {
    if (!query) return;
    const request = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(
          "/api/sat/questions?matches=1&bySkill=1&" + query,
          { signal: request.signal },
        );
        if (!response.ok) throw new Error("count");
        const { bySkill } = await response.json();
        if (!request.signal.aborted) setResult({ query, counts: bySkill });
      } catch {
        if (!request.signal.aborted) setResult({ query, counts: null });
      }
    }, 200);
    return () => {
      clearTimeout(timer);
      request.abort();
    };
  }, [query, retry]);
  return {
    counts: result?.query === query ? result.counts : undefined,
    reload: () => {
      setResult(undefined);
      setRetry((n) => n + 1);
    },
  };
}

function TopicRow({
  topic,
  count,
  filtered,
  checked,
  onChange,
}: {
  topic: BankTopic;
  count: number | undefined;
  filtered: boolean;
  checked: boolean;
  onChange: () => void;
}) {
  const [open, setOpen] = React.useState(false);
  const id = "topic-" + topic.slug;
  const disabled = count === 0 && !checked;
  return (
    <li className={cn("border-t border-line", checked && "bg-surface-2")}>
      <div className="flex items-center">
        <label
          className={cn(
            "flex min-h-14 min-w-0 flex-1 items-center gap-2 py-2 pl-3 text-sm sm:gap-3 sm:pl-4",
            disabled ? "text-ink-muted" : "cursor-pointer",
          )}
        >
          <Checkbox
            aria-label={topic.name}
            disabled={disabled}
            checked={checked}
            onCheckedChange={onChange}
          />
          <span className="min-w-0 flex-1">{topic.name}</span>
          {!filtered && (
            <span
              aria-hidden="true"
              className="hidden h-1.5 w-20 overflow-hidden rounded-full bg-track md:block"
            >
              <span
                className="block h-full rounded-full bg-ink"
                style={{
                  width:
                    (topic.total
                      ? Math.min(100, (topic.done / topic.total) * 100)
                      : 0) + "%",
                }}
              />
            </span>
          )}
          <span className="num shrink-0 text-right text-[13px] text-ink-2">
            {filtered
              ? count == null
                ? "…"
                : count.toLocaleString("en-US") + " match"
              : topic.done.toLocaleString("en-US") +
                " of " +
                topic.total.toLocaleString("en-US")}
          </span>
        </label>
        <button
          type="button"
          aria-label={"About " + topic.name}
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
          className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-ink-2 hover:bg-surface-2"
        >
          <ChevronDown
            aria-hidden="true"
            className={cn(
              "size-4 motion-safe:transition-transform",
              open && "rotate-180",
            )}
          />
        </button>
      </div>
      <p
        id={id}
        hidden={!open}
        className="pr-5 pb-4 pl-10 text-sm text-ink-2 sm:pl-12"
      >
        {topic.blurb}
      </p>
    </li>
  );
}

export function BankTopics({
  title,
  bankLabel,
  backHref,
  source,
  topics,
}: {
  title: string;
  bankLabel: string;
  backHref: string;
  source: BankSource;
  topics: BankTopic[];
}) {
  const [selected, setSelected] = React.useState<string[]>([]);
  const [levels, setLevels] = React.useState<number[]>([]);
  const [status, setStatus] = React.useState<BankStatus>("all");
  const [skipTests, setSkipTests] = React.useState(false);
  const needsServer = status !== "all" || skipTests;
  const filtered = levels.length > 0 || needsServer;
  const query = (skills: string[]) => {
    const qs = new URLSearchParams({ skills: skills.join(","), source });
    if (levels.length) qs.set("difficulty", [...levels].sort().join(","));
    if (status !== "all") qs.set("status", status);
    if (skipTests) qs.set("excludeBluebook", "1");
    return qs.toString();
  };
  const { counts, reload } = useTopicCounts(
    needsServer ? query(topics.map((t) => t.slug)) : "",
  );
  const pending = needsServer && counts === undefined;
  const failed = needsServer && counts === null;
  const rows = topics.map((topic) => ({
    topic,
    count: needsServer
      ? (counts?.[topic.slug] ?? 0)
      : levels.length
        ? levels.reduce((n, l) => n + topic.levels[l - 1], 0)
        : topic.total,
  }));
  const eligible = rows.filter((r) => r.count > 0);
  const total = eligible.reduce((n, r) => n + r.count, 0);
  const chosen = rows.filter((r) => selected.includes(r.topic.slug));
  const count = chosen.reduce((n, r) => n + r.count, 0);
  const allOn =
    eligible.length > 0 &&
    eligible.every((r) => selected.includes(r.topic.slug));
  const empty = !pending && !failed && total === 0;
  React.useEffect(() => {
    if (pending || failed) return;
    const allowed = new Set(eligible.map((r) => r.topic.slug));
    setSelected((prev) => (prev.every((slug) => allowed.has(slug)) ? prev : prev.filter((slug) => allowed.has(slug))));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pending, failed, empty, counts, levels, status, skipTests]);
  const clear = () => {
    setLevels([]);
    setStatus("all");
    setSkipTests(false);
    setSelected([]);
  };
  const pill = selected.length > 0 && !empty && !failed;
  return (
    <MotionConfig reducedMotion="user">
      <div className="mx-auto flex max-w-[760px] flex-col md:min-h-[calc(100dvh-98px)]">
        <header>
          <Link
            href={backHref}
            className="-ml-1 inline-flex min-h-11 items-center gap-1 text-sm text-ink-2 no-underline hover:text-ink"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            {bankLabel}
          </Link>
          <h1 className="mt-1 text-[28px] leading-9 font-semibold tracking-tight md:text-[32px] md:leading-10">
            {title}
          </h1>
        </header>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div
            role="group"
            aria-label="Difficulty"
            className="flex flex-wrap gap-2 [&>button]:h-11 md:[&>button]:h-9"
          >
            <span className="w-full text-sm font-medium">Difficulty</span>
            {["Easy", "Medium", "Hard"].map((name, i) => (
              <Chip
                key={name}
                pressed={levels.includes(i + 1)}
                onPressedChange={() => setLevels(toggle(levels, i + 1))}
              >
                {name}
              </Chip>
            ))}
          </div>
          <div
            role="group"
            aria-label="Status"
            className="flex flex-wrap gap-2 [&>button]:h-11 md:[&>button]:h-9"
          >
            <span className="w-full text-sm font-medium">Status</span>
            {(["all", "unseen", "missed"] as const).map((value) => (
              <Chip
                key={value}
                pressed={status === value}
                onPressedChange={() => setStatus(value)}
              >
                {value[0].toUpperCase() + value.slice(1)}
              </Chip>
            ))}
          </div>
        </div>
        <div className="mt-3 flex min-h-11 flex-wrap items-center justify-between gap-x-2">
          <div className="flex items-center gap-1">
            <label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-line px-3 text-sm font-medium md:min-h-9">
              <Switch
                checked={skipTests}
                onCheckedChange={setSkipTests}
                aria-label="Skip Bluebook questions"
              />
              Skip Bluebook questions
            </label>
            <Tooltip content="Saves questions that also appear in practice tests">
              <button
                type="button"
                className="grid size-11 place-items-center rounded-full text-ink-2 hover:bg-surface-2"
                aria-label="About Bluebook questions"
              >
                <Info className="size-4" aria-hidden="true" />
              </button>
            </Tooltip>
          </div>
          {filtered && !empty && (
            <Button variant="ghost" onClick={clear}>
              Clear filters
            </Button>
          )}
        </div>

        <section
          aria-label="Topics"
          aria-busy={pending}
          className="mt-5 overflow-hidden rounded-[16px] border border-line bg-surface"
        >
          {failed || empty ? (
            <EmptyState
              art="search"
              title={failed ? "Couldn’t count questions" : "No questions match"}
              line={
                failed
                  ? "Check your connection and try again."
                  : filtered
                    ? "Try a different difficulty or status."
                    : "Choose another section to practice."
              }
              action={
                failed ? (
                  <Button onClick={reload}>Try again</Button>
                ) : filtered ? (
                  <Button onClick={clear}>Clear filters</Button>
                ) : (
                  <Button asChild>
                    <Link href={backHref}>Back to bank</Link>
                  </Button>
                )
              }
            />
          ) : (
            <>
              <div className="flex min-h-16 flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-4">
                <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm font-semibold sm:gap-3">
                  <Checkbox
                    aria-label="Select every topic"
                    disabled={pending}
                    checked={
                      allOn ? true : selected.length ? "indeterminate" : false
                    }
                    onCheckedChange={() =>
                      setSelected(
                        allOn ? [] : eligible.map((r) => r.topic.slug),
                      )
                    }
                  />
                  <span role="status">
                    {pending ? "Finding questions…" : questions(total)}
                  </span>
                </label>
                {!selected.length && !pending && (
                  <Button asChild variant="secondary">
                    <Link
                      href={
                        "/sat/practice?" +
                        query(eligible.map((r) => r.topic.slug))
                      }
                    >
                      Practice all topics
                    </Link>
                  </Button>
                )}
              </div>
              <ul>
                {rows.map(({ topic, count }) => (
                  <TopicRow
                    key={topic.slug}
                    topic={topic}
                    count={pending ? undefined : count}
                    filtered={filtered}
                    checked={selected.includes(topic.slug)}
                    onChange={() => setSelected(toggle(selected, topic.slug))}
                  />
                ))}
              </ul>
            </>
          )}
        </section>
        {pill && (
          <div className="mt-auto pt-24 md:sticky md:bottom-6 md:pt-5">
            <motion.div
              initial={{ y: 12 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.2 }}
              className="on-night fixed inset-x-3 bottom-[calc(72px+env(safe-area-inset-bottom))] z-20 mx-auto flex min-h-14 max-w-[350px] items-center gap-1 rounded-full bg-ink py-1.5 pr-1.5 pl-4 text-sm text-on-night shadow-lg md:static md:max-w-fit md:gap-4 md:pl-5"
            >
              <span role="status" className="num min-w-0 flex-1 leading-tight">
                <span className="block md:inline">
                  {selected.length} {selected.length === 1 ? "topic" : "topics"}
                </span>
                <span className="hidden md:inline">, </span>
                <span className="block text-on-night-muted md:inline">
                  {pending ? "Checking…" : questions(count)}
                </span>
              </span>
              <button
                type="button"
                onClick={() => setSelected([])}
                className="min-h-11 cursor-pointer rounded-full px-3 font-medium hover:bg-on-night/10"
              >
                Clear
              </button>
              {count && !pending ? (
                <Button
                  asChild
                  className="min-h-11 bg-on-night text-ink hover:bg-surface-2"
                >
                  <Link href={"/sat/practice?" + query(selected)}>Start</Link>
                </Button>
              ) : (
                <Button disabled className="min-h-11 bg-on-night text-ink">
                  Start
                </Button>
              )}
            </motion.div>
          </div>
        )}
      </div>
    </MotionConfig>
  );
}
