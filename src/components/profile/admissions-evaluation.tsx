import { Tile } from "@/components/ui/bento";
import { Book } from "@/components/ui/icons";
import type { NarrativeCheck, ProfileEvaluation } from "@/lib/admissions/evaluation";

const DIMENSION_HREF: Record<string, string> = {
  academics: "#academics",
  testing: "#testing",
  activities: "#activities",
  readiness: "/applications",
};

export function ProfileEvaluationCard({ evaluation }: { evaluation: ProfileEvaluation }) {
  const weakest = [...evaluation.dimensions].sort((a, b) => a.score - b.score)[0];
  return (
    <section aria-label="Profile strength" className="rounded-[20px] border border-line p-5">
      <h2 className="text-xl font-semibold tracking-tight">Profile strength</h2>
      <div className="my-5 flex items-end gap-4">
        <svg viewBox="0 0 124 70" aria-hidden="true" className="w-[44%] max-w-36">
          <path
            d="M7 62A55 55 0 0 1 117 62"
            fill="none"
            stroke="var(--surface-3)"
            strokeWidth="9"
            strokeLinecap="round"
          />
          <path
            d="M7 62A55 55 0 0 1 117 62"
            fill="none"
            stroke="var(--brand)"
            strokeWidth="9"
            strokeLinecap="round"
            pathLength="100"
            strokeDasharray={evaluation.total + " 100"}
          />
          {Array.from({ length: 21 }, (_, i) => (
            <path
              key={i}
              d={i % 5 ? "M62 16v3" : "M62 16v8"}
              stroke="var(--ink-2)"
              transform={"rotate(" + (i * 9 - 90) + " 62 62)"}
            />
          ))}
          <path
            d="M58 62L62 21L66 62Z"
            fill="var(--ink)"
            transform={"rotate(" + (evaluation.total * 1.8 - 90) + " 62 62)"}
          />
          <circle cx="62" cy="62" r="6" fill="var(--ink)" />
          <circle cx="62" cy="62" r="2" fill="white" />
        </svg>
        <div className="text-sm text-ink-2">
          <strong className="text-3xl font-semibold text-ink">{evaluation.total}</strong> / 100
        </div>
      </div>
      <ul className="space-y-4">
        {evaluation.dimensions.map((d) => (
          <li key={d.id}>
            <div className="flex flex-wrap justify-between gap-1 text-sm">
              <span>{d.label}</span>
              <span className="tabular-nums text-ink-2">{d.score} of 25</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-3">
              <div className="h-full rounded-full bg-ink" style={{ width: d.score * 4 + "%" }} />
            </div>
          </li>
        ))}
      </ul>
      {weakest && weakest.score < 25 && (
        <a href={DIMENSION_HREF[weakest.id]} className="mt-3 flex min-h-11 items-center text-sm font-medium">
          Improve {weakest.label.toLowerCase()}
        </a>
      )}
    </section>
  );
}

const COHESION_LABEL: Record<NarrativeCheck["cohesion"], string> = {
  strong: "Clear thread",
  some: "Partly connected",
  thin: "Not connected yet",
  unknown: "Add your major to check your story.",
};

export function NarrativeCheckCard({ check }: { check: NarrativeCheck }) {
  return (
    <Tile icon={Book} title="Your application's story">
      <div className="flex flex-col gap-1">
        <span className="text-[17px] font-medium tracking-[-.01em] text-ink">
          {COHESION_LABEL[check.cohesion]}
        </span>
        {check.cohesion !== "unknown" ? (
          <span className="text-[13px] text-muted-foreground tabular-nums">
            {check.aligned} of {check.pieces} activities and honors point to your major
          </span>
        ) : null}
      </div>
      <p className="text-sm text-ink-2">{check.summary}</p>
      {check.cohesion !== "unknown" && check.tips.length > 0 ? (
        <ul className="mt-auto flex flex-col gap-2 border-t pt-3">
          {check.tips.map((t) => (
            <li key={t} className="text-[13px] text-muted-foreground">
              {t}
            </li>
          ))}
        </ul>
      ) : null}
      {check.pieces < 3 ? (
        <a href="#activities" className="text-sm text-ink underline underline-offset-4">
          Add an activity
        </a>
      ) : null}
    </Tile>
  );
}
