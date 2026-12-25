import Link from "next/link";
import { notFound } from "next/navigation";
import { Button, buttonVariants } from "@/components/ui/button";
import { ChevronDown } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { PageHeader } from "@/components/ui/layout";
import {
  DIFFICULTIES,
  OFFICIAL_BANK_URL,
  officialBankEnabled,
  officialCodes,
  officialCounts,
  type Difficulty,
} from "@/lib/sat/official";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Official SAT questions" };

const PAGE = 50;

export default async function OfficialPage({
  searchParams,
}: {
  searchParams: Promise<{ skill?: string; level?: string; page?: string }>;
}) {
  if (!officialBankEnabled()) notFound();
  await requireCurrentUser("/sat/official");
  const sp = await searchParams;
  const rows = officialCounts();
  const pickedRow = rows.find((r) => r.slug === sp.skill);
  const skill = pickedRow?.slug;
  const level = (DIFFICULTIES as string[]).includes(sp.level ?? "") ? (sp.level as Difficulty) : "EASY";
  const rawPage = Math.max(0, Number.parseInt(sp.page ?? "0", 10) || 0);
  const maxPage = pickedRow && pickedRow.counts[level] > 0 ? Math.floor((pickedRow.counts[level] - 1) / PAGE) : 0;
  const page = Math.min(rawPage, maxPage);
  const list = skill ? officialCodes(skill, level, PAGE, page * PAGE) : null;
  const lv = (d: string) => d[0] + d.slice(1).toLowerCase();
  const maximum = Math.max(1, ...rows.map((r) => r.total));
  const shades = ["bg-neutral-300", "bg-neutral-500", "bg-ink"];
  return (
    <div className="mx-auto max-w-[1040px] space-y-4 pb-12">
      <PageHeader title="Official questions" />
      <section
        className="relative isolate overflow-hidden rounded-[20px] bg-surface-2 p-4 sm:p-6"
        data-testid="official-note"
      >
        <AnswerSheet />
        <ol className="list-decimal space-y-1 pl-5 text-sm text-ink-2 marker:font-semibold marker:text-ink sm:w-2/3">
          <li>Pick a topic and difficulty.</li>
          <li>Match those filters on the official site.</li>
          <li>Find the question by its code.</li>
        </ol>
        <p className="mt-2 text-xs text-ink-2">Caliber lists codes only.</p>
        <Button asChild className="mt-4 px-4">
          <a href={OFFICIAL_BANK_URL} target="_blank" rel="noopener noreferrer">
            Open the official site
          </a>
        </Button>
      </section>
      <section aria-labelledby="topics" className="rounded-[20px] border border-line">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-4 sm:px-6">
          <h2 id="topics" className="text-lg font-semibold">
            Topics
          </h2>
          <div className="flex gap-3 text-xs text-ink-2">
            {DIFFICULTIES.map((d, i) => (
              <span key={d} className="inline-flex items-center gap-1.5">
                <span className={cn("size-2 rounded-full", shades[i])} />
                {lv(d)}
              </span>
            ))}
          </div>
        </div>
        <ul data-testid="official-topics">
          {rows.map((r) => (
            <li key={r.slug} className="border-t border-line">
              <details name="official-topic" open={skill === r.slug} className="group">
                <summary className="grid cursor-pointer list-none grid-cols-[1fr_auto_auto] items-center gap-x-3 gap-y-2 px-4 py-3 text-sm hover:bg-surface-2 sm:grid-cols-[minmax(0,1fr)_36%_4ch_auto] sm:gap-x-6 sm:px-6 sm:py-4 [&::-webkit-details-marker]:hidden">
                  <span className="font-medium">{r.name}</span>
                  <span
                    role="img"
                    aria-label={DIFFICULTIES.map((d) => `${lv(d)} ${r.counts[d]}`).join(", ")}
                    className="flex h-1.5 overflow-hidden rounded-full max-sm:order-last max-sm:col-span-full"
                  >
                    {DIFFICULTIES.map((d, i) => (
                      <span key={d} className={shades[i]} style={{ width: `${(100 * r.counts[d]) / maximum}%` }} />
                    ))}
                  </span>
                  <span className="text-right tabular-nums text-ink-2">
                    {r.total}
                    <span className="sr-only"> codes</span>
                  </span>
                  <ChevronDown
                    aria-hidden="true"
                    className="size-4 text-ink-2 group-open:rotate-180 motion-safe:transition-transform"
                  />
                </summary>
                <div className="grid grid-cols-3 gap-2 px-4 pb-4 sm:px-6">
                  {DIFFICULTIES.map((d) => {
                    const on = skill === r.slug && level === d;
                    return (
                      <Link
                        key={d}
                        prefetch={false}
                        scroll={false}
                        href={`/sat/official?skill=${r.slug}&level=${d}`}
                        aria-current={on ? "page" : undefined}
                        data-testid={`pick-${r.slug}-${d}`}
                        className={buttonVariants({
                          variant: on ? "default" : "secondary",
                          className:
                            "px-1 text-sm tabular-nums max-[420px]:flex-col max-[420px]:gap-0 max-[420px]:text-xs",
                        })}
                      >
                        {lv(d)} <span>{r.counts[d]}</span>
                      </Link>
                    );
                  })}
                </div>
                {skill === r.slug && list && (
                  <section aria-labelledby="codes" className="mx-4 mb-5 sm:mx-6" data-testid="official-codes">
                    <h3 id="codes" className="mb-3 scroll-mt-24 text-sm font-medium text-ink-2">
                      {r.name} · {lv(level)} · {list.total} codes
                    </h3>
                    <ul className="grid grid-cols-[repeat(auto-fill,minmax(104px,1fr))] gap-2 font-mono text-[13px]">
                      {list.codes.map((c) => (
                        <li key={c} className="select-all rounded-lg bg-surface-2 px-2 py-2 text-center">
                          {c}
                        </li>
                      ))}
                    </ul>
                    {maxPage > 0 && (
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-ink-2 tabular-nums">
                        <span>
                          {page * PAGE + 1}–{Math.min(list.total, (page + 1) * PAGE)} of {list.total}
                        </span>
                        <div className="flex gap-2">
                          {page > 0 && (
                            <Link
                              prefetch={false}
                              href={`/sat/official?skill=${skill}&level=${level}&page=${page - 1}#codes`}
                              className={buttonVariants({ variant: "ghost" })}
                            >
                              Previous
                            </Link>
                          )}
                          {page < maxPage && (
                            <Link
                              prefetch={false}
                              href={`/sat/official?skill=${skill}&level=${level}&page=${page + 1}#codes`}
                              className={buttonVariants({ variant: "secondary" })}
                            >
                              Next
                            </Link>
                          )}
                        </div>
                      </div>
                    )}
                  </section>
                )}
              </details>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function AnswerSheet() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute -right-1 bottom-0 -z-10 w-[30%] max-w-52 sm:right-[6%]"
      viewBox="0 0 200 160"
    >
      <defs>
        <linearGradient id="answer-paper" x2=".25" y2="1">
          <stop stopColor="white" />
          <stop offset="1" stopColor="#dce5f1" />
        </linearGradient>
        <linearGradient id="answer-tab" x2="1" y2="1">
          <stop stopColor="#ffb874" />
          <stop offset="1" stopColor="#ff630e" />
        </linearGradient>
      </defs>
      <g transform="rotate(9 100 120)">
        <rect x="49" y="27" width="126" height="167" rx="13" fill="#b4c9e2" />
        <rect x="44" y="20" width="126" height="167" rx="13" fill="#dfeafa" stroke="#b6c9e1" />
      </g>
      <g transform="rotate(-11 100 130)">
        <rect x="25" y="43" width="128" height="170" rx="13" fill="#1d293a" />
        <rect x="31" y="39" width="128" height="170" rx="13" fill="url(#answer-paper)" stroke="#c2ccda" />
        <path d="M50 59h54m-54 10h32" stroke="#38495f" strokeWidth="5" strokeLinecap="round" />
        <path d="M122 36h21v43l-10-8-11 8z" fill="url(#answer-tab)" />
        {[1, 3, 0, 2].map((selected, i) => (
          <g key={i} transform={`translate(52 ${93 + i * 21})`}>
            <path d="M0 0h12" stroke="#8191a6" strokeWidth="3" strokeLinecap="round" />
            {[0, 1, 2, 3].map((j) => (
              <circle
                key={j}
                cx={30 + j * 19}
                cy="0"
                r="5"
                stroke={selected === j ? "#d34a0a" : "#8999af"}
                strokeWidth="1.5"
                fill={selected === j ? "url(#answer-tab)" : "none"}
              />
            ))}
          </g>
        ))}
      </g>
    </svg>
  );
}
