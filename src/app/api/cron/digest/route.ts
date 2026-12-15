import { NextResponse } from "next/server";
import { sendMail } from "@/server/mail";
import { sendWeeklyDigests } from "@/server/digest";

export const dynamic = "force-dynamic";

/** Weekly Vercel Cron target for parent summaries. Needs CRON_SECRET. */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const result = await sendWeeklyDigests(async (to, subject, text) => {
    await sendMail({ to, subject, text, html: `<p>${text.replace(/\n\n/g, "</p><p>").replace(/\n/g, "<br/>")}</p>` });
  });
  return NextResponse.json({ ok: true, ...result });
}
