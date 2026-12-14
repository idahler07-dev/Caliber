import Link from "next/link";
import { CheckSquare, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/layout";
import { EmptyState } from "@/components/ui/states";

export default function ApplicationsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Apply"
        title="Applications"
        lede="Checklists across Common App, UC, Coalition, and Direct portals—including ISFAA and fee waivers."
      />
      <EmptyState
        icon={<CheckSquare className="size-5" aria-hidden="true" />}
        title="No applications started yet"
        description="Start an application from your college list to pull in required essays, letters, English tests, and aid forms."
        action={
          <Button asChild>
            <Link href="/colleges/explore">
              <Compass className="size-4" aria-hidden="true" />
              Find colleges
            </Link>
          </Button>
        }
      />
    </div>
  );
}
