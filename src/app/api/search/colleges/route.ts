import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

/* Names and links for the Cmd+K search. Public data, cached for an hour. */
export const dynamic = "force-dynamic";

export async function GET() {
  const rows = await prisma.college.findMany({
    select: { slug: true, name: true, shortName: true, city: true, state: true },
    orderBy: { name: "asc" },
  });
  return NextResponse.json(
    { colleges: rows },
    { headers: { "Cache-Control": "public, max-age=300, s-maxage=3600" } },
  );
}
