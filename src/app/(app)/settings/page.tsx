import Link from "next/link";
import { Globe, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, Overline } from "@/components/ui/controls";
import { PageHeader } from "@/components/ui/layout";
import { EmptyState } from "@/components/ui/states";
import { SettingsForm } from "@/components/settings-form";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const user = await requireCurrentUser("/settings");

  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Account"
        title="Settings"
        lede="Manage your account details, time zone, notification schedule, and data controls."
      />

      <Card className="gap-4 p-6">
        <Overline className="mb-0">Account &amp; time zone</Overline>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl bg-subtle p-3.5">
            <div className="text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
              Email
            </div>
            <div className="mt-1 truncate text-sm font-bold text-ink">
              {user.email}
            </div>
          </div>
          <div className="rounded-xl bg-subtle p-3.5">
            <div className="text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
              Country
            </div>
            <div className="mt-1 text-sm font-bold text-ink">
              {user.profile?.country ?? "Not set"}
            </div>
          </div>
          <div className="rounded-xl bg-subtle p-3.5">
            <div className="text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
              Time zone
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-sm font-bold text-ink">
              <Globe className="size-4 text-cal" aria-hidden="true" />
              {user.timeZone || "UTC"}
            </div>
          </div>
        </div>
      </Card>

      <SettingsForm
        initialName={user.name ?? user.profile?.preferredName ?? ""}
        initialTimeZone={user.timeZone || "UTC"}
      />

      <EmptyState
        icon={<Settings className="size-5" aria-hidden="true" />}
        title="Billing & parent controls"
        description="Subscription billing, data export, and 7-day undo account deletion ship in Phase 4."
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <Button asChild variant="secondary">
              <Link href="/settings/plan">Plan &amp; billing</Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="/settings/parent">Parent access</Link>
            </Button>
          </div>
        }
      />
    </div>
  );
}
