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
    <section className={`${paper.feature} grid grid-cols-[1fr_auto] items-center gap-x-3 rounded-2xl p-5 ring-1 ring-line ring-inset sm:gap-x-6 sm:px-8 sm:py-6`}>
      <div className="contents sm:block sm:max-w-md">
        <h2 className="text-[22px] leading-tight font-semibold tracking-tight text-balance text-ink md:text-2xl">{title}</h2>
        <p className="col-span-2 mt-2 mb-4 text-[15px] leading-6 text-pretty text-ink-2">{body}</p>
        <Button asChild className="col-span-2 min-h-11 justify-self-start"><Link href={href}>{label}</Link></Button>
      </div>
      <Image src={`/review-art/${art}.svg`} alt="" width={400} height={240} className="col-start-2 row-start-1 h-auto w-20 sm:w-[clamp(112px,17vw,208px)]" />
    </section>
  );
}
