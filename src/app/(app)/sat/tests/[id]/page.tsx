import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui/layout";
import { TestRunner } from "@/components/sat/test-runner";
import { getTest } from "@/server/sat";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "SAT practice test" };

export default async function TestPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ exam?: string }> }) {
  const { id } = await params;
  const { exam } = await searchParams;
  const user = await requireCurrentUser(`/sat/tests/${id}`);
  const t = await getTest(user.id, id);
  if (!t) notFound();
  return (
    <div className="space-y-8">
      <PageHeader kicker="Prepare · SAT" title="Practice test" />
      <TestRunner studentName={(user.profile?.preferredName?.trim() || user.name?.trim() || "Student").split(/\s+/)[0]} initial={JSON.parse(JSON.stringify(t))} exam={exam === "1"} />
    </div>
  );
}
