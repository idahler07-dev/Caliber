import { getC7Weighting } from "@/lib/admissions/cds-c7";
import { ChevronDown } from "./college-icons";
import { cn } from "@/lib/utils";

/** The form's long names, in a student's words. */
const PLAIN: Record<string, string> = {
  rigor: "Hard classes",
  classRank: "Class rank",
  gpa: "Grades",
  testScores: "Test scores",
  essay: "Essay",
  recommendations: "Letters",
  interview: "Interview",
  extracurriculars: "Activities",
  talent: "Talent",
  character: "Character",
  firstGeneration: "First in family",
  alumniRelation: "Family went here",
  geography: "Where you live",
  stateResidency: "Living in the state",
  religion: "Religion",
  volunteer: "Volunteering",
  work: "Work",
  interest: "Showing interest",
};

const LEVEL: Record<string, number> = { VERY_IMPORTANT: 3, IMPORTANT: 2, CONSIDERED: 1, NOT_CONSIDERED: 0 };

function Bars({ on }: { on: number }) {
  return (
    <span className="flex h-5 shrink-0 items-end gap-[3px]" aria-hidden="true">
      {[8, 14, 20].map((h, i) => (
        <span key={h} style={{ height: h }} className={cn("w-[5px] rounded-full", i < on ? "bg-(--c)" : "bg-(--c-line)")} />
      ))}
    </span>
  );
}

/*
 * "How applications are weighed": the college's own Common Data Set, Section C7 (issue #56, A3).
 * Text weight and the labeled bars carry the ranking.
 * Without a verified row it isn't shown. Roles are written out because the phone stacks the rows.
 */
export function WeighingCard({ slug, name }: { slug: string; name?: string | null }) {
  const c7 = getC7Weighting(slug, undefined, name);
  if (!c7) return null;
  const groups = c7.byLevel.filter((g) => g.factors.length);
  const remaining = groups.slice(1).reduce((sum, group) => sum + group.factors.length, 0);
  const factors = (items: typeof groups) => (
      <table role="table" className="mt-2 block w-full text-left">
        <thead className="sr-only">
          <tr>
            <th scope="col">How much it counts</th>
            <th scope="col">Factors</th>
          </tr>
        </thead>
        <tbody role="rowgroup" className="flex flex-col divide-y divide-[#e5e5e8]">
          {items.map((group) => {
            const level = LEVEL[group.level] ?? 0;
            return (
              <tr role="row" key={group.level} className="flex flex-col gap-3 py-5 @3xl:flex-row @3xl:gap-8">
                <th
                  role="rowheader"
                  scope="row"
                  className="flex shrink-0 items-center gap-3 text-[16px] leading-6 font-semibold text-ink @3xl:w-44 @3xl:items-start [&>span]:mt-0.5"
                >
                  <Bars on={level} />
                  {group.label}
                </th>
                <td role="cell" className="block min-w-0 flex-1">
                  <ul className="grid grid-cols-2 gap-x-5 gap-y-2 text-[15px] leading-[22px] @sm:grid-cols-3 @3xl:grid-cols-4">
                    {group.factors.map((f) => (
                      <li key={f.id} className={cn("break-words min-w-0 text-pretty", level === 3 ? "font-medium text-ink" : level === 0 ? "text-ink-muted" : "text-ink-2")}>
                        {PLAIN[f.id] ?? f.label}
                      </li>
                    ))}
                  </ul>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
  );
  return (
    <section className="px-1 py-3 @3xl:px-2">
      <h2 className="font-heading text-[22px] leading-[1.14] font-[600] tracking-tight @3xl:text-[26px] text-ink">How applications are weighed</h2>
      {factors(groups.slice(0, 1))}
      <details className="group border-t border-[#e6e5e3]">
        <summary className="flex min-h-12 cursor-pointer list-none items-center text-[15px] font-medium text-[#202023] [&::-webkit-details-marker]:hidden">
          <span className="group-open:hidden">{remaining ? `Show ${remaining} more ${remaining === 1 ? "factor" : "factors"} and source` : "Source"}</span>
          <span className="hidden group-open:inline">Show less</span>
          <ChevronDown className="ml-auto size-5 group-open:rotate-180" />
        </summary>
        {groups.length > 1 ? factors(groups.slice(1)) : null}
      <p className="mt-3 text-[13px] leading-5 text-ink-muted">
        From the college’s{" "}
        <a href={c7.sourceUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-ink-2 underline underline-offset-2 hover:text-ink">
          Common Data Set {c7.year}
        </a>
        .
        {c7.blank.length ? ` It gives no single level for ${c7.blank.map((f) => (PLAIN[f.id]?.[0] ?? f.label).toLowerCase()).join(" or ")}.` : null}
      </p>
      </details>
    </section>
  );
}
