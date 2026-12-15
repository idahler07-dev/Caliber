import { Card } from "@/components/ui/controls";
import { PageHeader } from "@/components/ui/layout";
import { ERROR_CAUSES } from "@/lib/sat/engine";
import { progress } from "@/server/sat";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "SAT progress" };

const CAUSE_LABEL: Record<string, string> = {
  concept: "Did not know the idea", careless: "Careless mistakes", time: "Ran out of time", guess: "Guesses",
};

export default async function ProgressPage() {
  const user = await requireCurrentUser("/sat/progress");
  const p = await progress(user.id);
  return (
    <div className="space-y-8">
      <PageHeader kicker="Prepare · SAT" title="Progress" lede="Where you are strong and why you miss questions." />
      <Card>
        <p className="text-sm" data-testid="totals">
          {p.total === 0 ? "No questions answered yet. Start with a few practice questions." : `${p.total} answered · ${p.accuracy}% correct · ${p.streak} day streak`}
        </p>
      </Card>
      <section aria-labelledby="why" className="space-y-3">
        <h2 id="why" className="text-lg font-semibold">Why you miss questions</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {ERROR_CAUSES.map((c) => (
            <li key={c}><Card className="py-3"><p className="text-sm">{CAUSE_LABEL[c]}: <strong>{p.causes[c] ?? 0}</strong></p></Card></li>
          ))}
        </ul>
        <p className="text-sm text-muted-foreground">Tag a cause after you miss a question to fill this in.</p>
      </section>
      <section aria-labelledby="by-skill" className="space-y-3">
        <h2 id="by-skill" className="text-lg font-semibold">By skill</h2>
        <ul className="space-y-2">
          {p.bySkill.map((s) => (
            <li key={s.slug}><Card className="flex-row items-center justify-between py-3">
              <span className="text-sm font-medium">{s.name}</span>
              <span className="text-sm">{s.pct === null ? "Not started" : `${s.pct}% · ${s.label}`}</span>
            </Card></li>
          ))}
        </ul>
      </section>
    </div>
  );
}
