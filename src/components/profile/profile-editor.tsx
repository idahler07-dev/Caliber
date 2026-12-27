"use client";

import { Sheet, Dialog } from "@/components/ui/overlays";
import * as React from "react";
import { useRouter } from "next/navigation";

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
  try {
    const res = await fetch("/api/profile", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = (await res.json().catch(() => ({}))) as { error?: string };
    return { ok: res.ok, error: data.error };
  } catch {
    return { ok: false, error: "network_error" };
  }
}

/* A live Common App counter beside a field label: "12 / 50", red when over. */
function CharCount({ id, used, limit }: { id: string; used: number; limit: number }) {
  const over = used > limit;
  if (used < limit * 0.8) return null;
  return (
    <span
      id={id}
      className={cn("text-[13px] tabular-nums", over ? "font-medium text-bad-dark" : "text-muted-foreground")}
      aria-live="polite"
    >
      {used} / {limit}
    </span>
  );
}

/* Live checks under the description: starts with an action, shows a number. */
function DescriptionChecks({ text }: { text: string }) {
  if (!text.trim()) return null;
  const a = analyzeActivity({ title: "", role: "x", description: text });
  const checks = [
    { ok: a.hasActionVerb, label: "Starts with what you did" },
    { ok: a.hasNumber, label: "Shows a number" },
  ];
  return (
    <ul id="act-desc-tips" className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-[13px]">
      {checks.map((c) => (
        <li
          key={c.label}
          className={cn("inline-flex items-center gap-1.5", c.ok ? "text-ink" : "text-muted-foreground")}
        >
          <span
            aria-hidden="true"
            className={cn(
              "size-2 rounded-full",
              c.ok ? "bg-ok-dot" : "shadow-[inset_0_0_0_1.5px_var(--muted-foreground)]",
            )}
          />
          {c.label}
          <span className="sr-only">{c.ok ? ": yes" : ": not yet"}</span>
        </li>
      ))}
    </ul>
  );
}

/* One line under a saved activity: the first thing that would make it stronger. */
function ActivityTip({
  activity,
}: {
  activity: { title: string; role: string | null; organization: string | null; description: string | null };
}) {
  const a = analyzeActivity(activity);
  if (a.strong)
    return (
      <p className="text-[13px] text-muted-foreground">
        Within Common App limits, with an action and a result.
      </p>
    );
  return <p className="text-[13px] text-muted-foreground">{a.tips[0]}</p>;
}

function Choices<T extends string>({
  id,
  label,
  value,
  options,
  change,
}: {
  id: string;
  label: string;
  value: T;
  options: ReadonlyArray<readonly [T, string]>;
  change: (choice: T) => void;
}) {
  return (
    <fieldset id={id} tabIndex={-1} className="min-w-0 space-y-2">
      <legend className="text-sm font-medium">{label}</legend>
      <div className="flex flex-wrap gap-1.5">
        {options.map(([key, title]) => (
          <button
            key={key}
            type="button"
            className="min-h-11 rounded-full border border-line px-3 text-sm font-medium aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
            aria-pressed={value === key}
            onClick={() => change(key)}
          >
            {title}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

const steps = ["academics", "testing", "activities", "honors", "preferences"].map((id) => ({ id }));

export function ProfileEditor({
  initial,
  children,
}: {
  children: React.ReactNode;
  initial: ProfileEditorInitialProps;
}) {
  const router = useRouter();
  const [sheet, setSheet] = React.useState<"activity" | "honor" | null>(null);
  const [editing, setEditing] = React.useState("");
  const [deleting, setDeleting] = React.useState<{
    id: string;
    kind: "activity" | "honor";
    title: string;
  } | null>(null);
  const [changing, setChanging] = React.useState(false);
  const [actions, setActions] = React.useState("");

  const [step, setStep] = React.useState(-1);
  const focusField = React.useRef("");
  const editor = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    function sync(event?: Event) {
      // Native fragment links don't update Next's canonical URL. Synchronize
      // when navigating, so the next server refresh retains the section.
      if (event?.isTrusted) window.history.replaceState(null, "", location.href);
      const id = location.hash.slice(1);
      const index = steps.findIndex((item) => item.id === id);
      setStep(index);
      setSheet(null);
      setActions("");
      setDeleting(null);

      if (index >= 0 || id === "sections") {
        requestAnimationFrame(() => {
          editor.current?.scrollIntoView({ block: "start" });
          const field = focusField.current && document.getElementById(focusField.current);
          focusField.current = "";
          if (field) {
            if (field.id.startsWith("add-")) field.click();
            else field.focus();
            return;
          }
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
    }
    router.refresh();
  }

  const current = steps[step];

  // Academics & tests state
  const [schoolName, setSchoolName] = React.useState(initial.academics.schoolName);
  const [curriculum, setCurriculum] = React.useState(initial.academics.curriculum);
  const [gpaScale, setGpaScale] = React.useState<GradeScale | "">(initial.academics.gpaScale);
  const [gpaRaw, setGpaRaw] = React.useState(initial.academics.gpaRaw);
  const [manualGpa4, setManualGpa4] = React.useState(
    initial.academics.gpaNormalized4 !== null ? String(initial.academics.gpaNormalized4) : "",
  );
  const [intendedMajor, setIntendedMajor] = React.useState(initial.academics.intendedMajor);
  const [budgetText, setBudgetText] = React.useState(formatBudget(initial.academics.budgetUsd));
  const [satStatus, setSatStatus] = React.useState<SatStatus | "">(initial.academics.satStatus);
  const [satTakenScore, setSatTakenScore] = React.useState(initial.academics.satTakenScore);
  const [satTargetScore, setSatTargetScore] = React.useState(initial.academics.satTargetScore);
  const [satTestDate, setSatTestDate] = React.useState(initial.academics.satTestDate);
  const [studyWindow, setStudyWindow] = React.useState<StudyWindow | "">(initial.academics.studyWindow);
  const [englishTestType, setEnglishTestType] = React.useState<EnglishTestType>(
    initial.academics.englishTestType,
  );
  const [englishTestScore, setEnglishTestScore] = React.useState(initial.academics.englishTestScore);
  const [englishTestDate, setEnglishTestDate] = React.useState(initial.academics.englishTestDate);
  const [englishWaiverNote, setEnglishWaiverNote] = React.useState(initial.academics.englishWaiverNote);
  const [savingAcademics, setSavingAcademics] = React.useState(false);
  const [budgetError, setBudgetError] = React.useState("");
  const [gpaError, setGpaError] = React.useState("");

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
  const [preferredSetting, setPreferredSetting] = React.useState<CampusSetting | "">(
    initial.preferences.preferredSetting,
  );
  const [preferredRegions, setPreferredRegions] = React.useState<string[]>(
    initial.preferences.preferredRegions,
  );
  const [needAid, setNeedAid] = React.useState(initial.preferences.needAid);
  const [testOptionalOnly, setTestOptionalOnly] = React.useState(initial.preferences.testOptionalOnly);
  const [earlyInterest, setEarlyInterest] = React.useState(initial.preferences.earlyInterest);
  const [savingPrefs, setSavingPrefs] = React.useState(false);

  const resetUnsaved = React.useCallback(() => {
    setSchoolName(initial.academics.schoolName);
    setCurriculum(initial.academics.curriculum);
    setGpaScale(initial.academics.gpaScale);
    setGpaRaw(initial.academics.gpaRaw);
    setManualGpa4(
      initial.academics.gpaNormalized4 !== null ? String(initial.academics.gpaNormalized4) : "",
    );
    setIntendedMajor(initial.academics.intendedMajor);
    setBudgetText(formatBudget(initial.academics.budgetUsd));
    setBudgetError("");
    setGpaError("");
    setSatStatus(initial.academics.satStatus);
    setSatTakenScore(initial.academics.satTakenScore);
    setSatTargetScore(initial.academics.satTargetScore);
    setSatTestDate(initial.academics.satTestDate);
    setStudyWindow(initial.academics.studyWindow);
    setEnglishTestType(initial.academics.englishTestType);
    setEnglishTestScore(initial.academics.englishTestScore);
    setEnglishTestDate(initial.academics.englishTestDate);
    setEnglishWaiverNote(initial.academics.englishWaiverNote);
    setPreferredSize(initial.preferences.preferredSize);
    setPreferredSetting(initial.preferences.preferredSetting);
    setPreferredRegions(initial.preferences.preferredRegions);
    setNeedAid(initial.preferences.needAid);
    setTestOptionalOnly(initial.preferences.testOptionalOnly);
    setEarlyInterest(initial.preferences.earlyInterest);
  }, [initial]);

  const parsedManualGpa = manualGpa4.trim() ? Number(manualGpa4) : NaN;
  const previewGpa =
    gpaScale === "OTHER"
      ? Number.isFinite(parsedManualGpa) && parsedManualGpa >= 0 && parsedManualGpa <= 4
        ? Math.round(parsedManualGpa * 100) / 100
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
    if (step === 0) {
      if (gpaScale && gpaScale !== "OTHER" && gpaRaw.trim() && previewGpa === null) {
        setGpaError("That grade doesn't match the selected scale.");
        return;
      }
      if (
        gpaScale === "OTHER" &&
        manualGpa4.trim() &&
        (!Number.isFinite(parsedManualGpa) || parsedManualGpa < 0 || parsedManualGpa > 4)
      ) {
        setGpaError("Enter a US 4.0 estimate between 0.00 and 4.00.");
        return;
      }
      setGpaError("");
      const budgetTrimmed = budgetText.trim();
      const parsedBudget = budgetTrimmed ? parseUsd(budgetTrimmed) : null;
      if (budgetTrimmed && parsedBudget === null) {
        setBudgetError("Enter a whole dollar amount, like 20000.");
        return;
      }
      setBudgetError("");
    }
    setSavingAcademics(true);
    try {
      const takenNum = satTakenScore.trim() ? Number(satTakenScore) : null;
      const targetNum = satTargetScore.trim() ? Number(satTargetScore) : null;
      const manualNum = gpaScale === "OTHER" && manualGpa4.trim() ? Number(manualGpa4) : null;
      const clearEnglishScore = englishTestType === "NONE" || englishTestType === "WAIVER";
      const parsedBudget = budgetText.trim() ? parseUsd(budgetText) : null;

      const res = await callProfileApi("PATCH", {
        section: "academics",
        ...(step === 0
          ? {
              schoolName: schoolName.trim() || null,
              curriculum: curriculum.trim() || null,
              gpaScale: gpaScale || null,
              gpaRaw: gpaRaw.trim() || null,
              gpaNormalized4Manual: manualNum !== null && Number.isFinite(manualNum) ? manualNum : null,
              intendedMajor: intendedMajor.trim() || null,
              budgetUsd: parsedBudget,
            }
          : {
              satStatus: satStatus || null,
              satTakenScore:
                satStatus === "NOT_YET"
                  ? null
                  : takenNum !== null && Number.isFinite(takenNum)
                    ? takenNum
                    : null,
              satTargetScore: targetNum !== null && Number.isFinite(targetNum) ? targetNum : null,
              satTestDate: satTestDate || null,
              studyWindow: studyWindow || null,
              englishTestType,
              englishTestScore: clearEnglishScore ? null : englishTestScore.trim() || null,
              englishTestDate: clearEnglishScore ? null : englishTestDate || null,
              englishWaiverNote: englishTestType === "WAIVER" ? englishWaiverNote.trim() || null : null,
            }),
      });

      if (!res.ok) {
        toast.error(
          step === 0
            ? "Check your GPA and budget values and try saving again."
            : "Check your score ranges and try saving again.",
        );
        return;
      }
      toast.success(
        step === 0
          ? "Academics, budget, and college fit scores updated."
          : "Tests and college fit scores updated.",
      );
      refreshSection(location.hash === `#${steps[step].id}` ? steps[step + 1].id : undefined);
    } finally {
      setSavingAcademics(false);
    }
  }

  async function saveItem(entry: unknown) {
    return editing
      ? callProfileApi("PATCH", { section: "entry", id: editing, entry })
      : callProfileApi("POST", entry);
  }

  async function move(kind: "activity" | "honor", id: string, direction: "up" | "down") {
    setChanging(true);
    try {
      const result = await callProfileApi("PATCH", { section: "move", kind, id, direction });
      if (result.ok) {
        setActions("");
        refreshSection();
      } else toast.error("Could not move that item.");
    } finally {
      setChanging(false);
    }
  }

  function itemActions(
    kind: "activity" | "honor",
    item: { id: string; title: string },
    index: number,
    length: number,
    edit: () => void,
  ) {
    const { id, title } = item;
    return (
      <div className="shrink-0 text-right">
        <Button
          variant="ghost"
          className="min-h-11 px-2"
          aria-expanded={actions === id}
          aria-label={"More for " + title}
          onClick={() => setActions(actions === id ? "" : id)}
        >
          More
        </Button>
        {actions === id && (
          <div className="grid gap-1 text-sm [&>button]:min-h-11 [&>button]:px-1 [&>button]:font-medium">
            <button
              onClick={() => {
                edit();
                setEditing(id);
                setSheet(kind);
                setActions("");
              }}
            >
              Edit
            </button>
            {index > 0 && (
              <button disabled={changing} onClick={() => void move(kind, id, "up")}>
                Move up
              </button>
            )}
            {index + 1 < length && (
              <button disabled={changing} onClick={() => void move(kind, id, "down")}>
                Move down
              </button>
            )}
            <button className="text-bad-dark" onClick={() => setDeleting({ kind, id, title })}>
              Delete
            </button>
          </div>
        )}
      </div>
    );
  }

  async function handleAddActivity(e: React.FormEvent) {
    e.preventDefault();
    if (!actTitle.trim()) return;
    setBusyActivity(true);
    try {
      const hours = actHours.trim() ? Number(actHours) : null;
      const weeks = actWeeks.trim() ? Number(actWeeks) : null;
      const res = await saveItem({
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
          res.error === "limit_reached" ? "You can add up to 10 activities." : "Could not add that activity.",
        );
        return;
      }
      setActTitle("");
      setActRole("");
      setActOrg("");
      setActDesc("");
      setActHours("");
      setActWeeks("");
      setSheet(null);
      toast.success(editing ? "Activity updated." : "Activity added.");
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
      const res = await saveItem({
        kind: "honor",
        title: honorTitle.trim(),
        level: honorLevel || null,
        gradeLevel: honorGrade.trim() || null,
      });
      if (!res.ok) {
        toast.error(
          res.error === "limit_reached" ? "You can add up to 5 honors." : "Could not add that honor.",
        );
        return;
      }
      setHonorTitle("");
      setHonorGrade("");
      setSheet(null);
      toast.success(editing ? "Award updated." : "Award added.");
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
    <div
      ref={editor}
      className={current ? "mx-auto max-w-[640px] scroll-mt-20 space-y-4" : "scroll-mt-20 space-y-5"}
      onClick={(e) => {
        if (e.target instanceof Element) focusField.current = e.target.closest("a")?.dataset.field ?? "";
      }}
    >
      <Dialog
        open={!!deleting}
        title="Delete this entry?"
        description={deleting?.title}
        onOpenChange={(value) => {
          if (!value && !changing) setDeleting(null);
        }}
      >
        <div className="flex justify-end gap-2">
          <Button variant="secondary" disabled={changing} onClick={() => setDeleting(null)}>
            Cancel
          </Button>
          <Button
            disabled={changing}
            onClick={async () => {
              if (!deleting) return;
              setChanging(true);
              try {
                await (deleting.kind === "activity"
                  ? handleDeleteActivity(deleting.id)
                  : handleDeleteHonor(deleting.id));
                setDeleting(null);
                setActions("");
              } finally {
                setChanging(false);
              }
            }}
          >
            Delete
          </Button>
        </div>
      </Dialog>
      {!current ? (
        children
      ) : (
        <div className="flex items-center justify-between gap-2 text-sm font-medium">
          <a
            data-step-link
            className="inline-flex min-h-11 items-center"
            href="#sections"
            onClick={resetUnsaved}
          >
            Back to profile
          </a>
          <span>
            {step + 1} of {steps.length}
          </span>
        </div>
      )}
      {(step === 0 || step === 1) && (
        <Card className="rounded-2xl p-4 md:p-6">
          <form onSubmit={saveAcademics} className="space-y-6">
            {step === 0 ? (
              <>
                <div className="space-y-1">
                  <h2 className="text-xl font-semibold tracking-tight text-ink">Academics &amp; budget</h2>
                  <p className="text-sm text-ink-2">Your grades and budget help estimate college fit.</p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="prof-school">High school name</Label>
                    <Input
                      id="prof-school"
                      type="search"
                      autoComplete="organization"
                      value={schoolName}
                      onChange={(e) => setSchoolName(e.target.value)}
                      placeholder="Optional"
                      maxLength={120}
                    />
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="prof-curriculum">Curriculum</Label>
                    <div className="flex flex-wrap gap-1">
                      {["IB", "A-Level", "AP", "National"].map((v) => (
                        <button
                          key={v}
                          type="button"
                          aria-pressed={curriculum === v}
                          onClick={() => setCurriculum(v)}
                          className="min-h-11 rounded-full border px-2 text-sm aria-pressed:bg-ink aria-pressed:text-white"
                        >
                          {v}
                        </button>
                      ))}
                    </div>
                    <Input
                      placeholder="Other curriculum"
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
                      onChange={(e) => {
                        setGpaScale(e.target.value as GradeScale | "");
                        if (gpaError) setGpaError("");
                      }}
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
                          (≈ {previewGpa.toFixed(2)} on the US scale)
                        </span>
                      ) : null}
                    </Label>
                    <Input
                      id="prof-gpa-raw"
                      value={gpaRaw}
                      onChange={(e) => {
                        setGpaRaw(e.target.value);
                        if (gpaError) setGpaError("");
                      }}
                      aria-invalid={Boolean(gpaError && gpaScale !== "OTHER") || undefined}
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
                    {gpaError && gpaScale !== "OTHER" ? (
                      <p role="alert" className="text-[13px] text-bad-ink">
                        {gpaError}
                      </p>
                    ) : null}
                  </div>

                  {gpaScale === "OTHER" ? (
                    <div className="space-y-1.5 sm:col-span-2">
                      <Label htmlFor="prof-gpa-manual">Estimated 4.0 US equivalent (0.00–4.00)</Label>
                      <Input
                        id="prof-gpa-manual"
                        type="number"
                        step="0.01"
                        min={0}
                        max={4}
                        value={manualGpa4}
                        onChange={(e) => {
                          setManualGpa4(e.target.value);
                          if (gpaError) setGpaError("");
                        }}
                        aria-invalid={Boolean(gpaError) || undefined}
                        placeholder="3.70"
                      />
                      {gpaError ? (
                        <p role="alert" className="text-[13px] text-bad-ink">
                          {gpaError}
                        </p>
                      ) : null}
                    </div>
                  ) : null}

                  <div className="space-y-1.5">
                    <Label htmlFor="prof-major">Intended major</Label>
                    <Input
                      id="prof-major"
                      type="search"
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
                    <Label htmlFor="prof-budget">Family budget (USD)</Label>
                    <div className="relative">
                      <Input
                        id="prof-budget"
                        inputMode="numeric"
                        autoComplete="off"
                        value={budgetText}
                        onChange={(e) => {
                          setBudgetText(e.target.value);
                          if (budgetError) setBudgetError("");
                        }}
                        onBlur={() => {
                          const raw = budgetText.trim();
                          if (!raw) {
                            setBudgetError("");
                            return;
                          }
                          const usd = parseUsd(raw);
                          if (usd === null) {
                            setBudgetError("Enter a whole dollar amount, like 20000.");
                          } else {
                            setBudgetError("");
                            setBudgetText(formatBudget(usd));
                          }
                        }}
                        aria-invalid={Boolean(budgetError) || undefined}
                        placeholder="$20,000"
                        className="num pr-16"
                      />
                      <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted-foreground">
                        a year
                      </span>
                    </div>
                    {budgetError ? (
                      <p role="alert" className="text-[13px] text-bad-ink">
                        {budgetError}
                      </p>
                    ) : null}
                    <p className="text-[13px] text-muted-foreground">
                      Same number as Money &amp; Aid. Private.
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div>
                  <h2 className="text-xl font-semibold">Tests</h2>
                  <a
                    href="/sat#scores"
                    className="mb-4 flex min-h-11 items-center border-b text-sm font-medium"
                  >
                    Enter official SAT scores
                  </a>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <Choices<SatStatus | "">
                        id="prof-sat-status"
                        label="SAT status"
                        value={satStatus}
                        change={(next) => {
                          setSatStatus(next);
                          if (next === "NOT_YET") setSatTakenScore("");
                        }}
                        options={[
                          ["TAKEN", "Taken"],
                          ["BOOKED", "Booked"],
                          ["NOT_YET", "Not yet"],
                          ["", "Not set"],
                        ]}
                      />
                    </div>
                    {(satStatus === "TAKEN" || (satStatus !== "NOT_YET" && satTakenScore)) && (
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
                    )}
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
                        onChange={(e) => setStudyWindow(e.target.value as StudyWindow | "")}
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
                  <p className="mt-2 text-xs text-muted-foreground">{en.brand.collegeBoardDisclaimer}</p>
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
                            : englishValidity.status === "VALID" || englishValidity.status === "WAIVED"
                              ? "ok"
                              : "muted"
                      }
                    >
                      {englishValidity.label}
                    </Badge>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <Choices<EnglishTestType>
                        id="prof-eng-type"
                        label="English proof"
                        value={englishTestType}
                        change={setEnglishTestType}
                        options={[
                          ["IELTS", "IELTS"],
                          ["TOEFL", "TOEFL"],
                          ["DUOLINGO", "Duolingo"],
                          ["WAIVER", "Waiver"],
                          ["NONE", "None"],
                        ]}
                      />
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
              </>
            )}
            <div className="sticky bottom-0 z-10 -mx-2 flex items-center justify-between gap-2 border-t bg-surface px-2 py-3">
              <a
                className="inline-flex min-h-11 items-center px-2 text-sm font-medium"
                href={"#" + (steps[step + 1]?.id ?? "sections")}
                onClick={resetUnsaved}
              >
                Skip
              </a>
              <Button
                type="submit"
                disabled={savingAcademics}
                aria-busy={savingAcademics}
                className="min-h-11 px-5"
              >
                {savingAcademics ? "Saving..." : "Save and continue"}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* 2. Activities (up to 10) */}
      {step === 2 && (
        <Card className="space-y-5 rounded-2xl p-4 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-ink">
                Extracurricular activities ({initial.activities.length}/10)
              </h2>
            </div>
          </div>

          {initial.activities.length < 3 && (
            <p className="text-sm text-ink-2">Add 3 activities to see your story.</p>
          )}
          {initial.activities.length > 0 ? (
            <ul className="divide-y">
              {initial.activities.map((a, i) => (
                <li key={a.id} className="flex items-start justify-between gap-3 py-3 first:pt-0 last:pb-0">
                  <div className="min-w-0 space-y-0.5 [overflow-wrap:anywhere]">
                    <div className="text-sm font-semibold text-ink">
                      {a.title}
                      {a.role ? ` · ${a.role}` : ""}
                    </div>
                    {a.organization || a.hoursPerWeek || a.weeksPerYear ? (
                      <div className="text-xs text-muted-foreground">
                        {[
                          a.organization,
                          a.hoursPerWeek && a.hoursPerWeek + " hrs/wk",
                          a.weeksPerYear && a.weeksPerYear + " wks/yr",
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                      </div>
                    ) : null}
                    {a.description ? <p className="text-sm text-ink-2">{a.description}</p> : null}
                    <ActivityTip activity={a} />
                  </div>
                  {itemActions("activity", a, i, initial.activities.length, () => {
                    setActTitle(a.title);
                    setActRole(a.role ?? "");
                    setActOrg(a.organization ?? "");
                    setActDesc(a.description ?? "");
                    setActHours(String(a.hoursPerWeek ?? ""));
                    setActWeeks(String(a.weeksPerYear ?? ""));
                  })}
                </li>
              ))}
            </ul>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-2">
            {initial.activities.length < 10 && (
              <Button
                id="add-activity"
                className="min-h-11"
                onClick={() => {
                  setEditing("");
                  setActTitle("");
                  setActRole("");
                  setActOrg("");
                  setActDesc("");
                  setActHours("");
                  setActWeeks("");
                  setSheet("activity");
                }}
              >
                Add activity
              </Button>
            )}
            <a href="#honors" className="inline-flex min-h-11 items-center text-sm">
              Continue to awards
            </a>
          </div>
          <Sheet
            open={sheet === "activity"}
            title={editing ? "Edit activity" : "Add activity"}
            onOpenChange={(v) => {
              if (!v && !busyActivity) setSheet(null);
            }}
          >
            <form onSubmit={handleAddActivity} className="space-y-4">
              <div className="grid gap-3">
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
                    aria-describedby={actRole.length >= COMMON_APP_LIMITS.role * 0.8 ? "act-role-count" : undefined}
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <Label htmlFor="act-org">Organization</Label>
                    <CharCount
                      id="act-org-count"
                      used={actOrg.length}
                      limit={COMMON_APP_LIMITS.organization}
                    />
                  </div>
                  <Input
                    id="act-org"
                    value={actOrg}
                    onChange={(e) => setActOrg(e.target.value.slice(0, COMMON_APP_LIMITS.organization))}
                    maxLength={COMMON_APP_LIMITS.organization}
                    aria-describedby={
                      actOrg.length >= COMMON_APP_LIMITS.organization * 0.8 ? "act-org-count" : undefined
                    }
                  />
                </div>
              </div>
              <div className="grid gap-3">
                <div className="space-y-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <Label htmlFor="act-desc">Description</Label>
                    <CharCount
                      id="act-desc-count"
                      used={actDesc.length}
                      limit={COMMON_APP_LIMITS.description}
                    />
                  </div>
                  <Textarea
                    id="act-desc"
                    rows={2}
                    value={actDesc}
                    onChange={(e) => setActDesc(e.target.value.slice(0, COMMON_APP_LIMITS.description))}
                    maxLength={COMMON_APP_LIMITS.description}
                    aria-describedby={
                      [
                        actDesc.length >= COMMON_APP_LIMITS.description * 0.8 ? "act-desc-count" : "",
                        actDesc.trim() ? "act-desc-tips" : "",
                      ]
                        .filter(Boolean)
                        .join(" ") || undefined
                    }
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
              <Button type="submit" variant="secondary" disabled={busyActivity} className="min-h-11 px-4">
                Save activity
              </Button>
            </form>
          </Sheet>
        </Card>
      )}

      {/* 3. Honors (up to 5) */}
      {step === 3 && (
        <Card className="space-y-5 rounded-2xl p-4 md:p-6">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-ink">
              Honors &amp; awards ({initial.honors.length}/5)
            </h2>
          </div>

          {initial.honors.length > 0 ? (
            <ul className="divide-y">
              {initial.honors.map((h, i) => (
                <li
                  key={h.id}
                  className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0 [overflow-wrap:anywhere]">
                    <span className="text-sm font-semibold text-ink">{h.title}</span>
                    {h.level || h.gradeLevel ? (
                      <span className="ml-2 text-xs text-muted-foreground">
                        {[h.level, h.gradeLevel].filter(Boolean).join(" · ")}
                      </span>
                    ) : null}
                  </div>
                  {itemActions("honor", h, i, initial.honors.length, () => {
                    setHonorTitle(h.title);
                    setHonorLevel(h.level ?? "");
                    setHonorGrade(h.gradeLevel ?? "");
                  })}
                </li>
              ))}
            </ul>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-2">
            {initial.honors.length < 5 && (
              <Button
                id="add-honor"
                className="min-h-11"
                onClick={() => {
                  setEditing("");
                  setHonorTitle("");
                  setHonorLevel("School");
                  setHonorGrade("");
                  setSheet("honor");
                }}
              >
                Add award
              </Button>
            )}
            <a href="#preferences" className="inline-flex min-h-11 items-center text-sm">
              Continue to campus
            </a>
          </div>
          <Sheet
            open={sheet === "honor"}
            title={editing ? "Edit award" : "Add award"}
            onOpenChange={(v) => {
              if (!v && !busyHonor) setSheet(null);
            }}
          >
            <form onSubmit={handleAddHonor} className="grid gap-4">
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
                <Choices
                  id="honor-level"
                  label="Recognition level"
                  value={honorLevel}
                  change={setHonorLevel}
                  options={HONOR_LEVELS.map((v) => [v, v] as const)}
                />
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
              <Button type="submit" variant="secondary" disabled={busyHonor} className="min-h-11 px-4">
                Save award
              </Button>
            </form>
          </Sheet>
        </Card>
      )}

      {/* 4. Campus Preferences */}
      {step === 4 && (
        <Card className="rounded-2xl p-4 md:p-6">
          <form onSubmit={savePreferences} className="space-y-5">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-ink">Campus preferences</h2>
              <p className="text-sm text-ink-2">Campus preferences count for 20% of your fit score.</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Choices<CollegeSize | "">
                  id="pref-size"
                  label="Campus size"
                  value={preferredSize}
                  change={setPreferredSize}
                  options={[
                    ["", "Any"],
                    ["SMALL", "Small"],
                    ["MEDIUM", "Medium"],
                    ["LARGE", "Large"],
                  ]}
                />
                <p className="text-xs text-ink-2">Small is under 3,000 students. Large is over 12,000.</p>
              </div>
              <Choices<CampusSetting | "">
                id="pref-setting"
                label="Setting"
                value={preferredSetting}
                change={setPreferredSetting}
                options={[
                  ["", "Any"],
                  ["URBAN", "Urban"],
                  ["SUBURBAN", "Suburban"],
                  ["RURAL", "Rural"],
                ]}
              />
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
                  role="switch"
                  className="h-6 w-10 shrink-0 appearance-none rounded-full bg-ink-muted p-1 before:block before:size-4 before:rounded-full before:bg-white checked:bg-ink checked:before:translate-x-4 motion-safe:before:transition-transform"
                  checked={needAid}
                  onChange={(e) => setNeedAid(e.target.checked)}
                />
                I need financial aid
              </label>
              <label className="flex min-h-11 items-center gap-2.5 text-sm text-ink">
                <input
                  type="checkbox"
                  role="switch"
                  className="h-6 w-10 shrink-0 appearance-none rounded-full bg-ink-muted p-1 before:block before:size-4 before:rounded-full before:bg-white checked:bg-ink checked:before:translate-x-4 motion-safe:before:transition-transform"
                  checked={testOptionalOnly}
                  onChange={(e) => setTestOptionalOnly(e.target.checked)}
                />
                Only test-optional colleges
              </label>
              <label className="flex min-h-11 items-center gap-2.5 text-sm text-ink">
                <input
                  type="checkbox"
                  role="switch"
                  className="h-6 w-10 shrink-0 appearance-none rounded-full bg-ink-muted p-1 before:block before:size-4 before:rounded-full before:bg-white checked:bg-ink checked:before:translate-x-4 motion-safe:before:transition-transform"
                  checked={earlyInterest}
                  onChange={(e) => setEarlyInterest(e.target.checked)}
                />
                Considering Early Action / ED
              </label>
            </div>

            <div className="sticky bottom-0 z-10 -mx-2 flex items-center justify-between gap-2 border-t bg-surface px-2 py-3">
              <a
                className="inline-flex min-h-11 items-center px-2 text-sm font-medium"
                href={"#" + (steps[step + 1]?.id ?? "sections")}
                onClick={resetUnsaved}
              >
                Skip
              </a>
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
        </Card>
      )}
    </div>
  );
}
