"use client";

import * as React from "react";
import Link from "next/link";
import { PublicHeader } from "@/components/public-header";
import { ErrorState } from "@/components/ui/states";
import { Button } from "@/components/ui/button";

export default function PublicError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-background text-ink">
      <PublicHeader />
      <main className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <ErrorState
          title="Couldn't load this page"
          description="Something went wrong on our side. Try again in a moment."
          onRetry={reset}
        />
        <div className="mt-6 flex justify-center">
          <Button asChild variant="secondary">
            <Link href="/">Go home</Link>
          </Button>
        </div>
      </main>
    </div>
  );
}
