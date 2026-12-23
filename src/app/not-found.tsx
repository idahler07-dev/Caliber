import Link from "next/link";
import { ArrowLeft } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { PublicHeader } from "@/components/public-header";
import { EmptyState } from "@/components/ui/states";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* The same header as every public page, so a wrong link never feels like a dead end. */}
      <PublicHeader />
      <main className="flex flex-1 items-center justify-center px-6 pt-10 pb-24">
        <div className="w-full max-w-md">
          <EmptyState
            art="search"
            title="Page not found"
            description="That page may have moved or doesn't exist yet."
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Button asChild>
                  <Link href="/">
                    <ArrowLeft className="size-4" aria-hidden="true" />
                    Back to Caliber
                  </Link>
                </Button>
                <Button asChild variant="secondary">
                  <Link href="/colleges/explore">Explore colleges</Link>
                </Button>
              </div>
            }
          />
        </div>
      </main>
    </div>
  );
}
