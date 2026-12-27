"use client";

import * as React from "react";
import { CollegeLogo } from "@/components/ui/data";
import Link from "next/link";
import { ChevronRight } from "@/components/ui/icons";
import type { GradeScale } from "@/generated/prisma/client";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/controls";
import { ToolIcon } from "@/components/icons/CaliberIcons";
import { PickMenu } from "@/components/tools/pick-menu";
import { useUrlState } from "@/lib/use-url-state";
import { normalizeGpaTo4 } from "@/lib/admissions/gpa";


export type ToolCollegeRow = {
  id: string;
  slug: string;
  name: string;
  gpaAvg: number | null;
};

type ScaleOption = {
  id: Exclude<GradeScale, "OTHER">;
  label: string;
  suffix: string;
  method: string;
  helper: string;
  defaultSample: string;
};

/* Short labels, in the order most applicants abroad use them. */
const SCALE_OPTIONS: ScaleOption[] = [
  { id: "IB_45", label: "IB", suffix: "/ 45", method: "We divide your IB total by 45 and multiply by 4.", helper: "Enter an IB total from 0 to 45.", defaultSample: "39" },
  { id: "A_LEVELS", label: "A-level", suffix: "", method: "We average grade points from A* (4.0) to E (1.8).", helper: "Enter A-level grades like A*AA or A*, A, A.", defaultSample: "A*AA" },
  { id: "PERCENT_100", label: "100%", suffix: "%", method: "We divide your percentage by 25.", helper: "Enter a percentage from 0 to 100.", defaultSample: "92" },
  { id: "GPA_4", label: "4.0", suffix: "/ 4.0", method: "We cap grades above 4.0 at 4.0.", helper: "Enter a GPA from 0 to 4.3.", defaultSample: "3.85" },
  { id: "GPA_5", label: "5.0", suffix: "/ 5.0", method: "We multiply your grade by 0.8.", helper: "Enter a GPA from 0 to 5.", defaultSample: "4.6" },
];

const MORE_TOOLS = [
  { href: "/tools/english-converter", icon: "english", title: "English converter" },
  { href: "/tools/round-checker", icon: "rounds", title: "Round checker" },
  { href: "/tools/essay-grader", icon: "essay", title: "Essay grader" },
  { href: "/free-sat-test", icon: "sat-check", title: "SAT check" },
] as const;

function BalanceScales() {
  return (
    <svg aria-hidden="true" viewBox="0 0 240 190" className="pointer-events-none absolute -right-[3%] -bottom-1 w-[49%] max-w-48 md:max-w-64">
      <defs>
        <linearGradient id="gpa-steel" x2="0" y2="1">
          <stop stopColor="var(--ink-2)" />
          <stop offset=".7" stopColor="var(--ink)" />
        </linearGradient>
        <linearGradient id="gpa-pivot" x2=".4" y2="1">
          <stop stopColor="var(--brand)" />
          <stop offset="1" stopColor="var(--brand-deep)" />
        </linearGradient>
      </defs>
      <g fill="url(#gpa-steel)">
        <rect x="111" y="4" width="18" height="173" rx="9" />
        <path d="M99 169q11-7 11-28h20q0 21 11 28Z" />
        <path d="M49 190q0-25 24-25h94q24 0 24 25Z" />
        {[44, 196].map((x) => (
          <g key={x} transform={`translate(${x} 39)`}>
            <path d="M-35 82 0 0l35 82" stroke="var(--ink)" strokeWidth="9" strokeLinejoin="round" fill="none" />
            <path d="M-38 76h76q6 0 5 6c-7 39-79 39-86 0q-1-6 5-6Z" />
            <path d="M-35 80h70" stroke="var(--surface)" strokeOpacity=".2" strokeWidth="3" strokeLinecap="round" />
          </g>
        ))}
        <rect x="28" y="31" width="184" height="16" rx="8" />
        <circle cx="120" cy="39" r="24" />
        <circle cx="120" cy="39" r="14" fill="url(#gpa-pivot)" stroke="var(--surface-2)" strokeWidth="4" />
      </g>
    </svg>
  );
}

export function GpaConverterTool({
  colleges,
  canSave,
}: {
  colleges: ToolCollegeRow[];
  canSave: boolean;
}) {
  const [url, setUrl] = useUrlState(
    { scale: "IB_45", grade: "39" },
    { scale: (v) => SCALE_OPTIONS.some((o) => o.id === v) },
  );
  const activeScale = SCALE_OPTIONS.find((opt) => opt.id === url.scale) ?? SCALE_OPTIONS[0];
  const scale = activeScale.id;
  const rawValue = url.grade;
  const converted = normalizeGpaTo4(scale, rawValue);
  const invalidInput = rawValue.trim().length > 0 && converted === null;
  const comparedColleges = React.useMemo(() => {
    if (converted === null) return [];
    return colleges
      .filter((c): c is ToolCollegeRow & { gpaAvg: number } => c.gpaAvg !== null)
      .sort((a, b) => Math.abs(a.gpaAvg - converted) - Math.abs(b.gpaAvg - converted))
      .slice(0, 3);
  }, [colleges, converted]);

  const query = new URLSearchParams({ scale, grade: rawValue });
  const signIn = "/sign-in?next=" + encodeURIComponent("/tools/gpa-converter?" + query);
  const gradeKey = scale + ":" + rawValue.trim();
  const [needsSignIn, setNeedsSignIn] = React.useState(!canSave);
  const [save, setSave] = React.useState<{ key: string; status: "pending" | "saved" | "error" } | null>(null);
  const pending = save?.status === "pending";
  const saved = save?.key === gradeKey && save.status === "saved";

  async function saveGpa() {
    if (converted === null || pending || needsSignIn || saved) return;
    setSave({ key: gradeKey, status: "pending" });
    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section: "academics", gpaScale: scale, gpaRaw: rawValue.trim() }),
      });
      if (response.status === 401) {
        setNeedsSignIn(true);
        setSave(null);
        return;
      }
      if (!response.ok || !(await response.json()).ok) throw new Error("Save failed");
      setSave({ key: gradeKey, status: "saved" });
    } catch {
      setSave({ key: gradeKey, status: "error" });
    }
  }

  return (
    <div className="mx-auto max-w-[1040px] space-y-9 pt-8 pb-6 md:pt-12">
      <section>
        <h1 className="mb-6 text-[40px] leading-[48px] font-semibold tracking-[-.035em] text-ink">
          GPA converter
        </h1>
        <div className="grid overflow-hidden rounded-[20px] border border-line bg-surface md:grid-cols-2">
          <div className="@container flex min-w-0 flex-col justify-center gap-4 p-5 lg:p-8">
            <div className="grid gap-3 @min-[280px]:grid-cols-[2fr_3fr]">
              <div className="min-w-0 space-y-2">
                <div className="text-label font-medium">Scale</div>
                <PickMenu
                  label="Scale"
                  value={scale}
                  onChange={(v) => {
                    if (v !== scale) {
                      setUrl({ scale: v, grade: SCALE_OPTIONS.find((o) => o.id === v)?.defaultSample ?? "" });
                    }
                  }}
                  options={SCALE_OPTIONS.map((o) => ({ value: o.id, view: o.label, text: o.label }))}
                />
              </div>
              <div className="min-w-0 space-y-2">
                <Label htmlFor="gpa-raw-input">Grade</Label>
                <div className="flex h-12 items-center gap-2 rounded-[8px] border border-line px-3.5 focus-within:ring-2 focus-within:ring-ink">
                  <input
                    id="gpa-raw-input"
                    className="h-full min-w-0 flex-1 text-body font-semibold tabular-nums focus:outline-none"
                    value={rawValue}
                    maxLength={40}
                    inputMode={scale === "A_LEVELS" ? "text" : "decimal"}
                    onChange={(e) => setUrl({ grade: e.target.value })}
                    placeholder={activeScale.defaultSample}
                    aria-invalid={invalidInput || undefined}
                    aria-describedby="gpa-help"
                  />
                  {activeScale.suffix && <span className="shrink-0 text-ink-muted">{activeScale.suffix}</span>}
                </div>
              </div>
            </div>
            <p id="gpa-help" className={invalidInput ? "text-body-sm text-bad-ink" : "text-body-sm text-ink-2"}>
              {invalidInput || converted === null ? activeScale.helper : activeScale.method}
            </p>
          </div>
          <div data-testid="gpa-result" className="relative min-h-40 overflow-hidden bg-surface-2 py-6 pr-[47%] pl-5 md:min-h-56 md:py-10 lg:pl-8">
            <div role="status" aria-atomic="true">
              <span className="sr-only">Your US GPA </span>
              <div className="text-[64px] leading-none font-semibold tracking-[-.04em] text-ink tabular-nums">
                {converted === null ? "—" : converted.toFixed(2)}
              </div>
              <p className="mt-2 text-body-sm text-ink-2">
                {converted === null ? "Enter a valid grade" : "on the US 4.0 scale"}
              </p>
            </div>
            <BalanceScales />
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          {needsSignIn && converted !== null ? (
            <Button asChild size="lg"><Link href={signIn}>Save my GPA</Link></Button>
          ) : (
            <Button size="lg" onClick={saveGpa} disabled={converted === null || pending || saved} loading={pending}>
              {saved ? "GPA saved" : "Save my GPA"}
            </Button>
          )}
          <Button asChild size="lg" variant="secondary">
            <Link href="/colleges/explore">Explore colleges</Link>
          </Button>
          <p className="text-caption text-ink-2 sm:ml-auto sm:text-right">
            An estimate. Colleges read your original grades.
          </p>
        </div>
        <div role="status">
          {saved && <span className="sr-only">GPA saved to your profile.</span>}
          {needsSignIn && canSave && <p className="mt-2 text-body-sm">Sign in again to save your GPA.</p>}
          {save?.key === gradeKey && save.status === "error" && (
            <p className="mt-2 text-body-sm text-bad-ink">Couldn’t save your GPA. Please try again.</p>
          )}
        </div>
      </section>

      {comparedColleges.length > 0 && (
        <section>
          <h2 className="mb-3 text-title font-semibold tracking-tight">Colleges closest to your GPA</h2>
          <div className="divide-y divide-line-subtle rounded-2xl border border-line bg-surface">
            {comparedColleges.map((c) => (
              <Link
                key={c.id}
                href={`/colleges/${c.slug}`}
                className="flex min-h-14 items-center gap-2 px-3 py-1.5 first:rounded-t-2xl last:rounded-b-2xl hover:bg-surface-2 sm:gap-3 sm:px-5"
              >
                <CollegeLogo name={c.name} slug={c.slug} size={32} />
                <span className="min-w-0 flex-1 text-body-sm font-medium">{c.name}</span>
                <span className="text-body-sm font-semibold tabular-nums">
                  <span className="hidden font-normal text-ink-muted sm:inline">Average GPA </span>
                  {c.gpaAvg.toFixed(2)}
                </span>
                <ChevronRight className="size-4 shrink-0 text-ink-muted" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="mb-3 text-title font-semibold tracking-tight">More free tools</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {MORE_TOOLS.map(({ href, icon, title }) => (
            <Link key={href} href={href} className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-3 text-body-sm font-medium hover:bg-surface-2 lg:flex-row lg:items-center">
              <ToolIcon name={icon} size="sm" />
              {title}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
