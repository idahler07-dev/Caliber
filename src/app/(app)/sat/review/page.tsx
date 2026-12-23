import { PageHeader } from "@/components/ui/layout";
import { ReviewClient } from "@/components/sat/practice-client";

export const metadata = { title: "SAT review" };

export default function ReviewPage() {
  return (
    <div className="mx-auto max-w-[1000px] space-y-6">
      <PageHeader title="Review" />
      <ReviewClient />
    </div>
  );
}
