import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/layout";
import { EmptyState } from "@/components/ui/states";

export default function SatReviewPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Prepare · SAT"
        title="Mistake review"
        lede="Spaced review (days 1, 3, 7, and 21) with error-cause tagging."
      />
      <EmptyState
        icon={<RotateCcw className="size-5" aria-hidden="true" />}
        title="Nothing due for review"
        description="Questions you miss or mark during practice will schedule here with concept, misread, arithmetic, or timing tags."
        action={
          <Button asChild variant="secondary">
            <Link href="/sat">Back to SAT overview</Link>
          </Button>
        }
      />
    </div>
  );
}
