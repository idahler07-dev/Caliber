import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { collegeWhere } from "@/server/college-scope";

/* Names and links for the Cmd+K search. Public data, cached for an hour. */
export const dynamic = "force-dynamic";

export async function GET() {
  const rows = await prisma.college.findMany({
    where: await collegeWhere(),
    select: { slug: true, name: true, shortName: true, city: true, state: true },
    orderBy: { name: "asc" },
  });
  return NextResponse.json(
    { colleges: rows },
    { headers: { "Cache-Control": "public, max-age=300, s-maxage=3600" } },
  );
}
