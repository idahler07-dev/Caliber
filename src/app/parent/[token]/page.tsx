import { CollegeLogo } from "@/components/ui/data";
import { CaliberLogo } from "@/components/ui/logo";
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
    <main className="mx-auto max-w-3xl space-y-5 px-4 py-8 sm:px-6 sm:py-12">
      <header className="space-y-3 pb-3">
        <div className="mb-8 flex items-center justify-between gap-4 border-b border-line pb-4">
          <CaliberLogo />
          <span className="text-sm font-medium text-ink-muted">Read only</span>
        </div>
        <h1 className="text-3xl font-semibold break-words sm:text-4xl tracking-[-0.025em] text-ink">{v.studentName}&apos;s progress</h1>
        <p className="text-sm text-muted-foreground">
          This link shows colleges, application progress and deadlines. It never shows essays or budget.
          It expires {formatInTimeZone(v.expiresAt, v.timeZone, "MMM d, yyyy")}.
        </p>
      </header>
      <Card>
        <h2 className="text-xl font-semibold tracking-tight">College list</h2>
        {v.colleges.length === 0 ? <p className="text-sm text-muted-foreground">No colleges yet.</p> : (
          <ul className="divide-y divide-line text-sm">
            {v.colleges.map((c) => (
              <li key={c.name} className="flex items-center gap-3 py-3 last:pb-0">
                <CollegeLogo name={c.name} size={32} />
                <span className="flex-1 font-medium">{c.name}</span>
                {c.category ? <span className="rounded-md bg-surface-2 px-2 py-1 text-xs text-ink-2 capitalize">{c.category.toLowerCase()}</span> : null}
              </li>
            ))}
          </ul>
        )}
      </Card>
      <Card>
        <h2 className="text-xl font-semibold tracking-tight">Applications</h2>
        {v.applications.length === 0 ? <p className="text-sm text-muted-foreground">None started.</p> : (
          <ul className="space-y-5 text-sm">
            {v.applications.map((a) => (
              <li key={a.college}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <span className="font-medium">{a.college}</span>
                  <span className="text-ink-muted tabular-nums">{STATUS[a.status] ?? a.status} · {a.done} of {a.total} steps</span>
                </div>
                {a.total > 0 && (
                  <div aria-hidden="true" className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2">
                    <div className="h-full rounded-full bg-brand" style={{ width: `${100 * a.done / a.total}%` }} />
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
      <Card>
        <h2 className="text-xl font-semibold tracking-tight">Upcoming deadlines</h2>
        {v.deadlines.length === 0 ? <p className="text-sm text-muted-foreground">Nothing coming up.</p> : (
          <ul className="divide-y divide-line text-sm">
            {v.deadlines.map((d, i) => (
              <li key={i} className="flex items-center gap-4 py-3 last:pb-0">
                <span className="w-12 shrink-0 rounded-lg border border-line py-1 text-center">
                  <span className="block text-xs font-semibold text-brand-deep">{formatInTimeZone(d.dueAt, v.timeZone, "MMM")}</span>
                  <span className="text-lg font-semibold tabular-nums">{formatInTimeZone(d.dueAt, v.timeZone, "d")}</span>
                </span>
                <div>
                  {d.college && <p className="font-semibold">{d.college}</p>}
                  <p className="text-ink-2">{d.title}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </main>
  );
}
