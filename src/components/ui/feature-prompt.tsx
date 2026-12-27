import Image from "next/image";
import Link from "next/link";
import { Button } from "./button";
import paper from "./editorial.module.css";

export function FeaturePrompt({ art, title, body, href, label }: {
  art: "essay" | "apply" | "saved" | "receipt";
  title: string;
  body: string;
  href: string;
  label: string;
}) {
  return (
    <section className={`${paper.feature} flex flex-col-reverse items-center gap-3 rounded-[20px] p-5 text-center ring-1 ring-line ring-inset sm:flex-row sm:justify-between sm:gap-6 sm:px-8 sm:py-6 sm:text-left`}>
      <div className="max-w-md">
        <h2 className="text-[22px] leading-tight font-semibold tracking-tight text-balance text-ink md:text-2xl">{title}</h2>
        <p className="mt-2 mb-5 text-[15px] leading-6 text-pretty text-ink-2">{body}</p>
        <Button asChild className="min-h-11"><Link href={href}>{label}</Link></Button>
      </div>
      <Image src={`/review-art/${art}.svg`} alt="" width={400} height={240} className="h-auto w-44 max-w-[270px] shrink-0 sm:w-[40%]" />
    </section>
  );
}
