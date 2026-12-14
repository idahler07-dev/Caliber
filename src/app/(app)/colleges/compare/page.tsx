import Link from "next/link";
import { Compass, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/layout";
import { EmptyState } from "@/components/ui/states";

export default function CompareCollegesPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Colleges"
        title="Compare colleges"
        lede="Side-by-side comparison of fit, international aid policies, ISFAA/CSS waivers, and deadlines."
      />
      <EmptyState
        icon={<Layers className="size-5" aria-hidden="true" />}
        title="Pick colleges to compare"
        description="Once you save colleges to your list, you can compare up to four side by side."
        action={
          <Button asChild>
            <Link href="/colleges/explore">
              <Compass className="size-4" aria-hidden="true" />
              Explore colleges
            </Link>
          </Button>
        }
      />
    </div>
  );
}
