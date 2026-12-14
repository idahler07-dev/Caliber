import { NextResponse } from "next/server";
import { purgeDueAccounts } from "@/server/account";

export const dynamic = "force-dynamic";

/** Daily: permanently delete accounts past their 7-day undo window. Needs CRON_SECRET. */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ ok: true, ...(await purgeDueAccounts()) });
}
