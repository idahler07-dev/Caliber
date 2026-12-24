"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { MotionConfig } from "motion/react";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/controls";
import { SECTION_LABEL, type Section } from "@/lib/sat/skills";
import { isFullTest, rememberFullTest } from "./test-mode";
import { Stopwatch } from "./stopwatch";

type OpenSection = { id: string; section: Section; module: number; answered: number; total: number };
type Format = "exam" | "full" | "short";
const subscribe = () => () => {};
const track =
  "flex h-auto w-full bg-line p-1 md:h-auto [&>button]:min-h-11 [&>button]:px-1 [&>button]:text-ink-2 [&>button]:whitespace-normal [&>button]:leading-tight";

export function TestStart({ open, breakId, locked }: { open: OpenSection | null; breakId: string | null; locked: boolean }) {
  const router = useRouter();
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const [format, setFormat] = useState<Format>("exam");
  const [section, setSection] = useState<Section>("RW");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const resumeId = open?.id ?? breakId;
  const exam = ready && resumeId && isFullTest(resumeId);
  const resume = open || (exam && breakId);
  const limit = locked || error === "plan";

  async function start() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/sat/tests", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(format === "exam" ? { section: "RW", length: "full" } : { section, length: format }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok || !data?.id) {
        setError(
          response.status === 402
            ? "plan"
            : data?.error === "not_enough_questions"
              ? "This section needs more questions. Try another section."
              : "The test didn’t start. Try again.",
        );
        setBusy(false);
        return;
      }
      const fullTest = data.resumed ? isFullTest(data.id) : format === "exam";
      if (fullTest) rememberFullTest(data.id);
      router.push(`/sat/tests/${data.id}${fullTest ? "?exam=1" : ""}`);
    } catch {
      setError("The test didn’t start. Check your connection and try again.");
      setBusy(false);
    }
  }

  const title = open
    ? `${SECTION_LABEL[open.section]}, module ${open.module}`
    : resume
      ? "Ready for Math?"
      : limit
        ? "You’ve used your free test"
        : format === "exam"
          ? "Full practice test"
          : format === "short"
            ? "Quick practice"
            : "One section";
  const line = open
    ? `${open.answered} of ${open.total} answered`
    : resume
      ? "Continue after the Reading and Writing section."
      : limit
        ? "Keep practicing by skill or see plans for more tests."
        : format === "exam"
          ? "2 hours 14 minutes, plus a 10-minute break"
          : format === "short"
            ? "8 questions, 20 minutes"
            : section === "RW"
              ? "2 modules, 64 minutes"
              : "2 modules, 70 minutes";

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label={resume ? "Test in progress" : "Practice test setup"}
        className="relative isolate overflow-hidden rounded-[20px] bg-surface-2 p-5 sm:p-7"
      >
        <Stopwatch />
        <div className="min-h-24 w-[66%] pb-4 sm:min-h-28" aria-live="polite">
          <h2 className="text-xl font-semibold leading-tight tracking-tight text-balance sm:text-2xl">{title}</h2>
          <p className="mt-2 text-sm text-ink-2" data-testid={!resume && limit ? "test-locked" : undefined}>
            {line}
          </p>
        </div>
        {resume && !ready ? (
          <Button disabled size="lg" className="max-sm:w-full">
            Resume
          </Button>
        ) : resume ? (
          <Button asChild size="lg" className="max-sm:w-full">
            <Link href={`/sat/tests/${resumeId}${exam ? "?exam=1" : ""}`}>Resume</Link>
          </Button>
        ) : limit ? (
          <div className="flex gap-2 max-sm:flex-col">
            <Button asChild size="lg">
              <Link href="/settings/plan">See plans</Link>
            </Button>
            <Button asChild variant="ghost" size="lg">
              <Link href="/sat/practice">Practice questions instead</Link>
            </Button>
          </div>
        ) : (
          <fieldset disabled={!ready || busy} className="min-w-0 space-y-3">
            <Segmented<Format>
              label="Test format"
              value={format}
              onChange={setFormat}
              className={track + " [&>button:nth-child(2)]:flex-[1.35]"}
              options={[
                { value: "exam", label: "Full test" },
                { value: "full", label: "One section" },
                { value: "short", label: "Quick" },
              ]}
            />
            {format !== "exam" && (
              <Segmented<Section>
                label="Section"
                value={section}
                onChange={setSection}
                className={track + " [&>button:first-child]:flex-[1.9]"}
                options={[
                  { value: "RW", label: "Reading and Writing" },
                  { value: "MATH", label: "Math" },
                ]}
              />
            )}
            <Button onClick={start} disabled={!ready || busy} aria-busy={busy} size="lg" className="mt-2 transition-transform! disabled:bg-ink-2 disabled:text-on-action max-sm:w-full">
              Start test
            </Button>
            {error && (
              <p role="alert" className="text-sm text-bad-ink">
                {error}
              </p>
            )}
          </fieldset>
        )}
      </section>
    </MotionConfig>
  );
}
