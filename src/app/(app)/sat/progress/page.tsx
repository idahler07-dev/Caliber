import { Card } from "@/components/ui/controls";
import { MeterBar } from "@/components/ui/data";
import { PageHeader } from "@/components/ui/layout";
import { ERROR_CAUSES } from "@/lib/sat/engine";
import { progress } from "@/server/sat";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "SAT progress" };

const CAUSE_LABEL: Record<string, string> = {
  concept: "Did not know the idea", careless: "Careless mistakes", time: "Ran out of time", guess: "Guesses",
};

const CAUSE_COLOR: Record<string, string> = {
  concept: "bg-ink",
  careless: "bg-cal-strong",
  time: "bg-warn-dot",
  guess: "bg-dis",
};

export default async function ProgressPage() {
  const user = await requireCurrentUser("/sat/progress");
  const p = await progress(user.id);
  const totalCauses = ERROR_CAUSES.reduce((acc, c) => acc + (p.causes[c] ?? 0), 0);
  return (
    <div className="space-y-8">
      <PageHeader kicker="Prepare · SAT" title="Progress" lede="Where you are strong and why you miss questions." />
      <Card className="p-5">
        <p className="text-sm tabular-nums" data-testid="totals">
          {p.total === 0 ? "No questions answered yet. Start with a few practice questions." : `${p.total} answered · ${p.accuracy}% correct · ${p.streak} day streak`}
        </p>
      </Card>
      <section aria-labelledby="why" className="space-y-3">
        <h2 id="why" className="text-body font-semibold tracking-[-.01em] text-ink">Why you miss questions</h2>
        {totalCauses > 0 ? (
          <Card className="gap-3 p-5">
            <div
              role="img"
              aria-label={ERROR_CAUSES.map((c) => `${CAUSE_LABEL[c]} ${p.causes[c] ?? 0}`).join(", ")}
              className="flex h-3 w-full overflow-hidden rounded-full bg-track"
            >
              {ERROR_CAUSES.map((c) => {
                const count = p.causes[c] ?? 0;
                if (!count) return null;
                return (
                  <span
                    key={c}
                    className={CAUSE_COLOR[c]}
                    style={{ width: `${(count / totalCauses) * 100}%` }}
                  />
                );
              })}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {ERROR_CAUSES.map((c) => {
                const count = p.causes[c] ?? 0;
                const pct = Math.round((count / totalCauses) * 100);
                return (
                  <div key={c} className="flex items-center justify-between text-sm tabular-nums">
                    <span className="inline-flex items-center gap-2 text-ink-2">
                      <span aria-hidden="true" className={`size-2 rounded-full ${CAUSE_COLOR[c]}`} />
                      {CAUSE_LABEL[c]}
                    </span>
                    <span className="font-semibold text-ink">{count} ({pct}%)</span>
                  </div>
                );
              })}
            </div>
          </Card>
        ) : (
          <>
            <ul className="grid gap-3 sm:grid-cols-2">
              {ERROR_CAUSES.map((c) => (
                <li key={c}><Card className="p-4"><p className="text-sm tabular-nums">{CAUSE_LABEL[c]}: <strong>{p.causes[c] ?? 0}</strong></p></Card></li>
              ))}
            </ul>
            <p className="text-sm text-muted-foreground">Tag a cause after you miss a question to fill this in.</p>
          </>
        )}
      </section>
      <section aria-labelledby="by-skill" className="space-y-3">
        <h2 id="by-skill" className="text-body font-semibold tracking-[-.01em] text-ink">By skill</h2>
        <ul className="space-y-2">
          {p.bySkill.map((s) => (
            <li key={s.slug}><Card className="gap-2 p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-ink">{s.name}</span>
                <span className="text-xs font-medium text-muted-foreground tabular-nums">{s.pct === null ? "Not started" : `${s.pct}% · ${s.label}`}</span>
              </div>
              <MeterBar value={s.pct ?? 0} label={s.name} />
            </Card></li>
          ))}
        </ul>
      </section>
    </div>
  );
}
