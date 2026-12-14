import { BuildEssayFlow } from "@/components/essays/build-essay-flow";
import { PageHeader } from "@/components/ui/layout";
import { listEssaysForUser } from "@/server/essays";
import { requireCurrentUser } from "@/server/session";

export default async function BuildEssayPage() {
  const user = await requireCurrentUser("/essays/build");
  const data = await listEssaysForUser(user.id);

  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Essays"
        title="Build my essay"
        lede="Answer five questions in your own words. Caliber turns your answers into a structured outline—nothing is written for you."
      />
      <BuildEssayFlow listColleges={data.listColleges} />
    </div>
  );
}
