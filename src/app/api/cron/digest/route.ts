import { NextResponse } from "next/server";
import { isValidCronAuth } from "@/lib/cron-auth";
import { textToSafeHtml } from "@/lib/html";
import { sendMail } from "@/server/mail";
import { sendWeeklyDigests } from "@/server/digest";

export const dynamic = "force-dynamic";

/** Weekly Vercel Cron target for parent summaries. Needs CRON_SECRET. */
export async function GET(request: Request) {
  if (!isValidCronAuth(request.headers.get("authorization"), process.env.CRON_SECRET)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const result = await sendWeeklyDigests(async (to, subject, text) => {
    await sendMail({ to, subject, text, html: textToSafeHtml(text) });
  });
  return NextResponse.json({ ok: true, ...result });
}
