import Link from "next/link";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CalHero } from "@/components/ui/cal";
import { PageHeader } from "@/components/ui/layout";
import { EmptyState } from "@/components/ui/states";

export default function CalPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Assistant"
        title="Cal"
        lede="Your admissions counselor and SAT tutor—answers with sources and never writes your essays."
        aside={<CalHero className="size-24" title="Cal" />}
      />
      <EmptyState
        icon={<Sparkles className="size-5" aria-hidden="true" />}
        title="Cal counselor chat ships in Phase 2"
        description="Context-aware admissions advice (Haiku Q&A), hint-first SAT tutoring, and sentence-level essay feedback arrive next."
        action={
          <Button asChild variant="secondary">
            <Link href="/home">Back to Home</Link>
          </Button>
        }
      />
    </div>
  );
}
