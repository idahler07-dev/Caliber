import Link from "next/link";
import { BookOpenText, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/controls";
import { PageHeader } from "@/components/ui/layout";
import { EmptyState } from "@/components/ui/states";
import { en } from "@/messages/en";

export default function SatOverviewPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Prepare · SAT"
        title="SAT overview"
        lede="Estimated score range, target set from your college list, and daily study plan."
        aside={
          <Button asChild>
            <Link href="/sat/practice">
              <Play className="size-4" aria-hidden="true" />
              Practice
            </Link>
          </Button>
        }
      />
      <EmptyState
        icon={<BookOpenText className="size-5" aria-hidden="true" />}
        title="SAT engine ships in Phase 3"
        description="Official Bluebook score import, adaptive practice tests, score-to-list impact, and spaced review are next."
        action={
          <Button asChild variant="secondary">
            <Link href="/sat-prep">View SAT overview</Link>
          </Button>
        }
      />
      <Card className="bg-subtle/60 p-4 text-xs text-muted-foreground shadow-none">
        {en.brand.collegeBoardDisclaimer}
      </Card>
    </div>
  );
}
