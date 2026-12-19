import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { formatInTimeZone } from "date-fns-tz";
import { Card } from "@/components/ui/controls";
import { getParentView } from "@/server/parent";
import { checkAndIncrementRateLimit } from "@/server/rate-limit";
import { extractClientIp } from "@/lib/client-ip";

export const dynamic = "force-dynamic";
export const metadata = { title: "Progress", robots: { index: false, follow: false } };

const STATUS: Record<string, string> = {
  PLANNING: "Planning", IN_PROGRESS: "In progress", SUBMITTED: "Submitted", ACCEPTED: "Accepted",
  WAITLISTED: "Waitlisted", DEFERRED: "Deferred", REJECTED: "Not admitted",
};

export default async function ParentPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const h = await headers();
  const ip = extractClientIp(h) ?? "unknown";
  const rl = await checkAndIncrementRateLimit({ key: `parent-view:${ip}`, limit: 60, windowMs: 3_600_000 });
  if (!rl.allowed) notFound();
  const v = await getParentView(token);
  if (!v) notFound();
  return (
    <main className="mx-auto max-w-3xl space-y-6 px-6 py-12">
      <header>
        <p className="text-label font-medium text-muted-foreground">Caliber · read-only progress</p>
        <h1 className="font-display text-[34px] leading-10 font-semibold tracking-[-0.02em] text-ink">{v.studentName}&apos;s progress</h1>
        <p className="text-sm text-muted-foreground">
          This link shows colleges, application progress and deadlines. It never shows essays or budget.
          It expires {formatInTimeZone(v.expiresAt, v.timeZone, "MMM d, yyyy")}.
        </p>
      </header>
      <Card>
        <h2 className="font-semibold">College list</h2>
        {v.colleges.length === 0 ? <p className="text-sm text-muted-foreground">No colleges yet.</p> : (
          <ul className="space-y-1 text-sm">{v.colleges.map((c) => <li key={c.name}>{c.name} · {c.category.toLowerCase()}</li>)}</ul>
        )}
      </Card>
      <Card>
        <h2 className="font-semibold">Applications</h2>
        {v.applications.length === 0 ? <p className="text-sm text-muted-foreground">None started.</p> : (
          <ul className="space-y-1 text-sm">{v.applications.map((a) => <li key={a.college}>{a.college}: {STATUS[a.status] ?? a.status} ({a.done} of {a.total} steps)</li>)}</ul>
        )}
      </Card>
      <Card>
        <h2 className="font-semibold">Upcoming deadlines</h2>
        {v.deadlines.length === 0 ? <p className="text-sm text-muted-foreground">Nothing coming up.</p> : (
          <ul className="space-y-1 text-sm">{v.deadlines.map((d, i) => <li key={i}>{formatInTimeZone(d.dueAt, v.timeZone, "MMM d")} · {d.college ? `${d.college}: ` : ""}{d.title}</li>)}</ul>
        )}
      </Card>
    </main>
  );
}
