import Link from "next/link";
import { CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/layout";
import { EmptyState } from "@/components/ui/states";

export default function PlanSettingsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Account"
        title="Plan & billing"
        lede="You are currently on the Free plan. Regional PPP Plus & Season Pass checkout arrive in Phase 4."
      />
      <EmptyState
        icon={<CreditCard className="size-5" aria-hidden="true" />}
        title="Free plan active"
        description="Explore colleges, build your starting list (up to 8 schools), track deadlines, and start prep free."
        action={
          <Button asChild variant="secondary">
            <Link href="/home">Back to Home</Link>
          </Button>
        }
      />
    </div>
  );
}
