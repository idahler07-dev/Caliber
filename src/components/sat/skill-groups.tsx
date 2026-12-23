import Link from "next/link";
import { BookOpen, ChevronDown, Sigma } from "lucide-react";
import type { progress } from "@/server/sat";

type Skills = Awaited<ReturnType<typeof progress>>["bySkill"];

export function SkillGroups({ skills, detailed = false }: { skills: Skills; detailed?: boolean }) {
  return (
    <div data-testid="skills" className="grid items-start gap-3 lg:grid-cols-2 lg:gap-4">
      {(["RW", "MATH"] as const).map((section) => {
        const group = skills.filter((s) => s.section === section);
        const started = group.filter((s) => s.attempts > 0).length;
        const Icon = section === "RW" ? BookOpen : Sigma;
        return (
          <details key={section} open={detailed} className="group rounded-2xl border border-line bg-surface">
            <summary className="flex cursor-pointer list-none items-center gap-3 rounded-2xl p-4 hover:bg-surface-2 md:p-5 [&::-webkit-details-marker]:hidden">
              <Icon aria-hidden="true" className="size-5 shrink-0 text-ink-2" />
              <span className="flex-1 font-semibold tracking-tight text-ink">
                {section === "RW" ? "Reading and Writing" : "Math"}
                <span className="mt-0.5 block text-sm font-normal tracking-normal text-ink-2">{started} of {group.length} skills practiced</span>
              </span>
              <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-ink-2 transition-transform group-open:rotate-180 motion-reduce:transition-none" />
            </summary>
            <ul className="px-4 md:px-5">
              {group.map((s) => (
                <li key={s.slug} className="border-t border-line">
                  <Link href={`/sat/practice?skill=${s.slug}`} className="flex min-h-14 items-center justify-between gap-3 py-3 text-sm text-ink no-underline hover:underline">
                    <span className="min-w-0 flex-1 font-medium">{s.name}
                      <span className="mt-1 block text-[13px] font-normal text-ink-2">{s.blurb}</span>
                    </span>
                    {detailed && s.pct !== null && <span aria-hidden="true" className="hidden h-1.5 w-20 shrink-0 overflow-hidden rounded-full bg-surface-2 sm:block">
                      <span className="block h-full rounded-full bg-brand-deep" style={{width: `${s.pct}%`}} />
                    </span>}
                    <span className="w-20 shrink-0 text-right tabular-nums">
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
