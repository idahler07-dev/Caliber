import Link from "next/link";
import { ToolIcon, type CaliberIconName } from "@/components/icons/CaliberIcons";
import { CollegeRibbon } from "@/components/landing/college-ribbon";
import { HeroStagger, StaggerItem, StaggerList, WordReveal } from "@/components/landing/motion-bits";
import { ShowcaseStage } from "@/components/landing/ShowcaseStage";
import { Reveal } from "@/components/landing/reveal";
import { PublicFooter } from "@/components/public-footer";
import { PublicHeader } from "@/components/public-header";
import { Button } from "@/components/ui/button";
import { DIAGNOSTIC_LABEL } from "@/lib/sat/diagnostic";
import { en } from "@/messages/en";
import { countColleges } from "@/server/college-scope";

/*
 * Landing page (overhaul pass 3, Dec 19). One promise, the interactive ShowcaseStage, the
 * grayscale college strip, a 2×2 capability bento, the 9-tile tool directory and one closing
 * card. Max width 1120px. Orange only on the logo, icon accents, the demo ripple and hover.
 */
export const revalidate = 3600;

async function collegeTotal(): Promise<string> {
  try {
    const n = await countColleges();
    return n >= 1000 ? `${(Math.floor(n / 100) * 100).toLocaleString("en-US")}+` : String(n);
  } catch {
    return "3,800+";
  }
}

/* Light arrow for editorial links: grey at rest, orange and 2px right on hover. */
function ThinArrow() {
  return (
    <svg className="size-3.5 shrink-0 text-ink-muted transition-[transform,color] duration-200 group-hover:translate-x-0.5 group-hover:text-accent-brand" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M3.5 8h9m0 0L8.75 4.25M12.5 8l-3.75 3.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const BENTO: { icon: CaliberIconName; title: string; line: string; href: string; cta: string; visual: React.ReactNode }[] = [
  {
    icon: "activities",
    title: "Applications",
    line: "Every college's forms, essays and rounds on one checklist.",
    href: "/sign-in",
    cta: "Build your list",
    visual: (
      <ul className="flex flex-col gap-1.5">
        {[
          ["Common App main form", true],
          ["Why Brown essay", true],
          ["CSS Profile", false],
          ["Counselor recommendation", false],
        ].map(([t, done]) => (
          <li key={t as string} className="flex items-center gap-2 text-[13px]">
            <span className={done ? "grid size-4 place-items-center rounded-[4px] bg-ink text-[10px] text-white" : "size-4 rounded-[4px] border border-line-strong"}>{done ? "✓" : ""}</span>
            <span className={done ? "text-ink-muted line-through" : "text-ink"}>{t as string}</span>
          </li>
        ))}
      </ul>
    ),
  },
  {
    icon: "sat-check",
    title: "Practice tests",
    line: "2 adaptive modules per section + 10-min break.",
    href: "/sat-prep",
    cta: "See SAT® prep",
    visual: (
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-[12px] text-ink-2">
          <span>Reading and Writing · Module 2</span>
          <span className="num font-semibold text-ink">18:42</span>
        </div>
        <div className="grid grid-cols-9 gap-1">
          {Array.from({ length: 27 }, (_, i) => (
            <span key={i} className={i < 15 ? "h-2 rounded-full bg-ink" : i === 15 ? "h-2 rounded-full bg-accent-brand" : "h-2 rounded-full bg-line"} />
          ))}
        </div>
      </div>
    ),
  },
  {
    icon: "review",
    title: "Spaced review",
    line: "Missed questions come back until they stick.",
    href: "/sat-prep",
    cta: "How review works",
    visual: (
      <div className="flex items-center">
        {[1, 3, 7, 21].map((d, i) => (
          <div key={d} className="flex flex-1 items-center last:flex-none">
            <span className={i === 1 ? "num grid size-8 place-items-center rounded-full bg-ink text-[12px] font-semibold text-white ring-2 ring-accent-brand ring-offset-2" : "num grid size-8 place-items-center rounded-full border border-line-strong text-[12px] font-medium text-ink"}>{d}</span>
            {i < 3 ? <span className="h-px flex-1 bg-line-strong" /> : null}
          </div>
        ))}
      </div>
    ),
  },
  {
    icon: "recommendations",
    title: "Parent access",
    line: "A read-only progress link. Never essays or budget.",
    href: "/sign-in",
    cta: "Share progress",
    visual: (
      <div className="flex flex-col gap-2 text-[13px]">
        {[
          ["Colleges on the list", "8"],
          ["Applications started", "3 of 8"],
          ["Next deadline", "Nov 1"],
        ].map(([k, v]) => (
          <div key={k} className="flex justify-between border-b border-line pb-1.5 last:border-0">
            <span className="text-ink-2">{k}</span>
            <span className="num font-medium text-ink">{v}</span>
          </div>
        ))}
      </div>
    ),
  },
];

const DIRECTORY: { icon: CaliberIconName; title: string; href: string; account?: boolean }[] = [
  { icon: "essay", title: "Essay grader", href: "/tools/essay-grader" },
  { icon: "gpa", title: "GPA converter", href: "/tools/gpa-converter" },
  { icon: "sat-check", title: "SAT® check", href: "/free-sat-test" },
  { icon: "english", title: "English converter", href: "/tools/english-converter" },
  { icon: "rounds", title: "Round checker", href: "/tools/round-checker" },
  { icon: "aid", title: "Financial aid", href: "/colleges/explore" },
  { icon: "interviews", title: "Interviews", href: "/applications", account: true },
  { icon: "recommendations", title: "Recommendations", href: "/applications", account: true },
  { icon: "activities", title: "Activities", href: "/profile#activities", account: true },
];

export default async function LandingPage() {
  const total = await collegeTotal();
  return (
    <div className="min-h-screen overflow-x-clip bg-background text-ink">
      <PublicHeader />

      <main>
        {/* Hero: one promise, two buttons; the showcase peeks into the first phone screen */}
        <section className="relative">
          <div className="mx-auto max-w-[1120px] px-5 pt-12 pb-12 sm:px-6 sm:pt-20 lg:px-8 lg:pb-20">
            <HeroStagger className="mx-auto max-w-3xl text-center">
              <h1 className="font-display text-[36px] leading-[1.06] font-semibold tracking-[-0.03em] text-balance text-ink sm:text-[56px]">{en.brand.tagline}</h1>
              <p className="mx-auto mt-4 max-w-[40ch] text-[17px] leading-[26px] text-balance text-ink-2 sm:mt-5 sm:text-[19px] sm:leading-[29px]">{en.brand.subtitle}</p>
              <div className="mt-7 flex flex-col items-center justify-center gap-2.5 sm:flex-row sm:gap-3">
                <Button asChild size="lg" className="min-h-12 w-full px-5 sm:w-auto">
                  <Link href="/sign-in">Start free</Link>
                </Button>
                <Button asChild variant="secondary" size="lg" className="group min-h-12 w-full px-5 sm:w-auto">
                  <Link href="/colleges/explore">
                    Explore colleges
                    <ThinArrow />
                  </Link>
                </Button>
              </div>
            </HeroStagger>

            <Reveal className="mx-auto mt-10 max-w-[960px] sm:mt-14">
              <ShowcaseStage />
            </Reveal>
          </div>
        </section>

        <CollegeRibbon count={total} />

        {/* 2×2 capability bento: every card whole, nothing peeking or clipped */}
        <section aria-labelledby="bento-title">
          <div className="mx-auto max-w-[1120px] px-5 py-16 sm:px-6 sm:py-24 lg:px-8">
            <Reveal>
              <h2 id="bento-title" className="max-w-2xl font-display text-[28px] leading-[1.1] font-semibold tracking-[-0.025em] text-balance text-ink sm:text-[44px]">
                <WordReveal text="Your entire application, organized." />
              </h2>
            </Reveal>
            <StaggerList className="mt-10 grid gap-4 md:grid-cols-2">
              {BENTO.map((b) => (
                <StaggerItem key={b.title} className="group relative flex flex-col gap-5 rounded-[16px] border border-line bg-surface p-6 transition-colors hover:border-line-strong sm:p-7">
                  <div className="flex items-center gap-3">
                    <ToolIcon name={b.icon} size="sm" />
                    <h3 className="text-[17px] font-semibold tracking-[-0.015em] text-ink">{b.title}</h3>
                  </div>
                  <p className="-mt-2 text-sm text-ink-2">{b.line}</p>
                  <div className="rounded-[12px] bg-subtle p-4">{b.visual}</div>
                  <Link href={b.href} className="mt-auto inline-flex min-h-11 items-center gap-1.5 self-start text-sm font-medium text-ink after:absolute after:inset-0 after:content-['']">
                    {b.cta}
                    <ThinArrow />
                  </Link>
                </StaggerItem>
              ))}
            </StaggerList>
          </div>
        </section>

        {/* 9-tile directory: 3×3 on laptops, 2 columns on phones */}
        <section aria-labelledby="tools-title" className="border-t border-line bg-subtle">
          <div className="mx-auto max-w-[1120px] px-5 py-16 sm:px-6 sm:py-24 lg:px-8">
            <Reveal className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <h2 id="tools-title" className="font-display text-[28px] leading-[1.1] font-semibold tracking-[-0.025em] text-balance text-ink sm:text-[44px]">
                <WordReveal text="Tools for every part." />
              </h2>
              <p className="num text-sm text-ink-2">Free SAT® check · {DIAGNOSTIC_LABEL}</p>
            </Reveal>
            <StaggerList className="mt-10 grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-3">
              {DIRECTORY.map((t) => (
                <StaggerItem key={t.title}>
                  <Link
                    href={t.href}
                    className="group flex h-full items-center gap-3 rounded-[12px] border border-line bg-surface p-3 transition-colors hover:border-line-strong sm:gap-4 sm:p-4"
                  >
                    <ToolIcon name={t.icon} size="sm" />
                    <span className="min-w-0 flex-1 text-sm font-medium text-ink sm:text-[15px]">{t.title}</span>
                    {t.account ? <span className="text-[12px] text-ink-muted max-sm:hidden">Account</span> : null}
                    <span className="max-sm:hidden">
                      <ThinArrow />
                    </span>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerList>
          </div>
        </section>

        {/* Closing card */}
        <section className="px-5 py-16 sm:px-6 sm:py-24 lg:px-8">
          <Reveal className="mx-auto max-w-[1120px] rounded-[16px] bg-ink px-6 py-14 text-center sm:py-20">
            <h2 className="font-display text-[32px] leading-[1.1] font-semibold tracking-[-0.025em] text-balance text-white sm:text-[48px]">
              <WordReveal text="Build your college list today." />
            </h2>
            <p className="mt-3 text-[17px] text-white/70">No credit card required.</p>
            <Button asChild size="lg" variant="secondary" className="mt-8 min-h-12 px-5">
              <Link href="/sign-in">Start free</Link>
            </Button>
          </Reveal>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
