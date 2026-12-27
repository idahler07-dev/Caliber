"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import type { AdmissionsRoadmap } from "@/lib/admissions/evaluation";
import { CalStage, useCalStage } from "@/components/ui/cal-stage";
import { RouteArt } from "./route-art";

import { cn } from "@/lib/utils";

export function GreetingCal({ day }: { day: string }) {
  const cal = useCalStage(68);
  useEffect(() => {
    try {
      if (localStorage.getItem("cal-home-day") === day) return;
      localStorage.setItem("cal-home-day", day);
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
        void cal.play("wiggle");
    } catch {
      /* Storage is optional. */
    }
  }, [cal, day]);
  return (
    <Link href="/cal" aria-label="Ask Cal" className="shrink-0 rounded-full">
      <CalStage stage={cal} title="Cal" place="home" />
    </Link>
  );
}

export function HomeHero({
  day,
  roadmap,
  needsGpa,
}: {
  day: string;
  roadmap: AdmissionsRoadmap;
  needsGpa: boolean;
}) {
  const sheet = useRef<HTMLDialogElement>(null);
  const next = roadmap.next;
  const gpa = next?.id === "profile" && needsGpa;
  const title = gpa ? "Add your GPA" : (next?.title ?? "You’re set for today");
  const info = gpa
    ? "Your GPA helps estimate your college fit."
    : (next?.line ?? "Keep your SAT practice going with a short session.");
  const action = gpa
    ? "Add GPA"
    : next
      ? ({
          profile: "Edit profile",
          testing: "Plan tests",
          activities: "Add activities",
          list: "Explore colleges",
          rounds: "Pick rounds",
          applications: "Get started",
        }[next.id] ?? "Continue")
      : "Set up practice";
  const primary =
    "inline-flex min-h-11 items-center rounded-full bg-brand-deep hover:bg-action px-5 text-sm font-semibold text-on-action no-underline";
  return (
    <section
      aria-label="Today"
      className="@container relative isolate flex flex-col justify-center overflow-hidden rounded-[20px] border border-line-subtle bg-linear-to-br from-white via-white to-[#fff0db]"
    >
      <div className="absolute right-0 bottom-0 -z-10 aspect-[500/220] w-full max-w-[360px] @min-[520px]:w-[49%]">
        <RouteArt />
        <div className="absolute bottom-[14%] left-[40%] -translate-x-1/2 origin-bottom scale-90 @min-[600px]:scale-100">
          <GreetingCal day={day} />
        </div>
      </div>
      <div className="mb-[min(46cqw,166px)] p-5 pb-0 @min-[520px]:mb-0 @min-[520px]:w-[57%] @min-[520px]:p-6 @min-[520px]:pr-0">
        <p className="text-sm font-medium text-ink-muted">Next step</p>
        <h2 className="mt-1 text-[27px] @min-[580px]:text-[30px] leading-tight font-semibold tracking-tight">
          {title}
        </h2>
        <p className="mt-2 max-w-[40ch] text-[15px] leading-5 text-ink-2">
          {info}
        </p>
        <div className="my-3 flex flex-wrap items-center gap-x-5">
          <Link className={primary} href={next?.href ?? "/sat/practice"}>
            {action}
          </Link>
          <button
            type="button"
            className="min-h-11 text-sm font-medium hover:underline"
            onClick={() => sheet.current?.showModal()}
          >
            All steps
          </button>
        </div>
        <div className="flex items-center gap-3 text-[13px] text-ink-2">
          <div className="flex max-w-[210px] flex-1 gap-1" aria-hidden="true">
            {roadmap.stages.map((s) => (
              <span
                key={s.id}
                className={cn(
                  "h-1.5 flex-1 rounded-full",
                  s.done ? "bg-brand" : "bg-line",
                )}
              />
            ))}
          </div>
          {roadmap.doneCount} of {roadmap.stages.length} done
        </div>
      </div>
      <dialog
        ref={sheet}
        aria-label="Admissions roadmap"
        className="fixed m-auto max-h-[90dvh] overscroll-contain w-[min(94vw,460px)] overflow-auto rounded-[24px] bg-surface p-5 text-ink backdrop:bg-black/30 backdrop:backdrop-blur-sm"
      >
        <div className="sticky -top-5 z-10 -mt-5 flex items-center justify-between bg-surface pt-3 pb-1">
          <h2 className="text-xl font-semibold">All steps</h2>
          <button
            className="min-h-11 px-2"
            onClick={() => sheet.current?.close()}
          >
            Close
          </button>
        </div>
        <p className="text-sm text-ink-muted">
          {roadmap.doneCount} of {roadmap.stages.length} stages done
        </p>
        <ol className="mt-3 divide-y divide-line-subtle">
          {roadmap.stages.map((s) => (
            <li key={s.id} className="py-3">
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-medium">{s.title}</p>
                <span
                  className={cn(
                    "shrink-0 text-[13px] font-medium",
                    s.done
                      ? "text-ok-ink"
                      : next?.id === s.id
                        ? "text-brand-deep"
                        : "text-ink-muted",
                  )}
                >
                  {s.done ? "Done" : next?.id === s.id ? "Current" : "Later"}
                </span>
              </div>
              {!s.done && (
                <p className="mt-1 text-sm text-ink-muted">{s.line}</p>
              )}
              {next?.id === s.id && (
                <Link href={s.href} className={cn(primary, "mt-2")}>
                  {action}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </dialog>
    </section>
  );
}
