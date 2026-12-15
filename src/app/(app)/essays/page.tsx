import { PageHeader } from "@/components/ui/layout";
import { EssayLibrary, type EssayRow } from "@/components/essays/essay-library";
import { prisma } from "@/lib/db";
import { listEssays } from "@/server/essays";
import { requireCurrentUser } from "@/server/session";
import { formatInTimeZone } from "date-fns-tz";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";
export const metadata = { title: "Essays" };

export default async function EssaysPage() {
  const user = await requireCurrentUser("/essays");
  const tz = user.timeZone || "UTC";
  const [rows, entries] = await Promise.all([
    listEssays(user.id),
    prisma.listEntry.findMany({
      where: { userId: user.id },
      select: { college: { select: { id: true, name: true } } },
      orderBy: { position: "asc" },
    }),
  ]);
  const essays: EssayRow[] = rows.map((e) => ({
    id: e.id,
    title: e.title,
    prompt: e.prompt,
    platform: e.platform,
    wordLimit: e.wordLimit,
    status: e.status,
    wordCount: e.wordCount,
    dueLabel: e.dueAt ? formatInTimeZone(e.dueAt, tz, "MMM d") : null,
    college: e.college ? { name: e.college.name } : null,
  }));
  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Apply"
        title="Essays"
        lede="Write in your own words and get structured feedback. Nothing is ever written for you."
        aside={
          <Button asChild variant="secondary">
            <Link href="/essays/build">Build my essay</Link>
          </Button>
        }
      />
      <EssayLibrary essays={essays} listColleges={entries.map((e) => e.college)} />
    </div>
  );
}
