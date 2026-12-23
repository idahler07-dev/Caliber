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
        <div data-testid="totals" className="grid grid-cols-3 divide-x divide-line rounded-[20px] border border-line bg-paper py-5 sm:py-7">
          {[
            { label: "Answered", value: p.total, art: "layers" },
            { label: "Correct", value: `${p.accuracy}%`, art: null },
            { label: "Day streak", value: p.streak, art: "daily" },
          ].map(({ label, value, art }) => (
            <div key={label} className="flex flex-col-reverse items-center justify-center gap-2 sm:flex-row-reverse sm:gap-3">
              <dl className="flex flex-col-reverse text-center sm:text-left">
                <dt className="text-xs text-ink-2 sm:text-sm">{label}</dt>
                <dd className="text-2xl font-semibold tracking-tight tabular-nums md:text-3xl">{value}</dd>
              </dl>
              {art ? (
                <Image src={`/review-art/${art}.svg`} width={400} height={240} alt="" className="h-10 w-auto sm:h-11 lg:h-14" />
              ) : (
                <svg viewBox="0 0 40 40" aria-hidden="true" className="size-10 sm:size-11 lg:size-14" fill="none" strokeWidth="4">
                  <circle cx="20" cy="20" r="16" className="stroke-line" />
                  <circle cx="20" cy="20" r="16" pathLength="100" strokeDasharray={`${p.accuracy} 100`} transform="rotate(-90 20 20)" className="stroke-brand" />
                  <path d="m14 20 4 4 8-8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="stroke-ink" />
                </svg>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div data-testid="totals" className="flex items-center justify-between gap-2 rounded-[20px] border border-line bg-paper py-6 pl-5 md:py-8 md:pl-8">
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
        <p className="text-sm text-ink-2">Mastery uses your last 10 answers per skill. Recent answers count more.</p>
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
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-paper px-5 py-4">
              <p className="text-sm text-ink-2">Tag a mistake during review to see patterns here.</p>
              <Button asChild variant="secondary"><Link href="/sat/review">Review mistakes</Link></Button>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
