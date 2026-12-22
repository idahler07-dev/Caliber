# Email codes with Resend

Caliber signs students up and in with a 6-digit code sent by email (`src/server/otp.ts`, `src/server/mail.ts`).
A new email address gets a "Confirm your email" code that creates the account and opens onboarding;
an existing account gets "Your sign-in code" and goes to Home.

Until real mail is set up, the live site keeps the demo sign-in on, because codes would go nowhere.

## 1. Resend: verify a sending domain

Resend can't send from `*.vercel.app`, so this needs a domain you own.

1. Resend dashboard → **Domains** → **Add domain**. A subdomain such as `mail.yourdomain.com` keeps it apart from other mail.
2. Add the DNS records Resend shows (SPF and DKIM as TXT, plus an MX for bounces) at the place that runs the domain's DNS
   (Vercel → Domains if the domain is on Vercel).
3. Wait until the domain shows **Verified**.

Before a domain is verified, leave `MAIL_FROM` empty: Caliber then sends from Resend's test sender `onboarding@resend.dev`,
which only delivers to the email address of the Resend account owner. Good for one test, not for students.

## 2. Resend: API key

Resend → **API Keys** → **Create API key**, permission **Sending access**, limited to the verified domain.
Copy it straight into Vercel (step 3); don't paste it anywhere else.

## 3. Vercel: environment variables (Production), then redeploy

| Name | Value |
| --- | --- |
| `MAIL_TRANSPORT` | `resend` |
| `RESEND_API_KEY` | the key from step 2 |
| `MAIL_FROM` | `Caliber <codes@mail.yourdomain.com>` (any name at the verified domain) |
| `AUTH_URL` | the live address, e.g. `https://caliber-sable.vercel.app` (the link in the email uses it) |

Then **Deployments → Redeploy** so the new values load.

Once `MAIL_TRANSPORT=resend` and the key are both there, the demo sign-in button disappears
(set `DEMO_MODE=true` to keep it). If the key is missing, the demo stays on rather than every sign-in failing.

## When a code doesn't arrive

The sign-in card says "We couldn't send the code just now". Vercel → **Logs** shows the reason after
`OTP email not sent:`, as Resend gave it (for example an unverified domain, or the test sender used for someone else's address).
Resend → **Emails** lists every send and whether it was delivered.
