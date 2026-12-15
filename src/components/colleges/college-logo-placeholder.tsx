import { cn } from "@/lib/utils";

function computeCollegeInitials(name: string, shortName?: string | null): string {
  const source = (shortName || name).trim();
  const words = source.split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 3).toUpperCase();
  const filtered = words.filter(
    (w) => !["of", "the", "and", "at", "in", "for"].includes(w.toLowerCase()),
  );
  const target = filtered.length > 0 ? filtered : words;
  return target
    .slice(0, 3)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

const SIZE_CLASSES = {
  sm: "size-8 text-xs",
  md: "size-10 text-xs",
  lg: "size-14 text-base",
} as const;

/**
 * Neutral circular initials placeholder used everywhere a college logo goes
 * until official college logos are sourced with saved provenance.
 */
export function CollegeLogoPlaceholder({
  name,
  shortName,
  size = "md",
  className,
}: {
  name: string;
  shortName?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "grid shrink-0 place-items-center rounded-[10px] bg-tile font-semibold tracking-tight text-ink-2 shadow-[inset_0_0_0_1px_var(--border)]",
        SIZE_CLASSES[size],
        className,
      )}
    >
      {computeCollegeInitials(name, shortName)}
    </div>
  );
}
