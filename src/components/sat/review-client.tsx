"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/controls";
import { Bookmark, ChevronRight } from "@/components/ui/icons";
import { satHtmlToPlainText } from "@/lib/sat/rich-html";
import { SECTION_LABEL, skillBySlug } from "@/lib/sat/skills";
import {
  QuestionPlayer,
  readFlags,
  type PlayerQuestion,
} from "./question-player";
import { ReviewArt } from "./review-art";

type Row = {
  question: PlayerQuestion;
  marked: boolean;
  cause: string | null;
  days: number;
};
type Inbox = {
  rows: Row[];
  upcoming: number;
  marked: PlayerQuestion[];
  limited: boolean;
};
type Active = { questions: PlayerQuestion[]; mode: "REVIEW" | "PRACTICE" };
const reasons: Record<string, string> = {
  careless: "Careless mistake",
  concept: "Concept",
  time: "Ran out of time",
  guess: "Guessed",
};
const label = (row: Row) => {
  const skill = skillBySlug(row.question.skill);
  return {
    Skill: skill?.name ?? row.question.skill,
    Section: skill ? SECTION_LABEL[skill.section] : "Other",
    Reason: reasons[row.cause ?? ""] ?? "Missed",
  };
};
const criteria = ["Section", "Reason", "Skill"] as const;
const all = { Section: "", Skill: "", Reason: "" };

function QuestionRow({
  question,
  marked,
  line,
  onOpen,
  disabled,
}: {
  question: PlayerQuestion;
  marked: boolean;
  line?: string;
  onOpen: () => void;
  disabled?: boolean;
}) {
  const stem = satHtmlToPlainText(question.stem, 140);
  return (
    <li>
      <button
        disabled={disabled}
        onClick={onOpen}
        className="flex min-h-[72px] w-full cursor-pointer items-center gap-3 px-4 py-3 text-left text-sm hover:bg-surface-2 focus-visible:outline-offset-[-3px] disabled:cursor-default"
      >
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2 font-semibold">
            {skillBySlug(question.skill)?.name ?? question.skill}
            {marked && (
              <Bookmark
                aria-label="Marked for review"
                role="img"
                className="size-4 shrink-0 fill-current"
              />
            )}
          </span>
          <span className="mt-0.5 block truncate text-ink-2">
            {stem || "Question with a figure"}
          </span>
          {line && (
            <span className="mt-1 block text-xs text-ink-2 sm:hidden">
              {line}
            </span>
          )}
        </span>
        {line && (
          <span className="hidden text-[13px] text-ink-2 sm:block">{line}</span>
        )}
        {!disabled && (
          <ChevronRight
            aria-hidden="true"
            className="size-4 shrink-0 text-ink-2"
          />
        )}
      </button>
    </li>
  );
}

export function ReviewClient({ userId }: { userId: string }) {
  const [inbox, setInbox] = useState<Inbox | null>(null);
  const [failed, setFailed] = useState(false);
  const [revision, setRevision] = useState(0);
  const [active, setActive] = useState<Active | null>(null);
  const [filters, setFilters] = useState(all);
  useEffect(() => {
    const controller = new AbortController();
    const flags = readFlags(userId);
    const marks = Object.keys(flags)
      .filter((id) => flags[id] === true && id.length <= 64)
      .slice(-500);
    fetch("/api/sat/review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ marks }),
      signal: controller.signal,
    })
      .then((r) => {
        if (!r.ok) throw new Error("load");
        return r.json();
      })
      .then((data) => {
        if (!controller.signal.aborted) setInbox(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [revision, userId]);
  const source = useCallback(
    async () => ({ questions: active?.questions ?? [] }),
    [active],
  );
  function reload() {
    setInbox(null);
    setActive(null);
    setFailed(false);
    setFilters(all);
    setRevision((v) => v + 1);
  }
  if (active)
    return (
      <QuestionPlayer
        userId={userId}
        source={source}
        layout="focus"
        mode={active.mode}
        onExit={reload}
        onReturnToReview={reload}
        onEmpty={<Button onClick={reload}>Back to review</Button>}
      />
    );
  if (failed)
    return (
      <div role="alert" className="space-y-3">
        <p>Couldn’t load review questions.</p>
        <Button onClick={reload}>Try again</Button>
      </div>
    );
  if (!inbox)
    return (
      <p role="status" className="text-sm text-ink-2">
        Loading review questions…
      </p>
    );
  const { rows, marked, upcoming, limited } = inbox;
  const visible = rows.filter((row) =>
    criteria.every((key) => !filters[key] || filters[key] === label(row)[key]),
  );
  const batch = visible.slice(0, 20).map((row) => row.question);
  const empty = !rows.length && !marked.length;
  const panel =
    "divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface";
  return (
    <div className="max-w-[712px] space-y-5">
      <section
        data-testid={empty ? "review-empty" : "review-queue"}
        className="relative isolate flex min-h-[184px] flex-col items-start justify-center gap-3 overflow-hidden rounded-[20px] bg-surface-2 p-5 sm:p-7"
      >
        <ReviewArt />
        <div className="w-[74%] sm:w-[65%]">
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
            {rows.length
              ? `${rows.length} to review`
              : empty
                ? "Nothing to review"
                : "No reviews due"}
          </h2>
          <p className="mt-1 text-sm text-ink-2">
            {upcoming
              ? `${upcoming} ${upcoming === 1 ? "question" : "questions"} scheduled for later.`
              : rows.length
                ? "Try again before checking the explanation."
                : marked.length
                  ? "Your marked questions are below."
                  : "Missed and marked questions appear here."}
          </p>
        </div>
        {rows.length ? (
          <Button
            className="min-h-11 px-3"
            disabled={!batch.length}
            onClick={() => setActive({ questions: batch, mode: "REVIEW" })}
          >
            Review {batch.length}{" "}
            {batch.length === 1 ? "question" : "questions"}
          </Button>
        ) : (
          <Button className="min-h-11 px-3" asChild>
            <Link href="/sat/practice?start=1&count=5">Start 5 questions</Link>
          </Button>
        )}
      </section>
      {!!rows.length && (
        <section aria-label="Due questions" className="space-y-3">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {criteria.map((key) => {
              const matchingOthers = rows.filter((row) =>
                criteria.every((other) => other === key || !filters[other] || filters[other] === label(row)[other]),
              );
              const counts = new Map<string, number>();
              for (const row of matchingOthers) {
                const value = label(row)[key];
                counts.set(value, (counts.get(value) ?? 0) + 1);
              }
              return (
                <NativeSelect
                  key={key}
                  wrapperClassName={
                    key === "Skill" || filters.Section || filters.Reason
                      ? "max-sm:col-span-2"
                      : ""
                  }
                  aria-label={key}
                  className="truncate rounded-full text-sm"
                  value={filters[key]}
                  onChange={(e) =>
                    setFilters({ ...filters, [key]: e.target.value })
                  }
                >
                  <option value="">
                    {key} ({matchingOthers.length})
                  </option>
                  {filters[key] && !counts.has(filters[key]) ? (
                    <option value={filters[key]}>{filters[key]} (0)</option>
                  ) : null}
                  {Array.from(counts, ([value, count]) => (
                    <option key={value} value={value}>
                      {value} ({count})
                    </option>
                  ))}
                </NativeSelect>
              );
            })}
          </div>
          {visible.length ? (
            <ul className={panel}>
              {visible.map((row) => (
                <QuestionRow
                  key={row.question.id}
                  question={row.question}
                  marked={row.marked}
                  line={
                    label(row).Reason +
                    " · " +
                    (row.days === 0
                      ? "Today"
                      : row.days === 1
                        ? "Yesterday"
                        : row.days + " days ago")
                  }
                  onOpen={() =>
                    setActive({ questions: [row.question], mode: "REVIEW" })
                  }
                />
              ))}
            </ul>
          ) : (
            <div className="space-y-2">
              <p>No questions match.</p>
              <Button variant="secondary" onClick={() => setFilters(all)}>
                Clear filters
              </Button>
            </div>
          )}
        </section>
      )}
      {!!marked.length && (
        <section aria-labelledby="marks">
          <h2 id="marks" className="text-lg font-semibold">
            Marked on this device
          </h2>
          <p className="mt-1 mb-3 text-sm text-ink-2">
            {limited
              ? "You’ve used today’s practice questions. Try again tomorrow."
              : "These questions count toward daily practice."}
          </p>
          <ul className={panel}>
            {marked.map((question) => (
              <QuestionRow
                key={question.id}
                question={question}
                marked
                disabled={limited}
                onOpen={() =>
                  setActive({ questions: [question], mode: "PRACTICE" })
                }
              />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
