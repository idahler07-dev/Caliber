/**
 * Builds the starting checklist for one application from a college's
 * requirements and aid data. Pure; items are editable by the student later.
 */

export type ChecklistInput = {
  platform: "COMMON_APP" | "UC" | "COALITION" | "DIRECT" | "OTHER";
  supplementCount: number;
  recCount: number;
  interviewPolicy: string | null;
  englishMinIelts: number | null;
  englishMinToefl: number | null;
  englishMinDet: number | null;
  englishWaiverAvailable: boolean;
  appFeeUsd: number | null;
  feeWaiverAvailable: boolean;
  testPolicy: string | null;
  aid: {
    isfaaAccepted: boolean;
    cssProfileRequired: boolean;
    cssFeeWaiverAvailable: boolean;
    meetsFullNeedIntl: boolean;
    meritAidIntl: boolean;
  } | null;
};

export type ChecklistItem = {
  groupName: "Application" | "Tests" | "Recommendations" | "Financial aid";
  title: string;
  notes?: string;
};

const PLATFORM_LABEL: Record<ChecklistInput["platform"], string> = {
  COMMON_APP: "Common App",
  UC: "UC application",
  COALITION: "Coalition application",
  DIRECT: "the college's own application portal",
  OTHER: "the application portal",
};

export function buildChecklist(input: ChecklistInput): ChecklistItem[] {
  const items: ChecklistItem[] = [];
  const platform = PLATFORM_LABEL[input.platform];

  items.push({
    groupName: "Application",
    title: `Complete the main application on ${platform}`,
  });
  if (input.supplementCount > 0) {
    items.push({
      groupName: "Application",
      title: `Write ${input.supplementCount} supplemental essay${input.supplementCount === 1 ? "" : "s"}`,
    });
  }
  if (input.appFeeUsd && input.appFeeUsd > 0) {
    items.push({
      groupName: "Application",
      title: input.feeWaiverAvailable
        ? `Pay the $${input.appFeeUsd} application fee or request a fee waiver`
        : `Pay the $${input.appFeeUsd} application fee`,
      notes: input.feeWaiverAvailable
        ? `${input.platform === "COMMON_APP" ? "Common App fee waivers" : "Fee waivers"} can be requested if you qualify; confirm on the college's site.`
        : undefined,
    });
  }
  if (input.interviewPolicy) {
    items.push({
      groupName: "Application",
      title: "Check the interview option",
      notes: input.interviewPolicy,
    });
  }

  const english: string[] = [];
  if (input.englishMinToefl) english.push(`TOEFL ${input.englishMinToefl}+`);
  if (input.englishMinIelts) english.push(`IELTS ${input.englishMinIelts}+`);
  if (input.englishMinDet) english.push(`Duolingo ${input.englishMinDet}+`);
  if (english.length > 0 || input.englishWaiverAvailable) {
    items.push({
      groupName: "Tests",
      title: input.englishWaiverAvailable
        ? "English proof: submit a score or check if you qualify for a waiver"
        : "Send an English test score",
      notes:
        (english.length > 0 ? `Minimums: ${english.join(", ")}. ` : "") +
        "English scores are usually valid for 2 years; check yours has not expired by the deadline.",
    });
  }
  if (input.testPolicy && /required/i.test(input.testPolicy)) {
    items.push({ groupName: "Tests", title: "Send official SAT® scores" });
  }

  if (input.recCount > 0) {
    items.push({
      groupName: "Recommendations",
      title: `Ask ${input.recCount} teacher${input.recCount === 1 ? "" : "s"} for recommendations`,
    });
    items.push({
      groupName: "Recommendations",
      title: "Counselor recommendation and school report",
    });
  }

  if (input.aid) {
    if (input.aid.cssProfileRequired) {
      items.push({
        groupName: "Financial aid",
        title: "Submit the CSS Profile",
        notes: input.aid.cssFeeWaiverAvailable
          ? "A CSS Profile fee waiver may be available for you."
          : undefined,
      });
    }
    if (input.aid.isfaaAccepted) {
      items.push({
        groupName: "Financial aid",
        title: "Submit the ISFAA (International Student Financial Aid Application)",
      });
    }
    if (!input.aid.cssProfileRequired && !input.aid.isfaaAccepted) {
      items.push({
        groupName: "Financial aid",
        title: "Find this college's aid form for international students",
        notes: input.aid.meetsFullNeedIntl
          ? "This college says it meets full need for international students."
          : "Aid for international students may be limited. Check before you apply.",
      });
    }
  }

  return items;
}
