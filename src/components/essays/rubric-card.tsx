"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Card, Label, NativeSelect } from "@/components/ui/controls";
import { ChevronDown } from "@/components/ui/icons";
import { ESSAY_TYPES, gradeEssayRubric, type EssayType } from "@/lib/essays/feedback";
import { countWords } from "@/lib/essays/text";
import { cn } from "@/lib/utils";

const EASE = [0.16, 1, 0.3, 1] as const;

/** One rubric part: name, figure, a bar drawn to scale, and the question to think about. */
function DimensionRow({ name, score, max, tip }: { name: string; score: number; max: number; tip?: string }) {
  const pct = Math.round((score / max) * 100);
  return (
    <li className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-medium text-ink">{name}</span>
        <span className="text-ink-2 tabular-nums">
          {score} / {max}
        </span>
      </div>
      <div aria-hidden="true" className="h-1.5 w-full overflow-hidden rounded-full bg-track">
        <motion.div
          className={cn("h-full rounded-full", pct >= 80 ? "bg-ok" : pct >= 60 ? "bg-sky" : "bg-amber-bar")}
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.4, ease: EASE }}
        />
      </div>
      {tip ? <p className="text-label leading-5 text-muted-foreground">{tip}</p> : null}
    </li>
  );
}

/**
 * The 0 to 100 rubric score for a draft. Scores live as the student types;
 * nothing is sent anywhere. Used in the essay editor and the free grader.
 */
export function RubricCard({
  content,
  wordLimit,
  essayType,
  onTypeChange,
  defaultOpen = false,
  idPrefix = "rubric",
  className,
}: {
  content: string;
  wordLimit: number | null;
  essayType: EssayType;
  onTypeChange: (t: EssayType) => void;
  defaultOpen?: boolean;
  idPrefix?: string;
  className?: string;
}) {
  const [open, setOpen] = React.useState(defaultOpen);
  const result = React.useMemo(() => gradeEssayRubric(content, essayType, wordLimit), [content, essayType, wordLimit]);
  const words = countWords(content);
  const empty = words < 40;
  const panelId = `${idPrefix}-parts`;

  return (
    <Card className={cn("gap-4 p-5", className)} data-testid="rubric">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold text-ink">Your score</h2>
          <p className="text-sm text-muted-foreground">Six parts, scored as you write.</p>
        </div>
        <p className="shrink-0 whitespace-nowrap text-right tabular-nums">
          <span data-testid="rubric-total" className="text-[28px] font-semibold leading-8 tracking-[-.02em] text-ink">
            {result.total}
          </span>
          <span className="text-sm font-medium text-muted-foreground"> / 100</span>
        </p>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor={`${idPrefix}-type`}>Essay type</Label>
        <NativeSelect
          id={`${idPrefix}-type`}
          value={essayType}
          onChange={(e) => onTypeChange(e.target.value as EssayType)}
          className="max-sm:h-11"
        >
          {ESSAY_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </NativeSelect>
      </div>

      {empty ? (
        <p className="rounded-[12px] bg-subtle px-4 py-3 text-sm text-ink-2" data-testid="rubric-empty">
          {words === 0 ? "Paste a draft of 40 words or more to see your score." : `${40 - words} more words and your score appears.`}
        </p>
      ) : result.priorities.length > 0 ? (
        <div className="space-y-1.5">
          <p className="text-label font-medium text-muted-foreground">Work on next</p>
          <ul className="list-disc space-y-1 pl-5 text-sm text-ink-2">
            {result.priorities.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className="-mx-1 flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-lg px-1 text-sm font-semibold text-ink outline-2 outline-offset-2 outline-transparent hover:text-ink-2 focus-visible:outline-ring"
      >
        {open ? "Hide the six parts" : "Show the six parts"}
        <ChevronDown
          aria-hidden="true"
          className={cn("size-4 text-muted-foreground transition-transform duration-200", open && "rotate-180")}
        />
      </button>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            id={panelId}
            key="parts"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: EASE }}
            className="overflow-hidden"
          >
            <ul className="space-y-4 pt-1" data-testid="rubric-parts">
              {result.dimensions.map((d) => (
                <DimensionRow key={d.name} name={d.name} score={d.score} max={d.max} tip={empty ? undefined : d.tip} />
              ))}
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </Card>
  );
}
