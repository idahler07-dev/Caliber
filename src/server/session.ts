import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { safeNextPath } from "@/lib/safe-redirect";

export async function getCurrentUser() {
  const session = await auth();
  if (!session?.user?.id) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      profile: true,
      grades: true,
      testScores: true,
      activities: { orderBy: [{position:"asc"},{createdAt:"asc"},{id:"asc"}] },
      honors: { orderBy: [{position:"asc"},{createdAt:"asc"},{id:"asc"}] },
      preference: true,
      subscription: true,
      _count: {
        select: {
          listEntries: true,
        },
      },
    },
  });

  if (!user || user.deletedAt) {
    return null;
  }

  return user;
}

export async function requireApiUserId(): Promise<string | null> {
  const session = await auth();
  const id = session?.user?.id;
  if (!id) {
    return null;
  }
  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true, deletedAt: true },
  });
  if (!user || user.deletedAt) {
    return null;
  }
  return user.id;
}

export async function requireCurrentUser(nextPath?: string) {
  const user = await getCurrentUser();
  if (!user) {
    const safe = safeNextPath(nextPath, "/home");
    redirect(`/sign-in?next=${encodeURIComponent(safe)}`);
  }
  return user;
}
