import { notFound } from "next/navigation";
import { BankTopics } from "@/components/sat/bank-topics";
import { SECTION_LABEL, type Section } from "@/lib/sat/skills";
import { bankProgress, bankSummary } from "@/server/sat";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";

const SECTIONS: Record<string, Section> = { math: "MATH", "reading-writing": "RW" };

export async function generateMetadata({ params }: { params: Promise<{ section: string }> }) {
  const sec = SECTIONS[(await params).section];
  return { title: sec ? `${SECTION_LABEL[sec]} · Question bank` : "Question bank" };
}

export default async function BankSectionPage({ params, searchParams }: { params: Promise<{ section: string }>; searchParams: Promise<{ bank?: string }> }) {
  const [{ section }, { bank: rawBank }] = await Promise.all([params, searchParams]);
  const sec = SECTIONS[section];
  if (!sec) notFound();
  const user = await requireCurrentUser(`/sat/bank/${section}`);
  const [summary, done] = await Promise.all([bankSummary(), bankProgress(user.id)]);
  const bank = rawBank === "official" && summary.cbEnabled && summary.cbTotal > 0 ? "cb" : "caliber";
  const topics = summary.skills
    .filter((s) => s.section === sec)
    .map((s) => ({ slug: s.slug, name: s.name, blurb: s.blurb, total: s[bank], levels: s.levels[bank], done: done[bank][s.slug]?.done ?? 0 }));
  return <BankTopics title={SECTION_LABEL[sec]} bankLabel={bank === "cb" ? "Official College Board question bank" : "Caliber question bank"} source={bank} topics={topics} />;
}
