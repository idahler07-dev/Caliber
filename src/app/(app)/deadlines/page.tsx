import Link from "next/link";
import { CalendarClock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/layout";
import { EmptyState } from "@/components/ui/states";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function DeadlinesPage() {
  const user = await requireCurrentUser("/deadlines");

  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Apply"
        title="Deadlines"
        lede={`Tracked across Applicant Local, College Local, and US Eastern rules (your time zone: ${user.timeZone || "UTC"}).`}
      />
      <EmptyState
        icon={<CalendarClock className="size-5" aria-hidden="true" />}
        title="No deadlines tracked yet"
        description="Add colleges to your list to populate round deadlines, CSS/ISFAA aid dates, and automated email reminders."
        action={
          <Button asChild>
            <Link href="/colleges/explore">Explore colleges</Link>
          </Button>
        }
      />
    </div>
  );
}
