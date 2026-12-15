import { NextResponse } from "next/server";
import { requireAdminApi } from "@/server/admin";
import { getAdminOverview } from "@/server/admin-overview";

export const dynamic = "force-dynamic";

export async function GET() {
  const g = await requireAdminApi();
  if (!g.ok) return NextResponse.json({ error: g.status === 401 ? "unauthorized" : "forbidden" }, { status: g.status });
  return NextResponse.json(await getAdminOverview());
}
