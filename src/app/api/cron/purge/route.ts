import { NextResponse } from "next/server";
import { isValidCronAuth } from "@/lib/cron-auth";
import { purgeDueAccounts } from "@/server/account";

export const dynamic = "force-dynamic";

/** Daily: permanently delete accounts past their 7-day undo window. Needs CRON_SECRET. */
export async function GET(request: Request) {
  if (!isValidCronAuth(request.headers.get("authorization"), process.env.CRON_SECRET)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ ok: true, ...(await purgeDueAccounts()) });
}
