import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/layout";
import { TestRunner } from "@/components/sat/test-runner";
import { getTest } from "@/server/sat";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "SAT practice test" };

export default async function TestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireCurrentUser(`/sat/tests/${id}`);
  const t = await getTest(user.id, id);
  if (!t) notFound();
  return (
    <div className="space-y-8">
      <PageHeader kicker="Prepare · SAT" title="Practice test" />
      <TestRunner initial={JSON.parse(JSON.stringify(t))} />
    </div>
  );
}
