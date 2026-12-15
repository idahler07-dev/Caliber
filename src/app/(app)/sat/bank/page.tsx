import Link from "next/link";
import { Card } from "@/components/ui/controls";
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
    { id: "all", label: "All Questions", count: summary.total },
    { id: "cb", label: "Official CB Bank", count: summary.cbTotal },
    { id: "caliber", label: "Caliber Original", count: summary.caliberTotal },
  ];

  const renderSection = (title: string, items: typeof rwSkills) => (
    <section className="space-y-3">
      <h2 className="text-body font-semibold tracking-[-.01em] text-ink">{title}</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((s) => {
          const count =
            activeSource === "cb"
              ? s.cb
              : activeSource === "caliber"
                ? s.caliber
                : s.cb + s.caliber;
          return (
            <Card key={s.slug} className="flex flex-col justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-medium">{s.name}</p>
                  <span className="text-sm text-muted-foreground tabular-nums">
                    {count} questions
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">
                  Easy {s.easy} · Medium {s.medium} · Hard {s.hard}
                  {s.gridIn > 0 ? ` · Grid-in ${s.gridIn}` : ""}
                </p>
              </div>
              <div className="flex flex-wrap gap-3 text-sm">
                <Link
                  href={`/sat/practice?source=${activeSource}&skill=${s.slug}`}
                  className="font-medium underline"
                >
                  Practice all
                </Link>
                <Link
                  href={`/sat/practice?source=${activeSource}&skill=${s.slug}&difficulty=3`}
                  className="text-muted-foreground underline"
                >
                  Hard only
                </Link>
                <Link
                  href={`/sat/practice?source=${activeSource}&skill=${s.slug}&status=unseen`}
                  className="text-muted-foreground underline"
                >
                  Unseen
                </Link>
              </div>
            </Card>
          );
        })}
      </div>
    </section>
  );

  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Prepare · SAT"
        title="Question bank"
        lede="Browse by source, domain, and difficulty — then launch focused practice."
      />

      <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-3">
        <nav className="-mb-3 flex flex-wrap gap-1" aria-label="Question bank source">
          {tabs.map((t) => {
            const active = activeSource === t.id;
            return (
              <Link
                key={t.id}
                href={t.id === "all" ? "/sat/bank" : `/sat/bank?source=${t.id}`}
                aria-current={active ? "page" : undefined}
                className={`relative flex h-11 items-center px-3 text-sm font-medium no-underline transition-colors duration-150 ${
                  active
                    ? "text-ink after:absolute after:inset-x-3 after:-bottom-px after:h-[1.5px] after:bg-ink"
                    : "text-muted-foreground hover:text-ink"
                }`}
              >
                {t.label} ({t.count})
              </Link>
            );
          })}
        </nav>
        <div className="flex gap-4 text-sm">
          <Link href="/sat/official" className="underline">
            Official CB code index
          </Link>
          <Link href="/sat/tests" className="underline">
            Timed adaptive tests
          </Link>
        </div>
      </div>

      {activeSource === "cb" && !summary.cbEnabled ? (
        <Card>
          <p className="text-sm text-muted-foreground">
            The Official CB practice bank is currently switched off (`CB_BANK=off`). Use Caliber Original below or{" "}
            <Link href="/sat/official" className="underline">look up official CB question codes</Link>.
          </p>
        </Card>
      ) : null}

      {renderSection("Reading and Writing", rwSkills)}
      {renderSection("Math", mathSkills)}

      <section className="space-y-3">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-body font-semibold tracking-[-.01em] text-ink">Caliber Original Question Bank (Structure &amp; Placeholders)</h2>
          <span className="text-xs text-muted-foreground">Ready for full standalone operation</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {CALIBER_QB_PLACEHOLDERS.map((p) => {
            const live = summary.skills.find((s) => s.slug === p.skill)?.caliber ?? 0;
            return (
              <Card key={p.id} className="space-y-1">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-sm font-medium">{p.title}</p>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {live} / {p.targetCount} target
                  </span>
                </div>
                <p className="text-xs text-muted-foreground">{p.note}</p>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
