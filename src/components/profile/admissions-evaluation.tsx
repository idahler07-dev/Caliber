import Link from "next/link";
import { Big, Grow, Tile } from "@/components/ui/bento";
import { Book, Target } from "@/components/ui/icons";
import type { NarrativeCheck, ProfileEvaluation } from "@/lib/admissions/evaluation";

/*
 * Profile evaluation and narrative check (issue #56, A3), in the Quiet bento style: the total as a
 * big number, each of the four parts as a true-scale bar out of 25 with its next step, then one
 * sentence on the story the application tells. Readiness, never a chance of admission.
 */
export function ProfileEvaluationCard({ evaluation }: { evaluation: ProfileEvaluation }) {
  return (
    <Tile icon={Target} title="Profile evaluation" className="lg:col-span-2">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <Big unit="of 100">{evaluation.total}</Big>
        <span className="text-[13px] text-muted-foreground">Four parts, 25 points each</span>
      </div>
      <ul className="flex flex-col divide-y border-t">
        {evaluation.dimensions.map((d) => (
          <li key={d.id} className="flex flex-col gap-2 py-3 last:pb-0">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm text-ink">{d.label}</span>
              <span className="text-sm font-medium text-ink tabular-nums">
                {d.hasData ? d.score : <span className="font-normal text-muted-foreground">No data yet</span>}
                {d.hasData ? <span className="font-normal text-muted-foreground"> / 25</span> : null}
              </span>
            </div>
            <div
              role="img"
              aria-label={`${d.label}: ${d.score} of 25`}
              className="relative h-1.5 overflow-hidden rounded-full bg-track"
            >
              <Grow to={(d.score / 25) * 100} className={d.score >= 20 ? "bg-ink" : "bg-ink-2"} />
            </div>
            {d.tips[0] ? <p className="text-[13px] text-muted-foreground">{d.tips[0]}</p> : null}
          </li>
        ))}
      </ul>
      <p className="text-[13px] text-muted-foreground">{evaluation.disclaimer}</p>
    </Tile>
  );
}

const COHESION_LABEL: Record<NarrativeCheck["cohesion"], string> = {
  strong: "Clear thread",
  some: "Partly connected",
  thin: "Not connected yet",
  unknown: "Too early to tell",
};

export function NarrativeCheckCard({ check }: { check: NarrativeCheck }) {
  return (
    <Tile icon={Book} title="Your application's story">
      <div className="flex flex-col gap-1">
        <span className="text-[17px] font-medium tracking-[-.01em] text-ink">{COHESION_LABEL[check.cohesion]}</span>
        {check.cohesion !== "unknown" ? (
          <span className="text-[13px] text-muted-foreground tabular-nums">
            {check.aligned} of {check.pieces} activities and honors point to your major
          </span>
        ) : null}
      </div>
      <p className="text-sm text-ink-2">{check.summary}</p>
      {check.tips.length > 0 ? (
        <ul className="mt-auto flex flex-col gap-2 border-t pt-3">
          {check.tips.map((t) => (
            <li key={t} className="text-[13px] text-muted-foreground">
              {t}
            </li>
          ))}
        </ul>
      ) : null}
      {check.pieces < 3 ? (
        <Link href="#act-title" className="text-sm text-ink underline underline-offset-4">
          Add an activity
        </Link>
      ) : null}
    </Tile>
  );
}
