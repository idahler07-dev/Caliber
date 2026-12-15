import Link from "next/link";
import { notFound } from "next/navigation";
import { Card } from "@/components/ui/controls";
import { PageHeader } from "@/components/ui/layout";
import { DIFFICULTIES, OFFICIAL_BANK_URL, officialBankEnabled, officialCodes, officialCounts, type Difficulty } from "@/lib/sat/official";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Official SAT questions" };

const PAGE = 50;

export default async function OfficialPage({ searchParams }: { searchParams: Promise<{ skill?: string; level?: string; page?: string }> }) {
  if (!officialBankEnabled()) notFound();
  await requireCurrentUser("/sat/official");
  const sp = await searchParams;
  const rows = officialCounts();
  const skill = rows.find((r) => r.slug === sp.skill)?.slug;
  const level = (DIFFICULTIES as string[]).includes(sp.level ?? "") ? (sp.level as Difficulty) : "EASY";
  const page = Math.max(0, Number.parseInt(sp.page ?? "0", 10) || 0);
  const list = skill ? officialCodes(skill, level, PAGE, page * PAGE) : null;
  return (
    <div className="space-y-8">
      <PageHeader kicker="Prepare · SAT" title="Official questions" lede="Find real questions on the College Board's free question bank by topic and level." />
      <Card>
        <p className="text-sm" data-testid="official-note">
          These are question codes only. We do not copy the questions. Open the College Board question bank, filter by the same topic and level, and look for the code.{" "}
          <a href={OFFICIAL_BANK_URL} target="_blank" rel="noopener noreferrer" className="font-medium underline">Open the College Board question bank</a>
        </p>
      </Card>
      <ul className="grid gap-3 sm:grid-cols-2" data-testid="official-topics">
        {rows.map((r) => (
          <li key={r.slug}><Card className="space-y-2 py-3">
            <p className="text-sm font-medium">{r.name} <span className="text-muted-foreground">· {r.total}</span></p>
            <p className="flex flex-wrap gap-3 text-sm">
              {DIFFICULTIES.map((d) => (
                <Link key={d} href={`/sat/official?skill=${r.slug}&level=${d}`} className="underline" data-testid={`pick-${r.slug}-${d}`}>
                  {d[0] + d.slice(1).toLowerCase()} ({r.counts[d]})
                </Link>
              ))}
            </p>
          </Card></li>
        ))}
      </ul>
      {list ? (
        <section aria-labelledby="codes" className="space-y-3" data-testid="official-codes">
          <h2 id="codes" className="text-body font-semibold tracking-[-.01em] text-ink">
            {rows.find((r) => r.slug === skill)?.name} · {level[0] + level.slice(1).toLowerCase()} · {list.total} codes
          </h2>
          <ul className="flex flex-wrap gap-2 font-mono text-sm">
            {list.codes.map((c) => <li key={c} className="rounded border px-2 py-1">{c}</li>)}
          </ul>
          <p className="flex gap-4 text-sm">
            {page > 0 && <Link className="underline" href={`/sat/official?skill=${skill}&level=${level}&page=${page - 1}`}>Previous</Link>}
            {(page + 1) * PAGE < list.total && <Link className="underline" href={`/sat/official?skill=${skill}&level=${level}&page=${page + 1}`}>Next</Link>}
          </p>
        </section>
      ) : null}
    </div>
  );
}
