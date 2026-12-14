export type ProfileCompletionInput = {
  ageConfirmedAt?: Date | string | null;
  preferredName?: string | null;
  gradeLevel?: string | null;
  graduationYear?: number | null;
  country?: string | null;
  budgetBand?: string | null;
  intendedMajor?: string | null;
  satStatus?: string | null;
  satTakenScore?: number | null;
  satTargetScore?: number | null;
  gpaNormalized4?: number | null;
  gpaRaw?: string | null;
  englishTestType?: string | null;
  studyWindow?: string | null;
  activitiesCount?: number;
  honorsCount?: number;
  listCount?: number;
};

export type SetupChecklistItem = {
  id: string;
  title: string;
  minutes: number;
  done: boolean;
  href: string;
};

export type ProfileCompletionSummary = {
  percent: number;
  stage2CompleteCount: number;
  stage2TotalCount: number;
  topFixes: string[];
  checklist: SetupChecklistItem[];
};

export function computeProfileCompletion(
  input: ProfileCompletionInput,
): ProfileCompletionSummary {
  let score = 0;

  if (input.preferredName && input.ageConfirmedAt) score += 8;
  if (input.gradeLevel && input.graduationYear) score += 8;
  if (input.country) score += 8;
  if (input.budgetBand) score += 8;
  if (input.intendedMajor || input.satStatus) score += 8;

  const hasGpa = Boolean(
    input.gpaNormalized4 !== null && input.gpaNormalized4 !== undefined,
  ) || Boolean(input.gpaRaw);
  const hasSat = Boolean(input.satTakenScore) || input.satStatus === "BOOKED";
  const hasEnglish = Boolean(
    input.englishTestType && input.englishTestType !== "NONE",
  );
  const hasActivities = (input.activitiesCount ?? 0) >= 1;
  const hasTargetAndStudy = Boolean(input.satTargetScore && input.studyWindow);
  const hasList = (input.listCount ?? 0) >= 3;

  if (hasGpa) score += 15;
  if (hasSat) score += 15;
  if (hasEnglish) score += 10;
  if (hasActivities) score += 10;
  if (hasTargetAndStudy) score += 10;

  const checklist: SetupChecklistItem[] = [
    {
      id: "gpa",
      title: "Add GPA & grading scale",
      minutes: 3,
      done: hasGpa,
      href: "/profile",
    },
    {
      id: "sat",
      title: "Add SAT score or book diagnostic",
      minutes: 5,
      done: hasSat,
      href: "/sat",
    },
    {
      id: "english",
      title: "Add English test or waiver",
      minutes: 2,
      done: hasEnglish,
      href: "/profile",
    },
    {
      id: "activities",
      title: "Add extracurricular activities",
      minutes: 10,
      done: hasActivities,
      href: "/profile",
    },
    {
      id: "list",
      title: "Save colleges to your list",
      minutes: 5,
      done: hasList,
      href: "/colleges/explore",
    },
  ];

  const topFixes = checklist
    .filter((item) => !item.done)
    .slice(0, 3)
    .map((item) => `${item.title} · ${item.minutes} min`);

  const stage2CompleteCount = checklist.filter((c) => c.done).length;

  return {
    percent: Math.min(100, score),
    stage2CompleteCount,
    stage2TotalCount: checklist.length,
    topFixes,
    checklist,
  };
}
