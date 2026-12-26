"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { Gauge } from "@/components/home/gauge";
import { Card, Label, NativeSelect } from "@/components/ui/controls";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "@/components/ui/icons";
import { ESSAY_TYPES, gradeEssayRubric, type EssayType } from "@/lib/essays/feedback";
import { countWords } from "@/lib/essays/text";
import { essayBand } from "@/lib/tone";
import { cn } from "@/lib/utils";

const EASE = [0.16, 1, 0.3, 1] as const;

/** One rubric part: name, figure, a bar drawn to scale, and the question to think about. */
function DimensionRow({ name, score, max, tip }: { name: string; score: number | null; max: number; tip?: string }) {
  const pct = score == null ? 0 : Math.round((score / max) * 100);
  return (
    <li className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className={cn("font-medium", score == null ? "text-muted-foreground" : "text-ink")}>{name}</span>
        <span className="text-muted-foreground tabular-nums">
          {score ?? "—"} / {max}
        </span>
      </div>
      <div aria-hidden="true" className="h-1.5 w-full overflow-hidden rounded-full bg-track">
        <motion.div
          className="h-full rounded-full bg-violet"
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
  hideType = false,
  editor = false,
  cta,
  className,
}: {
  content: string;
  wordLimit: number | null;
  essayType: EssayType;
  onTypeChange: (t: EssayType) => void;
  defaultOpen?: boolean;
  idPrefix?: string;
  hideType?: boolean;
  editor?: boolean;
  cta?: { href: string; label: string };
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
        <div className="space-y-1.5">
          {editor ? <div className="w-16"><Gauge value={400 + result.total * 12} /></div> : <h2 className="font-semibold text-ink">Score</h2>}
          {empty ? null : (
            <span data-testid="rubric-band" className="inline-flex rounded-full bg-violet-bg px-2.5 py-0.5 text-caption font-semibold text-violet-text">
              {essayBand(result.total)}
            </span>
          )}
        </div>
        <p className="shrink-0 whitespace-nowrap text-right tabular-nums">
          {editor && <span className="sr-only">Score </span>}
          <span data-testid="rubric-total" className={cn("text-[28px] leading-8 tracking-[-.02em]", empty ? "font-normal text-ink-faint" : "font-semibold text-ink")}>
            {empty ? "—" : result.total}
          </span>
          <span className="text-sm font-medium text-muted-foreground"> / 100</span>
        </p>
      </div>

      {editor && result.strengths[0] && <div className="space-y-1 text-sm">
        <p className="font-medium">What’s working</p>
        <p className="text-ink-2">{result.strengths[0]}</p>
      </div>}
      {hideType ? null : (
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
      )}

      {empty ? (
        words > 0 ? (
          <p className="text-label text-muted-foreground tabular-nums" data-testid="rubric-empty">
            {words} / 40 words
          </p>
        ) : null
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
        aria-label={open ? "Hide parts" : "Show parts"}
        onClick={() => setOpen((o) => !o)}
        className="-mx-1 flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-lg px-1 text-sm font-semibold text-ink outline-2 outline-offset-2 outline-transparent hover:text-ink-2 focus-visible:outline-ring"
      >
        Parts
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
                <DimensionRow key={d.name} name={d.name} score={empty ? null : d.score} max={d.max} tip={empty ? undefined : d.tip} />
              ))}
            </ul>
          </motion.div>
        ) : null}
      </AnimatePresence>
      {cta && !empty ? (
        <Link
          href={cta.href}
          className="group flex min-h-12 items-center justify-between gap-3 rounded-[14px] bg-ink px-4 text-body font-semibold text-white outline-2 outline-offset-2 outline-transparent focus-visible:outline-ring"
        >
          {cta.label}
          <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      ) : null}
    </Card>
  );
}
