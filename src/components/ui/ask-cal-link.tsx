import Link from "next/link";
import { Cal } from "./cal";

export function AskCalLink() {
  return (
    <Link href="/cal" className="group inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-action pl-2 pr-4 text-[15px] font-semibold text-white no-underline transition-colors hover:bg-action-hover">
      <span aria-hidden="true" className="inline-flex motion-safe:transition-transform motion-safe:group-hover:-rotate-6 motion-safe:group-hover:scale-110">
        <Cal size={30} alive={false} shadow={false} />
      </span>
      Ask Cal
    </Link>
  );
}
