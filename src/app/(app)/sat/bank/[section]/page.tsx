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

export default async function BankSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const sec = SECTIONS[section];
  if (!sec) notFound();
  const user = await requireCurrentUser(`/sat/bank/${section}`);
  const [summary, done] = await Promise.all([bankSummary(), bankProgress(user.id)]);
  const topics = summary.skills
    .filter((s) => s.section === sec)
    .map((s) => ({ slug: s.slug, name: s.name, blurb: s.blurb, easy: s.easy, medium: s.medium, hard: s.hard, cb: s.cb, caliber: s.caliber, done: done[s.slug]?.done ?? 0 }));
  return <BankTopics title={SECTION_LABEL[sec]} topics={topics} showSource={summary.cbEnabled && summary.cbTotal > 0 && summary.caliberTotal > 0} />;
}
