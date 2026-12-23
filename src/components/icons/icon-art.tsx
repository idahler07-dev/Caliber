import { cn } from "@/lib/utils";
import { glyphs, type IconArtName } from "./masters";

export type { IconArtName };

export function Glyph({ name, active = true }: { name: IconArtName; active?: boolean }) {
  const [ink, detail, solid] = glyphs[name];
  return (
    <g fill="none" stroke="currentColor" strokeWidth={active ? 2.2 : 1.85} strokeLinecap="round" strokeLinejoin="round">
      <path d={ink} />
      {solid && <path d={solid} fill="currentColor" stroke="none" />}
      <path d={detail} stroke={active ? "var(--brand, #eb560b)" : "currentColor"} />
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
