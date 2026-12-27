import Image from "next/image";
import type { ReactNode } from "react";

export function SessionPanel({ title, art, description, children }: {
  title: string;
  art: "layers" | "test" | "marked";
  description: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="grid overflow-hidden rounded-[20px] border border-line bg-surface lg:grid-cols-[2fr_3fr]">
      <div className="flex items-center justify-between gap-2 border-line bg-paper p-4 max-lg:border-b sm:p-6 lg:flex-col lg:items-start lg:border-r lg:p-7">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-balance text-ink">{title}</h2>
          <div aria-live="polite" className="mt-2 max-w-[44ch] text-sm leading-5 text-ink-2">{description}</div>
        </div>
        <Image src={`/review-art/${art}.svg`} alt="" width={400} height={240} className="pointer-events-none h-auto w-[38%] max-w-48 shrink-0 scale-125 lg:my-auto lg:scale-100 lg:w-full lg:max-w-64 lg:self-center" />
      </div>
      <div className="min-w-0 p-4 sm:p-6 lg:p-7">{children}</div>
    </section>
  );
}
