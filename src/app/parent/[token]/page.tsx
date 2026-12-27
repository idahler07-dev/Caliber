import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { formatInTimeZone } from "date-fns-tz";
import { CaliberLogo } from "@/components/ui/logo";
import { CollegeLogo } from "@/components/ui/data";
import { Card, Progress } from "@/components/ui/controls";
import { getParentView } from "@/server/parent";
import { checkAndIncrementRateLimit } from "@/server/rate-limit";
import { safeTimeZone } from "@/lib/deadlines";
import { extractClientIp } from "@/lib/client-ip";

export const dynamic = "force-dynamic";
export const metadata = { title: "Progress", robots: { index: false, follow: false } };

const STATUS: Record<string, string> = {
  PLANNING: "Planning", IN_PROGRESS: "In progress", SUBMITTED: "Submitted", ACCEPTED: "Accepted",
  WAITLISTED: "Waitlisted", DEFERRED: "Deferred", REJECTED: "Not admitted",
};

const GROUPS = [
  { category: "REACH", label: "Reach", dot: "bg-bad" },
  { category: "MATCH", label: "Match", dot: "bg-warn" },
  { category: "SAFETY", label: "Safety", dot: "bg-ok" },
  { category: null, label: "Uncategorized", dot: "bg-ink-muted" },
] as const;

export default async function ParentPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const h = await headers();
  const ip = extractClientIp(h) ?? "unknown";
  const rl = await checkAndIncrementRateLimit({ key: `parent-view:${ip}`, limit: 60, windowMs: 3_600_000 });
  if (!rl.allowed) notFound();
  const v = await getParentView(token);
  if (!v) notFound();

  const tz = safeTimeZone(v.timeZone, "UTC");
  const name = v.studentName || "Your student";
  return (
    <main className="mx-auto max-w-5xl px-4 pt-6 pb-10 text-ink [overflow-wrap:anywhere] sm:px-8 sm:pt-10">
      <header className="mb-6 sm:mb-8">
        <CaliberLogo className="-ml-1.5" animate={false} />
        <h1 className="mt-5 text-h1 sm:mt-8">{name}’s college plan</h1>
        <p className="mt-1 text-body-sm text-ink-muted">
          Read only until <time dateTime={v.expiresAt.toISOString()}>{formatInTimeZone(v.expiresAt, tz, "MMM d, yyyy")}</time>
        </p>
      </header>

      <div className="grid items-start gap-4 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:gap-6">
        <div className="min-w-0 space-y-4 md:space-y-6">
          <Card className="p-4 sm:p-6">
            <h2 className="text-h3">Next dates</h2>
            {v.deadlines.length === 0 ? (
              <p className="text-body-sm text-ink-muted">No upcoming deadlines.</p>
            ) : (
              <ol className="divide-y divide-line-subtle">
                {v.deadlines.map(({ college, dueAt, title }, i) => {
                  const prefix = `${college} — `;
                  const label = college && title.startsWith(prefix) ? title.slice(prefix.length) : title;
                  return (
                    <li key={i} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                      <time
                        dateTime={dueAt.toISOString()}
                        aria-label={formatInTimeZone(dueAt, tz, "MMMM d, yyyy")}
                        className="flex size-12 shrink-0 flex-col items-center justify-center rounded-md border border-line-subtle bg-paper"
                      >
                        <span className="text-caption font-semibold text-brand-deep">{formatInTimeZone(dueAt, tz, "MMM")}</span>
                        <span className="text-title tabular-nums">{formatInTimeZone(dueAt, tz, "d")}</span>
                      </time>
                      <div>
                        <p className="text-body font-medium">{college || label}</p>
                        {college && <p className="text-body-sm text-ink-muted">{label}</p>}
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </Card>

          <Card className="p-4 sm:p-6">
            <h2 className="text-h3">Application progress</h2>
            {v.applications.length === 0 ? (
              <p className="text-body-sm text-ink-muted">No applications started.</p>
            ) : (
              <ul className="divide-y divide-line-subtle">
                {v.applications.map(({ college, slug, status, done, total }) => (
                  <li key={slug} className="flex items-start gap-3 py-4 first:pt-0 last:pb-0">
                    <CollegeLogo name={college} slug={slug} size={40} />
                    <div className="min-w-0 flex-1">
                      <p className="text-body font-medium">{college}</p>
                      <div className="flex flex-wrap justify-between gap-x-3 text-body-sm text-ink-muted">
                        <span>{STATUS[status] ?? status}</span>
                        {total > 0 && <span className="tabular-nums">{done} of {total} done</span>}
                      </div>
                      {total > 0 && (
                        <Progress className="mt-2" value={(done / total) * 100} aria-label={`${college} application`} />
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <Card className="min-w-0 p-4 sm:p-6">
          <h2 className="text-h3">Colleges</h2>
          {v.colleges.length === 0 && <p className="text-body-sm text-ink-muted">No colleges yet.</p>}
          {GROUPS.map(({ category, label, dot }) => {
            const colleges = v.colleges.filter((college) => college.category === category);
            if (!colleges.length) return null;
            return (
              <section key={label} className="border-line-subtle not-first-of-type:border-t not-first-of-type:pt-4">
                <h3 className="mb-3 flex items-center gap-2 text-body-sm font-medium text-ink-2">
                  <span aria-hidden="true" className={`size-2 rounded-full ${dot}`} />
                  {label}
                </h3>
                <ul className="space-y-3">
                  {colleges.map((college) => (
                    <li key={college.slug} className="flex items-center gap-3 text-body-sm font-medium">
                      <CollegeLogo name={college.name} slug={college.slug} size={32} />
                      {college.name}
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </Card>
      </div>

      <footer className="mt-6 text-center text-body-sm text-ink-muted sm:mt-8">
        Questions? Ask {name === "Your student" ? "your student" : name}.
      </footer>
    </main>
  );
}
