import Link from "next/link";
import { cn } from "@/lib/utils";

/** Stands where Reach / Match / Safety would be when we can't judge yet. Links to the profile when adding something there fixes it. */
export function FitPrompt({ prompt, className }: { prompt: string; className?: string }) {
  return prompt.startsWith("Add ") ? (
    <Link data-slot="fit-prompt" href="/profile" className={cn("text-[13px] font-medium text-ink underline underline-offset-4", className)}>
      {prompt}
    </Link>
  ) : (
    <span data-slot="fit-prompt" className={cn("text-[13px] text-muted-foreground", className)}>{prompt}</span>
  );
}
