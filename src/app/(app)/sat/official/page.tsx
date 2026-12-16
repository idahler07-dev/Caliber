import Link from "next/link";
import { notFound } from "next/navigation";
import { Button, buttonVariants } from "@/components/ui/button";
import { Tile } from "@/components/ui/bento";
import { ExternalLink, Info, ListChecks } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/ui/layout";
import { OrgLogo } from "@/components/ui/org-logo";
import { orgNotAffiliated } from "@/lib/org-logos";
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
  const lv = (d: string) => d[0] + d.slice(1).toLowerCase();
  return (
    <div className="pb-14">
      <PageHeader
        kicker="SAT"
        title="Official questions"
        lede="Find real questions on the College Board's free question bank by topic and level."
        aside={
          <Button asChild variant="secondary" size="sm">
            <a href={OFFICIAL_BANK_URL} target="_blank" rel="noopener noreferrer">
              Open the College Board question bank
              <ExternalLink />
            </a>
          </Button>
        }
      />
      <div className="grid grid-cols-1 gap-4 pt-6 lg:grid-cols-3">
        <Tile title="How it works" icon={Info} className="lg:col-span-3">
          <OrgLogo id="college-board" size="sm" className="mb-1" />
          <p className="text-sm text-ink-2" data-testid="official-note">
            These are question codes only. We do not copy the questions. Pick a topic and level here, open the College Board question bank with the same filters, and look for the code.
          </p>
          <p className="text-caption text-muted-foreground">{orgNotAffiliated(["college-board"])}</p>
        </Tile>
        <Tile title="Topics" icon={ListChecks} className="lg:col-span-3">
          <ul className="-mt-1 flex flex-col divide-y" data-testid="official-topics">
            {rows.map((r) => {
              const all = Math.max(1, r.total);
              return (
                <li key={r.slug} className="flex flex-wrap items-center gap-x-5 gap-y-2 py-3 last:pb-0">
                  <span className="min-w-0 flex-1 basis-48">
                    <span className="block truncate text-sm font-medium text-ink">{r.name}</span>
                    <span className="block text-[13px] text-muted-foreground tabular-nums">{r.total} codes</span>
                  </span>
                  <span role="img" aria-label={DIFFICULTIES.map((d) => `${lv(d)} ${r.counts[d]}`).join(", ")} className="flex h-1.5 w-28 shrink-0 gap-[2px] overflow-hidden rounded-full max-sm:hidden">
                    {DIFFICULTIES.map((d, i) => (
                      <span key={d} className={cn("h-full", ["bg-input", "bg-muted-foreground", "bg-ink"][i] ?? "bg-ink")} style={{ width: `${(r.counts[d] / all) * 100}%` }} />
                    ))}
                  </span>
                  <span className="flex shrink-0 items-center gap-1">
                    {DIFFICULTIES.map((d) => {
                      const on = skill === r.slug && level === d;
                      return (
                        <Link
                          key={d}
                          prefetch={false}
                          href={`/sat/official?skill=${r.slug}&level=${d}`}
                          aria-current={on ? "page" : undefined}
                          data-testid={`pick-${r.slug}-${d}`}
                          className={buttonVariants({ variant: on ? "secondary" : "ghost", size: "sm" })}
                        >
                          {lv(d)} <span className="text-muted-foreground tabular-nums">{r.counts[d]}</span>
                        </Link>
                      );
                    })}
                  </span>
                </li>
              );
            })}
          </ul>
        </Tile>
        {list ? (
          <section aria-labelledby="codes" className="flex min-w-0 flex-col gap-4 rounded-[20px] bg-white p-5 shadow-[0_0_0_1px_var(--border)] max-sm:p-4 lg:col-span-3" data-testid="official-codes">
            <h2 id="codes" className="text-sm font-medium text-ink-2">
              {rows.find((r) => r.slug === skill)?.name} · {lv(level)} · {list.total} codes
            </h2>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(104px,1fr))] gap-2 font-mono text-[13px] text-ink">
              {list.codes.map((c) => (
                <li key={c} className="rounded-[8px] bg-subtle px-2.5 py-1.5 text-center tabular-nums">{c}</li>
              ))}
            </ul>
            {(page > 0 || (page + 1) * PAGE < list.total) && (
              <div className="flex items-center justify-between gap-3 border-t pt-4 text-[13px] text-muted-foreground tabular-nums">
                <span>
                  {page * PAGE + 1}–{Math.min(list.total, (page + 1) * PAGE)} of {list.total}
                </span>
                <span className="flex gap-1">
                  {page > 0 && (
                    <Link
                      prefetch={false}
                      href={`/sat/official?skill=${skill}&level=${level}&page=${page - 1}`}
                      className={buttonVariants({ variant: "ghost", size: "sm" })}
                    >
                      Previous
                    </Link>
                  )}
                  {(page + 1) * PAGE < list.total && (
                    <Link
                      prefetch={false}
                      href={`/sat/official?skill=${skill}&level=${level}&page=${page + 1}`}
                      className={buttonVariants({ variant: "secondary", size: "sm" })}
                    >
                      Next
                    </Link>
                  )}
                </span>
              </div>
            )}
          </section>
        ) : null}
      </div>
    </div>
  );
}
