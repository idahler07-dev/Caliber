import { requireCurrentUser } from "@/server/session";
import { PageHeader } from "@/components/ui/layout";
import { PracticeClient } from "@/components/sat/practice-client";
import { parsePracticeOptions } from "@/lib/sat/practice-options";

export const metadata = { title: "SAT practice" };

export default async function PracticePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [params, user] = await Promise.all([searchParams, requireCurrentUser("/sat/practice")]);
  return (
    <div className="space-y-4">
      <PageHeader title="Practice" />
      <PracticeClient
        userId={user.id}
        initial={parsePracticeOptions(params)}
        restore={!Object.keys(params).length}
        setup={params.setup === "1"}
        start={params.start === "1"}
      />
    </div>
  );
}
