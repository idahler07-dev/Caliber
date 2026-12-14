import { PageHeader } from "@/components/ui/layout";
import { EssayLibrary } from "@/components/essays/essay-library";
import { listEssaysForUser } from "@/server/essays";
import { requireCurrentUser } from "@/server/session";

export default async function EssaysPage() {
  const user = await requireCurrentUser("/essays");
  const initialData = await listEssaysForUser(user.id);

  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Apply"
        title="Essays"
        lede="Build stories from your own prompts and get structured feedback—nothing is ever written for you."
      />
      <EssayLibrary initialData={initialData} />
    </div>
  );
}
