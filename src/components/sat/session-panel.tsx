import Image from "next/image";
import type { ReactNode } from "react";

export function SessionPanel({ title, art, description, children }: {
  title: string;
  art: "goal" | "test" | "marked";
  description: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="grid overflow-hidden rounded-[20px] border border-line bg-surface lg:grid-cols-[2fr_3fr]">
      <div className="flex items-center justify-between gap-2 border-line bg-paper py-4 pl-4 max-lg:border-b sm:pl-6 lg:flex-col lg:items-start lg:border-r lg:py-7 lg:pl-7">
        <div className="lg:pr-7">
          <h2 className="text-xl font-semibold tracking-tight text-balance text-ink">{title}</h2>
          <div aria-live="polite" className="mt-2 max-w-[44ch] text-sm leading-5 text-ink-2">{description}</div>
        </div>
        <Image src={`/review-art/${art}.svg`} alt="" width={400} height={240} className="h-auto w-[34%] max-w-48 lg:w-full lg:max-w-80 lg:self-end" />
      </div>
      <div className="min-w-0 p-4 sm:p-6 lg:p-7">{children}</div>
    </section>
  );
}
