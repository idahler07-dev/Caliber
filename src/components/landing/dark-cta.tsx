import { cn } from "@/lib/utils";

/*
 * The closing dark card (round 6 audit): ink, with a soft terracotta glow from
 * the top and a 1px inner ring, so it reads as a crafted object rather than a
 * flat rectangle.
 */
export function DarkCta({ title, line, children, className }: { title: string; line: string; children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "relative mx-auto overflow-hidden rounded-[32px] bg-ink px-6 py-14 text-center shadow-[inset_0_0_0_1px_rgba(255,255,255,.08),0_24px_48px_-20px_rgba(22,21,19,.4)] sm:py-20",
        className,
      )}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_50%_0%,rgba(217,88,38,.18),transparent)]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
      <div className="relative mx-auto max-w-2xl">
        <h2 className="font-display text-[32px] leading-[1.1] font-semibold tracking-[-0.025em] text-balance text-white sm:text-[52px]">{title}</h2>
        <p className="mt-4 text-lead text-white/65">{line}</p>
        <div className="mt-8 flex justify-center">{children}</div>
      </div>
    </div>
  );
}
