import { prisma } from "@/lib/db";
import { hashToken, looksLikeToken, newToken } from "@/lib/tokens";
import { listFits } from "@/server/college-fit";

export const MAX_ACTIVE_PARENT_LINKS = 3;
export const PARENT_LINK_DAYS = 90;

export async function listParentLinks(studentId: string) {
  return prisma.parentAccess.findMany({
    where: { studentId },
    orderBy: { createdAt: "desc" },
    select: { id: true, label: true, parentEmail: true, expiresAt: true, revokedAt: true, lastViewedAt: true, createdAt: true },
  });
}

/** The raw token is returned once and never stored; only its hash is. */
export async function createParentLink(studentId: string, label: string | null, parentEmail: string | null = null, days = PARENT_LINK_DAYS) {
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`parent-link:${studentId}`}::text))`;
    const active = await tx.parentAccess.count({
      where: { studentId, revokedAt: null, expiresAt: { gt: new Date() } },
    });
    if (active >= MAX_ACTIVE_PARENT_LINKS) return { ok: false as const, error: "limit_reached" as const };
    const token = newToken();
    const row = await tx.parentAccess.create({
      data: {
        studentId, label, parentEmail, tokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + Math.min(Math.max(days, 1), 180) * 86_400_000),
      },
      select: { id: true, expiresAt: true },
    });
    return { ok: true as const, id: row.id, token, expiresAt: row.expiresAt };
  });
}

export async function revokeParentLink(studentId: string, id: string) {
  const r = await prisma.parentAccess.updateMany({
    where: { id, studentId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
  return r.count > 0;
}

/**
 * Read-only progress for a parent. What is returned is the privacy boundary: essays,
 * budget, test scores, and anything free-text never leave the server. Scores and budget
 * are read only to work out each college's Reach / Match / Safety, as the student sees it.
 */
export async function getParentView(token: string) {
  if (!looksLikeToken(token)) return null;
  const access = await prisma.parentAccess.findUnique({ where: { tokenHash: hashToken(token) } });
  if (!access || access.revokedAt || access.expiresAt <= new Date()) return null;
  const [sumry] = [await parentSummary(access.studentId)];
  if (!sumry) return null;
  await prisma.parentAccess.update({ where: { id: access.id }, data: { lastViewedAt: new Date() } });
  return { ...sumry, expiresAt: access.expiresAt };
}

export async function parentSummary(studentId: string) {
  const [student, list, apps, deadlines, fits] = await Promise.all([
    prisma.user.findFirst({ where: { id: studentId, deletedAt: null, deletionRequestedAt: null }, select: { name: true, timeZone: true } }),
    prisma.listEntry.findMany({
      where: { userId: studentId }, orderBy: { position: "asc" },
      select: { collegeId: true, college: { select: { name: true, slug: true } } },
    }),
    prisma.application.findMany({
      where: { userId: studentId },
      select: { status: true, college: { select: { name: true, slug: true } }, items: { select: { done: true } } },
    }),
    prisma.deadline.findMany({
      where: { userId: studentId, collegeId: { not: null }, completed: false, dueAt: { gte: new Date() } },
      orderBy: { dueAt: "asc" }, take: 8,
      select: { category: true, title: true, dueAt: true, college: { select: { name: true } } },
    }),
    listFits(studentId),
  ]);
  if (!student) return null;
  return {
    studentName: student.name?.trim().split(/\s+/)[0] || "Your student",
    timeZone: student.timeZone,
    colleges: list.map((l) => ({ name: l.college.name, slug: l.college.slug, category: fits.get(l.collegeId)?.category ?? null })),
    applications: apps.map((a) => ({
      college: a.college.name, slug: a.college.slug, status: a.status,
      done: a.items.filter((i) => i.done).length, total: a.items.length,
    })),
    // Only generated application titles are safe to share. A custom title
    // can contain private notes even when the deadline has a college.
    deadlines: deadlines.map((d) => ({
      title: d.category === "application" ? d.title : "College deadline",
      dueAt: d.dueAt,
      college: d.college?.name ?? null,
    })),
  };
}
