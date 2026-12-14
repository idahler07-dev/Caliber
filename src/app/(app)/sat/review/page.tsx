import { PageHeader } from "@/components/ui/layout";
import { ReviewClient } from "@/components/sat/practice-client";

export const metadata = { title: "SAT review" };

export default function ReviewPage() {
  return (
    <div className="space-y-8">
      <PageHeader kicker="Prepare · SAT" title="Review" lede="Missed questions come back after 1, 3, 7 and 21 days." />
      <ReviewClient />
    </div>
  );
}
