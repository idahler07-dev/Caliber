import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { ToolIcon, type CaliberIconName } from "@/components/icons/CaliberIcons";
import { MathArt, ReadingArt } from "@/components/sat/bank-art";
import { CountUp } from "@/components/ui/kit";
import { officialBankEnabled } from "@/lib/sat/official";
import type { Section } from "@/lib/sat/skills";
import { cn } from "@/lib/utils";
import { bankProgress, bankSummary, progress, reviewCounts } from "@/server/sat";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "SAT Question Bank" };

const CARD = "rounded-[16px] border border-line bg-surface";
const PILL =
  "group ml-auto inline-flex h-8 items-center gap-1 rounded-full border border-line bg-surface px-3 text-[13px] font-medium text-ink no-underline hover:border-line-strong hover:bg-surface-2";

function SectionHead({ id, icon, title, href, cta }: { id: string; icon: CaliberIconName; title: string; href?: string; cta?: string }) {
  return (
    <div className="mb-3 flex h-9 items-center gap-2.5">
      <ToolIcon name={icon} size="sm" className="size-8 rounded-[9px] [&_svg]:size-[22px]" />
      <h2 id={id} className="text-[18px] leading-6 font-medium tracking-[-0.01em] text-ink-2">
        {title}
      </h2>
      {href && cta ? (
        <Link href={href} className={PILL}>
          {cta}
          <ChevronRight className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      ) : null}
    </div>
  );
}

function band(pct: number | null) {
  if (pct === null) return "bg-line-strong";
  if (pct >= 85) return "bg-ok-dot";
  if (pct >= 60) return "bg-warn-dot";
  return "bg-bad-dot";
}

export default async function SatBankPage() {
  const user = await requireCurrentUser("/sat/bank");
  const [summary, done, prog, review] = await Promise.all([bankSummary(), bankProgress(user.id), progress(user.id), reviewCounts(user.id)]);

  const sectionStats = (section: Section, bank: "cb" | "caliber") => {
    const skills = summary.skills.filter((s) => s.section === section);
    const total = skills.reduce((n, s) => n + s[bank], 0);
    const solved = skills.reduce((n, s) => n + (done[bank][s.slug]?.done ?? 0), 0);
    return { total, solved, pct: total ? Math.round((solved / total) * 100) : 0 };
  };

  const bankCards = (bank: "cb" | "caliber") => {
    const q = bank === "cb" ? "?bank=official" : "";
    return [
      { href: `/sat/bank/reading-writing${q}`, title: "Reading and Writing", stats: sectionStats("RW", bank), art: <ReadingArt className="h-full w-full" /> },
      { href: `/sat/bank/math${q}`, title: "Math", stats: sectionStats("MATH", bank), art: <MathArt className="h-full w-full" /> },
    ];
  };
  const banks: { id: string; title: string; total: number; cards: ReturnType<typeof bankCards> }[] = [
    { id: "bank-caliber", title: "Caliber question bank", total: summary.caliberTotal, cards: bankCards("caliber") },
    ...(summary.cbEnabled && summary.cbTotal > 0 ? [{ id: "bank-official", title: "Official College Board question bank", total: summary.cbTotal, cards: bankCards("cb") }] : []),
  ];

  const stats: { label: string; value: number | null; suffix: string; href?: string }[] = [
    { label: "Questions answered", value: prog.total, suffix: "" },
    { label: "Accuracy", value: prog.accuracy, suffix: "%" },
    { label: "To review", value: review.due, suffix: "", href: "/sat/review" },
    { label: "Day streak", value: prog.streak, suffix: "" },
  ];

  const ways: { href: string; icon: CaliberIconName; title: string; line: string }[] = [
    { href: "/sat/tests", icon: "timed", title: "Practice tests", line: "Timed, like test day" },
    { href: "/sat/review", icon: "review", title: "Review mistakes", line: "Redo your misses" },
    { href: "/sat/vocab", icon: "english", title: "Vocabulary", line: "Words in context" },
    ...(officialBankEnabled() ? [{ href: "/sat/official", icon: "reference" as const, title: "Question codes", line: "Official codes" }] : []),
  ];

  return (
    <div className="mx-auto max-w-[940px] pt-6 pb-16 md:pt-10">
      <div className="flex items-center gap-3">
        <ToolIcon name="reference" size="md" />
        <h1 className="text-[28px] leading-9 font-semibold tracking-[-0.02em] text-ink md:text-[32px] md:leading-10">Question bank</h1>
      </div>

      {banks.map((b, i) => (
        <section key={b.id} aria-labelledby={b.id} className={i === 0 ? "mt-6" : "mt-8"}>
          <div className="mb-3 flex items-baseline gap-2.5">
            <h2 id={b.id} className="text-[18px] leading-6 font-medium tracking-[-0.01em] text-ink-2">
              {b.title}
            </h2>
            <span className="num text-[13px] text-ink-muted">{b.total.toLocaleString("en-US")}</span>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {b.cards.map((s) => (
          <Link
            key={s.href}
            href={s.href}
            className="group relative isolate flex min-h-[176px] overflow-hidden rounded-[20px] bg-[linear-gradient(135deg,#1b1a18_0%,#2a2825_100%)] p-5 text-white no-underline shadow-[0_1px_0_rgba(255,255,255,.06)_inset,0_10px_30px_-18px_rgba(17,17,17,.6)] transition-transform duration-200 hover:-translate-y-0.5 md:min-h-[184px] md:p-6"
          >
            <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 -z-10 w-[60%] transition-transform duration-300 group-hover:scale-[1.03]">
              {s.art}
            </span>
            <span className="flex w-[58%] flex-col md:w-[54%]">
              <span className="text-[20px] leading-7 font-semibold tracking-[-0.01em]">{s.title}</span>
              <span className="num mt-3 flex items-baseline justify-between gap-2 text-[13px] text-white/80">
                <span>
                  {s.stats.solved.toLocaleString("en-US")} of {s.stats.total.toLocaleString("en-US")} solved
                </span>
                <span>{s.stats.pct}%</span>
              </span>
              <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-white/15">
                <span className="block h-full rounded-full bg-brand" style={{ width: `${Math.max(s.stats.pct, s.stats.solved ? 2 : 0)}%` }} />
              </span>
              <span className="mt-auto inline-flex h-9 w-fit items-center gap-1 rounded-full bg-white pr-3 pl-4 text-[14px] font-medium text-ink shadow-[0_1px_2px_rgba(0,0,0,.2)] max-md:mt-5">
                Open
                <ChevronRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </span>
          </Link>
        ))}
          </div>
        </section>
      ))}

      <section aria-labelledby="bank-stats" className="mt-12">
        <SectionHead id="bank-stats" icon="sat-check" title="Your practice" href="/sat/progress" cta="Progress" />
        <div className={cn(CARD, "grid grid-cols-2 overflow-hidden md:grid-cols-4")}>
          {stats.map((s, i) => {
            const inner = (
              <>
                <span className="text-[13px] text-ink-muted">{s.label}</span>
                <span className="num mt-1 text-[26px] leading-8 font-medium tracking-[-0.02em] text-ink">
                  {s.value === null ? "–" : <CountUp to={s.value} />}
                  {s.value === null ? null : s.suffix}
                </span>
              </>
            );
            const cls = cn("flex flex-col px-5 py-4", i % 2 === 1 && "border-l border-line", i >= 2 && "border-t border-line md:border-t-0", i === 2 && "md:border-l");
            return s.href ? (
              <Link key={s.label} href={s.href} className={cn(cls, "no-underline transition-colors hover:bg-surface-2")}>
                {inner}
              </Link>
            ) : (
              <div key={s.label} className={cls}>
                {inner}
              </div>
            );
          })}
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {(["RW", "MATH"] as const).map((sec) => (
            <div key={sec} className={cn(CARD, "p-5")}>
              <h3 className="text-[15px] font-medium text-ink">{sec === "RW" ? "Reading and Writing" : "Math"}</h3>
              <p className="text-[13px] text-ink-muted">Accuracy by domain</p>
              <ul className="mt-3 flex flex-col">
                {prog.bySkill
                  .filter((s) => s.section === sec)
                  .map((s) => (
                    <li key={s.slug} className="flex items-center gap-3 border-t border-line py-2.5 first:border-t-0">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[14px] text-ink">{s.name}</span>
                        <span className="num block text-[12px] text-ink-muted">{s.attempts ? `${s.attempts} answered` : "Not started"}</span>
                      </span>
                      <span className="h-1.5 w-20 shrink-0 overflow-hidden rounded-full bg-surface-2 max-sm:hidden">
                        <span className={cn("block h-full rounded-full", band(s.pct))} style={{ width: `${s.pct ?? 0}%` }} />
                      </span>
                      <span className={cn("num flex w-14 shrink-0 items-center justify-end gap-1.5 text-[14px] font-medium", s.pct === null ? "text-ink-muted" : "text-ink")}>
                        <span aria-hidden="true" className={cn("size-1.5 rounded-full", band(s.pct))} />
                        {s.pct === null ? "–" : `${s.pct}%`}
                      </span>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="bank-more" className="mt-10">
        <SectionHead id="bank-more" icon="timed" title="More ways to practice" />
        <div className={cn("grid gap-3", ways.length === 4 ? "grid-cols-2 md:grid-cols-4" : "grid-cols-1 sm:grid-cols-3")}>
          {ways.map((w) => (
            <Link key={w.href} href={w.href} className={cn(CARD, "group flex items-center gap-3 p-4 no-underline transition-colors hover:border-line-strong")}>
              <ToolIcon name={w.icon} size="sm" className="size-10 shrink-0 rounded-[11px] [&_svg]:size-[26px]" />
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] font-medium text-ink">{w.title}</span>
                <span className="block truncate text-[12px] text-ink-muted">{w.line}</span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-ink-muted transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
