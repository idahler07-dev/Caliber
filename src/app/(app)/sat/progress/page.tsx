import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/controls";
import { SkillGroups } from "@/components/sat/skill-groups";
import Link from "next/link";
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
  careless: "bg-brand-deep",
  time: "bg-warn-dot",
  guess: "bg-ink-muted",
};

export default async function ProgressPage() {
  const user = await requireCurrentUser("/sat/progress");
  const p = await progress(user.id);
  const totalCauses = ERROR_CAUSES.reduce((acc, c) => acc + (p.causes[c] ?? 0), 0);
  return (
    <div className="mx-auto max-w-[1000px] space-y-6 md:space-y-8">
      <PageHeader title="Progress" />
      {p.total > 0 ? (
        <div data-testid="totals" className="grid grid-cols-3 divide-x divide-line rounded-2xl border border-line bg-surface py-5 text-center md:py-6">
          {[[p.total, "Answered"], [`${p.accuracy}%`, "Correct"], [p.streak, "Day streak"]].map(([value, label]) => (
            <div key={label}><strong className="block text-2xl font-semibold tracking-tight tabular-nums md:text-3xl">{value}</strong><span className="text-[13px] text-ink-2">{label}</span></div>
          ))}
        </div>
      ) : (
        <div data-testid="totals" className="flex items-center justify-between gap-2 rounded-[20px] bg-linear-to-br from-surface-2 to-brand-tint py-6 pl-5 md:py-8 md:pl-8">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-balance">Your progress starts here</h2>
            <p className="mt-2 text-sm text-ink-2">No questions answered yet.</p>
            <Button asChild className="mt-5 min-h-11"><Link href="/sat/practice">Start practice</Link></Button>
          </div>
          <Image src="/review-art/bars.svg" alt="" width={400} height={240} className="h-auto w-[44%] max-w-64" />
        </div>
      )}
      <section aria-labelledby="by-skill" className="space-y-3">
        <h2 id="by-skill" className="text-xl font-semibold tracking-tight">Skill mastery</h2>
        <p className="max-w-[60ch] text-sm text-ink-2">Mastery gives recent answers more weight, using up to 10 attempts per skill. Choose a skill to practice.</p>
        <SkillGroups detailed skills={p.bySkill} />
      </section>
      {p.total > 0 && (
        <section aria-labelledby="why" className="space-y-3">
          <h2 id="why" className="text-xl font-semibold tracking-tight">Why you miss questions</h2>
          {totalCauses > 0 ? (
            <Card className="gap-4 rounded-2xl p-5">
              <p className="font-medium">{totalCauses} tagged {totalCauses === 1 ? "mistake" : "mistakes"}</p>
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
                  if (!count) return null;
                  const pct = Math.round((count / totalCauses) * 100);
                  return (
                    <div key={c} className="flex items-center justify-between gap-2 text-sm tabular-nums">
                      <span className="inline-flex items-center gap-2 text-ink-2">
                        <span aria-hidden="true" className={`size-2 rounded-full ${CAUSE_COLOR[c]}`} />
                        {CAUSE_LABEL[c]}
                      </span>
                      <span className="shrink-0 font-semibold text-ink">{count} ({pct}%)</span>
                    </div>
                  );
                })}
              </div>
              <Link href="/sat/review" className="inline-flex min-h-11 w-fit items-center text-sm font-semibold underline underline-offset-4">Review mistakes</Link>
            </Card>
          ) : (
            <p className="text-sm text-ink-2">Tag a mistake during review to see patterns here.</p>
          )}
        </section>
      )}
    </div>
  );
}
