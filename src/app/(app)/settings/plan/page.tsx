import { Check } from "@/components/ui/icons";
import { Badge, Card } from "@/components/ui/controls";
import { PageHeader } from "@/components/ui/layout";
import { getTier, LIMITS } from "@/server/plans";
import { requireCurrentUser } from "@/server/session";
import { formatInTimeZone } from "date-fns-tz";
import { prisma } from "@/lib/db";
import { CheckoutButton } from "@/components/billing/checkout-button";
import { checkoutConfig } from "@/lib/checkout";
import { ParentPayLink } from "@/components/billing/parent-pay";

export const dynamic = "force-dynamic";
export const metadata = { title: "Plan & billing" };

const checkoutReady = () => Boolean(checkoutConfig("PLUS") || checkoutConfig("SEASON_PASS"));

export default async function PlanSettingsPage() {
  const user = await requireCurrentUser("/settings/plan");
  const tier = await getTier(user.id);
  const sub = await prisma.subscription.findUnique({ where: { userId: user.id } });
  const f = LIMITS.FREE;
  return (
    <div className="space-y-8">
      <PageHeader kicker="Account" title="Plan & billing" lede="Prices follow where you live, so the same plan costs less in lower-income regions." />
      <Card data-testid="current-plan">
        <p className="text-sm">
          Current plan: <strong>{tier === "FREE" ? "Free" : tier === "PLUS" ? "Plus" : "Season Pass"}</strong>
          {sub?.currentPeriodEnd && tier !== "FREE" ? ` · renews or ends ${formatInTimeZone(sub.currentPeriodEnd, user.timeZone || "UTC", "MMM d, yyyy")}` : ""}
        </p>
      </Card>
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <h2 className="font-semibold">Free</h2>
          <ul className="space-y-1 text-sm">
            <li className="flex gap-2"><Check className="size-4" aria-hidden="true" />Up to {f.listColleges} colleges</li>
            <li className="flex gap-2"><Check className="size-4" aria-hidden="true" />{f.essayFeedbackPerMonth} essay feedback a month</li>
            <li className="flex gap-2"><Check className="size-4" aria-hidden="true" />{f.satQuestionsPerDay} SAT questions a day</li>
            <li className="flex gap-2"><Check className="size-4" aria-hidden="true" />{f.practiceTests} practice test</li>
            <li className="flex gap-2"><Check className="size-4" aria-hidden="true" />{f.calMessagesPerDay} Cal messages a day</li>
          </ul>
        </Card>
        <Card>
          <h2 className="font-semibold">Plus <Badge>Monthly</Badge></h2>
          <ul className="space-y-1 text-sm">
            <li className="flex gap-2"><Check className="size-4" aria-hidden="true" />Unlimited colleges and SAT practice</li>
            <li className="flex gap-2"><Check className="size-4" aria-hidden="true" />More essay feedback and Cal messages</li>
            <li className="flex gap-2"><Check className="size-4" aria-hidden="true" />All practice tests</li>
          </ul>
          {tier === "FREE" ? <CheckoutButton tier="PLUS" userId={user.id} label="Get Plus" /> : null}
        </Card>
        <Card>
          <h2 className="font-semibold">Season Pass <Badge>6 months</Badge></h2>
          <ul className="space-y-1 text-sm">
            <li className="flex gap-2"><Check className="size-4" aria-hidden="true" />Everything in Plus for one application season</li>
            <li className="flex gap-2"><Check className="size-4" aria-hidden="true" />One payment, no renewal</li>
            <li className="flex gap-2"><Check className="size-4" aria-hidden="true" />A parent can pay with a link</li>
          </ul>
          {tier === "FREE" ? <CheckoutButton tier="SEASON_PASS" userId={user.id} label="Get the Season Pass" /> : null}
        </Card>
      </div>
      {tier === "FREE" ? <ParentPayLink /> : null}
      <p className="text-sm text-muted-foreground" data-testid="checkout-note">
        {checkoutReady()
          ? "Checkout is handled securely by Paddle."
          : "Paid plans are not open yet. Final regional prices will be shown here before checkout opens."}
      </p>
    </div>
  );
}
