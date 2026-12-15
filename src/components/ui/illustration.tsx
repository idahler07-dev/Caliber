import { type IllustrationName } from "@/lib/illustrations";
import { cn } from "@/lib/utils";

export type { IllustrationName };

/*
 * Spot illustrations for empty, error and not-found states.
 * Source: GitLab's Pajamas illustration library (@gitlab/svgs 3.176.0, MIT),
 * recoloured to the Quiet kit's greys by design/illustrations/build.mjs.
 * Decorative only: the state's title and line carry the meaning.
 */
const SIZES = { sm: 72, md: 96 } as const;

export function Illustration({
  name,
  size = "md",
  className,
}: {
  name: IllustrationName;
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const px = SIZES[size];
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/illustrations/${name}.svg`}
      alt=""
      aria-hidden="true"
      width={px}
      height={px}
      draggable={false}
      data-illustration={name}
      className={cn("shrink-0 select-none", className)}
      style={{ width: px, height: px }}
    />
  );
}
