import { NextResponse } from "next/server";
import { z } from "zod";
import { extractClientIp } from "@/lib/client-ip";
import { requestEmailOtp } from "@/server/otp";

const bodySchema = z.object({
  email: z.string().trim().min(3),
  next: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const json = await request.json().catch(() => null);
    const parsed = bodySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "invalid_email", message: "Enter a valid email address." },
        { status: 400 },
      );
    }

    const clientIp = extractClientIp(request.headers) ?? "unknown";
    const result = await requestEmailOtp({
      email: parsed.data.email,
      nextPath: parsed.data.next,
      clientIp,
    });

    if (!result.ok) {
      if (result.reason === "send_failed") {
        return NextResponse.json(
          { error: "send_failed", message: "We couldn't send the code just now. Try again in a minute." },
          { status: 502 },
        );
      }
      const status =
        result.reason === "cooldown" || result.reason === "rate_limited"
          ? 429
          : 400;
      return NextResponse.json(
        {
          error: result.reason,
          retryAfterSeconds: result.retryAfterSeconds ?? null,
        },
        { status },
      );
    }

    return NextResponse.json({
      ok: true,
      email: result.email,
      resendAfterSeconds: result.resendAfterSeconds,
    });
  } catch (error) {
    console.error("OTP request error:", error);
    return NextResponse.json(
      { error: "server_error", message: "We couldn't send the code just now. Try again in a minute." },
      { status: 500 },
    );
  }
}
