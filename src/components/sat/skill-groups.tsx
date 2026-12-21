import Link from "next/link";
import type { progress } from "@/server/sat";

type Skills = Awaited<ReturnType<typeof progress>>["bySkill"];

export function SkillGroups({ skills }: { skills: Skills }) {
  return (
    <div data-testid="skills" className="grid items-start gap-3 lg:grid-cols-2">
      {(["RW", "MATH"] as const).map((section) => {
        const group = skills.filter((s) => s.section === section);
        const started = group.filter((s) => s.attempts > 0).length;
        return (
          <details key={section} className="rounded-2xl border bg-surface px-4">
            <summary className="cursor-pointer py-4 font-semibold text-ink">
              {section === "RW" ? "Reading and Writing" : "Math"}
              <span className="mt-1 block text-sm font-normal text-ink-2">{started} of {group.length} skills practiced</span>
            </summary>
            <ul>
              {group.map((s) => (
                <li key={s.slug} className="border-t">
                  <Link href={`/sat/practice?skill=${s.slug}`} className="flex items-center justify-between gap-3 py-4 text-sm text-ink no-underline hover:underline">
                    <span className="font-semibold">{s.name}
                      <span className="mt-1 block text-[13px] font-normal text-ink-2">{s.blurb}</span>
                    </span>
                    <span className="shrink-0 text-right tabular-nums">
                      {s.pct === null ? "Practice" : <><b>{s.pct}%</b><span className="block text-xs text-ink-2">{s.label}</span></>}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        );
      })}
    </div>
  );
}
