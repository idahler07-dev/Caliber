"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, Lock, Search } from "lucide-react";
import type { BudgetBand, SatStatus } from "@/generated/prisma/client";
import { Button } from "@/components/ui/button";
import { CalHero } from "@/components/ui/cal";
import { Spinner } from "@/components/ui/c-ring";
import {
  Card,
  Checkbox,
  FieldError,
  Input,
  Label,
  Progress,
} from "@/components/ui/controls";
import { CaliberLogo } from "@/components/ui/logo";
import {
  BUDGET_BAND_META,
  GLOBAL_COUNTRIES,
  POPULAR_MAJORS,
  findCountryMeta,
  formatLocalBudgetRange,
} from "@/lib/admissions/countries";
import { cn } from "@/lib/utils";
import { en } from "@/messages/en";

export type InitialOnboardingData = {
  preferredName: string;
  ageConfirmed: boolean;
  gradeLevel: string;
  graduationYear: number | null;
  country: string;
  budgetBand: BudgetBand | "";
  intendedMajor: string;
  satStatus: SatStatus | "";
  satTakenScore: string;
  onboardingStep: number;
};

const GRADE_OPTIONS = ["Grade 9", "Grade 10", "Grade 11", "Grade 12", "Gap year"];
const START_YEAR_OPTIONS = [2027, 2028, 2029, 2030];
const BUDGET_ORDER: BudgetBand[] = [
  "UNDER_10K",
  "BAND_10K_20K",
  "BAND_20K_35K",
  "BAND_35K_55K",
  "FULL_PAY",
  "PREFER_NOT_TO_SAY",
];

export function OnboardingChat({
  initial,
}: {
  initial: InitialOnboardingData;
}) {
  const router = useRouter();
  const [step, setStep] = React.useState<number>(
    Math.min(5, Math.max(0, initial.onboardingStep)),
  );
  const [preferredName, setPreferredName] = React.useState(initial.preferredName);
  const [ageConfirmed, setAgeConfirmed] = React.useState(initial.ageConfirmed);
  const [gradeLevel, setGradeLevel] = React.useState(initial.gradeLevel);
  const [graduationYear, setGraduationYear] = React.useState<number | null>(
    initial.graduationYear,
  );
  const [country, setCountry] = React.useState(initial.country);
  const [countrySearch, setCountrySearch] = React.useState("");
  const [budgetBand, setBudgetBand] = React.useState<BudgetBand | "">(
    initial.budgetBand,
  );
  const [intendedMajor, setIntendedMajor] = React.useState(initial.intendedMajor);
  const [majorSearch, setMajorSearch] = React.useState("");
  const [satStatus, setSatStatus] = React.useState<SatStatus | "">(
    initial.satStatus,
  );
  const [satTakenScore, setSatTakenScore] = React.useState(initial.satTakenScore);

  const [errorMsg, setErrorMsg] = React.useState("");
  const [saving, setSaving] = React.useState(false);
  const [browserTimeZone, setBrowserTimeZone] = React.useState<string>("UTC");

  React.useEffect(() => {
    try {
      const detected = Intl.DateTimeFormat().resolvedOptions().timeZone;
      if (detected) setBrowserTimeZone(detected);
    } catch {
      setBrowserTimeZone("UTC");
    }
  }, []);

  const countryMeta = findCountryMeta(country);

  const filteredCountries = React.useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    if (!q) return GLOBAL_COUNTRIES.slice(0, 15);
    return GLOBAL_COUNTRIES.filter((c) =>
      c.name.toLowerCase().includes(q),
    ).slice(0, 18);
  }, [countrySearch]);

  const filteredMajors = React.useMemo(() => {
    const q = majorSearch.trim().toLowerCase();
    if (!q) return [...POPULAR_MAJORS];
    const matches = POPULAR_MAJORS.filter((m) => m.toLowerCase().includes(q));
    if (
      q.length >= 2 &&
      !matches.some((m) => m.toLowerCase() === q)
    ) {
      return [...matches, majorSearch.trim()];
    }
    return [...matches];
  }, [majorSearch]);

  const buildPatchPayload = (nextStep: number) => {
    const parsedSat = Number(satTakenScore);
    return {
      ...(preferredName.trim() ? { preferredName: preferredName.trim() } : {}),
      ...(ageConfirmed ? { ageConfirmed: true } : {}),
      ...(gradeLevel ? { gradeLevel } : {}),
      ...(graduationYear ? { graduationYear } : {}),
      ...(country ? { country } : {}),
      ...(budgetBand ? { budgetBand } : {}),
      ...(intendedMajor ? { intendedMajor } : {}),
      ...(satStatus ? { satStatus } : {}),
      timeZone: browserTimeZone || "UTC",
      satTakenScore:
        satStatus === "TAKEN" &&
        Number.isInteger(parsedSat) &&
        parsedSat >= 400 &&
        parsedSat <= 1600
          ? parsedSat
          : null,
      onboardingStep: nextStep,
    };
  };

  const persistProgress = (nextStep: number) => {
    void fetch("/api/onboarding", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(buildPatchPayload(nextStep)),
    }).catch(() => {});
  };

  const goToStep = (targetStep: number) => {
    setErrorMsg("");
    setStep(targetStep);
    persistProgress(targetStep);
  };

  const handleNext = () => {
    setErrorMsg("");

    if (step === 0) {
      if (!preferredName.trim()) {
        setErrorMsg("Tell Cal what to call you.");
        return;
      }
      if (!ageConfirmed) {
        setErrorMsg(en.onboarding.ageGateRequired);
        return;
      }
    }

    if (step === 4 && satStatus === "TAKEN" && satTakenScore.trim()) {
      const scoreNum = Number(satTakenScore);
      if (!Number.isInteger(scoreNum) || scoreNum < 400 || scoreNum > 1600) {
        setErrorMsg("Enter a total SAT score between 400 and 1600.");
        return;
      }
    }

    const next = Math.min(5, step + 1);
    goToStep(next);
  };

  const handleSkip = () => {
    if (step === 0 && !ageConfirmed) {
      setErrorMsg(en.onboarding.ageGateRequired);
      return;
    }
    goToStep(Math.min(5, step + 1));
  };

  const handleComplete = async () => {
    setErrorMsg("");
    if (!ageConfirmed) {
      setErrorMsg(en.onboarding.ageGateRequired);
      setStep(0);
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...buildPatchPayload(5),
          ageConfirmed: true,
        }),
      });
      if (!res.ok) {
        setErrorMsg("Could not finish setup. Check your 13+ age confirmation and try again.");
        return;
      }
      router.push("/home");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const progressPct = Math.round(((step + 1) / 6) * 100);

  return (
    <div className="min-h-screen bg-subtle">
      {/* Top progress bar & brand header */}
      <header className="sticky top-0 z-20 border-b bg-white/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/" className="inline-flex items-center">
            <CaliberLogo className="h-7" />
          </Link>
          <span className="text-xs font-semibold text-muted-foreground">
            {step < 5 ? `Question ${step + 1} of 5` : "Ready to match"}
          </span>
        </div>
        <Progress
          value={progressPct}
          aria-label="Onboarding progress"
          className="h-1 rounded-none"
        />
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="grid gap-8 md:grid-cols-[148px_minmax(0,1fr)] md:items-start">
          {/* Single CalHero per page */}
          <div className="flex flex-col items-center md:sticky md:top-24">
            <CalHero className="size-24 md:size-32" title="Cal, your Caliber guide" />
            <p className="mt-2 text-center text-xs font-medium text-muted-foreground">
              Stage 1 · ~45 sec
            </p>
          </div>

          <motion.div
            key={step}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-5"
          >
            {/* Completed conversation history */}
            <div className="space-y-2 text-sm">
              {preferredName && step > 0 ? (
                <div className="flex justify-end">
                  <span className="rounded-[18px] rounded-br-md bg-ink px-3.5 py-2 font-medium text-white">
                    {preferredName} · 13+ confirmed
                  </span>
                </div>
              ) : null}
              {gradeLevel && step > 1 ? (
                <div className="flex justify-end">
                  <span className="rounded-[18px] rounded-br-md bg-ink px-3.5 py-2 font-medium text-white">
                    {gradeLevel}
                    {graduationYear ? ` · Start ${graduationYear}` : ""}
                  </span>
                </div>
              ) : null}
              {country && step > 2 ? (
                <div className="flex justify-end">
                  <span className="rounded-[18px] rounded-br-md bg-ink px-3.5 py-2 font-medium text-white">
                    {country}
                  </span>
                </div>
              ) : null}
              {budgetBand && step > 3 ? (
                <div className="flex justify-end">
                  <span className="rounded-[18px] rounded-br-md bg-ink px-3.5 py-2 font-medium text-white">
                    {BUDGET_BAND_META[budgetBand].shortLabel}
                  </span>
                </div>
              ) : null}
              {step > 4 && (intendedMajor || satStatus) ? (
                <div className="flex justify-end">
                  <span className="rounded-[18px] rounded-br-md bg-ink px-3.5 py-2 font-medium text-white">
                    {[
                      intendedMajor || null,
                      satStatus === "TAKEN" && satTakenScore
                        ? `SAT ${satTakenScore}`
                        : satStatus === "BOOKED"
                          ? "SAT booked"
                          : satStatus === "NOT_YET"
                            ? "SAT not taken yet"
                            : null,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </div>
              ) : null}
            </div>

            <Card className="gap-5 p-6">
              {step === 0 ? (
                <div className="space-y-5">
                  <div className="rounded-[18px] rounded-bl-md bg-muted px-4 py-3 text-sm leading-relaxed text-ink">
                    Hi, I&apos;m Cal. I&apos;ll help you build a realistic US college list and aid plan. First, what should I call you?
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="onboarding-name">First name or nickname</Label>
                    <Input
                      id="onboarding-name"
                      value={preferredName}
                      onChange={(e) => {
                        setPreferredName(e.target.value);
                        if (errorMsg) setErrorMsg("");
                      }}
                      placeholder="e.g. Priya"
                    />
                  </div>

                  <div className="rounded-xl border bg-subtle p-3.5">
                    <div className="flex items-start gap-3">
                      <Checkbox
                        id="age-gate-checkbox"
                        checked={ageConfirmed}
                        onCheckedChange={(checked) => {
                          setAgeConfirmed(checked === true);
                          if (errorMsg) setErrorMsg("");
                        }}
                        className="mt-0.5"
                      />
                      <Label
                        htmlFor="age-gate-checkbox"
                        className="cursor-pointer font-medium leading-snug text-ink"
                      >
                        {en.onboarding.ageGateLabel}
                      </Label>
                    </div>
                    <p className="mt-1.5 pl-7 text-xs text-muted-foreground">
                      Caliber is only available to students aged 13 and older.
                    </p>
                  </div>
                </div>
              ) : null}

              {step === 1 ? (
                <div className="space-y-5">
                  <div className="rounded-[18px] rounded-bl-md bg-muted px-4 py-3 text-sm leading-relaxed text-ink">
                    Nice to meet you{preferredName ? `, ${preferredName}` : ""}. What grade are you in, and when do you want to start university?
                  </div>

                  <div className="space-y-2">
                    <Label>Current grade</Label>
                    <div className="flex flex-wrap gap-2">
                      {GRADE_OPTIONS.map((option) => (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setGradeLevel(option)}
                          className={cn(
                            "min-h-11 cursor-pointer rounded-full px-4 text-sm font-semibold transition-colors",
                            gradeLevel === option
                              ? "bg-ink text-white"
                              : "bg-white text-ink shadow-[inset_0_0_0_1px_var(--input)] hover:bg-subtle",
                          )}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>University start year</Label>
                    <div className="flex flex-wrap gap-2">
                      {START_YEAR_OPTIONS.map((year) => (
                        <button
                          key={year}
                          type="button"
                          onClick={() => setGraduationYear(year)}
                          className={cn(
                            "min-h-11 cursor-pointer rounded-full px-4 text-sm font-semibold transition-colors",
                            graduationYear === year
                              ? "bg-ink text-white"
                              : "bg-white text-ink shadow-[inset_0_0_0_1px_var(--input)] hover:bg-subtle",
                          )}
                        >
                          Fall {year}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}

              {step === 2 ? (
                <div className="space-y-4">
                  <div className="rounded-[18px] rounded-bl-md bg-muted px-4 py-3 text-sm leading-relaxed text-ink">
                    Where do you live? I&apos;ll show international aid policies, fee waivers, and deadlines in your time zone.
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="country-search">Search country</Label>
                    <div className="relative">
                      <Search
                        className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground"
                        aria-hidden="true"
                      />
                      <Input
                        id="country-search"
                        value={countrySearch}
                        onChange={(e) => setCountrySearch(e.target.value)}
                        placeholder="Type your country..."
                        className="pl-9"
                      />
                    </div>
                  </div>

                  <div className="flex max-h-56 flex-wrap gap-2 overflow-y-auto py-1">
                    {filteredCountries.map((c) => {
                      const active = country === c.name;
                      return (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => setCountry(c.name)}
                          className={cn(
                            "inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold transition-colors",
                            active
                              ? "bg-ink text-white"
                              : "bg-white text-ink shadow-[inset_0_0_0_1px_var(--input)] hover:bg-subtle",
                          )}
                        >
                          {active ? <Check className="size-3.5" aria-hidden="true" /> : null}
                          {c.name}
                        </button>
                      );
                    })}
                  </div>

                  {countryMeta ? (
                    <p className="rounded-xl bg-subtle px-3.5 py-2.5 text-xs leading-relaxed text-ink-2">
                      {countryMeta.aidTip}
                    </p>
                  ) : null}
                </div>
              ) : null}

              {step === 3 ? (
                <div className="space-y-4">
                  <div className="rounded-[18px] rounded-bl-md bg-muted px-4 py-3 text-sm leading-relaxed text-ink">
                    How much can your family pay per year toward tuition and living?
                  </div>

                  <div className="grid gap-2">
                    {BUDGET_ORDER.map((band) => {
                      const meta = BUDGET_BAND_META[band];
                      const localEst = formatLocalBudgetRange(band, country);
                      const active = budgetBand === band;
                      return (
                        <button
                          key={band}
                          type="button"
                          onClick={() => setBudgetBand(band)}
                          className={cn(
                            "flex min-h-12 w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-4 py-2.5 text-left transition-colors",
                            active
                              ? "bg-ink text-white"
                              : "bg-white text-ink shadow-[inset_0_0_0_1px_var(--input)] hover:bg-subtle",
                          )}
                        >
                          <span className="text-sm font-semibold">{meta.label}</span>
                          {localEst ? (
                            <span
                              className={cn(
                                "text-xs font-medium",
                                active ? "text-white/80" : "text-muted-foreground",
                              )}
                            >
                              {localEst}
                            </span>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>

                  <p className="flex items-start gap-2 rounded-xl bg-subtle px-3.5 py-2.5 text-xs leading-relaxed text-ink-2">
                    <Lock className="mt-0.5 size-3.5 shrink-0 text-cal" aria-hidden="true" />
                    {en.onboarding.budgetPrivacy}
                  </p>
                </div>
              ) : null}

              {step === 4 ? (
                <div className="space-y-5">
                  <div className="rounded-[18px] rounded-bl-md bg-muted px-4 py-3 text-sm leading-relaxed text-ink">
                    Last question: what do you want to study, and where are you with the SAT?
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="major-search">Intended major</Label>
                    <Input
                      id="major-search"
                      value={majorSearch}
                      onChange={(e) => setMajorSearch(e.target.value)}
                      placeholder="Search or type any major..."
                    />
                    <div className="flex flex-wrap gap-2 pt-1">
                      {filteredMajors.map((major) => (
                        <button
                          key={major}
                          type="button"
                          onClick={() => setIntendedMajor(major)}
                          className={cn(
                            "min-h-11 cursor-pointer rounded-full px-3.5 text-sm font-semibold transition-colors",
                            intendedMajor === major
                              ? "bg-ink text-white"
                              : "bg-white text-ink shadow-[inset_0_0_0_1px_var(--input)] hover:bg-subtle",
                          )}
                        >
                          {major}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2 border-t pt-4">
                    <Label>SAT status</Label>
                    <div className="flex flex-wrap gap-2">
                      {(
                        [
                          { id: "TAKEN", label: "Already taken" },
                          { id: "BOOKED", label: "Booked" },
                          { id: "NOT_YET", label: "Not yet" },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setSatStatus(opt.id)}
                          className={cn(
                            "min-h-11 cursor-pointer rounded-full px-4 text-sm font-semibold transition-colors",
                            satStatus === opt.id
                              ? "bg-ink text-white"
                              : "bg-white text-ink shadow-[inset_0_0_0_1px_var(--input)] hover:bg-subtle",
                          )}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    {satStatus === "TAKEN" ? (
                      <div className="pt-2">
                        <Label htmlFor="sat-taken-score">Total SAT score (400–1600)</Label>
                        <Input
                          id="sat-taken-score"
                          inputMode="numeric"
                          value={satTakenScore}
                          onChange={(e) => {
                            setSatTakenScore(e.target.value);
                            if (errorMsg) setErrorMsg("");
                          }}
                          placeholder="e.g. 1380"
                          className="mt-1.5 max-w-[200px]"
                        />
                      </div>
                    ) : null}
                  </div>
                </div>
              ) : null}

              {step === 5 ? (
                <div className="space-y-5">
                  <div className="rounded-[18px] rounded-bl-md bg-muted px-4 py-3 text-sm leading-relaxed text-ink">
                    Here is your starting profile. You can refine GPA, English tests, and activities from Home anytime.
                  </div>

                  <div className="divide-y rounded-2xl border bg-subtle/50">
                    {[
                      {
                        label: "Name & age gate",
                        value: `${preferredName || "Not set"} · 13+ confirmed`,
                        targetStep: 0,
                      },
                      {
                        label: "Grade & start year",
                        value:
                          [gradeLevel, graduationYear ? `Fall ${graduationYear}` : null]
                            .filter(Boolean)
                            .join(" · ") || "Skipped — add later in Profile",
                        targetStep: 1,
                      },
                      {
                        label: "Country",
                        value: country || "Skipped — add later in Profile",
                        targetStep: 2,
                      },
                      {
                        label: "Family budget band",
                        value: budgetBand
                          ? BUDGET_BAND_META[budgetBand].label
                          : "Skipped — add later in Profile",
                        targetStep: 3,
                      },
                      {
                        label: "Major & SAT",
                        value:
                          [
                            intendedMajor || null,
                            satStatus === "TAKEN" && satTakenScore
                              ? `SAT ${satTakenScore}`
                              : satStatus === "BOOKED"
                                ? "SAT booked"
                                : satStatus === "NOT_YET"
                                  ? "SAT not taken yet"
                                  : null,
                          ]
                            .filter(Boolean)
                            .join(" · ") || "Skipped — add later in Profile",
                        targetStep: 4,
                      },
                    ].map((row) => (
                      <div
                        key={row.label}
                        className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
                      >
                        <div>
                          <div className="text-xs font-semibold uppercase tracking-[0.05em] text-muted-foreground">
                            {row.label}
                          </div>
                          <div className="text-sm font-semibold text-ink">
                            {row.value}
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => goToStep(row.targetStep)}
                        >
                          Change
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              <FieldError msg={errorMsg} />

              <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                <div className="flex items-center gap-2">
                  {step > 0 ? (
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => goToStep(step - 1)}
                      disabled={saving}
                    >
                      <ArrowLeft className="size-4" aria-hidden="true" />
                      Back
                    </Button>
                  ) : null}
                  {step > 0 && step < 5 ? (
                    <Button
                      type="button"
                      variant="soft"
                      onClick={handleSkip}
                      disabled={saving}
                    >
                      Skip for now
                    </Button>
                  ) : null}
                </div>

                {step < 5 ? (
                  <Button type="button" size="lg" onClick={handleNext}>
                    Continue
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Button>
                ) : (
                  <Button
                    type="button"
                    size="lg"
                    onClick={handleComplete}
                    disabled={saving}
                  >
                    {saving ? (
                      <>
                        <Spinner />
                        Building matches...
                      </>
                    ) : (
                      <>
                        Looks right, show my colleges
                        <ArrowRight className="size-4" aria-hidden="true" />
                      </>
                    )}
                  </Button>
                )}
              </div>
            </Card>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
