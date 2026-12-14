import Link from "next/link";
import { Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/layout";
import { EmptyState } from "@/components/ui/states";

export default function ParentAccessPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Account"
        title="Parent access"
        lede="Share revokable, expiring read-only progress links. Essays and budget are excluded at the database query layer."
      />
      <EmptyState
        icon={<Users className="size-5" aria-hidden="true" />}
        title="No parent links created yet"
        description="Revokable parent progress links, weekly reports, and Parent-Pay links arrive in Phase 4."
        action={
          <Button asChild variant="secondary">
            <Link href="/settings">Back to Settings</Link>
          </Button>
        }
      />
    </div>
  );
}
