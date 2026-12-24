import { PageHeader } from "@/components/ui/layout";
import { ReviewClient } from "@/components/sat/review-client";
import { requireCurrentUser } from "@/server/session";

export const metadata = { title: "SAT review" };

export default async function ReviewPage() {
  const user = await requireCurrentUser("/sat/review");
  return (
    <div className="space-y-4">
      <PageHeader title="Review" />
      <ReviewClient userId={user.id} />
    </div>
  );
}
