import { formatInTimeZone } from "date-fns-tz";

export type DigestSummary = {
  studentName: string;
  timeZone: string;
  colleges: { name: string; category: string | null }[];
  applications: { college: string; status: string; done: number; total: number }[];
  deadlines: { title: string; dueAt: Date; college: string | null }[];
};

const STATUS: Record<string, string> = {
  PLANNING: "planning", IN_PROGRESS: "in progress", SUBMITTED: "submitted", ACCEPTED: "accepted",
  WAITLISTED: "waitlisted", DEFERRED: "deferred", REJECTED: "not admitted",
};

/** Plain-text weekly summary. Same fields as the parent page: never essays or budget. */
export function renderDigest(s: DigestSummary): { subject: string; text: string } {
  const lines: string[] = [`Here is ${s.studentName}'s week on Caliber.`, ""];
  lines.push(`College list: ${s.colleges.length === 0 ? "no colleges yet" : s.colleges.map((c) => c.name).join(", ")}.`);
  if (s.applications.length) {
    lines.push("", "Applications:");
    for (const a of s.applications) lines.push(`- ${a.college}: ${STATUS[a.status] ?? a.status} (${a.done} of ${a.total} steps done)`);
  }
  const soon = s.deadlines.slice(0, 5);
  lines.push("", soon.length ? "Coming up:" : "No upcoming deadlines.");
  const formatDate = (dueAt: Date) => {
    try {
      return formatInTimeZone(dueAt, s.timeZone || "UTC", "MMM d");
    } catch {
      return formatInTimeZone(dueAt, "UTC", "MMM d");
    }
  };
  for (const d of soon) {
    lines.push(`- ${formatDate(d.dueAt)}: ${d.college ? `${d.college} ` : ""}${d.title}`);
  }
  lines.push("", `This summary never includes essays or budget. To stop these emails, ask ${s.studentName} to revoke your link in Caliber.`);
  return { subject: `${s.studentName}'s weekly Caliber update`, text: lines.join("\n") };
}
