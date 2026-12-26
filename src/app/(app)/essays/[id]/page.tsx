import { notFound } from "next/navigation";
import { EssayEditor, type EditorEssay } from "@/components/essays/essay-editor";
import { feedbackQuota, getEssay } from "@/server/essays";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Essay" };

export default async function EssayPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireCurrentUser(`/essays/${id}`);
  const e = await getEssay(user.id, id);
  if (!e) notFound();
  const quota = await feedbackQuota(user.id);
  const essay: EditorEssay = {
    id: e.id,
    title: e.title,
    prompt: e.prompt,
    platform: e.platform,
    wordLimit: e.wordLimit,
    status: e.status,
    content: e.content,
    collegeName: e.college?.name ?? null,
    versions: e.versions.map((v) => ({ ...v, createdAt: v.createdAt.toISOString() })),
    feedbacks: e.feedbacks.map((f) => ({
      id: f.id,
      summary: f.summary,
      commentsJson: f.commentsJson as EditorEssay["feedbacks"][number]["commentsJson"],
      createdAt: f.createdAt.toISOString(),
    })),
  };
  return <EssayEditor key={essay.id} essay={essay} feedbackLeft={quota.left} />;
}
