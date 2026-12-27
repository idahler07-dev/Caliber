"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import type { AdmissionsRoadmap } from "@/lib/admissions/evaluation";
import { CalStage, useCalStage } from "@/components/ui/cal-stage";
import art from "@/components/ui/task-art.module.css";
import { TaskArt } from "@/components/ui/task-art";
import { cn } from "@/lib/utils";

export function GreetingCal({ day }: { day: string }) {
  const cal = useCalStage(68);
  const playedDayRef = useRef<string | null>(null);
  const playRef = useRef(cal.play);
  useEffect(() => {
    playRef.current = cal.play;
  }, [cal.play]);
  useEffect(() => {
    if (playedDayRef.current === day) return;
    playedDayRef.current = day;
    try {
      if (localStorage.getItem("cal-home-day") === day) return;
      localStorage.setItem("cal-home-day", day);
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
        void playRef.current("wiggle");
    } catch {
      /* Storage is optional. */
    }
  }, [day]);
  return (
    <Link href="/cal" aria-label="Ask Cal" className="shrink-0 rounded-full">
      <CalStage stage={cal} title="Cal" place="home" />
    </Link>
  );
}

function ProfileBadge() {
  return (
    <svg aria-hidden="true" viewBox="0 0 240 190" className="w-full">
      <defs>
        <linearGradient id="lanyard" x2=".3" y2="1">
          <stop stopColor="#ffac57" />
          <stop offset="1" stopColor="#fa5504" />
        </linearGradient>
        <linearGradient id="pass" x2=".4" y2="1">
          <stop stopColor="#394350" />
          <stop offset="1" stopColor="#13171e" />
        </linearGradient>
      </defs>
      <g transform="rotate(11 120 95)">
        <rect
          x="21"
          y="48"
          width="198"
          height="127"
          rx="20"
          fill="#101721"
          opacity=".09"
        />
        <rect
          x="21"
          y="40"
          width="198"
          height="127"
          rx="20"
          fill="url(#pass)"
        />
        <rect
          x="21"
          y="40"
          width="198"
          height="122"
          rx="20"
          fill="url(#pass)"
          stroke="#545c67"
        />
        <rect x="94" y="51" width="52" height="10" rx="5" fill="#080b10" />
        <rect
          x="105"
          y="-15"
          width="30"
          height="72"
          rx="6"
          fill="url(#lanyard)"
        />
        <circle cx="120" cy="42" r="5" fill="white" />
        <rect
          x="40"
          y="73"
          width="65"
          height="71"
          rx="12"
          fill="url(#lanyard)"
        />
        <circle cx="72" cy="98" r="13" fill="#fff8ee" />
        <path d="M49 135a23 20 0 0 1 46 0" fill="#fff8ee" />
        <path
          d="M124 87h64M124 107h44M124 127h56"
          stroke="#fff"
          strokeWidth="8"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

export function HomeHero({
  roadmap,
  needsGpa,
}: {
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
    "inline-flex min-h-11 items-center rounded-full bg-action px-5 text-sm font-semibold text-on-action no-underline hover:bg-action-hover";
  return (
    <section
      aria-label="Today"
      className="relative isolate overflow-hidden rounded-[20px] flex flex-col justify-center bg-surface-2 p-4 @min-[580px]:p-6"
    >
      <div className="absolute top-3 right-4 -z-10 hidden w-[22%] max-w-[95px] @min-[320px]:block @min-[580px]:top-1/2 @min-[580px]:right-5 @min-[580px]:w-[30%] @min-[580px]:max-w-[220px] @min-[580px]:-translate-y-1/2">
        {next?.id === "list" ? (
          <TaskArt name="campus" />
        ) : next?.id === "applications" ? (
          <TaskArt name="essay" />
        ) : next?.id === "rounds" || next?.id === "testing" ? (
          <TaskArt name="dates" />
        ) : (
          <span className={cn(art.art, art.profile)}>
            <ProfileBadge />
          </span>
        )}
      </div>
      <div className="@min-[580px]:w-[64%]">
        <p className="text-sm font-medium text-ink-muted">Next step</p>
        <h2 className="mt-1 @min-[320px]:pr-[25%] @min-[580px]:pr-0 text-[27px] @min-[580px]:text-[30px] leading-tight font-semibold tracking-tight">
          {title}
        </h2>
        <p className="mt-2 max-w-[40ch] text-[15px] @min-[320px]:@max-[580px]:pt-1 leading-5 text-ink-2">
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
