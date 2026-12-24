import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { BankPanel, BankSkillList } from "@/components/sat/bank-panel";
import { LayersArt } from "@/components/sat/bank-art";
import { PageHeader } from "@/components/ui/layout";
import { officialBankEnabled } from "@/lib/sat/official";
import { BANKS, type BankSlug } from "@/lib/sat/banks";
import { SECTION_LABEL } from "@/lib/sat/skills";
import { cn } from "@/lib/utils";
import {
  bankProgress,
  bankSummary,
  progress,
  reviewCounts,
} from "@/server/sat";
import { requireCurrentUser } from "@/server/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "SAT Question Bank" };

const card = "rounded-[16px] border border-line bg-surface";

export default async function SatBankPage() {
  const user = await requireCurrentUser("/sat/bank");
  const [summary, done, prog, review] = await Promise.all([
    bankSummary(),
    bankProgress(user.id),
    progress(user.id),
    reviewCounts(user.id),
  ]);
  const showCb = summary.cbEnabled && summary.cbTotal > 0;
  const banks: BankSlug[] = showCb ? ["caliber", "college-board"] : ["caliber"];

  return (
    <div className="mx-auto max-w-[940px] space-y-5">
      <PageHeader title="Question bank" />
      <div className={cn("grid gap-4", showCb && "lg:grid-cols-2")}>
        {banks.map((bank) => {
          const source = BANKS[bank].source;
          const total =
            source === "cb" ? summary.cbTotal : summary.caliberTotal;
          const solved = Object.values(done[source]).reduce(
            (sum, skill) => sum + skill.done,
            0,
          );
          return (
            <BankPanel
              key={bank}
              title={BANKS[bank].title}
              art={<LayersArt id={bank} />}
              href={"/sat/bank/" + bank}
              total={total}
              solved={solved}
            />
          );
        })}
      </div>

      <section aria-labelledby="bank-stats">
        <h2
          id="bank-stats"
          className="mb-3 text-lg font-semibold tracking-tight"
        >
          Your practice
        </h2>
        <dl
          className={cn(
            card,
            "grid grid-cols-2 overflow-hidden text-sm sm:grid-cols-4",
          )}
        >
          {[
            ["Answered", prog.total],
            ["Accuracy", prog.accuracy === null ? "—" : prog.accuracy + "%"],
            ["To review", review.due],
            ["Day streak", prog.streak],
          ].map(([label, value], i) => (
            <div
              key={label}
              className={cn(
                "relative border-line px-4 py-3",
                i % 2 === 1 && "border-l",
                i >= 2 && "border-t sm:border-t-0",
                i === 2 && "sm:border-l hover:bg-surface-2",
              )}
            >
              <dt className="text-ink-2">
                {i === 2 ? (
                  <Link
                    href="/sat/review"
                    className="text-ink-2 no-underline after:absolute after:inset-0"
                  >
                    {label}
                    <ChevronRight
                      aria-hidden="true"
                      className="ml-1 inline size-4"
                    />
                  </Link>
                ) : (
                  label
                )}
              </dt>
              <dd className="num text-xl font-medium">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {(["RW", "MATH"] as const).map((section) => (
            <BankSkillList
              key={section}
              title={SECTION_LABEL[section]}
              rows={summary.skills
                .filter((s) => s.section === section)
                .map((s) => {
                  const record = prog.bySkill.find((p) => p.slug === s.slug);
                  return {
                    name: s.name,
                    slug: s.slug,
                    href: `/sat/practice?skill=${s.slug}&count=5`,
                    count: s.cb + s.caliber,
                    solved:
                      (done.cb[s.slug]?.done ?? 0) +
                      (done.caliber[s.slug]?.done ?? 0),
                    accuracy: record?.recentAccuracy,
                    attempts: Math.min(record?.attempts ?? 0, 10),
                  };
                })}
            />
          ))}
        </div>
      </section>
      <div className="flex flex-wrap items-center justify-between gap-x-6 text-sm">
        <Link
          href="/sat/tests"
          className="flex min-h-11 flex-wrap items-center gap-x-2 text-ink no-underline hover:underline"
        >
          <span className="text-ink-2">Prefer a full test?</span>
          <span className="font-medium">
            Practice tests
            <ChevronRight aria-hidden="true" className="ml-1 inline size-4" />
          </span>
        </Link>
        {officialBankEnabled() && (
          <Link
            className="inline-flex min-h-11 items-center text-ink-2"
            href="/sat/official"
          >
            Official question codes
          </Link>
        )}
      </div>
    </div>
  );
}
