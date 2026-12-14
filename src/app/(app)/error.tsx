"use client";

import * as React from "react";
import { ErrorState } from "@/components/ui/states";

export default function AppError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="py-12">
      <ErrorState
        title="Couldn't load this page"
        description="Something went wrong while loading your data. Try again in a moment."
        onRetry={reset}
      />
    </div>
  );
}
