import { notFound } from "next/navigation";
import { EssayEditor } from "@/components/essays/essay-editor";
import { getEssayForUser } from "@/server/essays";
import { requireCurrentUser } from "@/server/session";

export default async function EssayDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireCurrentUser(`/essays/${id}`);
  const essay = await getEssayForUser(user.id, id);

  if (!essay) {
    notFound();
  }

  return <EssayEditor initialEssay={essay} />;
}
