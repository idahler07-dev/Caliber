import Link from "next/link";
import { Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/layout";
import { EmptyState } from "@/components/ui/states";

export default function SatPracticePage() {
  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Prepare · SAT"
        title="Skill practice"
        lede="Targeted Math and Reading & Writing drills with built-in calculator and reference sheet."
      />
      <EmptyState
        icon={<Target className="size-5" aria-hidden="true" />}
        title="No practice sets started yet"
        description="Custom skill drills, tactile answer checks, and cached explanations unlock in Phase 3."
        action={
          <Button asChild variant="secondary">
            <Link href="/sat">Back to SAT overview</Link>
          </Button>
        }
      />
    </div>
  );
}
