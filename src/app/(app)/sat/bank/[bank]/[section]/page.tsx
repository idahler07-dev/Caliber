import { notFound } from "next/navigation";
import { BankTopics } from "@/components/sat/bank-topics";
import { BANKS, SECTION_SLUGS, type BankSlug } from "@/lib/sat/banks";
import { SECTION_LABEL } from "@/lib/sat/skills";
import { bankProgress, bankSummary } from "@/server/sat";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ bank: string; section: string }> }) {
  const p = await params;
  const b = Object.hasOwn(BANKS, p.bank) ? BANKS[p.bank as BankSlug] : undefined;
  const sec = Object.hasOwn(SECTION_SLUGS, p.section) ? SECTION_SLUGS[p.section] : undefined;
  return { title: b && sec ? `${SECTION_LABEL[sec]} · ${b.title}` : "Question bank" };
}

export default async function BankSectionPage({ params }: { params: Promise<{ bank: string; section: string }> }) {
  const { bank, section } = await params;
  if (!Object.hasOwn(BANKS, bank) || !Object.hasOwn(SECTION_SLUGS, section)) notFound();
  const b = BANKS[bank as BankSlug];
  const sec = SECTION_SLUGS[section];
  if (!b || !sec) notFound();
  const user = await requireCurrentUser(`/sat/bank/${bank}/${section}`);
  const [summary, done] = await Promise.all([bankSummary(), bankProgress(user.id)]);
  if (b.source === "cb" && !(summary.cbEnabled && summary.cbTotal > 0)) notFound();
  const topics = summary.skills
    .filter((s) => s.section === sec)
    .map((s) => ({ slug: s.slug, name: s.name, blurb: s.blurb, total: s[b.source], levels: s.levels[b.source], done: done[b.source][s.slug]?.done ?? 0 }));
  return <BankTopics title={SECTION_LABEL[sec]} bankLabel={b.title} backHref={`/sat/bank/${bank}`} source={b.source} topics={topics} />;
}
