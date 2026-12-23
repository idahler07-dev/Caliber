import { Check } from "@/components/ui/icons";
import { getTier, LIMITS } from "@/server/plans";
import { requireCurrentUser } from "@/server/session";
import { formatInTimeZone } from "date-fns-tz";
import { prisma } from "@/lib/db";
import { CheckoutButton } from "@/components/billing/checkout-button";
import { WaitlistButton } from "@/components/billing/waitlist-button";
import { checkoutConfig } from "@/lib/checkout";
import { ParentPayLink } from "@/components/billing/parent-pay";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Plan & billing" };

type Tier = "FREE" | "PLUS" | "SEASON_PASS";

export default async function PlanSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ paid?: string; plan?: string }>;
}) {
  const [user, params] = await Promise.all([requireCurrentUser("/settings/plan"), searchParams]);
  const paidBanner = params.paid === "1";
  const tier = (await getTier(user.id)) as Tier;
  const [sub, waits] = await Promise.all([
    prisma.subscription.findUnique({ where: { userId: user.id } }),
    prisma.planWaitlist.findMany({ where: { userId: user.id }, select: { tier: true } }),
  ]);
  const waiting = new Set(waits.map((w) => w.tier));
  const f = LIMITS.FREE;
  const open = { PLUS: Boolean(checkoutConfig("PLUS")), SEASON_PASS: Boolean(checkoutConfig("SEASON_PASS")) };
  const renews =
    sub?.currentPeriodEnd && tier !== "FREE"
      ? `Renews or ends ${formatInTimeZone(sub.currentPeriodEnd, user.timeZone || "UTC", "MMM d, yyyy")}`
      : null;

  const plans: { id: Tier; name: string; term: string | null; items: string[] }[] = [
    {
      id: "FREE",
      name: "Free",
      term: null,
      items: [
        `Up to ${f.listColleges} colleges`,
        `${f.essayFeedbackPerMonth} essay feedback a month`,
        `${f.satQuestionsPerDay} SAT questions a day`,
        `${f.practiceTests} practice test`,
        `${f.calMessagesPerDay} Cal messages a day`,
      ],
    },
    {
      id: "PLUS",
      name: "Plus",
      term: "Monthly",
      items: ["Unlimited colleges and SAT practice", "More essay feedback and Cal messages", "All practice tests"],
    },
    {
      id: "SEASON_PASS",
      name: "Season Pass",
      term: "6 months",
      items: ["Everything in Plus for one season", "One payment, no renewal", "A parent can pay with a link"],
    },
  ];

  return (
    <div className="space-y-6">
      {paidBanner ? (
        <div
          role="status"
          data-testid="paid-banner"
          className="rounded-[12px] border border-ok-line bg-ok-bg/60 px-4 py-3 text-sm text-ink"
        >
          {tier !== "FREE"
            ? "Your payment is confirmed and your plan is active."
            : "Payment received. Your plan will update automatically as soon as Paddle confirms it."}
        </div>
      ) : null}
      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((p) => {
          const current = p.id === tier;
          return (
            <section
              key={p.id}
              data-testid={current ? "current-plan" : undefined}
              aria-label={p.name}
              className={cn(
                "flex flex-col gap-4 rounded-[12px] border bg-surface p-5",
                current ? "border-ink" : "border-line",
              )}
            >
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-[17px] font-semibold text-ink">{p.name}</h2>
                {p.term ? <span className="text-[13px] text-muted-foreground">{p.term}</span> : null}
                {current ? (
                  <span className="ml-auto rounded-full bg-ink px-2 py-0.5 text-[12px] font-medium text-white">Current plan</span>
                ) : null}
              </div>
              <ul className="flex flex-1 flex-col gap-2 text-sm text-ink-2">
                {p.items.map((i) => (
                  <li key={i} className="flex gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-ink" aria-hidden="true" />
                    {i}
                  </li>
                ))}
              </ul>
              {current && renews ? <p className="text-[13px] text-muted-foreground">{renews}</p> : null}
              {p.id !== "FREE" && tier === "FREE" ? (
                open[p.id] ? (
                  <CheckoutButton tier={p.id} userId={user.id} label={p.id === "PLUS" ? "Get Plus" : "Get the Season Pass"} />
                ) : (
                  <WaitlistButton tier={p.id} initialOn={waiting.has(p.id)} label={p.id === "PLUS" ? "Join the waitlist" : "Notify me"} />
                )
              ) : null}
            </section>
          );
        })}
      </div>
      {tier === "FREE" ? <ParentPayLink /> : null}
      <p className="text-sm text-muted-foreground" data-testid="checkout-note">
        {open.PLUS || open.SEASON_PASS
          ? "Checkout is handled securely by Paddle."
          : "Checkout is not open yet. Paid plans open soon."}
      </p>
    </div>
  );
}
