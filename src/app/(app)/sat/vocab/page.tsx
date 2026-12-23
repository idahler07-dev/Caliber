import Link from "next/link";
import { VocabDeck } from "@/components/sat/vocab-deck";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "SAT Vocabulary Flashcards" };

export default async function SatVocabPage() {
  await requireCurrentUser("/sat/vocab");

  return (
    <div className="mx-auto max-w-[600px] space-y-5 pt-3 pb-14">
      <h1 className="text-[26px] font-semibold tracking-tight md:text-[32px]">Vocab flashcards</h1>
      <VocabDeck />
      <Link className="flex min-h-11 items-center justify-center text-center text-sm text-ink-muted underline underline-offset-4" href="/sat/practice?skill=craft-structure">Practice Craft and Structure</Link>
    </div>
  );
}
