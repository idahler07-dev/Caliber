import { TaskArt } from "@/components/ui/task-art";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { MathArt } from "@/components/sat/bank-art";
import { BankCard } from "@/components/sat/bank-card";
import { BANKS, type BankSlug } from "@/lib/sat/banks";
import type { Section } from "@/lib/sat/skills";
import { bankProgress, bankSummary } from "@/server/sat";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ bank: string }> }) {
  const b = BANKS[(await params).bank as BankSlug];
  return { title: b ? b.title : "Question bank" };
}

export default async function BankPage({ params }: { params: Promise<{ bank: string }> }) {
  const { bank } = await params;
  const b = BANKS[bank as BankSlug];
  if (!b) notFound();
  const user = await requireCurrentUser(`/sat/bank/${bank}`);
  const [summary, done] = await Promise.all([bankSummary(), bankProgress(user.id)]);
  if (b.source === "cb" && !(summary.cbEnabled && summary.cbTotal > 0)) notFound();

  const stats = (section: Section) => {
    const skills = summary.skills.filter((s) => s.section === section);
    return {
      total: skills.reduce((n, s) => n + s[b.source], 0),
      solved: skills.reduce((n, s) => n + (done[b.source][s.slug]?.done ?? 0), 0),
    };
  };
  const rw = stats("RW");
  const math = stats("MATH");

  return (
    <div className="mx-auto max-w-[940px] pt-6 pb-16 md:pt-10">
      <Link href="/sat/bank" className="inline-flex h-8 items-center gap-1 text-[14px] text-ink-muted no-underline hover:text-ink">
        <ChevronLeft className="size-4" aria-hidden="true" />
        Question bank
      </Link>
      <h1 className="mt-3 text-[28px] leading-9 font-semibold tracking-[-0.02em] text-ink md:text-[32px] md:leading-10">{b.title}</h1>
      <p className="num text-[14px] text-ink-muted">
        {b.line} · {(rw.total + math.total).toLocaleString("en-US")} questions
      </p>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <BankCard href={`/sat/bank/${bank}/reading-writing`} title="Reading and Writing" solved={rw.solved} total={rw.total} art={<TaskArt name="reading" className="absolute right-0 bottom-0 w-[82%] max-w-[245px]" />} />
        <BankCard href={`/sat/bank/${bank}/math`} title="Math" solved={math.solved} total={math.total} art={<MathArt className="h-full w-full" />} />
      </div>
    </div>
  );
}
