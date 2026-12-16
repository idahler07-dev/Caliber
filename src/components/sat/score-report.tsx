import { MeterBar, ScoreRange } from "@/components/ui/data";
import type { DomainRow } from "@/lib/sat/engine";
import { SECTION_LABEL, type Section } from "@/lib/sat/skills";

/**
 * Score as a range plus correct-out-of-total per content domain (issue 63).
 * Shared by the practice test result and the free SAT check.
 */
export function SectionRanges({ sections, total }: {
  sections: { section: Section; low: number; high: number }[];
  total?: { low: number; high: number } | null;
}) {
  return (
    <div className="grid gap-5 md:grid-cols-2" data-testid="score-ranges">
      {total ? (
        <div className="md:col-span-2">
          <ScoreRange low={total.low} high={total.high} label="Total score estimate" />
        </div>
      ) : null}
      {sections.map((s) => (
        <ScoreRange key={s.section} low={s.low} high={s.high} min={200} max={800} label={SECTION_LABEL[s.section]} />
      ))}
    </div>
  );
}

export function DomainTable({ rows, practiceLinks = false }: { rows: DomainRow[]; practiceLinks?: boolean }) {
  if (rows.length === 0) return null;
  return (
    <table className="w-full text-sm" data-testid="domain-report">
      <caption className="sr-only">Correct answers by content domain</caption>
      <thead>
        <tr className="text-left text-label text-muted-foreground">
          <th scope="col" className="pb-2 font-medium">Domain</th>
          <th scope="col" className="w-24 pb-2 text-right font-medium">Correct</th>
          <th scope="col" className="hidden w-40 pb-2 pl-4 font-medium sm:table-cell"><span className="sr-only">Share correct</span></th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.slug} className="border-t">
            <th scope="row" className="py-2.5 pr-3 text-left font-medium text-ink">
              {practiceLinks ? <a className="hover:underline" href={`/sat/practice?skill=${r.slug}`}>{r.name}</a> : r.name}
              <span className="block text-caption font-normal text-muted-foreground">{SECTION_LABEL[r.section]}</span>
            </th>
            <td className="py-2.5 text-right tabular-nums text-ink">{r.correct} of {r.total}</td>
            <td className="hidden py-2.5 pl-4 align-middle sm:table-cell"><MeterBar value={r.pct ?? 0} label={`${r.name}, ${r.pct ?? 0}% correct`} /></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
