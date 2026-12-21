import { Cal } from "@/components/ui/cal";

/** Cal on a soft glow, as card art for the Caliber Bank. */
export function CalArt() {
  return (
    <span className="relative grid h-full w-full place-items-center">
      <span className="absolute size-44 rounded-full bg-[radial-gradient(circle,rgba(234,88,12,.35)_0%,rgba(234,88,12,0)_70%)]" />
      <span className="absolute bottom-[18%] h-3 w-20 rounded-[50%] bg-black/40 blur-[3px]" />
      <span className="relative -translate-y-2">
        <Cal size={96} shadow={false} alive={false} mood="calm" />
      </span>
    </span>
  );
}
