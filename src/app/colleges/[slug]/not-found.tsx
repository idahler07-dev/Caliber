import Link from "next/link";
import { GraduationCap } from "@/components/ui/icons";
import { PublicFooter } from "@/components/public-footer";
import { PublicHeader } from "@/components/public-header";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/states";

export default function CollegeNotFound() {
  return (
    <div className="min-h-screen bg-background text-ink">
      <PublicHeader />
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <EmptyState
          icon={<GraduationCap className="size-5" aria-hidden="true" />}
          title="College not found"
          description="This college page is not in Caliber's database yet. Browse verified colleges in Explore."
          action={
            <Button asChild>
              <Link href="/colleges/explore">Explore US colleges</Link>
            </Button>
          }
        />
      </main>
      <PublicFooter />
    </div>
  );
}
