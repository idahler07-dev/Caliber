import { cn } from "@/lib/utils";
import { symbolPaths, type IconArtName } from "./masters";

export type { IconArtName };

export function Glyph({ name, active = true }: { name: IconArtName; active?: boolean }) {
  const { body, accent, inset } = symbolPaths(name);
  return (
    <g stroke="none" fillRule="evenodd">
      <path d={body} fill="currentColor" />
      {accent && (active || !inset) && (
        <path d={accent} fill={active ? "var(--brand, #ea580c)" : "currentColor"} />
      )}
    </g>
  );
}

export function IconArt({ name, className }: { name: IconArtName; className?: string }) {
  return (
    <svg viewBox="-2 -2 28 28" aria-hidden="true" data-icon-art={name} className={cn("size-10 shrink-0 text-[#23211f]", className)}>
      <Glyph name={name} />
    </svg>
  );
}
