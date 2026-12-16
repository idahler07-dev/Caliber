import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/layout";
import { VocabDeck } from "@/components/sat/vocab-deck";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "SAT Vocabulary Flashcards" };

export default async function SatVocabPage() {
  await requireCurrentUser("/sat/vocab");

  return (
    <div className="space-y-6 pb-14">
      <PageHeader
        kicker="Prepare · SAT"
        title="Vocab flashcards"
        lede="60 words that show up in Words in Context questions, each in a real sentence."
        aside={
          <Button asChild variant="secondary" size="sm">
            <Link href="/sat/practice?skill=craft-structure">Practise Craft and Structure</Link>
          </Button>
        }
      />
      <VocabDeck />
    </div>
  );
}
