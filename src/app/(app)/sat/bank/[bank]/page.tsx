import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { SubjectPicker } from "@/components/sat/subject-picker";
import { BANKS, type BankSlug } from "@/lib/sat/banks";
import { bankProgress, bankSummary } from "@/server/sat";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ bank: string }> }) {
  const b = BANKS[(await params).bank as BankSlug];
  return { title: b ? b.title : "Question bank" };
}

export default async function BankPage({ params }: { params: Promise<{ bank: string }> }) {
  const { bank } = await params;
  if (bank !== "caliber" && bank !== "college-board") notFound();
  const b = BANKS[bank];
  const user = await requireCurrentUser(`/sat/bank/${bank}`);
  const [summary, done] = await Promise.all([bankSummary(), bankProgress(user.id)]);
  if (b.source === "cb" && !(summary.cbEnabled && summary.cbTotal > 0)) notFound();

  return (
    <div className="mx-auto max-w-[940px] pt-2 pb-16 md:pt-5">
      <Link href="/sat/bank" className="inline-flex min-h-11 items-center gap-1 text-[14px] text-ink-muted no-underline hover:text-ink">
        <ChevronLeft className="size-4" aria-hidden="true" />
        Question bank
      </Link>
      <h1 className="mt-2 text-[28px] leading-9 font-semibold tracking-tight text-ink md:text-[32px] md:leading-10">{b.title}</h1>
      <SubjectPicker bank={bank} summary={summary} progress={done} />
    </div>
  );
}
