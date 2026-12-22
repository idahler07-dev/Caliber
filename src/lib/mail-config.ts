/*
 * Which mail service sends sign-in codes. Reads env only, so it is safe to import anywhere.
 *
 * "outbox" writes each email to .data/outbox (local dev and CI page tests read it from there).
 * "resend" and "smtp" send real email, but only count as set up when their key or host is there:
 * MAIL_TRANSPORT=resend with no RESEND_API_KEY would make every sign-in fail, so the app keeps
 * the demo sign-in on instead until the key is added.
 */
export type MailTransport = "outbox" | "smtp" | "resend";

export function getMailTransport(): MailTransport {
  const mode = (process.env.MAIL_TRANSPORT ?? "outbox").trim().toLowerCase();
  if (mode === "smtp" || mode === "resend") return mode;
  return "outbox";
}

export function isRealMailConfigured(): boolean {
  const mode = getMailTransport();
  if (mode === "resend") return Boolean(process.env.RESEND_API_KEY?.trim());
  if (mode === "smtp") return Boolean(process.env.SMTP_HOST?.trim());
  return false;
}

/*
 * Sender address. With Resend and no MAIL_FROM yet, use Resend's own test sender: it works before
 * a domain is verified, but Resend then only delivers to the email address of the Resend account
 * owner. Real students need MAIL_FROM on a domain verified in Resend.
 */
export const RESEND_TEST_SENDER = "Caliber <onboarding@resend.dev>";

export function getMailFrom(): string {
  const from = process.env.MAIL_FROM?.trim();
  if (from) return from;
  return getMailTransport() === "resend" ? RESEND_TEST_SENDER : "Caliber <no-reply@caliber.example>";
}
