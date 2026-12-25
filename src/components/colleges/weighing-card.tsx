import { getC7Weighting } from "@/lib/admissions/cds-c7";
import { cn } from "@/lib/utils";

/*
 * "How applications are weighed": the college's own Common Data Set, Section C7 (issue #56, A3).
 * Factors grouped by how much they count, highest first. Without a verified row it isn't shown.
 */
export function WeighingCard({ slug, name }: { slug: string; name?: string | null }) {
  const c7 = getC7Weighting(slug, undefined, name);
  if (!c7) return null;
  return (
    <section>
      <h2 className="mb-2 text-base font-semibold text-ink">How applications are weighed</h2>
      <table className="w-full border-collapse text-left text-sm">
        <thead className="sr-only">
          <tr>
            <th scope="col">How much it counts</th>
            <th scope="col">Factors</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {c7.byLevel.map((group) => (
            <tr key={group.level} className="align-top">
              <th scope="row" className="w-40 py-3 pr-4 font-medium text-ink max-sm:w-28">
                <span className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "size-2 shrink-0 rounded-full",
                      group.level === "VERY_IMPORTANT" && "bg-ink",
                      group.level === "IMPORTANT" && "bg-ink-2",
                      group.level === "CONSIDERED" && "shadow-[inset_0_0_0_1.5px_var(--ink-2)]",
                      group.level === "NOT_CONSIDERED" && "shadow-[inset_0_0_0_1.5px_var(--input)]",
                    )}
                  />
                  {group.label}
                </span>
              </th>
              <td className={cn("py-3", group.level === "NOT_CONSIDERED" ? "text-ink-muted" : "text-ink-2")}>
                {group.factors.length ? group.factors.map((f) => f.label).join(", ") : "None"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-sm text-ink-muted">
        From the college&apos;s{" "}
        <a href={c7.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-ink">
          Common Data Set {c7.year}
        </a>
        .
        {c7.blank.length ? ` It gives no single level for ${c7.blank.map((f) => f.label.toLowerCase()).join(" or ")}.` : null}
      </p>
    </section>
  );
}
