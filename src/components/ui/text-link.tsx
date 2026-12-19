import Link from "next/link";
import { cn } from "@/lib/utils";

/* Light 14px arrow for editorial links: muted at rest, terracotta and 2px right on hover. */
export function ThinArrow({ className }: { className?: string }) {
  return (
    <svg
      className={cn("size-3.5 shrink-0 text-muted-foreground transition-[transform,color] duration-200 group-hover:translate-x-0.5 group-hover:text-brand", className)}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <path d="M3.5 8h9m0 0L8.75 4.25M12.5 8l-3.75 3.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/*
 * The one inline text link (round 6 design audit): ink text on a hairline
 * underline that turns terracotta on hover, with the thin arrow. The 44px row
 * keeps the tap target. Use it for "Explore all colleges" style links.
 */
export function TextLink({ href, children, className, arrow = true }: { href: string; children: React.ReactNode; className?: string; arrow?: boolean }) {
  return (
    <Link href={href} className={cn("group inline-flex min-h-11 items-center outline-2 outline-offset-2 outline-transparent focus-visible:outline-ring", className)}>
      <span className="inline-flex items-center gap-1.5 border-b border-[#d6d0c6] pb-0.5 text-sm font-medium text-ink transition-colors duration-200 group-hover:border-brand">
        {children}
        {arrow ? <ThinArrow /> : null}
      </span>
    </Link>
  );
}

/* A text action that is a button, not a link (like "Try a sample"): terracotta ink, underline on hover. */
export function TextAction({ children, className, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        "-my-2 inline-flex min-h-11 cursor-pointer items-center text-label font-semibold text-brand-text underline-offset-4 outline-2 outline-offset-2 outline-transparent hover:text-brand-hover hover:underline focus-visible:outline-ring",
        className,
      )}
    >
      {children}
    </button>
  );
}
