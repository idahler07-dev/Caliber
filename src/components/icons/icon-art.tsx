import { cn } from "@/lib/utils";
import symbols from "./symbols.json";

export type IconArtName = keyof typeof symbols;

/** Same silhouettes as navigation. The second path is an optional brand accent. */
export function IconArt({ name, className }: { name: IconArtName; className?: string }) {
  const [base, accent] = symbols[name];
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fillRule="evenodd" fill="var(--art-ink)" data-icon-art={name} className={cn("size-7 shrink-0", className)}>
      <path d={base} />
      {accent && <path d={accent} fill="var(--brand)" />}
    </svg>
  );
}
