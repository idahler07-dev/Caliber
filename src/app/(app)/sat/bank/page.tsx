import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Big, Grow, Tile } from "@/components/ui/bento";
import { Book, Calculator, Cards, Exam, FileSearch, Info, Layers, ListChecks, Sliders, Funnel } from "@/components/ui/icons";
import { MoreWays } from "@/components/sat/more-ways";
import { officialBankEnabled } from "@/lib/sat/official";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/ui/layout";
import { CALIBER_QB_PLACEHOLDERS, type BankSource } from "@/lib/sat/qb-structure";
import { bankSummary } from "@/server/sat";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "SAT Question Bank" };

export default async function SatBankPage({
  searchParams,
}: {
  searchParams: Promise<{ source?: string }>;
}) {
  await requireCurrentUser("/sat/bank");
  const { source: rawSource } = await searchParams;
  const activeSource: BankSource =
    rawSource === "cb" || rawSource === "caliber" ? rawSource : "all";
  const summary = await bankSummary();

  const rwSkills = summary.skills.filter((s) => s.section === "RW");
  const mathSkills = summary.skills.filter((s) => s.section === "MATH");

  const tabs: { id: BankSource; label: string; count: number }[] = [
    { id: "all", label: "All questions", count: summary.total },
    { id: "cb", label: "Official bank", count: summary.cbTotal },
    { id: "caliber", label: "Caliber Original", count: summary.caliberTotal },
  ];
  const countOf = (s: { cb: number; caliber: number }) => (activeSource === "cb" ? s.cb : activeSource === "caliber" ? s.caliber : s.cb + s.caliber);
  const sum = (items: typeof rwSkills) => items.reduce((n, s) => n + countOf(s), 0);
  const level = summary.skills.reduce((a, s) => ({ easy: a.easy + s.easy, medium: a.medium + s.medium, hard: a.hard + s.hard }), { easy: 0, medium: 0, hard: 0 });
  const levelTotal = Math.max(1, level.easy + level.medium + level.hard);
  const href = (slug: string, extra = "") => `/sat/practice?source=${activeSource}&skill=${slug}${extra}`;

  // one row per skill: name, the easy, medium and hard split drawn to scale, the count, and Practise
  const renderSection = (title: string, items: typeof rwSkills) => (
    <Tile title={`${title} · ${sum(items).toLocaleString("en-US")} questions`} icon={title === "Math" ? Calculator : Book} className="sm:col-span-2 lg:col-span-3">
      <ul className="-mt-1 flex flex-col divide-y">
        {items.map((s) => {
          const all = Math.max(1, s.easy + s.medium + s.hard);
          return (
            <li key={s.slug} className="flex flex-wrap items-center gap-x-5 gap-y-2 py-3 last:pb-0">
              <span className="min-w-0 flex-1 basis-48">
                <span className="block truncate text-sm font-medium text-ink">{s.name}</span>
                <span className="block text-[13px] text-muted-foreground tabular-nums">
                  Easy {s.easy} · Medium {s.medium} · Hard {s.hard}
                  {s.gridIn > 0 ? ` · ${s.gridIn} grid-in` : ""}
                </span>
              </span>
              <span role="img" aria-label={`Easy ${s.easy}, medium ${s.medium}, hard ${s.hard}`} className="flex h-1.5 w-28 shrink-0 gap-[2px] overflow-hidden rounded-full max-sm:hidden">
                <span className="h-full bg-input" style={{ width: `${(s.easy / all) * 100}%` }} />
                <span className="h-full bg-muted-foreground" style={{ width: `${(s.medium / all) * 100}%` }} />
                <span className="h-full bg-ink" style={{ width: `${(s.hard / all) * 100}%` }} />
              </span>
              <span className="w-12 shrink-0 text-right text-[17px] font-medium tracking-[-.01em] text-ink tabular-nums">{countOf(s)}</span>
              <span className="flex shrink-0 items-center gap-1">
                <Button asChild variant="ghost" size="sm">
                  <Link href={href(s.slug, "&difficulty=3")}>Hard only</Link>
                </Button>
                <Button asChild variant="ghost" size="sm">
                  <Link href={href(s.slug, "&status=unseen")}>Unseen</Link>
                </Button>
                <Button asChild variant="secondary" size="sm">
                  <Link href={href(s.slug)} aria-label={`Practise ${s.name}`}>
                    Practise
                  </Link>
                </Button>
              </span>
            </li>
          );
        })}
      </ul>
    </Tile>
  );

  return (
    <div className="pb-14">
      <PageHeader
        kicker="SAT"
        title="Question bank"
        lede="Pick a skill and practise it, by level or only what you haven't seen."
        aside={
          <Button asChild variant="secondary" size="sm">
            <Link href="/sat/tests">Practice tests</Link>
          </Button>
        }
      />

      <nav className="mt-6 flex gap-1 overflow-x-auto border-b [scrollbar-width:none]" aria-label="Question bank source">
        {tabs.map((t) => {
          const active = activeSource === t.id;
          return (
            <Link
              key={t.id}
              href={t.id === "all" ? "/sat/bank" : `/sat/bank?source=${t.id}`}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex h-11 shrink-0 items-center gap-1.5 px-3 text-sm font-medium no-underline transition-colors duration-150",
                active ? "text-ink after:absolute after:inset-x-3 after:-bottom-px after:h-[1.5px] after:bg-ink" : "text-muted-foreground hover:text-ink",
              )}
            >
              {t.label}
              <span className="text-[13px] text-muted-foreground tabular-nums">{t.count.toLocaleString("en-US")}</span>
            </Link>
          );
        })}
      </nav>

      <div className="grid grid-cols-1 gap-3 pt-6 sm:grid-cols-2 lg:grid-cols-3">
        {activeSource === "cb" && !summary.cbEnabled ? (
          <Tile title="Official bank is off" icon={Info} className="sm:col-span-2 lg:col-span-3">
            <p className="text-sm text-ink-2">
              The official practice bank is switched off for now. Practise with Caliber Original, or{" "}
              <Link href="/sat/official" className="font-medium text-ink underline underline-offset-4">
                look up official question codes
              </Link>
              .
            </p>
          </Tile>
        ) : null}

        <Tile title="Questions" icon={Layers}>
          <Big unit={activeSource === "all" ? "in the bank" : activeSource === "cb" ? "official" : "Caliber Original"}>{(sum(rwSkills) + sum(mathSkills)).toLocaleString("en-US")}</Big>
          <div className="mt-auto text-[13px] text-muted-foreground tabular-nums">
            Reading and Writing {sum(rwSkills).toLocaleString("en-US")} · Math {sum(mathSkills).toLocaleString("en-US")}
          </div>
        </Tile>
        <Tile title="By level" icon={Sliders} className="sm:col-span-1 lg:col-span-2">
          <div role="img" aria-label={`Easy ${level.easy}, medium ${level.medium}, hard ${level.hard}`} className="flex h-8 gap-[3px] overflow-hidden rounded-[8px] text-[12px] font-medium">
            <span className="flex items-center overflow-hidden bg-track px-2.5 whitespace-nowrap text-ink" style={{ width: `${(level.easy / levelTotal) * 100}%` }}>Easy</span>
            <span className="flex items-center overflow-hidden bg-input px-2.5 whitespace-nowrap text-ink" style={{ width: `${(level.medium / levelTotal) * 100}%` }}>Medium</span>
            <span className="flex flex-1 items-center overflow-hidden bg-ink px-2.5 whitespace-nowrap text-white">Hard</span>
          </div>
          <div className="flex justify-between text-[13px] text-muted-foreground tabular-nums">
            <span>Easy {level.easy.toLocaleString("en-US")}</span>
            <span>Medium {level.medium.toLocaleString("en-US")}</span>
            <span>Hard {level.hard.toLocaleString("en-US")}</span>
          </div>
        </Tile>

        {renderSection("Reading and Writing", rwSkills)}
        {renderSection("Math", mathSkills)}

        <Tile title="Caliber Original, by skill" icon={ListChecks} className="sm:col-span-2 lg:col-span-3">
          <ul className="-mt-1 grid gap-x-8 sm:grid-cols-2">
            {CALIBER_QB_PLACEHOLDERS.map((p) => {
              const live = summary.skills.find((s) => s.slug === p.skill)?.caliber ?? 0;
              const share = Math.min(100, (live / Math.max(1, p.targetCount)) * 100);
              return (
                <li key={p.id} className="flex flex-col gap-1.5 border-b py-3">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="min-w-0 truncate text-sm text-ink">{p.title}</span>
                    <span className="shrink-0 text-[13px] text-muted-foreground tabular-nums">
                      <span className="font-medium text-ink">{live}</span> of {p.targetCount}
                    </span>
                  </span>
                  <span role="img" aria-label={`${live} of ${p.targetCount} written`} className="relative h-1.5 overflow-hidden rounded-full bg-track">
                    <Grow to={share} className="bg-ink" />
                  </span>
                </li>
              );
            })}
          </ul>
        </Tile>

        <MoreWays
          className="sm:col-span-2 lg:col-span-3"
          ways={[
            { href: "/sat/vocab", title: "Vocab flashcards", line: "60 Words in Context terms", icon: Cards },
            { href: "/sat/tests", title: "Practice tests", line: "Timed and adaptive, like test day", icon: Exam },
            { href: "/sat/practice?excludeBluebook=1", title: "Skip Bluebook test questions", line: "Keeps the official practice tests fresh", icon: Funnel },
            ...(officialBankEnabled() ? [{ href: "/sat/official", title: "Official question codes", line: "Find them on the College Board bank", icon: FileSearch }] : []),
          ]}
        />
      </div>
    </div>
  );
}
