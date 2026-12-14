import Link from "next/link";
import { Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/layout";
import { EmptyState } from "@/components/ui/states";

export default function MoneyPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Apply"
        title="Money & international aid"
        lede="Track ISFAA eligibility, CSS Profile fee waivers, private budget estimates, and net cost across your list."
      />
      <EmptyState
        icon={<Wallet className="size-5" aria-hidden="true" />}
        title="Aid checklist starts with your list"
        description="Your annual budget stays private to you. Add colleges from Explore to see required aid forms and waivers."
        action={
          <Button asChild>
            <Link href="/colleges/explore">Explore aid-friendly colleges</Link>
          </Button>
        }
      />
    </div>
  );
}
