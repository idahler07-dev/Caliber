"use client";

import paper from "@/components/ui/editorial.module.css";
import Image from "next/image";
import { BookOpen, ClipboardCheck, GraduationCap, Star, Award, Landmark } from "lucide-react";
import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "@/components/ui/icons";
import { toast } from "sonner";
import type {
  BudgetBand,
  CampusSetting,
  CollegeSize,
  EnglishTestType,
  GradeScale,
  SatStatus,
  StudyWindow,
} from "@/generated/prisma/client";
import { Badge, Card, Input, Label, Textarea, NativeSelect } from "@/components/ui/controls";
import { Button } from "@/components/ui/button";
import { POPULAR_MAJORS } from "@/lib/admissions/countries";
import { formatBudget, parseUsd } from "@/lib/budget";
import { evaluateEnglishValidity } from "@/lib/admissions/english-expiry";
import { normalizeGpaTo4 } from "@/lib/admissions/gpa";
import { analyzeActivity, COMMON_APP_LIMITS } from "@/lib/admissions/evaluation";
import { cn } from "@/lib/utils";
import { en } from "@/messages/en";

export type ProfileEditorInitialProps = {
  academics: {
    schoolName: string;
    curriculum: string;
    gpaScale: GradeScale | "";
    gpaRaw: string;
    gpaNormalized4: number | null;
    intendedMajor: string;
    budgetBand: BudgetBand | "";
    budgetUsd: number | null;
    satStatus: SatStatus | "";
    satTakenScore: string;
    satTargetScore: string;
    satTestDate: string;
    studyWindow: StudyWindow | "";
    englishTestType: EnglishTestType;
    englishTestScore: string;
    englishTestDate: string;
    englishWaiverNote: string;
  };
  activities: Array<{
    id: string;
    title: string;
    type: string | null;
    role: string | null;
    organization: string | null;
    description: string | null;
    hoursPerWeek: number | null;
    weeksPerYear: number | null;
  }>;
  honors: Array<{
    id: string;
    title: string;
    level: string | null;
    gradeLevel: string | null;
  }>;
  preferences: {
    preferredSize: CollegeSize | "";
    preferredSetting: CampusSetting | "";
    preferredRegions: string[];
    needAid: boolean;
    testOptionalOnly: boolean;
    earlyInterest: boolean;
  };
};

const GPA_SCALES: Array<{ value: GradeScale; label: string }> = [
  { value: "GPA_4", label: "4.0 US scale" },
  { value: "GPA_5", label: "5.0 scale" },
  { value: "PERCENT_100", label: "100-point percentage" },
  { value: "IB_45", label: "IB Diploma (out of 45)" },
  { value: "A_LEVELS", label: "A-Levels" },
  { value: "OTHER", label: "Other scale (manual 4.0 estimate)" },
];

const REGIONS = ["Northeast", "Midwest", "South", "West"] as const;

const HONOR_LEVELS = ["School", "Regional", "National", "International"] as const;

async function callProfileApi(method: "PATCH" | "POST" | "DELETE", body: unknown) {
  const res = await fetch("/api/profile", {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as { error?: string };
  return { ok: res.ok, error: data.error };
}

/* A live Common App counter beside a field label: "12 / 50", red when over. */
function CharCount({ id, used, limit }: { id: string; used: number; limit: number }) {
  const over = used > limit;
  return (
    <span id={id} className={cn("text-[13px] tabular-nums", over ? "font-medium text-bad-dark" : "text-muted-foreground")} aria-live="polite">
      {used} / {limit}
    </span>
  );
}

/* Live checks under the description: starts with an action, shows a number. */
function DescriptionChecks({ text }: { text: string }) {
  const a = analyzeActivity({ title: "", role: "x", description: text });
  const checks = [
    { ok: a.hasActionVerb, label: "Starts with what you did" },
    { ok: a.hasNumber, label: "Shows a number" },
  ];
  return (
    <ul id="act-desc-tips" className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-[13px]">
      {checks.map((c) => (
        <li key={c.label} className={cn("inline-flex items-center gap-1.5", c.ok ? "text-ink" : "text-muted-foreground")}>
          <span aria-hidden="true" className={cn("size-2 rounded-full", c.ok ? "bg-ok-dot" : "shadow-[inset_0_0_0_1.5px_var(--muted-foreground)]")} />
          {c.label}
          <span className="sr-only">{c.ok ? ": yes" : ": not yet"}</span>
        </li>
      ))}
    </ul>
  );
}

/* One line under a saved activity: the first thing that would make it stronger. */
function ActivityTip({ activity }: { activity: { title: string; role: string | null; organization: string | null; description: string | null } }) {
  const a = analyzeActivity(activity);
  if (a.strong) return <p className="text-[13px] text-muted-foreground">Within Common App limits, with an action and a result.</p>;
  return <p className="text-[13px] text-muted-foreground">{a.tips[0]}</p>;
}

const steps = [
  { id: "academics", title: "Academics", icon: GraduationCap, hint: "School, GPA & budget" },
  { id: "testing", title: "Testing", icon: BookOpen, hint: "SAT & English" },
  { id: "activities", title: "Activities", icon: Star, hint: "Roles & experience" },
  { id: "honors", title: "Honors", icon: Award, hint: "Awards & recognition" },
  { id: "preferences", title: "Campus", icon: Landmark, hint: "Size, location & aid" },
] as const;

export function ProfileEditor({
  initial,
}: {
  initial: ProfileEditorInitialProps;
}) {
  const router = useRouter();

  const [step, setStep] = React.useState(-1);
  const editor = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    function sync() {
      const id = location.hash.slice(1);
      const index = steps.findIndex((item) => item.id === id);
      setStep(index);
      if (index >= 0 || id === "sections") {
        requestAnimationFrame(() => {
          editor.current?.scrollIntoView({ block: "start" });
          editor.current?.querySelector<HTMLElement>("[data-step-link]")?.focus({ preventScroll: true });
        });
      }
    }
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  // Keep the app router's canonical URL in sync before refreshing server data.
  // A plain hash change alone can be reverted by router.refresh().
  function refreshSection(id = location.hash.slice(1)) {
    const hash = id ? `#${id}` : "";
    if (hash !== location.hash) {
      window.history.pushState(null, "", hash);
      window.dispatchEvent(new Event("hashchange"));
    } else {
      window.history.replaceState(null, "", location.href);
    }
    router.refresh();
  }

  const next = !initial.academics.gpaRaw ? 0 : !initial.academics.satStatus ? 1 :
    !initial.activities.length ? 2 : !initial.honors.length ? 3 : 4;
  const current = steps[step];

  // Academics & tests state
  const [schoolName, setSchoolName] = React.useState(initial.academics.schoolName);
  const [curriculum, setCurriculum] = React.useState(initial.academics.curriculum);
  const [gpaScale, setGpaScale] = React.useState<GradeScale | "">(
    initial.academics.gpaScale,
  );
  const [gpaRaw, setGpaRaw] = React.useState(initial.academics.gpaRaw);
  const [manualGpa4, setManualGpa4] = React.useState(
    initial.academics.gpaNormalized4 !== null
      ? String(initial.academics.gpaNormalized4)
      : "",
  );
  const [intendedMajor, setIntendedMajor] = React.useState(
    initial.academics.intendedMajor,
  );
  const [budgetText, setBudgetText] = React.useState(formatBudget(initial.academics.budgetUsd));
  const [satStatus, setSatStatus] = React.useState<SatStatus | "">(
    initial.academics.satStatus,
  );
  const [satTakenScore, setSatTakenScore] = React.useState(
    initial.academics.satTakenScore,
  );
  const [satTargetScore, setSatTargetScore] = React.useState(
    initial.academics.satTargetScore,
  );
  const [satTestDate, setSatTestDate] = React.useState(
    initial.academics.satTestDate,
  );
  const [studyWindow, setStudyWindow] = React.useState<StudyWindow | "">(
    initial.academics.studyWindow,
  );
  const [englishTestType, setEnglishTestType] = React.useState<EnglishTestType>(
    initial.academics.englishTestType,
  );
  const [englishTestScore, setEnglishTestScore] = React.useState(
    initial.academics.englishTestScore,
  );
  const [englishTestDate, setEnglishTestDate] = React.useState(
    initial.academics.englishTestDate,
  );
  const [englishWaiverNote, setEnglishWaiverNote] = React.useState(
    initial.academics.englishWaiverNote,
  );
  const [savingAcademics, setSavingAcademics] = React.useState(false);

  // Activities state
  const [actTitle, setActTitle] = React.useState("");
  const [actRole, setActRole] = React.useState("");
  const [actOrg, setActOrg] = React.useState("");
  const [actDesc, setActDesc] = React.useState("");
  const [actHours, setActHours] = React.useState("");
  const [actWeeks, setActWeeks] = React.useState("");
  const [busyActivity, setBusyActivity] = React.useState(false);

  // Honors state
  const [honorTitle, setHonorTitle] = React.useState("");
  const [honorLevel, setHonorLevel] = React.useState<string>("School");
  const [honorGrade, setHonorGrade] = React.useState("");
  const [busyHonor, setBusyHonor] = React.useState(false);

  // Preferences state
  const [preferredSize, setPreferredSize] = React.useState<CollegeSize | "">(
    initial.preferences.preferredSize,
  );
  const [preferredSetting, setPreferredSetting] = React.useState<
    CampusSetting | ""
  >(initial.preferences.preferredSetting);
  const [preferredRegions, setPreferredRegions] = React.useState<string[]>(
    initial.preferences.preferredRegions,
  );
  const [needAid, setNeedAid] = React.useState(initial.preferences.needAid);
  const [testOptionalOnly, setTestOptionalOnly] = React.useState(
    initial.preferences.testOptionalOnly,
  );
  const [earlyInterest, setEarlyInterest] = React.useState(
    initial.preferences.earlyInterest,
  );
  const [savingPrefs, setSavingPrefs] = React.useState(false);

  const previewGpa =
    gpaScale === "OTHER"
      ? Number.isFinite(Number(manualGpa4)) && manualGpa4 !== ""
        ? Math.min(4, Math.max(0, Math.round(Number(manualGpa4) * 100) / 100))
        : null
      : gpaScale
        ? normalizeGpaTo4(gpaScale, gpaRaw)
        : null;

  const englishValidity = evaluateEnglishValidity({
    testType: englishTestType,
    testDate: englishTestDate || null,
  });

  async function saveAcademics(e: React.FormEvent) {
    e.preventDefault();
    setSavingAcademics(true);
    try {
      const takenNum = satTakenScore.trim() ? Number(satTakenScore) : null;
      const targetNum = satTargetScore.trim() ? Number(satTargetScore) : null;
      const manualNum =
        gpaScale === "OTHER" && manualGpa4.trim()
          ? Number(manualGpa4)
          : null;

      const res = await callProfileApi("PATCH", {
        section: "academics",
        schoolName: schoolName.trim() || null,
        curriculum: curriculum.trim() || null,
        gpaScale: gpaScale || null,
        gpaRaw: gpaRaw.trim() || null,
        gpaNormalized4Manual:
          manualNum !== null && Number.isFinite(manualNum) ? manualNum : null,
        intendedMajor: intendedMajor.trim() || null,
        budgetUsd: parseUsd(budgetText),
        satStatus: satStatus || null,
        satTakenScore:
          takenNum !== null && Number.isFinite(takenNum) ? takenNum : null,
        satTargetScore:
          targetNum !== null && Number.isFinite(targetNum) ? targetNum : null,
        satTestDate: satTestDate || null,
        studyWindow: studyWindow || null,
        englishTestType,
        englishTestScore: englishTestScore.trim() || null,
        englishTestDate: englishTestDate || null,
        englishWaiverNote: englishWaiverNote.trim() || null,
      });

      if (!res.ok) {
        toast.error("Check your score ranges and try saving again.");
        return;
      }
      toast.success("Academics, tests, and college fit scores updated.");
      refreshSection(location.hash === `#${steps[step].id}` ? steps[step + 1].id : undefined);
    } finally {
      setSavingAcademics(false);
    }
  }

  async function handleAddActivity(e: React.FormEvent) {
    e.preventDefault();
    if (!actTitle.trim()) return;
    setBusyActivity(true);
    try {
      const hours = actHours.trim() ? Number(actHours) : null;
      const weeks = actWeeks.trim() ? Number(actWeeks) : null;
      const res = await callProfileApi("POST", {
        kind: "activity",
        title: actTitle.trim(),
        role: actRole.trim() || null,
        organization: actOrg.trim() || null,
        description: actDesc.trim() || null,
        hoursPerWeek: hours && Number.isFinite(hours) ? hours : null,
        weeksPerYear: weeks && Number.isFinite(weeks) ? weeks : null,
      });
      if (!res.ok) {
        toast.error(
          res.error === "limit_reached"
            ? "You can add up to 10 activities."
            : "Could not add that activity.",
        );
        return;
      }
      setActTitle("");
      setActRole("");
      setActOrg("");
      setActDesc("");
      setActHours("");
      setActWeeks("");
      toast.success("Activity added.");
      refreshSection();
    } finally {
      setBusyActivity(false);
    }
  }

  async function handleDeleteActivity(id: string) {
    const res = await callProfileApi("DELETE", { kind: "activity", id });
    if (!res.ok) {
      toast.error("Could not delete activity.");
      return;
    }
    toast("Activity removed.");
    refreshSection();
  }

  async function handleAddHonor(e: React.FormEvent) {
    e.preventDefault();
    if (!honorTitle.trim()) return;
    setBusyHonor(true);
    try {
      const res = await callProfileApi("POST", {
        kind: "honor",
        title: honorTitle.trim(),
        level: honorLevel || null,
        gradeLevel: honorGrade.trim() || null,
      });
      if (!res.ok) {
        toast.error(
          res.error === "limit_reached"
            ? "You can add up to 5 honors."
            : "Could not add that honor.",
        );
        return;
      }
      setHonorTitle("");
      setHonorGrade("");
      toast.success("Honor added.");
      refreshSection();
    } finally {
      setBusyHonor(false);
    }
  }

  async function handleDeleteHonor(id: string) {
    const res = await callProfileApi("DELETE", { kind: "honor", id });
    if (!res.ok) {
      toast.error("Could not delete honor.");
      return;
    }
    toast("Honor removed.");
    refreshSection();
  }

  async function savePreferences(e: React.FormEvent) {
    e.preventDefault();
    setSavingPrefs(true);
    try {
      const res = await callProfileApi("PATCH", {
        section: "preferences",
        preferredSize: preferredSize || null,
        preferredSetting: preferredSetting || null,
        preferredRegions,
        needAid,
        testOptionalOnly,
        earlyInterest,
      });
      if (!res.ok) {
        toast.error("Could not save campus preferences.");
        return;
      }
      toast.success("Campus preferences saved and fit scores updated.");
      refreshSection("sections");
    } finally {
      setSavingPrefs(false);
    }
  }

  function toggleRegion(region: string) {
    setPreferredRegions((prev) =>
      prev.includes(region) ? prev.filter((r) => r !== region) : [...prev, region],
    );
  }

  return (
    <div ref={editor} className="scroll-mt-20 space-y-4">
      {!current ? (
        <div className="grid gap-4 lg:grid-cols-[1fr_1.55fr]">
          <div className={`${paper.strip} flex items-center justify-between gap-1 rounded-[20px] p-5 ring-1 ring-line ring-inset md:p-6`}>
            <div>
              <p className="text-sm font-medium text-ink-2">Suggested step</p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight">{["Add your GPA", "Set your test plan", "Add an activity", "Add an honor", "Review your college preferences"][next]}</h2>

              <a data-step-link href={`#${steps[next].id}`} className="mt-4 inline-flex min-h-11 items-center rounded-full bg-ink px-4 text-sm font-semibold text-white no-underline">Open {steps[next].title.toLowerCase()}</a>
            </div>
            <Image src="/review-art/profile.svg" alt="" width={176} height={106} className="w-[36%] max-w-44 shrink-0" />
          </div>
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border bg-line sm:grid-cols-3">
            {steps.map((item) => (
              <a key={item.id} href={`#${item.id}`} className="group flex flex-col items-start bg-surface p-3.5 no-underline transition-colors hover:bg-paper sm:p-4 focus-visible:outline-offset-[-3px]">
                <item.icon className="mb-1 size-5 text-ink-2 group-hover:text-brand-deep" strokeWidth={1.85} aria-hidden="true" />
                <div><h2 className="mt-1 font-semibold text-ink">{item.title}</h2>
                <p className="text-[13px] text-ink-2">{item.hint}</p></div>
              </a>
            ))}
            <a href="/sat#scores" className="group flex flex-col items-start bg-surface p-3.5 no-underline transition-colors hover:bg-paper sm:p-4 focus-visible:outline-offset-[-3px]">
              <ClipboardCheck className="mb-1 size-5 text-ink-2 group-hover:text-brand-deep" strokeWidth={1.85} aria-hidden="true" />
              <h2 className="mt-1 font-semibold text-ink">SAT scores</h2>
              <p className="text-[13px] text-ink-2">Official results</p>
            </a>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2 text-[13px] font-medium sm:text-sm">
          <a data-step-link className="inline-flex min-h-11 items-center" href="#sections">All sections</a>
          <span className="flex flex-col items-center gap-1.5 tabular-nums">
            Step {step + 1} of {steps.length}
            <span className="flex gap-1" aria-hidden="true">
              {steps.map((item, i) => <span key={item.id} className={`h-1 w-3.5 rounded-full ${i === step ? "bg-brand" : "bg-track"}`} />)}
            </span>
          </span>
          <a className="inline-flex min-h-11 items-center" href={`#${steps[step + 1]?.id ?? "sections"}`}>{steps[step + 1] ? "Next section" : "Overview"}</a>
        </div>
      )}
      {(step === 0 || step === 1) && (
      <Card className="rounded-2xl p-4 md:p-6">
        <form onSubmit={saveAcademics} className="space-y-6">
          {step === 0 ? <>
          <div className="space-y-1">
            <h2 className="text-body font-semibold tracking-[-.01em] text-ink">
              Academics &amp; budget
            </h2>
            <p className="text-sm text-ink-2">
              Your grades and budget help estimate college fit.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="prof-school">High school name</Label>
              <Input
                id="prof-school"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                placeholder="Optional"
                maxLength={120}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="prof-curriculum">Curriculum</Label>
              <Input
                id="prof-curriculum"
                value={curriculum}
                onChange={(e) => setCurriculum(e.target.value)}
                maxLength={80}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="prof-gpa-scale">Grading scale</Label>
              <NativeSelect
        id="prof-gpa-scale"
        
        value={gpaScale}
        onChange={(e) => setGpaScale(e.target.value as GradeScale | "")}
              >
                <option value="">Select scale</option>
                {GPA_SCALES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </NativeSelect>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="prof-gpa-raw">
                GPA / raw grade{" "}
                {previewGpa !== null ? (
                  <span className="font-normal text-ink-2">
                    (≈ {previewGpa.toFixed(2)} / 4.0)
                  </span>
                ) : null}
              </Label>
              <Input
                id="prof-gpa-raw"
                value={gpaRaw}
                onChange={(e) => setGpaRaw(e.target.value)}
                placeholder={
                  gpaScale === "A_LEVELS"
                    ? "A*AA"
                    : gpaScale === "IB_45"
                      ? "40"
                      : gpaScale === "PERCENT_100"
                        ? "92"
                        : "3.85"
                }
                maxLength={40}
              />
            </div>

            {gpaScale === "OTHER" ? (
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="prof-gpa-manual">
                  Estimated 4.0 US equivalent (0.00–4.00)
                </Label>
                <Input
                  id="prof-gpa-manual"
                  type="number"
                  step="0.01"
                  min={0}
                  max={4}
                  value={manualGpa4}
                  onChange={(e) => setManualGpa4(e.target.value)}
                  placeholder="3.70"
                />
              </div>
            ) : null}

            <div className="space-y-1.5">
              <Label htmlFor="prof-major">Intended major</Label>
              <Input
                id="prof-major"
                list="prof-major-list"
                value={intendedMajor}
                onChange={(e) => setIntendedMajor(e.target.value)}
                maxLength={80}
              />
              <datalist id="prof-major-list">
                {POPULAR_MAJORS.map((m) => (
                  <option key={m} value={m} />
                ))}
              </datalist>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="prof-budget">Family budget</Label>
              <div className="relative">
                <Input
                  id="prof-budget"
                  inputMode="numeric"
                  autoComplete="off"
                  value={budgetText}
                  onChange={(e) => {
                    const usd = parseUsd(e.target.value);
                    setBudgetText(usd == null ? "" : formatBudget(usd));
                  }}
                  placeholder="$20,000"
                  className="num pr-12"
                />
                <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted-foreground">/ yr</span>
              </div>
              <p className="text-[13px] text-muted-foreground">Same number as Money &amp; Aid. Private.</p>
            </div>
          </div>

          </> : <>
          <div>
            <h3 className="mb-3 text-sm font-semibold text-ink">SAT® details</h3>
            <a className="mb-3 inline-block text-sm underline" href="/sat#scores">Add official section scores</a>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="space-y-1.5">
                <Label htmlFor="prof-sat-status">SAT status</Label>
                <NativeSelect
         id="prof-sat-status"
         
         value={satStatus}
         onChange={(e) => setSatStatus(e.target.value as SatStatus | "")}
                >
                  <option value="">Not set</option>
                  <option value="TAKEN">Already taken</option>
                  <option value="BOOKED">Test date booked</option>
                  <option value="NOT_YET">Not taken yet</option>
                </NativeSelect>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prof-sat-score">Current SAT (400–1600)</Label>
                <Input
                  id="prof-sat-score"
                  type="number"
                  min={400}
                  max={1600}
                  step={10}
                  value={satTakenScore}
                  onChange={(e) => setSatTakenScore(e.target.value)}
                  placeholder="Optional"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prof-sat-target">Target SAT (400–1600)</Label>
                <Input
                  id="prof-sat-target"
                  type="number"
                  min={400}
                  max={1600}
                  step={10}
                  value={satTargetScore}
                  onChange={(e) => setSatTargetScore(e.target.value)}
                  placeholder="Optional"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prof-study-window">Best study time</Label>
                <NativeSelect
         id="prof-study-window"
         
         value={studyWindow}
         onChange={(e) =>
                    setStudyWindow(e.target.value as StudyWindow | "")
                  }
                >
                  <option value="">Choose</option>
                  <option value="MORNING">Morning</option>
                  <option value="AFTER_SCHOOL">After school</option>
                  <option value="EVENING">Evening</option>
                </NativeSelect>
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="prof-sat-date">Next SAT test date</Label>
                <Input
                  id="prof-sat-date"
                  type="date"
                  value={satTestDate}
                  onChange={(e) => setSatTestDate(e.target.value)}
                />
              </div>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              {en.brand.collegeBoardDisclaimer}
            </p>
          </div>

          <div className="border-t pt-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-ink">
                English proficiency &amp; 2-year expiry
              </h3>
              <Badge
                variant={
                  englishValidity.status === "EXPIRED"
                    ? "bad"
                    : englishValidity.status === "EXPIRING_SOON"
                      ? "streak"
                      : englishValidity.status === "VALID" ||
                          englishValidity.status === "WAIVED"
                        ? "ok"
                        : "muted"
                }
              >
                {englishValidity.label}
              </Badge>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-1.5">
                <div className="flex min-h-5 items-center justify-between gap-2">
                  <Label htmlFor="prof-eng-type">English proof</Label>
                </div>
                <NativeSelect
         id="prof-eng-type"
         
         value={englishTestType}
         onChange={(e) =>
                    setEnglishTestType(e.target.value as EnglishTestType)
                  }
                >
                  <option value="NONE">Not added yet</option>
                  <option value="IELTS">IELTS Academic</option>
                  <option value="TOEFL">TOEFL iBT</option>
                  <option value="DUOLINGO">Duolingo English Test</option>
                  <option value="WAIVER">English-medium waiver</option>
                </NativeSelect>
              </div>

              {englishTestType !== "NONE" && englishTestType !== "WAIVER" ? (
                <>
                  <div className="space-y-1.5">
                    <Label htmlFor="prof-eng-score">Score</Label>
                    <Input
                      id="prof-eng-score"
                      value={englishTestScore}
                      onChange={(e) => setEnglishTestScore(e.target.value)}
                      placeholder={
                        englishTestType === "IELTS"
                          ? "7.5"
                          : englishTestType === "TOEFL"
                            ? "105"
                            : "130"
                      }
                      maxLength={40}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="prof-eng-date">Test date (2-year check)</Label>
                    <Input
                      id="prof-eng-date"
                      type="date"
                      value={englishTestDate}
                      onChange={(e) => setEnglishTestDate(e.target.value)}
                    />
                  </div>
                </>
              ) : null}

              {englishTestType === "WAIVER" ? (
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="prof-eng-waiver">Waiver basis</Label>
                  <Input
                    id="prof-eng-waiver"
                    value={englishWaiverNote}
                    onChange={(e) => setEnglishWaiverNote(e.target.value)}
                    maxLength={240}
                  />
                </div>
              ) : null}
            </div>
          </div>

          </>}
          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={savingAcademics}
              aria-busy={savingAcademics}
              className="min-h-11 px-5"
            >
              {savingAcademics ? "Saving..." : "Save & continue"}
            </Button>
          </div>
        </form>
      </Card>)}

      {/* 2. Activities (up to 10) */}
      {step === 2 && (<Card className="space-y-5 rounded-2xl p-4 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-body font-semibold tracking-[-.01em] text-ink">
              Extracurricular activities ({initial.activities.length}/10)
            </h2>
            <p className="text-sm text-ink-2">
              Common App slots keep descriptions up to 150 characters.
            </p>
          </div>
        </div>

        {initial.activities.length < 3 ? (
          <div className="flex items-start gap-3 rounded-[12px] border border-accent-brand-border bg-accent-brand-tint px-4 py-3">
            <span className="num mt-0.5 text-sm font-semibold text-accent-brand-hover">{initial.activities.length}/3</span>
            <p className="text-sm text-ink">
              Add {3 - initial.activities.length} more {3 - initial.activities.length === 1 ? "activity" : "activities"}. Three is the minimum for a fair fit score and story check.
            </p>
          </div>
        ) : null}

        {initial.activities.length > 0 ? (
          <ul className="divide-y">
            {initial.activities.map((a) => (
              <li
                key={a.id}
                className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="text-sm font-semibold text-ink">
                    {a.title}
                    {a.role ? ` · ${a.role}` : ""}
                  </div>
                  {a.organization ? (
                    <div className="text-xs text-muted-foreground">
                      {a.organization}
                      {a.hoursPerWeek ? ` · ${a.hoursPerWeek} hrs/wk` : ""}
                      {a.weeksPerYear ? ` · ${a.weeksPerYear} wks/yr` : ""}
                    </div>
                  ) : null}
                  {a.description ? (
                    <p className="text-sm text-ink-2">{a.description}</p>
                  ) : null}
                  <ActivityTip activity={a} />
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="min-h-11 min-w-11"
                  aria-label={`Remove activity ${a.title}`}
                  onClick={() => void handleDeleteActivity(a.id)}
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
        ) : null}

        {initial.activities.length < 10 ? (
          <form onSubmit={handleAddActivity} className="space-y-3 border-t pt-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-1">
                <Label htmlFor="act-title">Activity title</Label>
                <Input
                  id="act-title"
                  value={actTitle}
                  onChange={(e) => setActTitle(e.target.value)}
                  maxLength={80}
                  required
                />
              </div>
              <div className="space-y-1">
                <div className="flex items-baseline justify-between gap-2">
                  <Label htmlFor="act-role">Position / role</Label>
                  <CharCount id="act-role-count" used={actRole.length} limit={COMMON_APP_LIMITS.role} />
                </div>
                <Input
                  id="act-role"
                  value={actRole}
                  onChange={(e) => setActRole(e.target.value.slice(0, COMMON_APP_LIMITS.role))}
                  maxLength={COMMON_APP_LIMITS.role}
                  aria-describedby="act-role-count"
                />
              </div>
              <div className="space-y-1">
                <div className="flex items-baseline justify-between gap-2">
                  <Label htmlFor="act-org">Organization</Label>
                  <CharCount id="act-org-count" used={actOrg.length} limit={COMMON_APP_LIMITS.organization} />
                </div>
                <Input
                  id="act-org"
                  value={actOrg}
                  onChange={(e) => setActOrg(e.target.value.slice(0, COMMON_APP_LIMITS.organization))}
                  maxLength={COMMON_APP_LIMITS.organization}
                  aria-describedby="act-org-count"
                />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-[1fr_110px_110px]">
              <div className="space-y-1">
                <div className="flex items-baseline justify-between gap-2">
                  <Label htmlFor="act-desc">Description</Label>
                  <CharCount id="act-desc-count" used={actDesc.length} limit={COMMON_APP_LIMITS.description} />
                </div>
                <Textarea
                  id="act-desc"
                  rows={2}
                  value={actDesc}
                  onChange={(e) => setActDesc(e.target.value.slice(0, COMMON_APP_LIMITS.description))}
                  maxLength={COMMON_APP_LIMITS.description}
                  aria-describedby="act-desc-count act-desc-tips"
                />
                <DescriptionChecks text={actDesc} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="act-hours">Hrs / wk</Label>
                <Input
                  id="act-hours"
                  type="number"
                  min={1}
                  max={80}
                  value={actHours}
                  onChange={(e) => setActHours(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="act-weeks">Wks / yr</Label>
                <Input
                  id="act-weeks"
                  type="number"
                  min={1}
                  max={52}
                  value={actWeeks}
                  onChange={(e) => setActWeeks(e.target.value)}
                />
              </div>
            </div>
            <Button
              type="submit"
              variant="secondary"
              disabled={busyActivity}
              className="min-h-11 px-4"
            >
              <Plus className="size-4" aria-hidden="true" />
              Add activity
            </Button>
          </form>
        ) : null}
      </Card>)}

      {/* 3. Honors (up to 5) */}
      {step === 3 && (<Card className="space-y-5 rounded-2xl p-4 md:p-6">
        <div>
          <h2 className="text-body font-semibold tracking-[-.01em] text-ink">
            Honors &amp; awards ({initial.honors.length}/5)
          </h2>
        </div>

        {initial.honors.length > 0 ? (
          <ul className="divide-y">
            {initial.honors.map((h) => (
              <li
                key={h.id}
                className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <span className="text-sm font-semibold text-ink">{h.title}</span>
                  {h.level || h.gradeLevel ? (
                    <span className="ml-2 text-xs text-muted-foreground">
                      {[h.level, h.gradeLevel].filter(Boolean).join(" · ")}
                    </span>
                  ) : null}
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="min-h-11 min-w-11"
                  aria-label={`Remove honor ${h.title}`}
                  onClick={() => void handleDeleteHonor(h.id)}
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
        ) : null}

        {initial.honors.length < 5 ? (
          <form onSubmit={handleAddHonor} className="grid gap-3 border-t pt-4 sm:grid-cols-2 lg:grid-cols-[1fr_160px_140px_auto] sm:items-end">
            <div className="space-y-1">
              <Label htmlFor="honor-title">Honor title</Label>
              <Input
                id="honor-title"
                value={honorTitle}
                onChange={(e) => setHonorTitle(e.target.value)}
                maxLength={100}
                required
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="honor-level">Recognition level</Label>
              <NativeSelect
        id="honor-level"
        
        value={honorLevel}
        onChange={(e) => setHonorLevel(e.target.value)}
              >
                {HONOR_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </NativeSelect>
            </div>
            <div className="space-y-1">
              <Label htmlFor="honor-grade">Grade</Label>
              <Input
                id="honor-grade"
                value={honorGrade}
                onChange={(e) => setHonorGrade(e.target.value)}
                maxLength={40}
              />
            </div>
            <Button
              type="submit"
              variant="secondary"
              disabled={busyHonor}
              className="min-h-11 px-4"
            >
              <Plus className="size-4" aria-hidden="true" />
              Add honor
            </Button>
          </form>
        ) : null}
      </Card>)}

      {/* 4. Campus Preferences */}
      {step === 4 && (<Card className="rounded-2xl p-4 md:p-6">
        <form onSubmit={savePreferences} className="space-y-5">
          <div>
            <h2 className="text-body font-semibold tracking-[-.01em] text-ink">Campus preferences</h2>
            <p className="text-sm text-ink-2">
              Campus preferences count for 20% of your fit score.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="pref-size">Campus size</Label>
              <NativeSelect
        id="pref-size"
        
        value={preferredSize}
        onChange={(e) =>
                  setPreferredSize(e.target.value as CollegeSize | "")
                }
              >
                <option value="">No preference</option>
                <option value="SMALL">Small (&lt;3,000)</option>
                <option value="MEDIUM">Medium (3,000–12,000)</option>
                <option value="LARGE">Large (12,000+)</option>
              </NativeSelect>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pref-setting">Setting</Label>
              <NativeSelect
        id="pref-setting"
        
        value={preferredSetting}
        onChange={(e) =>
                  setPreferredSetting(e.target.value as CampusSetting | "")
                }
              >
                <option value="">No preference</option>
                <option value="URBAN">Urban</option>
                <option value="SUBURBAN">Suburban</option>
                <option value="RURAL">Rural</option>
              </NativeSelect>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Preferred US regions</Label>
            <div className="flex flex-wrap gap-2">
              {REGIONS.map((region) => {
                const active = preferredRegions.includes(region);
                return (
                  <Button
                    key={region}
                    type="button"
                    variant={active ? "default" : "secondary"}
                    className="min-h-11 px-4"
                    onClick={() => toggleRegion(region)}
                  >
                    {region}
                  </Button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap gap-5 pt-1">
            <label className="flex min-h-11 items-center gap-2.5 text-sm text-ink">
              <input
                type="checkbox"
                className="size-5 accent-[#c2410c]"
                checked={needAid}
                onChange={(e) => setNeedAid(e.target.checked)}
              />
              Need financial aid
            </label>
            <label className="flex min-h-11 items-center gap-2.5 text-sm text-ink">
              <input
                type="checkbox"
                className="size-5 accent-[#c2410c]"
                checked={testOptionalOnly}
                onChange={(e) => setTestOptionalOnly(e.target.checked)}
              />
              Prefer test-optional / test-blind
            </label>
            <label className="flex min-h-11 items-center gap-2.5 text-sm text-ink">
              <input
                type="checkbox"
                className="size-5 accent-[#c2410c]"
                checked={earlyInterest}
                onChange={(e) => setEarlyInterest(e.target.checked)}
              />
              Considering Early Action / ED
            </label>
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              variant="secondary"
              disabled={savingPrefs}
              aria-busy={savingPrefs}
              className="min-h-11 px-5"
            >
              {savingPrefs ? "Saving..." : "Save preferences"}
            </Button>
          </div>
        </form>
      </Card>)}
    </div>
  );
}
