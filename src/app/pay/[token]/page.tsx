import { CaliberLogo } from "@/components/ui/logo";
import { notFound } from "next/navigation";
import { Card } from "@/components/ui/controls";
import { CheckoutButton } from "@/components/billing/checkout-button";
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
  const first = student.name?.split(" ")[0] ?? "your student";

  if (query.paid === "1") {
    return (
      <main className="mx-auto max-w-xl space-y-6 px-6 py-12">
        <h1 className="text-3xl font-semibold tracking-[-0.025em] text-ink">Thank you for your payment</h1>
        <Card>
          <p className="text-sm text-ink-2">
            We&apos;ve received your checkout confirmation for {first}&apos;s Season Pass. Their account will activate automatically once Paddle confirms the payment.
          </p>
          <p className="text-xs text-muted-foreground">
            You can safely close this page. Paddle will email your receipt.
          </p>
        </Card>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-[520px] space-y-6 px-4 py-12 sm:py-20">
      <CaliberLogo />
      <h1 className="text-3xl font-semibold tracking-[-0.025em] text-ink">Pay for {first}&apos;s Season Pass</h1>
      <Card className="gap-5 rounded-[20px] p-5 sm:p-8">
        <p className="text-base leading-7 text-ink-2">
          The Season Pass gives {first} everything in Plus for one application season (6 months). One payment, no renewal.
          You will not see {first}&apos;s essays or any other private details.
        </p>
        <CheckoutButton
          tier="SEASON_PASS"
          userId={t.userId}
          label="Pay for the Season Pass"
          successUrl={`/pay/${token}?paid=1`}
        />
        <p className="border-t border-line pt-4 text-[13px] leading-5 text-muted-foreground">Payment is handled securely by Paddle. This link expires and only lets you pay.</p>
      </Card>
    </main>
  );
}
