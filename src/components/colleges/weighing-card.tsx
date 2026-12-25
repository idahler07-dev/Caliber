import { CARD } from "./college-visuals";
import { getC7Weighting } from "@/lib/admissions/cds-c7";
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
 * Size and colour carry the ranking: what matters most is a filled tile, what doesn't is grey text.
 * Without a verified row it isn't shown. Roles are written out because the phone stacks the rows.
 */
export function WeighingCard({ slug, name }: { slug: string; name?: string | null }) {
  const c7 = getC7Weighting(slug, undefined, name);
  if (!c7) return null;
  return (
    <section className={cn(CARD, "p-4 @3xl:p-7")}>
      <h2 className="font-heading text-[20px] leading-7 font-[650] tracking-[-0.02em] text-ink">How applications are weighed</h2>
      <table role="table" className="mt-5 block w-full text-left">
        <thead className="sr-only">
          <tr>
            <th scope="col">How much it counts</th>
            <th scope="col">Factors</th>
          </tr>
        </thead>
        <tbody role="rowgroup" className="flex flex-col gap-6">
          {c7.byLevel.filter((g) => g.factors.length).map((group) => {
            const level = LEVEL[group.level] ?? 0;
            return (
              <tr role="row" key={group.level} className="flex flex-col gap-3 @3xl:flex-row @3xl:gap-6">
                <th
                  role="rowheader"
                  scope="row"
                  className={cn("flex shrink-0 items-center gap-3 text-[16px] leading-6 font-semibold text-ink @3xl:w-40", level >= 2 && "@3xl:pt-3 @3xl:items-start")}
                >
                  <Bars on={level} />
                  {group.label}
                </th>
                <td role="cell" className="block min-w-0 flex-1">
                  <ul className={cn(level >= 2 ? "grid grid-cols-2 gap-2 @3xl:grid-cols-[repeat(auto-fill,minmax(168px,1fr))]" : "flex flex-wrap gap-2", level === 0 && "gap-x-4 gap-y-1")}>
                    {group.factors.map((f) => {
                      const label = PLAIN[f.id] ?? f.label;
                      if (level === 0) return <li key={f.id} className="text-[14px] leading-6 text-ink-muted">{label}</li>;
                      if (level === 1)
                        return (
                          <li key={f.id} className="inline-flex items-center rounded-full bg-white px-4 py-2 shadow-[inset_0_0_0_1px_var(--line)] text-[14px] leading-5 text-ink">
                            {label}
                          </li>
                        );
                      return (
                        <li
                          key={f.id}
                          className={cn(
                            "flex min-h-14 items-center gap-2.5 rounded-[14px] px-3 py-3 text-[14px] @3xl:gap-3 @3xl:px-4 @3xl:text-[16px] leading-5 font-medium",
                            level === 3 ? "bg-(--c-text) text-white [--on:#191816]" : "bg-(--c-tint) text-ink [--on:var(--c-tint)]",
                          )}
                        >
                          {label}
                        </li>
                      );
                    })}
                  </ul>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="mt-6 text-[13px] leading-5 text-ink-muted">
        From the college’s{" "}
        <a href={c7.sourceUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-ink-2 underline underline-offset-2 hover:text-ink">
          Common Data Set {c7.year}
        </a>
        .
        {c7.blank.length ? ` It gives no single level for ${c7.blank.map((f) => (PLAIN[f.id]?.[0] ?? f.label).toLowerCase()).join(" or ")}.` : null}
      </p>
    </section>
  );
}
