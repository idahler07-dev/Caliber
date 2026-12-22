import { cn } from "@/lib/utils";
import { ART } from "./art-data";

export type IconArtName = keyof typeof ART;

/** One of Caliber's icon illustrations (art-data.ts). It sits straight on the page: no tile behind it. */
export function IconArt({ name, className }: { name: IconArtName; className?: string }) {
  return <svg viewBox="0 0 48 48" aria-hidden="true" data-icon-art={name} className={cn("size-10 shrink-0", className)} dangerouslySetInnerHTML={{ __html: ART[name] }} />;
}
