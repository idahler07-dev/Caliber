import { Check, ChevronDown, GoalFlag } from "@/components/ui/icons";
import { resolveActiveTier, LIMITS } from "@/server/plans";
import { requireCurrentUser } from "@/server/session";
import { formatInTimeZone } from "date-fns-tz";
import { prisma } from "@/lib/db";
import { CheckoutButton } from "@/components/billing/checkout-button";
import { WaitlistButton } from "@/components/billing/waitlist-button";
import { checkoutConfig } from "@/lib/checkout";
import { safeTimeZone } from "@/lib/deadlines";
import { cn } from "@/lib/utils";
import { ParentPayLink } from "@/components/billing/parent-pay";

export const dynamic = "force-dynamic";
export const metadata = { title: "Plan & billing" };

const free = LIMITS.FREE;
const plus = LIMITS.PLUS;
const plans = [
  {
    id: "PLUS",
    name: "Plus",
    term: "Monthly",
    items: [
      "Unlimited colleges",
      "Unlimited SAT practice & tests",
      `${plus.essayFeedbackPerMonth} essay reviews a month`,
      `${plus.calMessagesPerDay} Cal messages a day`,
    ],
  },
  {
    id: "SEASON_PASS",
    name: "Season Pass",
    term: "6 months",
    items: ["Everything in Plus", "One payment", "No automatic renewal", "Parent payment option"],
  },
] as const;

export default async function PlanSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ paid?: string; plan?: string }>;
}) {
  const [user, params] = await Promise.all([requireCurrentUser("/settings/plan"), searchParams]);
  const paidBanner = params.paid === "1";
  const selected =
    params.plan === "plus" ? "PLUS" : params.plan === "pass" ? "SEASON_PASS" : null;
  const [sub, waits] = await Promise.all([
    prisma.subscription.findUnique({ where: { userId: user.id } }),
    prisma.planWaitlist.findMany({ where: { userId: user.id }, select: { tier: true } }),
  ]);
  const waiting = new Set(waits.map((w) => w.tier));
  const tier = resolveActiveTier(sub);
  const open = { PLUS: Boolean(checkoutConfig("PLUS")), SEASON_PASS: Boolean(checkoutConfig("SEASON_PASS")) };
  const parentPayAvailable = open.SEASON_PASS && Boolean(process.env.AUTH_SECRET);
  const tz = safeTimeZone(user.timeZone, "UTC");
  const endDate = sub?.currentPeriodEnd && tier !== "FREE"
    ? formatInTimeZone(sub.currentPeriodEnd, tz, "MMM d, yyyy")
    : null;

  return (
    <div className="min-w-0 max-w-[640px] space-y-5">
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
      <details className="group rounded-card border border-line bg-surface" data-testid="current-plan">
        <summary className="flex cursor-pointer list-none items-center gap-3 rounded-card px-5 py-4 [&::-webkit-details-marker]:hidden">
          <span className="flex flex-1 flex-wrap items-center gap-x-6 gap-y-1">
            <span className="grid">
              <span className="text-label text-ink-muted">Current plan</span>
              <strong className="text-title text-ink">
                {tier === "FREE" ? "Free" : tier === "PLUS" ? "Plus" : "Season Pass"}
              </strong>
            </span>
            <span className="text-body-sm text-ink-2">
              {tier === "FREE"
                ? `${free.satQuestionsPerDay} questions a day, ${free.listColleges} colleges`
                : "Unlimited SAT practice and colleges"}
              {endDate && <span className="block">{tier === "PLUS" ? "Renews or ends" : "Ends"} {endDate}</span>}
            </span>
          </span>
          <ChevronDown className="size-5 shrink-0 text-ink-2 group-open:rotate-180" />
        </summary>
        <ul className="mx-5 grid gap-2 border-t border-line py-4 text-body-sm text-ink-2">
          {tier === "FREE" ? (
            <>
              <li>{free.satQuestionsPerDay} SAT questions a day</li>
              <li>Up to {free.listColleges} colleges</li>
              <li>{free.practiceTests} practice test</li>
              <li>{free.essayFeedbackPerMonth} essay review a month</li>
              <li>{free.calMessagesPerDay} Cal messages a day</li>
            </>
          ) : plans[0].items.map((item) => <li key={item}>{item}</li>)}
        </ul>
      </details>

      {tier === "PLUS" && (
        <p className="rounded-card border border-line bg-surface-2 px-4 py-3 text-body-sm text-ink-2" data-testid="manage-subscription-note">
          Need to manage or cancel your Plus subscription? Email{" "}
          <a href="mailto:hello@caliberadmissions.com" className="font-medium text-ink underline underline-offset-4">
            hello@caliberadmissions.com
          </a>{" "}
          and we&apos;ll help right away.
        </p>
      )}

      <div className="@container">
        <div className="grid gap-5 @min-[600px]:grid-cols-2">
          {plans.map((plan) => (
            <section
              key={plan.id}
              aria-label={plan.name}
              data-selected={selected === plan.id || undefined}
              className={cn(
                "relative flex min-w-0 flex-col gap-5 overflow-hidden rounded-card border bg-surface p-5",
                selected === plan.id ? "border-ink ring-2 ring-ink/10" : "border-line",
              )}
            >
              {plan.id === "PLUS" && (
                <div aria-hidden="true" className="pointer-events-none absolute -right-4 -top-5 size-24 rounded-full bg-brand-tint">
                  <GoalFlag className="absolute left-2 top-5 size-16 text-ink [&_.caliber-icon-accent]:text-brand" />
                </div>
              )}
              <div>
                <h2 className="text-h3 text-ink">{plan.name}</h2>
                <p className="text-body-sm text-ink-muted">{plan.term}</p>
              </div>
              <ul className="grid flex-1 content-start gap-3 text-body-sm text-ink-2">
                {plan.items.map((item) => (
                  <li key={item} className="flex gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-ink" />
                    {item}
                  </li>
                ))}
              </ul>
              {tier === "FREE" && (
                open[plan.id] ? (
                  <div className="[&_button]:h-11! [&_button]:w-full">
                    <CheckoutButton tier={plan.id} userId={user.id} label={plan.id === "PLUS" ? "Get Plus" : "Get the Season Pass"} />
                  </div>
                ) : (
                  <WaitlistButton tier={plan.id} initialOn={waiting.has(plan.id)} />
                )
              )}
            </section>
          ))}
        </div>
      </div>
      {tier === "FREE" && parentPayAvailable && <ParentPayLink />}
      <p className="text-body-sm text-ink-muted" data-testid="checkout-note">
        {open.PLUS || open.SEASON_PASS
          ? "Checkout is handled securely by Paddle."
          : "Checkout is not open yet."}
        {tier === "FREE" && !parentPayAvailable && " Parent payment links are unavailable."}
      </p>
    </div>
  );
}
