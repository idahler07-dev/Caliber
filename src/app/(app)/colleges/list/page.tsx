import Link from "next/link";
import { Compass, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/layout";
import { EmptyState } from "@/components/ui/states";

export default function MyCollegeListPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Colleges"
        title="My college list"
        lede="Balance Reach, Match, and Safety choices with international aid and round conflict checks."
        aside={
          <Button asChild>
            <Link href="/colleges/explore">Explore colleges</Link>
          </Button>
        }
      />
      <EmptyState
        icon={<GraduationCap className="size-5" aria-hidden="true" />}
        title="Your college list is empty"
        description="Explore the 20 seeded US colleges and add 2 to 4 Reach, Match, and Safety schools (up to 8 free)."
        action={
          <Button asChild variant="secondary">
            <Link href="/colleges/explore">
              <Compass className="size-4" aria-hidden="true" />
              Browse colleges
            </Link>
          </Button>
        }
      />
    </div>
  );
}
