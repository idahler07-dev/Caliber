import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Underlined } from "./motion";
import { LivePreview } from "./preview";

export function Hero({ total }: { total: string }) {
  return (
    <section
      aria-labelledby="landing-title"
      className="px-4 pt-12 text-center md:px-10 md:pt-20"
    >
      <h1
        id="landing-title"
        className="mx-auto text-l-display-sm text-balance text-ink md:text-l-display"
      >
        Your <Underlined>US college</Underlined> plan.
      </h1>
      <p className="mx-auto mt-5 max-w-[38ch] text-l-lead-sm text-balance text-ink-muted md:max-w-none md:text-l-lead">
        Compare colleges, write your essays and prepare for the SAT.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3 md:mt-8 md:gap-4">
        <Button asChild size="lg" className="px-5 sm:px-8">
          <Link href="/sign-in?start=1">Start free</Link>
        </Button>
        <Link
          href="/colleges/explore"
          aria-label={total ? `Explore colleges — ${total} schools` : undefined}
          className="inline-flex h-12 items-center px-2 text-[15px] font-medium text-ink-2 underline-offset-4 hover:text-ink hover:underline"
        >
          Explore colleges
        </Link>
      </div>
      <LivePreview />
    </section>
  );
}

const colleges = [
  ["Stanford", "stanford-university"],
  ["Yale", "yale-university"],
  ["Duke", "duke-university"],
  ["Rice", "rice-university"],
  ["Brown", "brown-university"],
  ["Cornell", "cornell-university"],
];

export function LogoBand({ total }: { total: string }) {
  return (
    <section
      aria-label="Colleges in Caliber"
      className="mx-auto max-w-[1120px] px-5 pt-12 pb-6 text-center md:px-10 md:pt-16"
    >
      <p className="text-sm text-ink-muted md:text-base">
        {total ? `Explore ${total} US colleges` : "Explore US colleges"}
      </p>
      <ul className="mx-auto mt-6 grid max-w-[500px] grid-cols-2 gap-x-4 gap-y-5 min-[450px]:grid-cols-3 lg:flex lg:max-w-none lg:justify-between">
        {colleges.map(([name, slug]) => (
          <li
            key={slug}
            className="flex items-center justify-center gap-2 font-passage text-lg text-ink-2 md:text-xl"
          >
            <span className="flex h-6 items-center md:h-7">
              {/* eslint-disable-next-line @next/next/no-img-element -- preserve seal aspect ratios */}
              <img
                alt={name + " logo"}
                src={`/college-logos/${slug}.png`}
                className="h-full w-auto"
                draggable={false}
              />
            </span>
            {name}
          </li>
        ))}
      </ul>
    </section>
  );
}
