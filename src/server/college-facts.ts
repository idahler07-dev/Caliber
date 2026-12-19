import type { College, CollegeAid } from "@/generated/prisma/client";
import type { CollegeFactsProp } from "@/components/colleges/college-facts";
import manifest from "../../data/colleges/manifest.json";

/** Scorecard release date of the loaded college data (data/colleges/manifest.json). */
export const SCORECARD_RELEASE: string | null = (manifest as { scorecardRelease?: string | null }).scorecardRelease ?? null;

/** The "numbers" block of a college page, from its database row. Null for colleges not from Scorecard. */
export function collegeFactsFromRow(c: College & { aid: CollegeAid | null }): CollegeFactsProp | null {
  if (c.scorecardId === null) return null;
  return {
    isPublic: c.control === "PUBLIC",
    scorecardRelease: SCORECARD_RELEASE,
    admitRate: c.admitRate,
    openAdmission: c.openAdmission,
    sat25: c.sat25,
    sat75: c.sat75,
    satAverage: c.satAverage,
    act25: c.act25,
    act75: c.act75,
    testPolicy2027: c.testPolicyVerified && c.testPolicy !== "UNKNOWN" ? c.testPolicy : null,
    undergradCount: c.undergradCount,
    intlPercent: c.intlPercent,
    studentFacultyRatio: c.studentFacultyRatio,
    retentionRate: c.retentionRate,
    graduationRate: c.graduationRate,
    pellPercent: c.pellPercent,
    medianEarnings10yr: c.medianEarnings10yr,
    tuitionInState: c.tuitionInState,
    tuitionOutOfState: c.tuition,
    costOfAttendance: c.costOfAttendance,
    netPriceAvg: c.netPriceUsFederalAid,
    netPriceByIncome: [
      { label: "$0–30k", value: c.netPrice0to30k },
      { label: "$30–48k", value: c.netPrice30to48k },
      { label: "$48–75k", value: c.netPrice48to75k },
      { label: "$75–110k", value: c.netPrice75to110k },
      { label: "$110k+", value: c.netPrice110kPlus },
    ],
    netPriceCalcUrl: c.netPriceCalcUrl ?? c.aid?.netPriceCalcUrl ?? null,
    rent: {
      area: c.rentAreaName,
      studio: c.rentStudioMonthly,
      oneBed: c.rentOneBedMonthly,
      twoBed: c.rentTwoBedMonthly,
      threeBed: c.rentThreeBedMonthly,
    },
    topMajors: [],
    intlAid:
      c.aid && (c.aid.intlRecipientsCount !== null || c.aid.avgIntlAwardUsd !== null)
        ? { recipients: c.aid.intlRecipientsCount, avgAwardUsd: c.aid.avgIntlAwardUsd }
        : null,
    websiteUrl: c.websiteUrl,
    zip: c.zip,
  };
}
