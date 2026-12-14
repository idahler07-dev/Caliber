import Link from "next/link";
import { FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/layout";
import { EmptyState } from "@/components/ui/states";

export default function EssaysPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        kicker="Apply"
        title="Essays"
        lede="Build stories from your own prompts and get structured feedback—nothing is ever written for you."
      />
      <EmptyState
        icon={<FileText className="size-5" aria-hidden="true" />}
        title="Your essay workspace is ready"
        description="Platform statements (Common App, UC PIQs) and college supplements will appear here in Phase 2."
        action={
          <Button asChild variant="secondary">
            <Link href="/home">Back to Home</Link>
          </Button>
        }
      />
    </div>
  );
}
