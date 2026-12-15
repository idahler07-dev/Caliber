import { CaliberLogo } from "../../components/logo";
import { cn } from "@/lib/utils";

const LINKS = [
  ["kit", "Kit"],
  ["sign-in", "Sign-in"],
  ["onboarding", "Onboarding"],
  ["home", "Home"],
  ["college", "College"],
] as const;

/* Preview-only switcher between the component sheet and the Phase 0 screens. */
export function PreviewBar({ current }: { current: string }) {
  return (
    <div className="sticky top-0 z-40 border-b bg-white/92 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1080px] items-center gap-4 px-14 max-lg:px-10 max-md:px-3">
        <a href="#kit" className="shrink-0 max-sm:hidden" aria-label="Caliber kit">
          <CaliberLogo className="h-6" />
        </a>
        <nav aria-label="Preview pages" className="-mx-1 flex gap-1 overflow-x-auto px-1 [scrollbar-width:none] sm:ml-auto">
          {LINKS.map(([href, label]) => (
            <a
              key={href}
              href={`#${href}`}
              aria-current={current === href ? "page" : undefined}
              className={cn(
                "flex h-9 shrink-0 items-center rounded-full px-3.5 text-label font-semibold no-underline outline-2 outline-offset-2 outline-transparent transition-colors duration-150 focus-visible:outline-ring",
                current === href ? "bg-ink text-white" : "text-ink-2 hover:bg-soft hover:text-ink",
              )}
            >
              {label}
            </a>
          ))}
        </nav>
      </div>
    </div>
  );
}
