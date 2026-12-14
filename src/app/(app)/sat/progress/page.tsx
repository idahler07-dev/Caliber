import Link from "next/link";
import { LineChart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/layout";
import { EmptyState } from "@/components/ui/states";

export default function SatProgressPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Prepare · SAT"
        title="SAT progress"
        lede="Score trend over time, mastery per skill, and score-to-list impact."
      />
      <EmptyState
        icon={<LineChart className="size-5" aria-hidden="true" />}
        title="Complete your first practice set"
        description="Your section estimate trend and skill mastery bars will chart here once you complete practice or import scores."
        action={
          <Button asChild variant="secondary">
            <Link href="/sat">Back to SAT overview</Link>
          </Button>
        }
      />
    </div>
  );
}
