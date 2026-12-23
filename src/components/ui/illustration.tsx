import { type IllustrationName } from "@/lib/illustrations";
import { cn } from "@/lib/utils";

export type { IllustrationName };

/*
 * Spot illustrations for empty, error and not-found states.
 * Drawn by design/illustrations/build.mjs in the same style as the icons (icons/icon-art.tsx).
 * Decorative only: the state's title and line carry the meaning.
 */
const spots: Partial<Record<IllustrationName, string>> = {
  book: "layers", chart: "bars", compare: "scales", costs: "receipt",
  done: "trophy", essay: "essay", private: "shield", saved: "saved",
  schedule: "deadlines", search: "lens", tests: "test",
};
const SIZES = { sm: 128, md: 160 } as const;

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
  const spot = spots[name];
  const h = w * (spot ? 0.6 : 0.75);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={spot ? `/review-art/${spot}.svg` : `/illustrations/${name}.svg`}
      alt=""
      aria-hidden="true"
      width={w}
      height={h}
      draggable={false}
      data-illustration={name}
      className={cn("shrink-0 select-none", className)}
      style={{ width: w, height: h }}
    />
  );
}
