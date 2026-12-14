import Link from "next/link";
import { FileCheck2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/layout";
import { EmptyState } from "@/components/ui/states";

export default function SatTestsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Prepare · SAT"
        title="Practice tests & Bluebook scores"
        lede="Adaptive Digital SAT simulations and official Bluebook score imports."
      />
      <EmptyState
        icon={<FileCheck2 className="size-5" aria-hidden="true" />}
        title="No tests taken or imported yet"
        description="Full-length adaptive practice tests and Bluebook score imports arrive in Phase 3."
        action={
          <Button asChild variant="secondary">
            <Link href="/sat">Back to SAT overview</Link>
          </Button>
        }
      />
    </div>
  );
}
