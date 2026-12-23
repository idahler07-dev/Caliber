import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { BANKS, type BankSlug } from "@/lib/sat/banks";
import type { bankProgress, bankSummary } from "@/server/sat";
import { MathArt, ReadingArt } from "./bank-art";
import { BankCard } from "./bank-card";

const sections = [
  { key: "RW", title: "Reading and Writing", slug: "reading-writing", subject: "reading", Art: ReadingArt },
  { key: "MATH", title: "Math", slug: "math", subject: "math", Art: MathArt },
] as const;

export function SubjectPicker({ bank, summary, progress }: {
  bank: BankSlug;
  summary: Awaited<ReturnType<typeof bankSummary>>;
  progress: Awaited<ReturnType<typeof bankProgress>>;
}) {
  const { source } = BANKS[bank];
  const groups = sections.map(section => {
    const rows = summary.skills.filter(s => s.section === section.key && s[source] > 0).map(s => ({
      title: s.name, slug: s.slug, total: s[source], solved: progress[source][s.slug]?.done ?? 0,
    }));
    return { ...section, rows, total: rows.reduce((n,s) => n+s.total, 0), solved: rows.reduce((n,s) => n+s.solved, 0) };
  });
  return (
    <>
      {summary.cbEnabled && summary.cbTotal > 0 && (
        <nav aria-label="Question source" className="mt-4 flex w-fit rounded-xl bg-surface-2 p-1">
          {(["caliber", "college-board"] as const).map(key => (
            <Link key={key} href={key === "caliber" ? "/sat/bank" : `/sat/bank/${key}`} aria-current={bank === key ? "page" : undefined}
              className="inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-ink-2 no-underline aria-current:bg-surface aria-current:text-ink aria-current:shadow-sm">
              {BANKS[key].title}
            </Link>
          ))}
        </nav>
      )}
      <div className="mt-5 grid gap-3 md:grid-cols-2 md:gap-4">
        {groups.map(({ subject, slug, title, solved, total, Art }) => (
          <BankCard key={slug} subject={subject} href={`/sat/bank/${bank}/${slug}`} title={title} solved={solved} total={total} art={<Art className="h-full w-full" />} />
        ))}
      </div>
      <section className="mt-8" aria-labelledby="practice-by-skill">
        <h2 id="practice-by-skill" className="text-xl font-semibold tracking-tight">Practice by skill</h2>
        <div className="mt-4 grid gap-5 md:grid-cols-2 md:gap-4">
          {groups.map(({ title, rows }) => (
            <div key={title} className="min-w-0">
              <h3 className="mb-1 flex justify-between gap-3 text-sm font-medium text-ink-2">
                {title}<span className="text-ink-muted">Solved</span>
              </h3>
              <ul className="divide-y divide-line border-y border-line">
                {rows.map(s => (
                  <li key={s.slug}>
                    <Link href={`/sat/practice?skills=${s.slug}&source=${source}`} className="group flex min-h-14 items-center gap-2 py-2 text-sm text-ink no-underline hover:bg-surface-2 md:gap-3">
                      <span className="min-w-0 flex-1 text-pretty">{s.title}</span>
                      {s.solved > 0 && <span aria-hidden="true" className="hidden h-1 w-16 overflow-hidden rounded-full bg-ink/10 lg:block">
                        <span className="block h-full bg-brand-deep" style={{width: `${100*s.solved/s.total}%`}} />
                      </span>}
                      <span className="num text-[13px] text-ink-2">{s.solved} / {s.total}</span>
                      <ChevronRight size={15} aria-hidden="true" className="text-ink-muted motion-safe:transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
