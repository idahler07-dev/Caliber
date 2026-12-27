import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { LayersArt, MathArt } from "@/components/sat/bank-art";
import { BankPanel, BankSkillList } from "@/components/sat/bank-panel";
import { BANKS, SECTION_SLUGS, type BankSlug } from "@/lib/sat/banks";
import { SECTION_LABEL } from "@/lib/sat/skills";
import { bankProgress, bankSummary } from "@/server/sat";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ bank: string }> }) {
  const { bank } = await params;
  const b = Object.hasOwn(BANKS, bank) ? BANKS[bank as BankSlug] : undefined;
  return { title: b ? b.title : "Question bank" };
}

export default async function BankPage({ params }: { params: Promise<{ bank: string }> }) {
  const { bank } = await params;
  if (!Object.hasOwn(BANKS, bank)) notFound();
  const b = BANKS[bank as BankSlug];
  const user = await requireCurrentUser(`/sat/bank/${bank}`);
  const [summary, progress] = await Promise.all([bankSummary(), bankProgress(user.id)]);
  if (b.source === "cb" && !(summary.cbEnabled && summary.cbTotal > 0)) notFound();

  const sections = Object.entries(SECTION_SLUGS).map(([path, section]) => {
    const rows = summary.skills
      .filter((skill) => skill.section === section)
      .map((skill) => {
        const stats = progress[b.source][skill.slug];
        return {
          slug: skill.slug,
          name: skill.name,
          href: `/sat/practice?skill=${skill.slug}&count=5&source=${b.source}`,
          count: skill[b.source],
          solved: stats?.done ?? 0,
          accuracy: stats?.attempted ? Math.round((stats.right / stats.attempted) * 100) : null,
        };
      });
    return {
      section,
      title: SECTION_LABEL[section],
      href: `/sat/bank/${bank}/${path}`,
      rows,
      total: rows.reduce((n, row) => n + row.count, 0),
      solved: rows.reduce((n, row) => n + row.solved, 0),
    };
  });
  const total = sections.reduce((n, section) => n + section.total, 0);

  return (
    <div className="mx-auto max-w-[712px] space-y-5 pb-6">
      <header>
        <Link
          href="/sat/bank"
          className="-ml-1 inline-flex min-h-11 items-center gap-1 text-sm text-ink-2 no-underline hover:text-ink"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          Question bank
        </Link>
        <h1 className="mt-1 text-[28px] leading-9 font-semibold tracking-tight text-ink md:text-[32px] md:leading-10">
          {b.title}
        </h1>
        <p className="mt-1 text-sm text-ink-2">
          {b.line} · {total.toLocaleString("en-US")} {total === 1 ? "question" : "questions"}
        </p>
      </header>
      <div className="grid gap-3 sm:grid-cols-2">
        {sections.map(({ section, title, href, solved, total }) => (
          <BankPanel
            key={section}
            title={title}
            href={href}
            total={total}
            solved={solved}
            art={
              section === "RW" ? (
                <LayersArt id="reading-layers" />
              ) : (
                <MathArt className="block w-full origin-right scale-125 [mask-image:radial-gradient(ellipse_at_66%_54%,black_36%,transparent_78%)]" />
              )
            }
          />
        ))}
      </div>
      <section aria-labelledby="bank-skills">
        <h2 id="bank-skills" className="mb-3 text-xl font-semibold tracking-tight">
          Practice by skill
        </h2>
        <div className="grid items-start gap-3 sm:grid-cols-2">
          {sections.map(({ section, title, rows }) => (
            <BankSkillList key={section} title={title} rows={rows} />
          ))}
        </div>
      </section>
    </div>
  );
}
