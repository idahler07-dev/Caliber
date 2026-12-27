import { PageHeader } from "@/components/ui/layout";
import { EssayLibrary, type EssayRow } from "@/components/essays/essay-library";
import { prisma } from "@/lib/db";
import { libraryEssays } from "@/server/essays";
import { requireCurrentUser } from "@/server/session";
import { safeTimeZone } from "@/lib/deadlines";
import { formatInTimeZone } from "date-fns-tz";

export const dynamic = "force-dynamic";
export const metadata = { title: "Essays" };

export default async function EssaysPage() {
  const user = await requireCurrentUser("/essays");
  const tz = safeTimeZone(user.timeZone, "UTC");
  const [rows, entries] = await Promise.all([
    libraryEssays(user.id),
    prisma.listEntry.findMany({
      where: { userId: user.id },
      select: { college: { select: { id: true, name: true, slug: true } } },
      orderBy: { position: "asc" },
    }),
  ]);
  const essays: EssayRow[] = rows.map((e) => ({
    id: e.id,
    title: e.title,
    excerpt: e.excerpt,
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
      <PageHeader title="Essays" />
      <EssayLibrary essays={essays} listColleges={entries.map((e) => e.college)} />
    </div>
  );
}
