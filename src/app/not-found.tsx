import Link from "next/link";
import { ArrowLeft, Compass } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { CaliberLogo } from "@/components/ui/logo";
import { EmptyState } from "@/components/ui/states";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6 py-16">
      <Link href="/" className="mb-8 inline-flex items-center">
        <CaliberLogo className="h-7" />
      </Link>
      <div className="w-full max-w-md">
        <EmptyState
          icon={<Compass className="size-5" aria-hidden="true" />}
          title="Page not found"
          description="That page may have moved or doesn't exist yet."
          action={
            <Button asChild>
              <Link href="/">
                <ArrowLeft className="size-4" aria-hidden="true" />
                Back to Caliber
              </Link>
            </Button>
          }
        />
      </div>
    </div>
  );
}
