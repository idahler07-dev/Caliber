import { notFound } from "next/navigation";
import { Card } from "@/components/ui/controls";
import { CheckoutButton } from "@/components/billing/checkout-button";
import { Check } from "@/components/ui/icons";
import { CaliberLogo } from "@/components/ui/logo";
import { checkoutConfig } from "@/lib/checkout";
import { prisma } from "@/lib/db";
import { readPayToken } from "@/lib/pay-link";

export const dynamic = "force-dynamic";
export const metadata = { title: "Pay for Caliber", robots: { index: false, follow: false } };

export default async function PayPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ paid?: string }>;
}) {
  const [{ token }, query] = await Promise.all([params, searchParams]);
  const secret = process.env.AUTH_SECRET;
  const t = secret ? readPayToken(token, secret) : null;
  if (!t) notFound();
  const student = await prisma.user.findFirst({
    where: { id: t.userId, deletedAt: null, deletionRequestedAt: null },
    select: { name: true },
  });
  if (!student) notFound();
  const first = student.name?.trim().split(/\s+/)[0];
  const returned = query.paid === "1";
  const checkoutOpen = Boolean(checkoutConfig("SEASON_PASS"));

  return (
    <div className="flex min-h-svh flex-col bg-paper text-ink">
      <header className="flex h-16 shrink-0 items-center justify-center">
        <CaliberLogo size={28} />
      </header>
      <main className="flex flex-1 flex-col items-center px-5 py-8 before:flex-1 after:flex-2">
        <Card className="w-full max-w-[480px] gap-5 [overflow-wrap:anywhere] md:p-7">
          <h1 className="text-h2 text-balance">
            {returned ? "Thank you" : <>Season Pass for <bdi>{first || "your student"}</bdi></>}
          </h1>
          {returned ? (
            <>
              <p className="text-body">
                <bdi>{first || "Your student"}</bdi>’s Season Pass activates once Paddle confirms payment.
              </p>
              <p className="text-body-sm text-ink-2">
                If payment goes through, Paddle will email you a receipt. You can close this page.
              </p>
            </>
          ) : (
            <>
              {!checkoutOpen && <p className="text-base font-semibold">Not open yet</p>}
              <ul className="divide-y divide-line-subtle border-y border-line text-body">
                {["All Plus features", "6 months of access", "One payment, no renewal"].map((item) => (
                  <li key={item} className="flex min-h-11 items-center gap-3 py-2.5">
                    <Check className="size-4 shrink-0" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
              <p className="text-body-sm text-ink-2">
                Paying gives you no access to <bdi>{first || "your student"}</bdi>’s essays or other private details.
              </p>
              {checkoutOpen && (
                <div className="space-y-3 text-center [&_button]:h-auto [&_button]:min-h-11 [&_button]:w-full [&_button]:whitespace-normal">
                  <CheckoutButton
                    tier="SEASON_PASS"
                    userId={t.userId}
                    label="Pay for the Season Pass"
                    successUrl={`/pay/${token}?paid=1`}
                  />
                  <p className="text-body-sm text-ink-muted">Paddle handles payment securely.</p>
                </div>
              )}
            </>
          )}
        </Card>
      </main>
    </div>
  );
}
