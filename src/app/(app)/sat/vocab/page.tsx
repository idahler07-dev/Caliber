import { VocabDeck } from "@/components/sat/vocab-deck";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "SAT Vocabulary Flashcards" };

export default async function SatVocabPage() {
  const user = await requireCurrentUser("/sat/vocab");

  return (
    <div className="mx-auto max-w-[560px] space-y-4 pt-3 pb-6">
      <h1 className="text-[26px] font-semibold tracking-tight md:text-[32px]">Vocabulary</h1>
      <VocabDeck userId={user.id} />
    </div>
  );
}
