import { type IllustrationName } from "@/lib/illustrations";
import { cn } from "@/lib/utils";

export type { IllustrationName };

/*
 * Spot illustrations for empty, error and not-found states.
 * Drawn by design/illustrations/build.mjs in the same style as the icons (icons/icon-art.tsx).
 * Decorative only: the state's title and line carry the meaning.
 */
/* Width; every scene is 320 by 150. */
const SIZES = { sm: 260, md: 320 } as const;

export function Illustration({
  name,
  size = "md",
  className,
}: {
  name: IllustrationName;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const w = SIZES[size];
  const h = (w * 150) / 320;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/illustrations/${name}.svg`}
      alt=""
      aria-hidden="true"
      width={w}
      height={h}
      draggable={false}
      data-illustration={name}
      className={cn("h-auto max-w-full shrink-0 select-none", className)}
      style={{ width: w }}
    />
  );
}
