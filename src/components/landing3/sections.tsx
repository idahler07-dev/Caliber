"use client";
import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Cal } from "@/components/ui/cal";
import { CaliberLogo } from "@/components/ui/logo";
import { CollegeLogo } from "@/components/ui/data";
import { Check } from "@/components/ui/icons";
import { FREE_TOOLS } from "@/lib/free-tools";
import { checkoutConfig } from "@/lib/checkout";
import { cn } from "@/lib/utils";
import { EASE, Reveal, SectionHead, useReducedMotion } from "./motion";
import styles from "./stories.module.css";

const WRAP = "mx-auto w-full max-w-[1240px] px-5 md:px-10";
const SECTION = "py-12 md:py-20";
const TITLE = "text-l-h2-sm text-balance md:text-l-h2";
const COPY =
  "mt-4 max-w-[38ch] text-l-lead-sm text-pretty text-ink-2 md:text-l-lead";

type School = {
  name: string;
  slug: string;
  city: string | null;
  state: string | null;
  sat25: number | null;
  sat75: number | null;
};
const stories = [
  [
    "Colleges",
    "Build a list that fits you.",
    "Compare schools by location, SAT range and what you could pay after aid.",
    "Explore colleges",
    "/colleges/explore",
  ],
  [
    "Essays",
    "Make your story specific.",
    "See which sentences need work and get questions that help you revise in your own words.",
    "Try the essay grader",
    "/tools/essay-grader",
  ],
  [
    "SAT",
    "Find what to practice next.",
    "Start with a score range, then work on the skills that need the most attention.",
    "Check your score",
    "/free-sat-test",
  ],
] as const;

function ListScreen({ schools }: { schools: School[] }) {
  return (
    <div>
      <h3 className="text-2xl font-semibold tracking-tight">
        Compare colleges
      </h3>
      <div className="mt-6 flex justify-between text-sm text-ink-muted">
        <span>College</span>
        <span>SAT range</span>
      </div>
      {schools.length ? (
        schools.map((s) => (
          <Link
            key={s.slug}
            href={`/colleges/${s.slug}`}
            className="mt-3 flex items-center gap-3 border-t border-line-subtle pt-3 no-underline hover:underline md:mt-5 md:pt-5"
          >
            <CollegeLogo name={s.name} slug={s.slug} size={36} />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium md:text-base">
                {s.name}
              </span>
              <span className="text-sm text-ink-muted">
                {[s.city, s.state].filter(Boolean).join(", ")}
              </span>
            </span>
            <span className="num text-sm">
              {s.sat25 && s.sat75 ? s.sat25 + "–" + s.sat75 : "—"}
            </span>
          </Link>
        ))
      ) : (
        <Link href="/colleges/explore" className="mt-8 block">
          Find colleges to compare
        </Link>
      )}
    </div>
  );
}
function EssayScreen() {
  const [revised, setRevised] = React.useState(false);
  return (
    <div>
      <h3 className="text-2xl font-semibold tracking-tight">
        Personal statement
      </h3>
      <p className="mt-5 font-passage text-lg leading-relaxed">
        At six each morning, I unlocked my grandmother’s bakery.{" "}
        <mark className="bg-brand-tint text-ink">
          {revised
            ? "I kept the dough warm on the bus, balancing the bowl on my knees."
            : "It taught me to be responsible."}
        </mark>
      </p>
      <div className="mt-6 flex gap-3 border-t border-line-subtle pt-5">
        <Cal size={32} alive={false} />
        <div>
          <p className="text-sm leading-6">
            {revised
              ? "Now the reader can picture the moment. What happened when you got there?"
              : "What did you do each morning that shows this responsibility?"}
          </p>
          <button
            type="button"
            className="mt-2 min-h-11 text-sm font-semibold underline-offset-4 hover:underline"
            onClick={() => setRevised(!revised)}
          >
            {revised ? "Show first draft" : "See a revision"}
          </button>
        </div>
      </div>
    </div>
  );
}
function ReadingScreen() {
  const [answer, set] = React.useState<number | null>(null);
  return (
    <div>
      <h3 className="font-semibold">Reading and Writing</h3>
      <p className="mt-4 font-passage text-lg leading-relaxed">
        Researchers studied park size and bird diversity. Larger parks had more
        species, even after accounting for the age of the trees.
      </p>
      <p className="my-4 text-sm font-medium">
        Which finding does the text support?
      </p>
      {[
        "Tree age alone explains diversity.",
        "Larger parks supported more species.",
      ].map((v, i) => (
        <button
          key={v}
          aria-pressed={answer === i}
          onClick={() => set(i)}
          className={cn(
            "mb-2 flex min-h-12 w-full items-center gap-3 rounded-xl border px-3 py-2 text-left text-sm",
            answer === i ? "border-ink bg-surface-2" : "border-line",
          )}
        >
          <span>{i ? "B" : "A"}</span>
          {v}
        </button>
      ))}
      <p role="status" className="mt-3 text-sm font-medium">
        {answer === 1
          ? "Correct. The pattern held across tree ages."
          : answer === 0
            ? "Try again. Look at the second sentence."
            : ""}
      </p>
    </div>
  );
}
export function Product({ schools }: { schools: School[] }) {
  const [index, set] = React.useState(0);
  const [, title, line, action, href] = stories[index];
  return (
    <section
      id="how"
      aria-label="Product preview"
      className={cn(WRAP, SECTION, "scroll-mt-16")}
    >
      <div className="mb-5 inline-flex rounded-full border border-line-subtle bg-surface p-1">
        {stories.map(([name], i) => (
          <button
            type="button"
            key={name}
            onClick={() => set(i)}
            aria-pressed={i === index}
            aria-controls="product-screen"
            className={cn(
              "min-h-12 rounded-full px-4 text-sm font-medium transition-colors md:px-7 md:text-base",
              i === index
                ? "bg-action text-on-action"
                : "text-ink-2 hover:bg-surface-2",
            )}
          >
            {name}
          </button>
        ))}
      </div>
      <div
        id="product-screen"
        className="grid overflow-hidden rounded-[24px] bg-surface-2 md:min-h-[520px] md:grid-cols-[40%_60%] md:items-center"
      >
        <div className="p-6 sm:p-9 lg:p-12">
          <h2 className={TITLE}>{title}</h2>
          <p className={COPY}>{line}</p>
          <Button asChild shape="round" className="mt-6 min-h-11">
            <Link href={href}>{action}</Link>
          </Button>
        </div>
        <div
          key={index}
          className="mx-3 mb-3 rounded-[20px] bg-surface p-5 md:my-6 md:mr-8 md:p-8 lg:mr-12 lg:p-10"
        >
          {index === 0 ? (
            <ListScreen schools={schools} />
          ) : index === 1 ? (
            <EssayScreen />
          ) : (
            <ReadingScreen />
          )}
        </div>
      </div>
    </section>
  );
}

function Instrument({ graph }: { graph: boolean }) {
  return (
    <svg
      viewBox="0 0 320 180"
      aria-hidden="true"
      fill="none"
      className="w-full text-ink"
    >
      {graph ? (
        <g strokeLinecap="round">
          {Array.from({ length: 10 }, (_, i) => (
            <path
              key={i}
              d={`M${i * 32 + 16} 0v180 M0 ${i * 32 + 10}h320`}
              stroke="currentColor"
              opacity=".10"
            />
          ))}
          <path
            d="M0 106H320 M144 0V180"
            stroke="currentColor"
            opacity=".6"
            strokeWidth="3"
          />
          <path d="M28 164L302 23" stroke="currentColor" strokeWidth="5" />
          <path
            d="M48 7 Q151 297 267 4"
            stroke="var(--brand)"
            strokeWidth="8"
          />
          <circle
            cx="99"
            cy="128"
            r="8"
            stroke="white"
            strokeWidth="3"
            fill="var(--brand)"
          />
          <circle
            cx="244"
            cy="53"
            r="8"
            fill="currentColor"
            stroke="white"
            strokeWidth="3"
          />
        </g>
      ) : (
        <g>
          <circle
            cx="160"
            cy="158"
            r="152"
            stroke="var(--brand)"
            opacity=".22"
          />
          <path
            d="M26 158a134 134 0 0 1 268 0"
            stroke="currentColor"
            strokeWidth="19"
            pathLength="120"
            strokeDasharray="9.5 .5"
          />
          <path
            d="M26 158a134 134 0 0 1 268 0"
            stroke="var(--brand)"
            strokeWidth="19"
            pathLength="120"
            strokeDasharray="9.5 .5"
            strokeDashoffset="0"
            style={{ clipPath: "inset(0 50% 0 0)" }}
          />
          {Array.from({ length: 49 }, (_, i) => (
            <path
              key={i}
              d={i % 4 ? "M160 42v6" : "M160 42v15"}
              transform={`rotate(${i * 3.75 - 90} 160 158)`}
              stroke="currentColor"
              strokeWidth={i % 4 ? 1 : 3}
            />
          ))}
          <path d="M153 151L241 79L167 166Z" fill="var(--brand)" />
          <circle
            cx="160"
            cy="158"
            r="16"
            fill="currentColor"
            stroke="var(--line)"
            strokeWidth="4"
          />
          <circle cx="160" cy="158" r="5" fill="var(--brand)" />
        </g>
      )}
    </svg>
  );
}

const benefits = [
  [
    "Know your chances",
    "See how your grades and scores compare with recent admits.",
    "/colleges/explore",
    "dial",
  ],
  [
    "Know the cost",
    "Compare tuition, living costs and aid against your budget.",
    "/money",
    "aid",
  ],
  [
    "Never miss a date",
    "Keep application rounds and deadlines in your time zone.",
    "/deadlines",
    "dates",
  ],
  [
    "Practice like the real test",
    "Use the on-screen calculator during timed SAT practice.",
    "/sat-prep",
    "graph",
  ],
] as const;
export function Benefits() {
  return (
    <section aria-label="College planning tools" className={cn(WRAP, SECTION)}>
      <SectionHead title="From your shortlist to your test date." />
      <div className="mt-8 grid gap-4 md:grid-cols-5 md:gap-5">
        {benefits.map(([title, line, href, art], i) => (
          <Reveal
            key={title}
            delay={i * 0.06}
            className={i === 0 || i === 3 ? "md:col-span-3" : "md:col-span-2"}
          >
            <Link href={href} className={styles.benefit}>
              <div>
                <h3 className="text-2xl font-semibold tracking-tight">
                  {title}
                </h3>
                <p className="mt-2 max-w-[33ch] text-base text-ink-2">{line}</p>
              </div>
              <div className={styles.picture}>
                {art === "graph" || art === "dial" ? (
                  <Instrument graph={art === "graph"} />
                ) : (
                  <Image
                    alt=""
                    width={420}
                    height={210}
                    src={`/home-tools/${art}.svg`}
                    className="w-full"
                    unoptimized
                  />
                )}
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function Practice() {
  const [choice, setChoice] = React.useState<number | null>(null);
  return (
    <section className={cn(WRAP, SECTION)}>
      <SectionHead
        title="Try a question."
        line="Get a feel for the digital SAT before you start a full test."
      />
      <Reveal className="mx-auto mt-8 max-w-[1000px] overflow-hidden rounded-[20px] border border-line bg-surface">
        <header className="flex items-center justify-between gap-3 border-b border-dashed border-line bg-surface-2 px-5 py-4 text-sm font-medium md:px-8">
          <span>Reading and Writing</span>
          <span>Module 1</span>
        </header>
        <div className="grid divide-y divide-line-subtle md:grid-cols-2 md:divide-x md:divide-y-0">
          <p className="p-5 font-passage text-lg leading-relaxed md:p-9 md:text-xl">
            In 1923 a committee released a report on the city’s housing reforms.
            Although the press had praised the reforms, the report found that
            rents in the affected districts had changed very little over the
            decade.
          </p>
          <div className="p-5 md:p-8">
            <h3 className="mb-5 font-medium">
              Which choice best states the main finding of the report?
            </h3>
            {[
              "The reforms had little effect on rents.",
              "Rents rose sharply after the reforms.",
              "The press criticized the reforms.",
              "The committee proposed new reforms.",
            ].map((v, i) => (
              <button
                key={v}
                aria-pressed={choice === i}
                onClick={() => setChoice(i)}
                className={cn(
                  "mt-2 flex min-h-12 w-full items-center gap-3 rounded-xl border p-3 text-left text-sm",
                  choice === i
                    ? "border-ink bg-surface-2"
                    : "border-line hover:border-ink",
                )}
              >
                <span className="grid size-6 shrink-0 place-items-center rounded-full border border-current">
                  {"ABCD"[i]}
                </span>
                {v}
              </button>
            ))}
            <p role="status" className="mt-3 min-h-5 text-sm font-medium">
              {choice === null
                ? ""
                : choice === 0
                  ? "Correct. Rents barely changed."
                  : "Try again. Focus on what happened to rents."}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line-subtle px-5 py-4 md:px-8">
          <span className="text-sm text-ink-2">Question 1</span>
          <Button asChild shape="round">
            <Link href="/free-sat-test">Take the free SAT check</Link>
          </Button>
        </div>
      </Reveal>
    </section>
  );
}

const chat = [
  [
    "College costs",
    "What should I include besides tuition?",
    "Start with housing and meals. Add books, travel and health insurance, then subtract grants and scholarships. Compare the result with your yearly budget.",
  ],
  [
    "Essays",
    "How do I make my opening stronger?",
    "Start with a moment only you could describe. What could you see or hear? Show one choice you made before explaining why it mattered.",
  ],
  [
    "Deadlines",
    "Which deadline should I check first?",
    "Check the application round you chose for each college. Then check its financial aid deadline separately. It can come earlier.",
  ],
];
export function CalExample() {
  const [active, set] = React.useState(0);
  return (
    <section
      className={cn(
        WRAP,
        SECTION,
        "grid gap-8 md:grid-cols-[2fr_3fr] md:items-center lg:gap-20",
      )}
    >
      <div>
        <h2 className={TITLE}>Ask Cal.</h2>
        <p className={COPY}>
          Get help with a decision while your college list and deadlines are
          still in front of you.
        </p>
        <Button asChild shape="round" className="mt-6">
          <Link href="/cal">Talk to Cal</Link>
        </Button>
      </div>
      <Reveal className="rounded-[20px] border border-line-subtle bg-surface p-5 md:p-9">
        <div className="flex flex-wrap gap-2">
          {chat.map(([topic], i) => (
            <button
              key={topic}
              aria-pressed={active === i}
              onClick={() => set(i)}
              className={cn(
                "min-h-11 rounded-full px-4 text-sm font-medium",
                active === i ? "bg-action text-on-action" : "bg-surface-2",
              )}
            >
              {topic}
            </button>
          ))}
        </div>
        <div aria-live="polite">
          <p className="mt-8 ml-auto w-fit max-w-[90%] rounded-2xl rounded-br-sm bg-surface-2 px-4 py-3">
            {chat[active][1]}
          </p>
          <div className="mt-6 flex items-start gap-3">
            <div className="shrink-0">
              <Cal size={38} alive={false} />
            </div>
            <p className="leading-relaxed">{chat[active][2]}</p>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

const toolDrawings = {
  "sat-check": "test",
  essay: "lens",
  rounds: "deadlines",
  gpa: "calculator",
  english: "voices",
} as const;

export function Tools() {
  return (
    <section id="tools" className={cn(WRAP, SECTION)}>
      <SectionHead title="Five free tools." line="No account needed." />
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {FREE_TOOLS.map((t) => (
          <Link
            key={t.id}
            href={t.href}
            className="group flex flex-col justify-between gap-3 rounded-[20px] border border-line-subtle bg-linear-to-br from-surface via-surface to-[#fff1df] p-4 font-medium tracking-tight no-underline transition-colors last:col-span-2 hover:border-ink max-sm:last:flex-row-reverse max-sm:last:items-center sm:last:col-span-1"
          >
            <Image
              src={`/review-art/${toolDrawings[t.id]}.svg`}
              width={400}
              height={240}
              alt=""
              className="h-auto w-full max-w-44 self-center max-sm:group-last:w-[40%] motion-safe:transition-transform motion-safe:group-hover:-translate-y-1"
            />
            {t.label}
          </Link>
        ))}
      </div>
    </section>
  );
}

export function Pricing({
  limits,
  plusMessages,
}: {
  plusMessages: number;
  limits: {
    listColleges: number;
    satQuestionsPerDay: number;
    practiceTests: number;
    essayFeedbackPerMonth: number;
    calMessagesPerDay: number;
  };
}) {
  const plans = [
    {
      name: "Free",
      term: "$0",
      line: "Build your first list",
      features: [
        `Save up to ${limits.listColleges} colleges`,
        `${limits.satQuestionsPerDay} SAT questions a day`,
        `${limits.essayFeedbackPerMonth} essay review a month`,
      ],
      action: "Start free",
      href: "/sign-in?start=1",
    },
    {
      name: "Plus",
      term: "Monthly",
      line: "Work through your applications",
      features: [
        "Unlimited saved colleges",
        "Unlimited SAT practice",
        "More essay feedback and Cal messages",
      ],
      action: checkoutConfig("PLUS") ? "View Plus" : "Join the waitlist",
      href: "/sign-in?plan=plus",
    },
    {
      name: "Season Pass",
      term: "6 months",
      line: "Cover one application season",
      features: [
        "Everything in Plus",
        "One payment, no renewal",
        "Share a payment link with a parent",
      ],
      action: checkoutConfig("SEASON_PASS") ? "View pass" : "Join the waitlist",
      href: "/sign-in?plan=pass",
    },
  ];
  return (
    <section id="pricing" className={cn(WRAP, SECTION, "scroll-mt-16")}>
      <SectionHead title="Choose your plan." />
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {plans.map((plan, i) => (
          <Reveal
            key={plan.name}
            delay={i * 0.06}
            className={cn(
              "flex flex-col rounded-[20px] border bg-surface p-6 lg:p-8",
              i === 0 ? "border-ink" : "border-line-subtle",
            )}
          >
            <h3 className="text-xl font-medium">{plan.name}</h3>
            <p className="mt-1 text-sm text-ink-muted">{plan.line}</p>
            <p className="mt-5 text-3xl font-semibold tracking-tight">
              {plan.term}
            </p>
            <ul className="my-6 space-y-3">
              {plan.features.map((f) => (
                <li key={f} className="flex gap-2 text-sm text-ink-2">
                  <Check className="mt-0.5 size-4 shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <Button
              className="mt-auto min-h-11 w-full"
              variant={i === 0 ? "default" : "secondary"}
              shape="round"
              asChild
            >
              <Link href={plan.href}>{plan.action}</Link>
            </Button>
          </Reveal>
        ))}
      </div>
      <details className="mx-auto mt-6 max-w-[760px]">
        <summary className="min-h-11 cursor-pointer py-3 text-center font-medium">
          Compare Free and Plus
        </summary>
        <table className="w-full text-left text-sm">
          <thead>
            <tr>
              <th className="w-1/2 p-3">Free</th>
              <th className="p-3">Plus</th>
            </tr>
          </thead>
          <tbody>
            {[
              [`${limits.listColleges} saved colleges`, "Unlimited colleges"],
              [
                `${limits.satQuestionsPerDay} SAT questions daily`,
                "Unlimited questions",
              ],
              [`${limits.practiceTests} practice test`, "All practice tests"],
              [
                `${limits.calMessagesPerDay} Cal messages daily`,
                `${plusMessages} Cal messages daily`,
              ],
            ].map(([a, b]) => (
              <tr key={a} className="border-t border-line">
                <td className="p-3">{a}</td>
                <td className="p-3">{b}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}
const FAQ = [
  [
    "Is Caliber only for the SAT?",
    "No. It covers your list, deadlines, essays and costs too.",
  ],
  [
    "Do I need an SAT score?",
    "Many colleges are test-optional. Each college page shows its policy.",
  ],
  [
    "How is my fit worked out?",
    "Your grades, scores and budget against each college's recent admits.",
  ],
  ["Can my parents see my plan?", "Yes. Invite them with a read-only link."],
  [
    "Do grades from my country work?",
    "Most grading systems are covered. You can also enter a US GPA.",
  ],
];
export function Questions() {
  const reduced = useReducedMotion();
  const [open, setOpen] = React.useState<number | null>(0);
  return (
    <section className="py-12 md:py-20">
      <div className={cn(WRAP, "max-w-[860px]")}>
        <SectionHead title="Questions" />
        <div className="mt-6 md:mt-10">
          {FAQ.map(([q, a], k) => {
            const on = open === k;
            return (
              <div key={q} className="border-b border-line">
                <button
                  type="button"
                  aria-expanded={on}
                  aria-controls={on ? `faq-${k}` : undefined}
                  onClick={() => setOpen(on ? null : k)}
                  className="flex w-full items-center justify-between gap-6 py-5 text-left text-[18px] leading-7 font-medium text-ink md:py-6"
                >
                  {q}
                  <svg
                    viewBox="0 0 20 20"
                    className={cn(
                      "size-5 shrink-0 text-ink-muted transition-transform duration-200",
                      on && "rotate-45",
                    )}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M10 4v12M4 10h12" />
                  </svg>
                </button>
                <AnimatePresence initial={false}>
                  {on ? (
                    <motion.div
                      id={`faq-${k}`}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: reduced ? 0 : 0.3, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <p className="pb-6 text-[16px] leading-6 text-ink-muted">
                        {a}
                      </p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className={cn(WRAP, "py-12 md:py-20")}>
      <Reveal className="relative isolate flex min-h-64 items-center overflow-hidden rounded-[24px] bg-night p-7 text-on-night md:min-h-80 md:px-16">
        <div>
          <h2 className={TITLE}>Start your plan</h2>
          <Link
            className="mt-6 inline-flex min-h-12 items-center rounded-full bg-surface px-6 font-medium text-ink no-underline"
            href="/sign-in?start=1"
          >
            Start free
          </Link>
        </div>
        <svg
          aria-hidden="true"
          viewBox="0 0 320 320"
          className="absolute -right-5 -bottom-2 -z-10 w-[42%] max-w-80 md:right-[6%]"
        >
          <circle
            cx="150"
            cy="225"
            r="158"
            fill="none"
            stroke="currentColor"
            opacity=".1"
          />
          <circle
            cx="150"
            cy="225"
            r="119"
            fill="none"
            stroke="currentColor"
            opacity=".1"
          />
          <path
            d="M58 320L97 48"
            stroke="currentColor"
            strokeWidth="18"
            strokeLinecap="round"
          />
          <path
            d="M109 62C167 24 207 116 301 70L250 133L279 197C195 236 159 151 91 190Z"
            fill="var(--brand)"
          />
          <path
            d="M184 74Q208 90 190 137"
            fill="none"
            stroke="currentColor"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </svg>
      </Reveal>
    </section>
  );
}
export function LandingFooter({
  note = "© 2026 Caliber. Not affiliated with College Board or any college.",
  inner,
  compactMobile = false,
}: { note?: React.ReactNode; inner?: string; compactMobile?: boolean } = {}) {
  const cols: [string, [string, string][]][] = [
    [
      "Product",
      [
        ["Colleges", "/colleges/explore"],
        ["SAT", "/sat-prep"],
        ["Essays", "/tools/essay-grader"],
        ["Pricing", "/#pricing"],
      ],
    ],
    [
      "Free tools",
      FREE_TOOLS.map((t) => [t.label, t.href] as [string, string]),
    ],
    [
      "Company",
      [
        ["Contact", "mailto:hello@caliberadmissions.com"],
        ["Terms", "/terms"],
        ["Privacy", "/privacy"],
      ],
    ],
  ];
  return (
    <footer className={cn("border-t border-line pt-14 pb-10 md:pt-16", compactMobile && "max-md:py-8")}>
      <div className={inner ? cn("mx-auto w-full", inner) : WRAP}>
        <div className={cn("flex flex-col gap-10 lg:flex-row lg:justify-between", compactMobile && "max-md:gap-6")}>
          <div>
            <CaliberLogo size={26} />
            <p className="mt-3 max-w-[320px] text-[15px] text-balance text-ink-muted">
              Your path to a US college, in one place.
            </p>
          </div>
          <div className={cn("grid grid-cols-2 gap-10 md:grid-cols-3 md:gap-16", compactMobile && "max-md:gap-x-3 max-md:gap-y-5")}>
            {cols.map(([title, links]) => (
              <div key={title} className={compactMobile && title === "Company" ? "max-md:col-span-2" : undefined}>
                <p className="text-[14px] text-ink-muted">{title}</p>
                <ul className={cn(
                  "mt-3",
                  compactMobile && "max-md:mt-1",
                  compactMobile && title === "Company" && "max-md:flex max-md:flex-wrap max-md:gap-x-6",
                )}>
                  {links.map(([l, h]) => (
                    <li key={l}>
                      <Link
                        href={h}
                        className="inline-flex min-h-11 items-center text-sm text-ink md:min-h-8 transition-colors hover:text-ink-2"
                      >
                        {l}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <p className={cn("mt-14 border-t border-line-subtle pt-6 text-[13px] leading-5 text-pretty text-ink-muted", compactMobile && "max-md:mt-6 max-md:pt-4")}>
          {note}
        </p>
      </div>
    </footer>
  );
}
