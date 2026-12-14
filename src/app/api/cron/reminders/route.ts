import { NextResponse } from "next/server";
import { sendMail } from "@/server/mail";
import { sendDueReminders } from "@/server/deadlines";

export const dynamic = "force-dynamic";

/**
 * Vercel Cron target. Vercel sends `Authorization: Bearer $CRON_SECRET`.
 * Without CRON_SECRET configured the route refuses to run.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const result = await sendDueReminders(async (to, subject, text) => {
    await sendMail({
      to,
      subject,
      text,
      html: `<p>${text.replace(/\n\n/g, "</p><p>").replace(/\n/g, "<br/>")}</p>`,
    });
  });
  return NextResponse.json({ ok: true, ...result });
}
