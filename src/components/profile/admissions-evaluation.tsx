import { Big, Tile } from "@/components/ui/bento";
import { Book, Target } from "@/components/ui/icons";
import type { NarrativeCheck, ProfileEvaluation } from "@/lib/admissions/evaluation";

const DIMENSION_HREF: Record<string, string> = {
  academics: "#academics",
  testing: "#testing",
  activities: "#activities",
  readiness: "/applications",
};

export function ProfileEvaluationCard({ evaluation }: { evaluation: ProfileEvaluation }) {
  return (
    <Tile icon={Target} title="Profile strength" className="lg:col-span-2">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <Big unit="/ 100">{evaluation.total}</Big>
        <span className="text-[13px] text-muted-foreground">4 parts · 25 each</span>
      </div>
      <ul className="grid gap-2 sm:grid-cols-2">
        {evaluation.dimensions.map((d) => (
          <li key={d.id}>
            <a
              href={DIMENSION_HREF[d.id] ?? "#academics"}
              className="group flex h-full flex-col gap-1 rounded-xl border border-line p-3.5 transition-colors hover:bg-paper"
            >
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm text-ink">{d.label}</span>
              <span className="text-sm font-medium text-ink tabular-nums">
                {d.hasData ? d.score : <span className="font-normal text-muted-foreground">—</span>}
                {d.hasData ? <span className="font-normal text-muted-foreground"> / 25</span> : null}
              </span>
            </div>
            <div className="my-1.5 grid grid-cols-5 gap-1" aria-hidden="true">
              {[0, 5, 10, 15, 20].map((offset) => (
                <span key={offset} className="h-1.5 overflow-hidden rounded-sm bg-track">
                  <span className="block h-full bg-ink" style={{ width: `${d.hasData ? Math.min(100, Math.max(0, (d.score - offset) * 20)) : 0}%` }} />
                </span>
              ))}
            </div>
            {d.tips[0] ? <p className="text-[13px] text-muted-foreground group-hover:text-ink-2">{d.tips[0]}</p> : null}
            </a>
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
  unknown: "Add 3 activities to unlock your narrative review.",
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
