import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import nodemailer from "nodemailer";
import { escapeHtml } from "@/lib/html";

export type MailPayload = {
  to: string;
  subject: string;
  text: string;
  html: string;
};

function getTransportMode(): "outbox" | "smtp" | "resend" {
  const mode = (process.env.MAIL_TRANSPORT ?? "outbox").toLowerCase();
  if (mode === "smtp" || mode === "resend") return mode;
  return "outbox";
}

export async function sendMail(payload: MailPayload): Promise<void> {
  const from = process.env.MAIL_FROM ?? "Caliber <no-reply@caliber.example>";
  const mode = getTransportMode();

  if (mode === "outbox") {
    const outboxDir = path.join(process.cwd(), ".data", "outbox");
    await fs.mkdir(outboxDir, { recursive: true });
    const slug = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}.json`;
    await fs.writeFile(
      path.join(outboxDir, slug),
      JSON.stringify({ from, ...payload, sentAt: new Date().toISOString() }, null, 2),
      "utf8",
    );
    return;
  }

  if (mode === "smtp") {
    const port = Number(process.env.SMTP_PORT ?? "587");
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth:
        process.env.SMTP_USER && process.env.SMTP_PASS
          ? {
              user: process.env.SMTP_USER,
              pass: process.env.SMTP_PASS,
            }
          : undefined,
    });
    await transporter.sendMail({
      from,
      to: payload.to,
      subject: payload.subject,
      text: payload.text,
      html: payload.html,
    });
    return;
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error("RESEND_API_KEY is missing when MAIL_TRANSPORT=resend");
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [payload.to],
      subject: payload.subject,
      text: payload.text,
      html: payload.html,
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Resend failed (${response.status}): ${body}`);
  }
}

export async function sendOtpEmail({
  to,
  code,
  signInUrl,
}: {
  to: string;
  code: string;
  signInUrl: string;
}): Promise<void> {
  const subject = `${code} is your Caliber sign-in code`;
  const text = [
    `Your Caliber sign-in code is: ${code}`,
    "",
    "This code expires in 10 minutes.",
    `Or continue with this link: ${signInUrl}`,
    "",
    "If you didn't request this, you can safely ignore this email.",
  ].join("\n");

  const html = `
    <div style="font-family:'Plus Jakarta Sans',system-ui,sans-serif;max-width:480px;margin:0 auto;padding:32px 24px;color:#0B1B2B;background:#FFFFFF;">
      <p style="font-size:13px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#60646C;margin:0 0 12px;">Caliber</p>
      <h1 style="font-size:24px;line-height:1.25;margin:0 0 12px;">Your sign-in code</h1>
      <p style="font-size:15px;line-height:1.6;color:#3F4650;margin:0 0 20px;">Enter this 6-digit code in Caliber. It expires in 10 minutes.</p>
      <div style="font-size:32px;font-weight:800;letter-spacing:0.2em;background:#F0F0F3;color:#0B1B2B;padding:16px 20px;border-radius:12px;text-align:center;margin:0 0 24px;">
        ${escapeHtml(code)}
      </div>
      <p style="margin:0 0 24px;">
        <a href="${escapeHtml(signInUrl)}" style="display:inline-block;background:#0B1B2B;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:14px;padding:12px 20px;border-radius:10px;">
          Continue to Caliber
        </a>
      </p>
      <p style="font-size:13px;color:#60646C;margin:0;">If you didn't request this email, you can ignore it.</p>
    </div>
  `.trim();

  await sendMail({ to, subject, text, html });
}
