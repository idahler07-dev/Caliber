import { prisma } from "@/lib/db";
import { renderDigest } from "@/lib/digest";
import { parentSummary } from "@/server/parent";

const SIX_DAYS = 6 * 86_400_000;

/** Sends at most one digest per link per 6 days. Each link is claimed atomically so parallel runs send once. */
export async function sendWeeklyDigests(
  send: (to: string, subject: string, text: string) => Promise<void>,
  now = new Date(),
) {
  const cutoff = new Date(now.getTime() - SIX_DAYS);
  const due = await prisma.parentAccess.findMany({
    where: {
      weeklyDigest: true, revokedAt: null, expiresAt: { gt: now }, parentEmail: { not: null },
      OR: [{ lastDigestAt: null }, { lastDigestAt: { lt: cutoff } }],
    },
    take: 200,
    select: { id: true, studentId: true, parentEmail: true, lastDigestAt: true },
  });
  let sent = 0, skipped = 0;
  for (const a of due) {
    const claimed = await prisma.parentAccess.updateMany({
      where: { id: a.id, OR: [{ lastDigestAt: null }, { lastDigestAt: { lt: cutoff } }] },
      data: { lastDigestAt: now },
    });
    if (claimed.count !== 1) continue;
    const summary = await parentSummary(a.studentId);
    if (!summary || !a.parentEmail) { skipped++; continue; }
    const { subject, text } = renderDigest(summary);
    try {
      await send(a.parentEmail, subject, text);
      sent++;
    } catch {
      // Release the claim so the next run retries.
      await prisma.parentAccess.update({ where: { id: a.id }, data: { lastDigestAt: a.lastDigestAt } });
      skipped++;
    }
  }
  return { sent, skipped };
}
