import "dotenv/config";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import {
  ApplicationPlatform,
  ApplicationRoundType,
  DeadlineTimeRule,
  IntlAidPolicy,
  PrismaClient,
  TestPolicy,
} from "../src/generated/prisma/client";
import {
  collegeColumns,
  isDefaultImport,
  loadCollegeRecords,
  type CollegeRecord,
} from "../src/lib/admissions/college-data";

/**
 * Loads every college in data/colleges/*.json into the database.
 *
 *   pnpm colleges:import          degree-granting colleges that are open (about 3,850)
 *   pnpm colleges:import --all    also certificate-only and closed schools (about 6,270)
 *   --if-changed                  skip when this data was already loaded (used on deploy)
 *
 * Rebuild the JSON from new Scorecard / HUD files with scripts/build-colleges-data.py.
 * Safe to re-run: it matches on Scorecard ID. An aid or test policy set by hand
 * is kept, unless the curated list in this file covers that college.
 */

const BATCH_SIZE = 25;

export function deduplicateSlug(
  rawSlug: string,
  state: string,
  scorecardId: number,
  usedSlugs: Set<string>,
): string {
  const safeBase = rawSlug.startsWith("sample-") ? `us-${rawSlug}` : rawSlug;
  let candidate = safeBase;
  if (usedSlugs.has(candidate)) {
    const statePart = state.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
    candidate = statePart ? `${safeBase}-${statePart}` : `${safeBase}-${scorecardId}`;
  }
  if (usedSlugs.has(candidate)) {
    candidate = `${safeBase}-${scorecardId}`;
  }
  usedSlugs.add(candidate);
  return candidate;
}

type CuratedRound = {
  name: string;
  roundType: ApplicationRoundType;
  deadlineAt: string;
  timeRule?: DeadlineTimeRule;
  collegeTimeZone: string;
  isBinding?: boolean;
  isRestrictive?: boolean;
};

export type CuratedCollegeOverlay = {
  matchNames: string[];
  shortName?: string;
  testPolicy?: TestPolicy;
  popularMajors?: string[];
  aid: {
    intlAidPolicy: IntlAidPolicy;
    meetsFullNeedIntl: boolean;
    meritAidIntl: boolean;
    isfaaAccepted: boolean;
    cssProfileRequired: boolean;
    cssFeeWaiverAvailable: boolean;
    avgIntlAwardUsd?: number;
    aidDeadlineNote?: string;
  };
  requirements?: {
    platform?: ApplicationPlatform;
    commonAppRequired?: boolean;
    supplementCount?: number;
    recCount?: number;
    englishMinIelts?: number;
    englishMinToefl?: number;
    englishMinDet?: number;
    englishWaiverAvailable?: boolean;
    appFeeUsd?: number;
    feeWaiverAvailable?: boolean;
  };
  rounds?: CuratedRound[];
};

// Curated verified international aid, requirements, and rounds for top US universities.
// Note: These supplement Scorecard's federal admissions/cost/size stats.
export const CURATED_OVERLAYS: CuratedCollegeOverlay[] = [
  {
    matchNames: ["Massachusetts Institute of Technology"],
    shortName: "MIT",
    testPolicy: "REQUIRED",
    popularMajors: ["Computer Science", "Mechanical Engineering", "Mathematics", "Physics"],
    aid: {
      intlAidPolicy: "NEED_BLIND",
      meetsFullNeedIntl: true,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 68500,
      aidDeadlineNote: "CSS Profile + tax/income docs via IDOC.",
    },
    requirements: {
      platform: "DIRECT",
      commonAppRequired: false,
      supplementCount: 5,
      recCount: 2,
      englishMinIelts: 7.0,
      englishMinToefl: 90,
      englishMinDet: 120,
      englishWaiverAvailable: true,
      appFeeUsd: 75,
      feeWaiverAvailable: true,
    },
    rounds: [
      {
        name: "Early Action",
        roundType: "EA",
        deadlineAt: "2026-11-01T23:59:00-05:00",
        collegeTimeZone: "America/New_York",
      },
      {
        name: "Regular Action",
        roundType: "RD",
        deadlineAt: "2027-01-05T23:59:00-05:00",
        collegeTimeZone: "America/New_York",
      },
    ],
  },
  {
    matchNames: ["Harvard University"],
    shortName: "Harvard",
    testPolicy: "REQUIRED",
    popularMajors: ["Economics", "Computer Science", "Government", "Applied Mathematics"],
    aid: {
      intlAidPolicy: "NEED_BLIND",
      meetsFullNeedIntl: true,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 71000,
    },
    requirements: {
      platform: "COMMON_APP",
      commonAppRequired: true,
      supplementCount: 5,
      recCount: 2,
      englishWaiverAvailable: true,
      appFeeUsd: 85,
      feeWaiverAvailable: true,
    },
    rounds: [
      {
        name: "Restrictive Early Action",
        roundType: "REA",
        deadlineAt: "2026-11-01T23:59:00-05:00",
        collegeTimeZone: "America/New_York",
        isRestrictive: true,
      },
      {
        name: "Regular Decision",
        roundType: "RD",
        deadlineAt: "2027-01-01T23:59:00-05:00",
        collegeTimeZone: "America/New_York",
      },
    ],
  },
  {
    matchNames: ["Princeton University"],
    shortName: "Princeton",
    testPolicy: "REQUIRED",
    popularMajors: ["Computer Science", "Public Policy", "Economics", "Operations Research"],
    aid: {
      intlAidPolicy: "NEED_BLIND",
      meetsFullNeedIntl: true,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 72000,
      aidDeadlineNote: "Uses Princeton Financial Aid Application (PFAA) instead of CSS Profile.",
    },
    requirements: {
      platform: "COMMON_APP",
      commonAppRequired: true,
      supplementCount: 4,
      recCount: 2,
      englishWaiverAvailable: true,
      appFeeUsd: 70,
      feeWaiverAvailable: true,
    },
    rounds: [
      {
        name: "Single-Choice Early Action",
        roundType: "REA",
        deadlineAt: "2026-11-01T23:59:00-05:00",
        collegeTimeZone: "America/New_York",
        isRestrictive: true,
      },
      {
        name: "Regular Decision",
        roundType: "RD",
        deadlineAt: "2027-01-01T23:59:00-05:00",
        collegeTimeZone: "America/New_York",
      },
    ],
  },
  {
    matchNames: ["Yale University"],
    shortName: "Yale",
    testPolicy: "REQUIRED",
    popularMajors: ["Economics", "Computer Science", "Political Science", "History"],
    aid: {
      intlAidPolicy: "NEED_BLIND",
      meetsFullNeedIntl: true,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 71500,
    },
    requirements: {
      platform: "COMMON_APP",
      commonAppRequired: true,
      supplementCount: 5,
      recCount: 2,
      englishMinIelts: 7.0,
      englishMinToefl: 100,
      englishMinDet: 120,
      englishWaiverAvailable: true,
      appFeeUsd: 80,
      feeWaiverAvailable: true,
    },
    rounds: [
      {
        name: "Single-Choice Early Action",
        roundType: "REA",
        deadlineAt: "2026-11-01T23:59:00-05:00",
        collegeTimeZone: "America/New_York",
        isRestrictive: true,
      },
      {
        name: "Regular Decision",
        roundType: "RD",
        deadlineAt: "2027-01-02T23:59:00-05:00",
        collegeTimeZone: "America/New_York",
      },
    ],
  },
  {
    matchNames: ["Amherst College"],
    shortName: "Amherst",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Economics", "Mathematics", "Computer Science", "Political Science"],
    aid: {
      intlAidPolicy: "NEED_BLIND",
      meetsFullNeedIntl: true,
      meritAidIntl: false,
      isfaaAccepted: true,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 73000,
    },
    requirements: {
      platform: "COMMON_APP",
      commonAppRequired: true,
      supplementCount: 1,
      recCount: 2,
      englishMinIelts: 7.5,
      englishMinToefl: 100,
      englishMinDet: 130,
      englishWaiverAvailable: true,
      appFeeUsd: 65,
      feeWaiverAvailable: true,
    },
    rounds: [
      {
        name: "Early Decision",
        roundType: "ED",
        deadlineAt: "2026-11-01T23:59:00-05:00",
        collegeTimeZone: "America/New_York",
        isBinding: true,
      },
      {
        name: "Regular Decision",
        roundType: "RD",
        deadlineAt: "2027-01-03T23:59:00-05:00",
        collegeTimeZone: "America/New_York",
      },
    ],
  },
  {
    matchNames: ["Bowdoin College"],
    shortName: "Bowdoin",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Government", "Economics", "Mathematics", "Environmental Studies"],
    aid: {
      intlAidPolicy: "NEED_BLIND",
      meetsFullNeedIntl: true,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 69000,
    },
    requirements: {
      platform: "COMMON_APP",
      commonAppRequired: true,
      supplementCount: 1,
      recCount: 2,
      englishMinIelts: 7.0,
      englishMinToefl: 100,
      englishMinDet: 120,
      englishWaiverAvailable: true,
      appFeeUsd: 65,
      feeWaiverAvailable: true,
    },
  },
  {
    matchNames: ["Dartmouth College"],
    shortName: "Dartmouth",
    testPolicy: "REQUIRED",
    popularMajors: ["Economics", "Computer Science", "Government", "Engineering Sciences"],
    aid: {
      intlAidPolicy: "NEED_BLIND",
      meetsFullNeedIntl: true,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 70000,
    },
    requirements: {
      platform: "COMMON_APP",
      commonAppRequired: true,
      supplementCount: 3,
      recCount: 2,
      englishWaiverAvailable: true,
      appFeeUsd: 80,
      feeWaiverAvailable: true,
    },
    rounds: [
      {
        name: "Early Decision",
        roundType: "ED",
        deadlineAt: "2026-11-01T23:59:00-05:00",
        collegeTimeZone: "America/New_York",
        isBinding: true,
      },
      {
        name: "Regular Decision",
        roundType: "RD",
        deadlineAt: "2027-01-02T23:59:00-05:00",
        collegeTimeZone: "America/New_York",
      },
    ],
  },
  {
    matchNames: ["Brown University"],
    shortName: "Brown",
    testPolicy: "REQUIRED",
    popularMajors: ["Computer Science", "Economics", "Applied Mathematics", "Biology"],
    aid: {
      intlAidPolicy: "NEED_BLIND",
      meetsFullNeedIntl: true,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 66000,
    },
    requirements: {
      platform: "COMMON_APP",
      commonAppRequired: true,
      supplementCount: 3,
      recCount: 2,
      englishMinIelts: 8.0,
      englishMinToefl: 105,
      englishMinDet: 130,
      englishWaiverAvailable: true,
      appFeeUsd: 75,
      feeWaiverAvailable: true,
    },
  },
  {
    matchNames: ["University of Notre Dame"],
    shortName: "Notre Dame",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Finance", "Computer Science", "Economics", "Political Science"],
    aid: {
      intlAidPolicy: "NEED_BLIND",
      meetsFullNeedIntl: true,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 58000,
    },
  },
  {
    matchNames: ["Georgetown University"],
    shortName: "Georgetown",
    testPolicy: "REQUIRED",
    popularMajors: ["International Politics", "Finance", "Economics", "Government"],
    aid: {
      intlAidPolicy: "NEED_BLIND",
      meetsFullNeedIntl: false,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 62000,
      aidDeadlineNote: "Need-blind in admissions for international applicants, but international aid is limited and competitive.",
    },
    requirements: {
      platform: "DIRECT",
      commonAppRequired: false,
      supplementCount: 3,
      recCount: 1,
      englishWaiverAvailable: true,
      appFeeUsd: 75,
      feeWaiverAvailable: true,
    },
  },
  {
    matchNames: ["Stanford University"],
    shortName: "Stanford",
    testPolicy: "REQUIRED",
    popularMajors: ["Computer Science", "Engineering", "Human Biology", "Economics"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 67500,
    },
    requirements: {
      platform: "COMMON_APP",
      commonAppRequired: true,
      supplementCount: 5,
      recCount: 2,
      englishWaiverAvailable: true,
      appFeeUsd: 90,
      feeWaiverAvailable: true,
    },
    rounds: [
      {
        name: "Restrictive Early Action",
        roundType: "REA",
        deadlineAt: "2026-11-01T23:59:00-08:00",
        collegeTimeZone: "America/Los_Angeles",
        isRestrictive: true,
      },
      {
        name: "Regular Decision",
        roundType: "RD",
        deadlineAt: "2027-01-05T23:59:00-08:00",
        collegeTimeZone: "America/Los_Angeles",
      },
    ],
  },
  {
    matchNames: ["Columbia University in the City of New York"],
    shortName: "Columbia",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Computer Science", "Economics", "Political Science", "Operations Research"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: false,
      isfaaAccepted: true,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 71000,
    },
  },
  {
    matchNames: ["University of Pennsylvania"],
    shortName: "Penn",
    testPolicy: "REQUIRED",
    popularMajors: ["Finance", "Computer Science", "Economics", "Nursing"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 67000,
    },
  },
  {
    matchNames: ["Cornell University"],
    shortName: "Cornell",
    testPolicy: "REQUIRED",
    popularMajors: ["Computer Science", "Engineering", "Hotel Administration", "Biology"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 63000,
    },
  },
  {
    matchNames: ["California Institute of Technology"],
    shortName: "Caltech",
    testPolicy: "REQUIRED",
    popularMajors: ["Computer Science", "Physics", "Mathematics", "Mechanical Engineering"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 69000,
    },
  },
  {
    matchNames: ["University of Chicago"],
    shortName: "UChicago",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Economics", "Mathematics", "Computer Science", "Public Policy"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: true,
      isfaaAccepted: true,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 64000,
    },
  },
  {
    matchNames: ["Duke University"],
    shortName: "Duke",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Computer Science", "Economics", "Public Policy", "Biology"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 65000,
    },
  },
  {
    matchNames: ["Northwestern University"],
    shortName: "Northwestern",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Economics", "Journalism", "Computer Science", "Industrial Engineering"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 63000,
    },
  },
  {
    matchNames: ["Johns Hopkins University"],
    shortName: "Johns Hopkins",
    testPolicy: "REQUIRED",
    popularMajors: ["Biomedical Engineering", "Neuroscience", "Public Health", "Computer Science"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 60000,
    },
  },
  {
    matchNames: ["Rice University"],
    shortName: "Rice",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Computer Science", "Mechanical Engineering", "Biosciences", "Economics"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 59000,
    },
  },
  {
    matchNames: ["Vanderbilt University"],
    shortName: "Vanderbilt",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Economics", "Computer Science", "Human & Organizational Dev", "Neuroscience"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 64000,
    },
  },
  {
    matchNames: ["Washington University in St Louis"],
    shortName: "WashU",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Computer Science", "Finance", "Biology", "Economics"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 62000,
    },
  },
  {
    matchNames: ["Emory University"],
    shortName: "Emory",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Business Administration", "Biology", "Economics", "Neuroscience"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 56000,
    },
  },
  {
    matchNames: ["Tufts University"],
    shortName: "Tufts",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["International Relations", "Computer Science", "Economics", "Biology"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 61000,
    },
  },
  {
    matchNames: ["Williams College"],
    shortName: "Williams",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Economics", "Computer Science", "Mathematics", "Political Science"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 72000,
    },
  },
  {
    matchNames: ["Swarthmore College"],
    shortName: "Swarthmore",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Computer Science", "Economics", "Engineering", "Political Science"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: false,
      isfaaAccepted: true,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 70000,
    },
  },
  {
    matchNames: ["Pomona College"],
    shortName: "Pomona",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Economics", "Computer Science", "Mathematics", "Neuroscience"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 68000,
    },
  },
  {
    matchNames: ["Grinnell College"],
    shortName: "Grinnell",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Computer Science", "Economics", "Biology", "Political Science"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: true,
      isfaaAccepted: true,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 56000,
    },
  },
  {
    matchNames: ["Berea College"],
    shortName: "Berea",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Computer Science", "Business", "Biology", "Engineering"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: true,
      isfaaAccepted: true,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 52000,
      aidDeadlineNote: "Covers 100% of tuition & living costs for admitted international students via institutional aid + work-study.",
    },
    requirements: {
      platform: "DIRECT",
      commonAppRequired: false,
      supplementCount: 2,
      recCount: 2,
      englishMinIelts: 6.0,
      englishMinToefl: 71,
      englishMinDet: 100,
      englishWaiverAvailable: true,
      appFeeUsd: 0,
      feeWaiverAvailable: true,
    },
  },
  {
    matchNames: ["University of Rochester"],
    shortName: "Rochester",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Computer Science", "Biomedical Engineering", "Economics", "Data Science"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 46000,
    },
  },
  {
    matchNames: ["DePauw University"],
    shortName: "DePauw",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Computer Science", "Economics", "Communication", "Biology"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: true,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 38000,
    },
  },
  {
    matchNames: ["New York University"],
    shortName: "NYU",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Finance", "Computer Science", "Economics", "Film & Television"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 49000,
    },
  },
  {
    matchNames: ["Carnegie Mellon University"],
    shortName: "CMU",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Computer Science", "Electrical & Computer Engineering", "Business", "Design"],
    aid: {
      intlAidPolicy: "NONE",
      meetsFullNeedIntl: false,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
      aidDeadlineNote: "Does not offer need-based aid to international undergraduates.",
    },
  },
  {
    matchNames: ["University of Southern California"],
    shortName: "USC",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Business Administration", "Computer Science", "Film", "Communication"],
    aid: {
      intlAidPolicy: "LIMITED",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
      aidDeadlineNote: "Merit scholarships only for international students (apply by Merit deadline).",
    },
  },
  {
    matchNames: ["University of California-Berkeley"],
    shortName: "UC Berkeley",
    testPolicy: "TEST_BLIND",
    popularMajors: ["Computer Science", "Data Science", "Economics", "Electrical Engineering"],
    aid: {
      intlAidPolicy: "NONE",
      meetsFullNeedIntl: false,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
      aidDeadlineNote: "Public UC campus — no need-based aid for non-residents/international students.",
    },
    requirements: {
      platform: "UC",
      commonAppRequired: false,
      supplementCount: 4,
      recCount: 0,
      englishMinIelts: 6.5,
      englishMinToefl: 80,
      englishMinDet: 115,
      englishWaiverAvailable: true,
      appFeeUsd: 95,
      feeWaiverAvailable: false,
    },
    rounds: [
      {
        name: "Regular Application",
        roundType: "RD",
        deadlineAt: "2026-11-30T23:59:00-08:00",
        collegeTimeZone: "America/Los_Angeles",
      },
    ],
  },
  {
    matchNames: ["University of California-Los Angeles"],
    shortName: "UCLA",
    testPolicy: "TEST_BLIND",
    popularMajors: ["Economics", "Computer Science", "Psychology", "Biology"],
    aid: {
      intlAidPolicy: "NONE",
      meetsFullNeedIntl: false,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
      aidDeadlineNote: "Public UC campus — no need-based aid for non-residents/international students.",
    },
    requirements: {
      platform: "UC",
      commonAppRequired: false,
      supplementCount: 4,
      recCount: 0,
      englishMinIelts: 7.0,
      englishMinToefl: 100,
      englishMinDet: 120,
      englishWaiverAvailable: true,
      appFeeUsd: 95,
      feeWaiverAvailable: false,
    },
    rounds: [
      {
        name: "Regular Application",
        roundType: "RD",
        deadlineAt: "2026-11-30T23:59:00-08:00",
        collegeTimeZone: "America/Los_Angeles",
      },
    ],
  },
  {
    matchNames: ["University of Michigan-Ann Arbor"],
    shortName: "UMich",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Computer Science", "Business", "Economics", "Mechanical Engineering"],
    aid: {
      intlAidPolicy: "NONE",
      meetsFullNeedIntl: false,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
    },
  },
  {
    matchNames: ["Georgia Institute of Technology-Main Campus"],
    shortName: "Georgia Tech",
    testPolicy: "REQUIRED",
    popularMajors: ["Computer Science", "Mechanical Engineering", "Industrial Engineering", "Aerospace"],
    aid: {
      intlAidPolicy: "NONE",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
    },
  },
  {
    matchNames: ["University of Illinois Urbana-Champaign"],
    shortName: "UIUC",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Computer Science", "Electrical Engineering", "Finance", "Mechanical Engineering"],
    aid: {
      intlAidPolicy: "NONE",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
    },
  },
  {
    matchNames: ["The University of Texas at Austin"],
    shortName: "UT Austin",
    testPolicy: "REQUIRED",
    popularMajors: ["Computer Science", "Business", "Mechanical Engineering", "Biology"],
    aid: {
      intlAidPolicy: "NONE",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
    },
  },
  {
    matchNames: ["Washington and Lee University"],
    shortName: "W&L",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Economics", "Business Administration", "Politics", "Biology"],
    aid: {
      intlAidPolicy: "NEED_BLIND",
      meetsFullNeedIntl: true,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 68000,
      aidDeadlineNote: "Need-blind for international applicants; meets 100% of demonstrated need without loans.",
    },
    requirements: {
      platform: "COMMON_APP",
      commonAppRequired: true,
      supplementCount: 1,
      recCount: 2,
      englishMinIelts: 7.0,
      englishMinToefl: 100,
      englishMinDet: 120,
      englishWaiverAvailable: true,
      appFeeUsd: 0,
      feeWaiverAvailable: true,
    },
    rounds: [
      {
        name: "Early Decision I",
        roundType: "ED",
        deadlineAt: "2026-11-01T23:59:00-05:00",
        collegeTimeZone: "America/New_York",
        isBinding: true,
      },
      {
        name: "Regular Decision",
        roundType: "RD",
        deadlineAt: "2027-01-01T23:59:00-05:00",
        collegeTimeZone: "America/New_York",
      },
    ],
  },
  {
    matchNames: ["Wesleyan University"],
    shortName: "Wesleyan",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Economics", "Government", "Psychology", "Film Studies"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 67000,
    },
    requirements: {
      platform: "COMMON_APP",
      commonAppRequired: true,
      supplementCount: 0,
      recCount: 2,
      englishMinIelts: 7.0,
      englishMinToefl: 100,
      englishMinDet: 130,
      englishWaiverAvailable: true,
      appFeeUsd: 65,
      feeWaiverAvailable: true,
    },
  },
  {
    matchNames: ["Colgate University"],
    shortName: "Colgate",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Economics", "Political Science", "Computer Science", "Biology"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 65000,
    },
  },
  {
    matchNames: ["Hamilton College"],
    shortName: "Hamilton",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Economics", "Mathematics", "Government", "Computer Science"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 66000,
    },
  },
  {
    matchNames: ["Haverford College"],
    shortName: "Haverford",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Economics", "Biology", "Political Science", "Psychology"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 67000,
    },
  },
  {
    matchNames: ["Vassar College"],
    shortName: "Vassar",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Economics", "Psychology", "Biology", "Political Science"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 64000,
    },
  },
  {
    matchNames: ["Middlebury College"],
    shortName: "Middlebury",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Economics", "International Politics", "Computer Science", "Environmental Studies"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 66000,
    },
  },
  {
    matchNames: ["Colby College"],
    shortName: "Colby",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Economics", "Government", "Computer Science", "Biology"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: false,
      isfaaAccepted: true,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 67000,
    },
  },
  {
    matchNames: ["Davidson College"],
    shortName: "Davidson",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Economics", "Biology", "Political Science", "Psychology"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 62000,
    },
  },
  {
    matchNames: ["Carleton College"],
    shortName: "Carleton",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Computer Science", "Biology", "Economics", "Mathematics"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 61000,
    },
  },
  {
    matchNames: ["Macalester College"],
    shortName: "Macalester",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Economics", "Computer Science", "Political Science", "Applied Mathematics"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: true,
      isfaaAccepted: true,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 54000,
    },
  },
  {
    matchNames: ["Wellesley College"],
    shortName: "Wellesley",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Economics", "Computer Science", "Political Science", "Biological Sciences"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 68000,
    },
  },
  {
    matchNames: ["Smith College"],
    shortName: "Smith",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Economics", "Computer Science", "Engineering", "Government"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 65000,
    },
  },
  {
    matchNames: ["Barnard College"],
    shortName: "Barnard",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Economics", "Psychology", "Political Science", "Computer Science"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 67000,
    },
  },
  {
    matchNames: ["Bryn Mawr College"],
    shortName: "Bryn Mawr",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Mathematics", "Computer Science", "Psychology", "Biology"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: true,
      isfaaAccepted: true,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 57000,
    },
  },
  {
    matchNames: ["Mount Holyoke College"],
    shortName: "Mount Holyoke",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Economics", "Computer Science", "Biology", "International Relations"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 56000,
    },
  },
  {
    matchNames: ["Oberlin College"],
    shortName: "Oberlin",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Music", "Biology", "Politics", "Economics"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 55000,
    },
  },
  {
    matchNames: ["Kenyon College"],
    shortName: "Kenyon",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["English", "Economics", "Psychology", "Political Science"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 58000,
    },
  },
  {
    matchNames: ["Bates College"],
    shortName: "Bates",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Economics", "Politics", "Psychology", "Biology"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 64000,
    },
  },
  {
    matchNames: ["Colorado College"],
    shortName: "Colorado College",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Economics", "Political Science", "Environmental Science", "Computer Science"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 60000,
    },
  },
  {
    matchNames: ["Claremont McKenna College"],
    shortName: "CMC",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Economics", "Government", "International Relations", "Computer Science"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 64000,
    },
  },
  {
    matchNames: ["Harvey Mudd College"],
    shortName: "Harvey Mudd",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Computer Science", "Engineering", "Mathematics", "Physics"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 60000,
    },
  },
  {
    matchNames: ["Pitzer College"],
    shortName: "Pitzer",
    testPolicy: "TEST_BLIND",
    popularMajors: ["Psychology", "Economics", "Environmental Analysis", "Political Studies"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 61000,
    },
  },
  {
    matchNames: ["Scripps College"],
    shortName: "Scripps",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Biology", "Economics", "Politics", "Psychology"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 59000,
    },
  },
  {
    matchNames: ["Lafayette College"],
    shortName: "Lafayette",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Economics", "Mechanical Engineering", "Computer Science", "Government & Law"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 57000,
    },
  },
  {
    matchNames: ["Lehigh University"],
    shortName: "Lehigh",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Finance", "Computer Science", "Mechanical Engineering", "Industrial Engineering"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 56000,
    },
  },
  {
    matchNames: ["Wake Forest University"],
    shortName: "Wake Forest",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Finance", "Economics", "Politics & International Affairs", "Biology"],
    aid: {
      intlAidPolicy: "LIMITED",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
      aidDeadlineNote: "Merit scholarships available; need-based aid is not offered to international undergrads.",
    },
  },
  {
    matchNames: ["University of Richmond"],
    shortName: "Richmond",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Business Administration", "Economics", "Political Science", "Biology"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 58000,
    },
  },
  {
    matchNames: ["Case Western Reserve University"],
    shortName: "Case Western",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Biomedical Engineering", "Computer Science", "Nursing", "Finance"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 50000,
    },
  },
  {
    matchNames: ["Brandeis University"],
    shortName: "Brandeis",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Economics", "Computer Science", "Biology", "Business"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 54000,
    },
  },
  {
    matchNames: ["Boston College"],
    shortName: "Boston College",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Finance", "Economics", "Political Science", "Biology"],
    aid: {
      intlAidPolicy: "NONE",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
      aidDeadlineNote: "Need-based aid is for US citizens/permanent residents; international applicants are considered for Gabelli Presidential Scholars merit.",
    },
  },
  {
    matchNames: ["Boston University"],
    shortName: "BU",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Business Administration", "Computer Science", "Economics", "Communications"],
    aid: {
      intlAidPolicy: "NONE",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
      aidDeadlineNote: "No need-based aid for international students; eligible for Trustee & Presidential merit scholarships.",
    },
  },
  {
    matchNames: ["Northeastern University"],
    shortName: "Northeastern",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Computer Science", "Business Administration", "Mechanical Engineering", "Data Science"],
    aid: {
      intlAidPolicy: "NONE",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
      aidDeadlineNote: "No need-based aid for international students; merit scholarships up to ~$28k/yr.",
    },
  },
  {
    matchNames: ["Tulane University of Louisiana"],
    shortName: "Tulane",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Finance", "Public Health", "Psychology", "Political Science"],
    aid: {
      intlAidPolicy: "LIMITED",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: false,
      aidDeadlineNote: "Limited need-based aid + partial/full-tuition merit scholarships for international students.",
    },
  },
  {
    matchNames: ["University of Miami"],
    shortName: "UMiami",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Finance", "Biology", "Nursing", "Computer Science"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
      avgIntlAwardUsd: 52000,
    },
  },
  {
    matchNames: ["Purdue University-Main Campus"],
    shortName: "Purdue",
    testPolicy: "REQUIRED",
    popularMajors: ["Computer Science", "Mechanical Engineering", "Aerospace Engineering", "Data Science"],
    aid: {
      intlAidPolicy: "NONE",
      meetsFullNeedIntl: false,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
      aidDeadlineNote: "Public university — no institutional need-based or merit aid for international undergraduates.",
    },
    requirements: {
      platform: "COMMON_APP",
      commonAppRequired: true,
      supplementCount: 2,
      recCount: 1,
      englishMinIelts: 6.5,
      englishMinToefl: 80,
      englishMinDet: 115,
      englishWaiverAvailable: true,
      appFeeUsd: 75,
      feeWaiverAvailable: false,
    },
  },
  {
    matchNames: ["University of Washington-Seattle Campus"],
    shortName: "UWashington",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Computer Science", "Business Administration", "Biology", "Informatics"],
    aid: {
      intlAidPolicy: "NONE",
      meetsFullNeedIntl: false,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
    },
  },
  {
    matchNames: ["University of Wisconsin-Madison"],
    shortName: "UW-Madison",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Computer Science", "Economics", "Data Science", "Mechanical Engineering"],
    aid: {
      intlAidPolicy: "NONE",
      meetsFullNeedIntl: false,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
    },
  },
  {
    matchNames: ["The University of Texas at Dallas"],
    shortName: "UT Dallas",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Computer Science", "Software Engineering", "Finance", "Neuroscience"],
    aid: {
      intlAidPolicy: "NONE",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
      aidDeadlineNote: "Academic Excellence Scholarships can include out-of-state tuition waivers for qualifying international applicants.",
    },
  },
  {
    matchNames: ["Arizona State University Campus Immersion"],
    shortName: "ASU",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Computer Science", "Business", "Mechanical Engineering", "Psychology"],
    aid: {
      intlAidPolicy: "NONE",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
      aidDeadlineNote: "New American University international merit scholarships ($3k–$16.5k/yr).",
    },
  },
  {
    matchNames: ["University of Arizona"],
    shortName: "UArizona",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Computer Science", "Management Information Systems", "Astronomy", "Biology"],
    aid: {
      intlAidPolicy: "NONE",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
      aidDeadlineNote: "Global Wildcat Award offers automatic merit scholarships up to ~$16k–$23k/yr based on GPA.",
    },
  },
  {
    matchNames: ["University of California-San Diego"],
    shortName: "UC San Diego",
    testPolicy: "TEST_BLIND",
    popularMajors: ["Computer Science", "Cognitive Science", "Data Science", "Biology"],
    aid: {
      intlAidPolicy: "NONE",
      meetsFullNeedIntl: false,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
    },
    requirements: {
      platform: "UC",
      commonAppRequired: false,
      supplementCount: 4,
      recCount: 0,
      englishMinIelts: 7.0,
      englishMinToefl: 83,
      englishMinDet: 115,
      englishWaiverAvailable: true,
      appFeeUsd: 95,
      feeWaiverAvailable: false,
    },
    rounds: [
      {
        name: "Regular Application",
        roundType: "RD",
        deadlineAt: "2026-11-30T23:59:00-08:00",
        collegeTimeZone: "America/Los_Angeles",
      },
    ],
  },
  {
    matchNames: ["University of California-Davis"],
    shortName: "UC Davis",
    testPolicy: "TEST_BLIND",
    popularMajors: ["Computer Science", "Neurobiology", "Economics", "Managerial Economics"],
    aid: {
      intlAidPolicy: "NONE",
      meetsFullNeedIntl: false,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
    },
    requirements: {
      platform: "UC",
      commonAppRequired: false,
      supplementCount: 4,
      recCount: 0,
      englishMinIelts: 6.5,
      englishMinToefl: 80,
      englishMinDet: 115,
      englishWaiverAvailable: true,
      appFeeUsd: 95,
      feeWaiverAvailable: false,
    },
  },
  {
    matchNames: ["University of California-Irvine"],
    shortName: "UC Irvine",
    testPolicy: "TEST_BLIND",
    popularMajors: ["Computer Science", "Business Administration", "Biology", "Data Science"],
    aid: {
      intlAidPolicy: "NONE",
      meetsFullNeedIntl: false,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
    },
    requirements: {
      platform: "UC",
      commonAppRequired: false,
      supplementCount: 4,
      recCount: 0,
      englishMinIelts: 6.5,
      englishMinToefl: 80,
      englishMinDet: 115,
      englishWaiverAvailable: true,
      appFeeUsd: 95,
      feeWaiverAvailable: false,
    },
  },
  {
    matchNames: ["University of California-Santa Barbara"],
    shortName: "UCSB",
    testPolicy: "TEST_BLIND",
    popularMajors: ["Economics", "Computer Science", "Communication", "Biology"],
    aid: {
      intlAidPolicy: "NONE",
      meetsFullNeedIntl: false,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
    },
    requirements: {
      platform: "UC",
      commonAppRequired: false,
      supplementCount: 4,
      recCount: 0,
      englishMinIelts: 6.5,
      englishMinToefl: 80,
      englishMinDet: 115,
      englishWaiverAvailable: true,
      appFeeUsd: 95,
      feeWaiverAvailable: false,
    },
  },
  {
    matchNames: ["University of North Carolina at Chapel Hill"],
    shortName: "UNC Chapel Hill",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Computer Science", "Business Administration", "Biology", "Economics"],
    aid: {
      intlAidPolicy: "NONE",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
      aidDeadlineNote: "No need-based aid for international undergrads; eligible for Morehead-Cain & Robertson full-ride merit nominations.",
    },
  },
  {
    matchNames: ["University of Virginia-Main Campus"],
    shortName: "UVA",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Commerce", "Economics", "Computer Science", "Politics"],
    aid: {
      intlAidPolicy: "NONE",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
      aidDeadlineNote: "No need-based aid for international undergrads; eligible for Jefferson Scholars full-ride merit nomination.",
    },
  },
  {
    matchNames: ["Ohio State University-Main Campus"],
    shortName: "Ohio State",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Finance", "Computer Science", "Psychology", "Mechanical Engineering"],
    aid: {
      intlAidPolicy: "NONE",
      meetsFullNeedIntl: false,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
    },
  },
  {
    matchNames: ["Connecticut College"],
    shortName: "Conn College",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Economics", "Psychology", "Biology", "International Relations"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
    },
  },
  {
    matchNames: ["Trinity College"],
    shortName: "Trinity",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Economics", "Political Science", "Engineering", "Psychology"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
    },
  },
  {
    matchNames: ["Skidmore College"],
    shortName: "Skidmore",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Business", "Psychology", "Biology", "Economics"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
    },
  },
  {
    matchNames: ["Union College"],
    shortName: "Union",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Economics", "Mechanical Engineering", "Biology", "Computer Science"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
    },
  },
  {
    matchNames: ["Dickinson College"],
    shortName: "Dickinson",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["International Business & Management", "Economics", "Political Science", "Biology"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
    },
  },
  {
    matchNames: ["Franklin and Marshall College"],
    shortName: "F&M",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Business, Organizations & Society", "Economics", "Biology", "Government"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
    },
  },
  {
    matchNames: ["Gettysburg College"],
    shortName: "Gettysburg",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Business, Organizations & Management", "Political Science", "Psychology", "Biology"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: true,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
    },
  },
  {
    matchNames: ["Denison University"],
    shortName: "Denison",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Economics", "Communication", "Biology", "Computer Science"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: true,
      isfaaAccepted: true,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
    },
  },
  {
    matchNames: ["Occidental College"],
    shortName: "Oxy",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Economics", "Diplomacy & World Affairs", "Biology", "Psychology"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
    },
  },
  {
    matchNames: ["Reed College"],
    shortName: "Reed",
    testPolicy: "TEST_BLIND",
    popularMajors: ["Biology", "Economics", "Psychology", "Computer Science"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
    },
  },
  {
    matchNames: ["Whitman College"],
    shortName: "Whitman",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Economics", "Biology", "Psychology", "Politics"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: true,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
    },
  },
  {
    matchNames: ["Rhodes College"],
    shortName: "Rhodes",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Biology", "Business", "Economics", "Neuroscience"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
    },
  },
  {
    matchNames: ["Furman University"],
    shortName: "Furman",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Business Administration", "Politics & International Affairs", "Biology", "Health Sciences"],
    aid: {
      intlAidPolicy: "LIMITED",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
    },
  },
  {
    matchNames: ["Centre College"],
    shortName: "Centre",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Economics & Finance", "Biology", "Psychology", "Computer Science"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: true,
      meritAidIntl: true,
      isfaaAccepted: true,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
    },
  },
  {
    matchNames: ["Kalamazoo College"],
    shortName: "Kalamazoo",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Biology", "Economics", "Business", "Psychology"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: true,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: true,
    },
  },
  {
    matchNames: ["Beloit College"],
    shortName: "Beloit",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Economics", "Computer Science", "Biology", "Political Science"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: true,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: true,
    },
  },
  {
    matchNames: ["The College of Wooster"],
    shortName: "Wooster",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Biology", "Economics", "Psychology", "Computer Science"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: true,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: true,
    },
  },
  {
    matchNames: ["Clark University"],
    shortName: "Clark",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Psychology", "Management", "Economics", "Computer Science"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
    },
  },
  {
    matchNames: ["Rensselaer Polytechnic Institute"],
    shortName: "RPI",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Computer Science", "Mechanical Engineering", "Aerospace Engineering", "Biomedical Engineering"],
    aid: {
      intlAidPolicy: "NONE",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
    },
  },
  {
    matchNames: ["Worcester Polytechnic Institute"],
    shortName: "WPI",
    testPolicy: "TEST_BLIND",
    popularMajors: ["Computer Science", "Mechanical Engineering", "Robotics Engineering", "Biomedical Engineering"],
    aid: {
      intlAidPolicy: "LIMITED",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: false,
    },
  },
  {
    matchNames: ["Stevens Institute of Technology"],
    shortName: "Stevens",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Computer Science", "Mechanical Engineering", "Quantitative Finance", "Software Engineering"],
    aid: {
      intlAidPolicy: "LIMITED",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: false,
    },
  },
  {
    matchNames: ["Rochester Institute of Technology"],
    shortName: "RIT",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Computer Science", "Software Engineering", "Mechanical Engineering", "Game Design"],
    aid: {
      intlAidPolicy: "LIMITED",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
    },
  },
  {
    matchNames: ["Drexel University"],
    shortName: "Drexel",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Computer Science", "Nursing", "Mechanical Engineering", "Finance"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
    },
  },
  {
    matchNames: ["Syracuse University"],
    shortName: "Syracuse",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Information Management", "Finance", "Architecture", "Broadcast Journalism"],
    aid: {
      intlAidPolicy: "NONE",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
    },
  },
  {
    matchNames: ["Fordham University"],
    shortName: "Fordham",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Finance", "Economics", "Psychology", "Computer Science"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
    },
  },
  {
    matchNames: ["Villanova University"],
    shortName: "Villanova",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Finance", "Nursing", "Economics", "Computer Science"],
    aid: {
      intlAidPolicy: "NONE",
      meetsFullNeedIntl: false,
      meritAidIntl: false,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
    },
  },
  {
    matchNames: ["George Washington University"],
    shortName: "GWU",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["International Affairs", "Political Science", "Finance", "Computer Science"],
    aid: {
      intlAidPolicy: "LIMITED",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
    },
  },
  {
    matchNames: ["Santa Clara University"],
    shortName: "Santa Clara",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Finance", "Computer Science", "Mechanical Engineering", "Economics"],
    aid: {
      intlAidPolicy: "NONE",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
    },
  },
  {
    matchNames: ["Pepperdine University"],
    shortName: "Pepperdine",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Business Administration", "Psychology", "Communication", "Economics"],
    aid: {
      intlAidPolicy: "LIMITED",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
    },
  },
  {
    matchNames: ["Loyola Marymount University"],
    shortName: "LMU",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Finance", "Marketing", "Film & Television", "Psychology"],
    aid: {
      intlAidPolicy: "LIMITED",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
    },
  },
  {
    matchNames: ["University of San Diego"],
    shortName: "USD",
    testPolicy: "TEST_BLIND",
    popularMajors: ["Finance", "Marketing", "Mechanical Engineering", "Biology"],
    aid: {
      intlAidPolicy: "LIMITED",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
    },
  },
  {
    matchNames: ["Southern Methodist University"],
    shortName: "SMU",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Finance", "Economics", "Computer Science", "Marketing"],
    aid: {
      intlAidPolicy: "LIMITED",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: false,
    },
  },
  {
    matchNames: ["Texas Christian University"],
    shortName: "TCU",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Finance", "Nursing", "Marketing", "Strategic Communication"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
    },
  },
  {
    matchNames: ["Baylor University"],
    shortName: "Baylor",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Biology", "Nursing", "Finance", "Health Science Studies"],
    aid: {
      intlAidPolicy: "LIMITED",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
    },
  },
  {
    matchNames: ["American University"],
    shortName: "American",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["International Relations", "Political Science", "Business Administration", "Economics"],
    aid: {
      intlAidPolicy: "LIMITED",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
    },
  },
  {
    matchNames: ["Howard University"],
    shortName: "Howard",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Biology", "Political Science", "Finance", "Computer Science"],
    aid: {
      intlAidPolicy: "LIMITED",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: true,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: true,
    },
  },
  {
    matchNames: ["The Cooper Union for the Advancement of Science and Art"],
    shortName: "Cooper Union",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Mechanical Engineering", "Electrical Engineering", "Architecture", "Fine Arts"],
    aid: {
      intlAidPolicy: "LIMITED",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
      aidDeadlineNote: "All admitted students receive at least a half-tuition merit scholarship; full-tuition transition underway.",
    },
  },
  {
    matchNames: ["Berklee College of Music"],
    shortName: "Berklee",
    testPolicy: "TEST_BLIND",
    popularMajors: ["Music Production", "Performance", "Film Scoring", "Songwriting"],
    aid: {
      intlAidPolicy: "LIMITED",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
    },
  },
  {
    matchNames: ["Savannah College of Art and Design"],
    shortName: "SCAD",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Animation", "Illustration", "Fashion", "User Experience Design"],
    aid: {
      intlAidPolicy: "LIMITED",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: false,
      cssFeeWaiverAvailable: false,
    },
  },
  {
    matchNames: ["The New School"],
    shortName: "The New School",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Fashion Design", "Communication Design", "Illustration", "Liberal Arts"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
    },
  },
  {
    matchNames: ["Hobart William Smith Colleges"],
    shortName: "HWS",
    testPolicy: "TEST_OPTIONAL",
    popularMajors: ["Economics", "Media & Society", "Biology", "Psychology"],
    aid: {
      intlAidPolicy: "NEED_AWARE",
      meetsFullNeedIntl: false,
      meritAidIntl: true,
      isfaaAccepted: false,
      cssProfileRequired: true,
      cssFeeWaiverAvailable: true,
    },
  },
];

const OVERLAY_BY_NAME = new Map<string, CuratedCollegeOverlay>();
for (const overlay of CURATED_OVERLAYS) {
  for (const name of overlay.matchNames) {
    OVERLAY_BY_NAME.set(name.toLowerCase(), overlay);
  }
}

type CdsIntlRow = {
  scorecardName: string;
  state: string;
  policy: string;
  avgIntlAwardUsd: number | null;
  intlRecipientsCount: number | null;
};

type AidPayload = {
  intlAidPolicy: IntlAidPolicy;
  meetsFullNeedIntl: boolean;
  meritAidIntl: boolean;
  isfaaAccepted: boolean;
  cssProfileRequired: boolean;
  cssFeeWaiverAvailable: boolean;
  avgIntlAwardUsd?: number;
  intlRecipientsCount?: number;
  aidDeadlineNote?: string;
};

function aidFromCds(c: CollegeRecord, cds: CdsIntlRow): AidPayload | undefined {
  const base = {
    isfaaAccepted: false,
    cssFeeWaiverAvailable: false,
    avgIntlAwardUsd: cds.avgIntlAwardUsd ?? undefined,
    intlRecipientsCount: cds.intlRecipientsCount ?? undefined,
  };
  const isPublic = c.ownership === "PUBLIC";
  switch (cds.policy) {
    case "Need-Based":
      return { ...base, intlAidPolicy: "NEED_AWARE", meetsFullNeedIntl: false, meritAidIntl: false, cssProfileRequired: true };
    case "Need & Merit":
      return { ...base, intlAidPolicy: "NEED_AWARE", meetsFullNeedIntl: false, meritAidIntl: true, cssProfileRequired: true };
    case "Merit":
      return { ...base, intlAidPolicy: isPublic ? "NONE" : "LIMITED", meetsFullNeedIntl: false, meritAidIntl: true, cssProfileRequired: false };
    case "No Aid":
      return { ...base, intlAidPolicy: "NONE", meetsFullNeedIntl: false, meritAidIntl: false, cssProfileRequired: false, avgIntlAwardUsd: 0, intlRecipientsCount: 0 };
    default:
      if (cds.avgIntlAwardUsd !== null && cds.avgIntlAwardUsd > 0) {
        return { ...base, intlAidPolicy: isPublic ? "NONE" : "LIMITED", meetsFullNeedIntl: false, meritAidIntl: true, cssProfileRequired: false };
      }
      return undefined;
  }
}

function fallbackAid(c: CollegeRecord, cds?: CdsIntlRow): AidPayload {
  const none = { meetsFullNeedIntl: false, meritAidIntl: false, isfaaAccepted: false, cssProfileRequired: false, cssFeeWaiverAvailable: false };
  if (c.ownership === "PUBLIC") {
    return {
      ...none,
      intlAidPolicy: "NONE",
      aidDeadlineNote:
        "Public US college: federal and state need-based aid is not available to non-resident international undergraduates.",
    };
  }
  return {
    ...none,
    intlAidPolicy: "UNKNOWN",
    avgIntlAwardUsd: cds?.avgIntlAwardUsd ?? undefined,
    intlRecipientsCount: cds?.intlRecipientsCount ?? undefined,
    aidDeadlineNote:
      "International aid policy not yet verified: check the college's international financial aid page.",
  };
}

/** Fingerprint of everything this import reads, so a deploy only re-imports after a change. */
function dataHash(): string {
  const h = crypto.createHash("sha256");
  const dir = path.resolve(process.cwd(), "data/colleges");
  for (const f of fs.readdirSync(dir).filter((f) => /^[A-Z]{2}\.json$/.test(f)).sort()) {
    h.update(f).update(fs.readFileSync(path.join(dir, f)));
  }
  const cds = path.resolve(process.cwd(), "data/cds-intl-aid.json");
  if (fs.existsSync(cds)) h.update(fs.readFileSync(cds));
  h.update(fs.readFileSync(__filename));
  return h.digest("hex");
}

export function isCaPublicTestBlind(name: string): boolean {
  return (
    name.startsWith("University of California-") ||
    name.startsWith("California State University") ||
    name.startsWith("California Polytechnic") ||
    name === "San Diego State University" ||
    name === "San Jose State University"
  );
}

async function main() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set.");
  }
  const includeAll = process.argv.includes("--all");
  const ifChanged = process.argv.includes("--if-changed");

  const adapter = new PrismaPg({ connectionString });
  const prisma = new PrismaClient({ adapter });

  try {
    const importKey = includeAll ? "colleges-all" : "colleges";
    const hash = dataHash();
    if (ifChanged) {
      const last = await prisma.dataImport.findUnique({ where: { key: importKey } });
      if (last?.hash === hash) {
        console.log("College data unchanged since the last import; skipping.");
        return;
      }
    }

    const all = loadCollegeRecords();
    const records = includeAll ? all : all.filter(isDefaultImport);
    console.log(
      `Loaded ${all.length} colleges from data/colleges; importing ${records.length}${includeAll ? " (--all)" : " degree-granting, open colleges"}.`,
    );

    const cdsPath = path.resolve(process.cwd(), "data/cds-intl-aid.json");
    const cdsByKey = new Map<string, CdsIntlRow>();
    if (fs.existsSync(cdsPath)) {
      const rawCds = JSON.parse(fs.readFileSync(cdsPath, "utf8")) as CdsIntlRow[];
      for (const row of rawCds) {
        cdsByKey.set(`${row.scorecardName}|${row.state}`.toLowerCase(), row);
      }
      console.log(`Loaded ${cdsByKey.size} CDS international aid records.`);
    }

    // Existing rows: match by Scorecard ID, else (rows imported before IDs were stored) by name + city + state.
    const existing = await prisma.college.findMany({
      select: { id: true, slug: true, name: true, city: true, state: true, scorecardId: true, testPolicy: true },
    });
    const byScorecardId = new Map(existing.filter((e) => e.scorecardId !== null).map((e) => [e.scorecardId!, e]));
    const byPlace = new Map(
      existing.filter((e) => e.scorecardId === null).map((e) => [`${e.name}|${e.city}|${e.state}`.toLowerCase(), e]),
    );
    const slugOwner = new Map(existing.map((e) => [e.slug, e.id]));

    let created = 0;
    let updated = 0;
    let curatedCount = 0;
    const now = new Date();

    for (let i = 0; i < records.length; i += BATCH_SIZE) {
      const batch = records.slice(i, i + BATCH_SIZE);
      // Resolve slugs serially so two new colleges never race for one slug.
      const planned = batch.map((c) => {
        const match = byScorecardId.get(c.scorecardId) ?? byPlace.get(`${c.name}|${c.city}|${c.state}`.toLowerCase());
        const owner = slugOwner.get(c.slug);
        const slug = owner === undefined || owner === match?.id ? c.slug : match ? match.slug : `${c.slug}-${c.scorecardId}`;
        slugOwner.set(slug, match?.id ?? `pending-${c.scorecardId}`);
        return { c, match, slug };
      });

      await Promise.all(
        planned.map(async ({ c, match, slug }) => {
          const overlay = OVERLAY_BY_NAME.get(c.name.toLowerCase());
          const cds = cdsByKey.get(`${c.name}|${c.state}`.toLowerCase());
          const verifiedTestPolicy = Boolean(overlay?.testPolicy) || isCaPublicTestBlind(c.name);
          const dataTestPolicy: TestPolicy =
            overlay?.testPolicy ??
            (isCaPublicTestBlind(c.name) ? "TEST_BLIND" : undefined) ??
            c.testPolicy ??
            (c.sat25 !== null ? "TEST_OPTIONAL" : "UNKNOWN");
          const columns = collegeColumns(c);

          const college = match
            ? await prisma.college.update({
                where: { id: match.id },
                data: {
                  ...columns,
                  slug,
                  shortName: overlay?.shortName ?? undefined,
                  popularMajors: overlay?.popularMajors ?? undefined,
                  // Keep a test policy set by hand unless a curated overlay says otherwise.
                  ...(verifiedTestPolicy || match.testPolicy === "UNKNOWN" ? { testPolicy: dataTestPolicy } : {}),
                  ...(verifiedTestPolicy ? { testPolicyVerified: true } : {}),
                },
              })
            : await prisma.college.create({
                data: {
                  ...columns,
                  slug,
                  shortName: overlay?.shortName ?? null,
                  popularMajors: overlay?.popularMajors ?? [],
                  testPolicy: dataTestPolicy,
                  testPolicyVerified: verifiedTestPolicy,
                },
              });
          if (match) updated++;
          else created++;

          const existingSource = await prisma.dataSource.findFirst({
            where: { collegeId: college.id, sourceName: "US College Scorecard" },
          });
          if (existingSource) {
            await prisma.dataSource.update({ where: { id: existingSource.id }, data: { checkedAt: now } });
          } else {
            await prisma.dataSource.create({
              data: {
                collegeId: college.id,
                category: "admissions",
                sourceName: "US College Scorecard",
                sourceUrl: `https://collegescorecard.ed.gov/school/?${c.scorecardId}`,
                checkedAt: now,
                notes: "Most recent cohorts file. Local rent: HUD Fair Market Rents.",
              },
            });
          }

          // Curated overlay or CDS data always wins; the generic fallback only fills an empty slot,
          // so a policy verified on the Manage screen is never replaced.
          let aid: AidPayload | undefined;
          if (overlay) {
            curatedCount++;
            aid = {
              ...overlay.aid,
              avgIntlAwardUsd: overlay.aid.avgIntlAwardUsd ?? cds?.avgIntlAwardUsd ?? undefined,
              intlRecipientsCount: cds?.intlRecipientsCount ?? undefined,
            };
          } else if (cds) {
            aid = aidFromCds(c, cds);
          }
          if (aid) {
            await prisma.collegeAid.upsert({
              where: { collegeId: college.id },
              update: { ...aid, netPriceCalcUrl: c.netPriceCalcUrl },
              create: { collegeId: college.id, ...aid, netPriceCalcUrl: c.netPriceCalcUrl },
            });
          } else {
            await prisma.collegeAid.upsert({
              where: { collegeId: college.id },
              update: { netPriceCalcUrl: c.netPriceCalcUrl },
              create: { collegeId: college.id, ...fallbackAid(c, cds), netPriceCalcUrl: c.netPriceCalcUrl },
            });
          }

          if (overlay?.requirements) {
            await prisma.collegeRequirement.upsert({
              where: { collegeId: college.id },
              update: overlay.requirements,
              create: { collegeId: college.id, ...overlay.requirements },
            });
          }

          if (overlay?.rounds && overlay.rounds.length > 0) {
            const existingRounds = await prisma.collegeRound.findMany({
              where: { collegeId: college.id },
              select: { id: true, name: true, roundType: true },
            });
            const keepIds = new Set<string>();
            const usedIds = new Set<string>();
            for (const r of overlay.rounds) {
              const existingRound =
                existingRounds.find(
                  (er) =>
                    !usedIds.has(er.id) &&
                    er.roundType === r.roundType &&
                    er.name.toLowerCase() === r.name.toLowerCase(),
                ) ??
                existingRounds.find(
                  (er) => !usedIds.has(er.id) && er.roundType === r.roundType,
                );
              const payload = {
                name: r.name,
                roundType: r.roundType,
                deadlineAt: new Date(r.deadlineAt),
                timeRule: r.timeRule ?? "COLLEGE_LOCAL",
                collegeTimeZone: r.collegeTimeZone,
                isBinding: r.isBinding ?? false,
                isRestrictive: r.isRestrictive ?? false,
              };
              if (existingRound) {
                usedIds.add(existingRound.id);
                keepIds.add(existingRound.id);
                await prisma.collegeRound.update({
                  where: { id: existingRound.id },
                  data: payload,
                });
              } else {
                const createdRound = await prisma.collegeRound.create({
                  data: { collegeId: college.id, ...payload },
                });
                keepIds.add(createdRound.id);
              }
            }
            // Only remove obsolete rounds that are not referenced by any student ListEntry.
            await prisma.collegeRound.deleteMany({
              where: {
                collegeId: college.id,
                id: { notIn: [...keepIds] },
                listEntries: { none: {} },
              },
            });
          }
        }),
      );
      const done = Math.min(i + BATCH_SIZE, records.length);
      if (done % 500 < BATCH_SIZE || done === records.length) {
        console.log(`Imported ${done}/${records.length} colleges...`);
      }
    }

    await prisma.dataImport.upsert({
      where: { key: importKey },
      update: { hash, importedAt: new Date() },
      create: { key: importKey, hash },
    });
    console.log(`Done: ${created} new, ${updated} updated, ${curatedCount} with curated overlays.`);
  } finally {
    await prisma.$disconnect();
  }
}

const isEntrypoint =
  typeof process !== "undefined" &&
  Array.isArray(process.argv) &&
  process.argv[1]?.includes("import-scorecard");

if (isEntrypoint) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
