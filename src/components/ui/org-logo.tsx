import { ORG_LOGOS, type OrgId } from "@/lib/org-logos";
import { cn } from "@/lib/utils";

const HEIGHTS = { xs: 14, sm: 18, md: 24 } as const;

/** An organisation's official logo, always in monochrome so no third-party colour enters the UI (see public/brand/orgs/SOURCES.md). */
export function OrgLogo({
  id,
  size = "sm",
  decorative = false,
  className,
}: {
  id: OrgId;
  size?: keyof typeof HEIGHTS;
  decorative?: boolean;
  className?: string;
}) {
  const m = ORG_LOGOS[id];
  const h = Math.round(HEIGHTS[size] * (m.scale ?? 1));
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={m.src}
      alt={decorative ? "" : `${m.name} logo`}
      aria-hidden={decorative || undefined}
      width={Math.round((m.width * h) / m.height)}
      height={h}
      data-org-logo={id}
      className={cn("w-auto shrink-0 object-contain grayscale contrast-[1.1]", m.boxed && "rounded-[3px] opacity-80", className)}
      style={{ height: h }}
    />
  );
}
