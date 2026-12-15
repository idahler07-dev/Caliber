import { NextResponse } from "next/server";
import { isValidCronAuth } from "@/lib/cron-auth";
import { textToSafeHtml } from "@/lib/html";
import { sendMail } from "@/server/mail";
import { sendDueReminders } from "@/server/deadlines";

export const dynamic = "force-dynamic";

/**
 * Vercel Cron target. Vercel sends `Authorization: Bearer $CRON_SECRET`.
 * Without CRON_SECRET configured the route refuses to run.
 */
export async function GET(request: Request) {
  if (!isValidCronAuth(request.headers.get("authorization"), process.env.CRON_SECRET)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const result = await sendDueReminders(async (to, subject, text) => {
    await sendMail({
      to,
      subject,
      text,
      html: textToSafeHtml(text),
    });
  });
  return NextResponse.json({ ok: true, ...result });
}
