import fs from "node:fs";
import path from "node:path";
import { z } from "zod";

/**
 * One college in data/colleges/<STATE>.json, built by
 * scripts/build-colleges-data.py from US College Scorecard + HUD Fair Market
 * Rents. Field meanings: data/colleges/README.md.
 */
const rate = z.number().min(0).max(1).nullable();
const money = z.number().int().min(0).max(1_000_000).nullable();
const degree = z.enum(["NONE", "CERTIFICATE", "ASSOCIATE", "BACHELOR", "GRADUATE"]);

export const collegeRecordSchema = z
  .object({
    scorecardId: z.number().int().positive(),
    slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(100),
    name: z.string().min(1),
    aliases: z.array(z.string()),
    city: z.string().min(1),
    state: z.string().regex(/^[A-Z]{2}$/),
    zip: z.string().regex(/^\d{5}$/).nullable(),
    countyName: z.string().nullable(),
    countyFips: z.string().regex(/^\d{5}$/).nullable(),
    latitude: z.number().min(-90).max(90).nullable(),
    longitude: z.number().min(-180).max(180).nullable(),
    timeZone: z.string().nullable(),
    region: z.string().min(1),
    setting: z.enum(["URBAN", "SUBURBAN", "RURAL"]).nullable(),
    websiteUrl: z.string().url().nullable(),
    netPriceCalcUrl: z.string().nullable(),
    accreditor: z.string().nullable(),
    ownership: z.enum(["PUBLIC", "PRIVATE_NONPROFIT", "PRIVATE_FOR_PROFIT"]).nullable(),
    predominantDegree: degree.nullable(),
    highestDegree: degree.nullable(),
    isMainCampus: z.boolean(),
    branchCount: z.number().int().min(0).nullable(),
    currentlyOperating: z.boolean(),
    distanceOnly: z.boolean(),
    designations: z.array(z.string()),
    admitRate: rate,
    openAdmission: z.boolean().nullable(),
    testPolicy: z.enum(["REQUIRED", "TEST_OPTIONAL", "TEST_BLIND"]).nullable(),
    sat25: z.number().int().min(400).max(1600).nullable(),
    sat75: z.number().int().min(400).max(1600).nullable(),
    satReading25: z.number().int().min(200).max(800).nullable(),
    satReading75: z.number().int().min(200).max(800).nullable(),
    satMath25: z.number().int().min(200).max(800).nullable(),
    satMath75: z.number().int().min(200).max(800).nullable(),
    satAverage: z.number().int().min(400).max(1600).nullable(),
    act25: z.number().int().min(1).max(36).nullable(),
    act75: z.number().int().min(1).max(36).nullable(),
    undergradCount: z.number().int().min(0).nullable(),
    graduateCount: z.number().int().min(0).nullable(),
    size: z.enum(["SMALL", "MEDIUM", "LARGE"]).nullable(),
    intlPercent: rate,
    womenPercent: rate,
    studentFacultyRatio: z.number().int().min(0).nullable(),
    costOfAttendance: money,
    tuitionInState: money,
    tuitionOutOfState: money,
    roomBoardOnCampus: money,
    booksSupplies: money,
    netPriceUsFederalAid: z.number().int().nullable(),
    netPrice0to30k: z.number().int().nullable(),
    netPrice30to48k: z.number().int().nullable(),
    netPrice48to75k: z.number().int().nullable(),
    netPrice75to110k: z.number().int().nullable(),
    netPrice110kPlus: z.number().int().nullable(),
    retentionRate: rate,
    graduationRate: rate,
    medianEarnings10yr: money,
    medianDebt: money,
    pellPercent: rate,
    federalLoanPercent: rate,
    endowmentUsd: z.number().int().nullable(),
    rentStudioMonthly: money,
    rentOneBedMonthly: money,
    rentTwoBedMonthly: money,
    rentThreeBedMonthly: money,
    rentAreaName: z.string().nullable(),
  })
  .strict();

export type CollegeRecord = z.infer<typeof collegeRecordSchema>;

export const COLLEGE_DATA_DIR = path.resolve(process.cwd(), "data/colleges");

/** Colleges a degree-seeking applicant can actually apply to. */
export function isDefaultImport(c: CollegeRecord): boolean {
  return (
    c.currentlyOperating &&
    (c.highestDegree === "ASSOCIATE" ||
      c.highestDegree === "BACHELOR" ||
      c.highestDegree === "GRADUATE")
  );
}

/** Reads and validates every data/colleges/<STATE>.json file. Throws on bad data. */
export function loadCollegeRecords(dir = COLLEGE_DATA_DIR): CollegeRecord[] {
  const files = fs
    .readdirSync(dir)
    .filter((f) => /^[A-Z]{2}\.json$/.test(f))
    .sort();
  const out: CollegeRecord[] = [];
  for (const file of files) {
    const rows = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"));
    if (!Array.isArray(rows)) throw new Error(`${file}: expected an array`);
    rows.forEach((row, i) => {
      const parsed = collegeRecordSchema.safeParse(row);
      if (!parsed.success) {
        throw new Error(`${file}[${i}]: ${parsed.error.issues[0]?.path.join(".")} ${parsed.error.issues[0]?.message}`);
      }
      out.push(parsed.data);
    });
  }
  return out;
}

/** Scorecard facts as Prisma College columns (no curated fields like aid or rounds). */
export function collegeColumns(c: CollegeRecord) {
  return {
    name: c.name,
    city: c.city,
    state: c.state,
    region: c.region,
    control: c.ownership === "PUBLIC" ? ("PUBLIC" as const) : ("PRIVATE" as const),
    forProfit: c.ownership === "PRIVATE_FOR_PROFIT",
    setting: c.setting ?? ("SUBURBAN" as const),
    size: c.size ?? ("SMALL" as const),
    undergradCount: c.undergradCount,
    admitRate: c.admitRate,
    sat25: c.sat25,
    sat75: c.sat75,
    costOfAttendance: c.costOfAttendance,
    tuition: c.tuitionOutOfState,
    intlPercent: c.intlPercent,
    retentionRate: c.retentionRate,
    graduationRate: c.graduationRate,
    websiteUrl: c.websiteUrl,
    scorecardId: c.scorecardId,
    aliases: c.aliases,
    zip: c.zip,
    countyName: c.countyName,
    countyFips: c.countyFips,
    latitude: c.latitude,
    longitude: c.longitude,
    timeZone: c.timeZone,
    netPriceCalcUrl: c.netPriceCalcUrl,
    accreditor: c.accreditor,
    predominantDegree: c.predominantDegree,
    highestDegree: c.highestDegree,
    isMainCampus: c.isMainCampus,
    currentlyOperating: c.currentlyOperating,
    distanceOnly: c.distanceOnly,
    designations: c.designations,
    openAdmission: c.openAdmission,
    satReading25: c.satReading25,
    satReading75: c.satReading75,
    satMath25: c.satMath25,
    satMath75: c.satMath75,
    satAverage: c.satAverage,
    act25: c.act25,
    act75: c.act75,
    graduateCount: c.graduateCount,
    womenPercent: c.womenPercent,
    studentFacultyRatio: c.studentFacultyRatio,
    tuitionInState: c.tuitionInState,
    roomBoardOnCampus: c.roomBoardOnCampus,
    booksSupplies: c.booksSupplies,
    netPriceUsFederalAid: c.netPriceUsFederalAid,
    netPrice0to30k: c.netPrice0to30k,
    netPrice30to48k: c.netPrice30to48k,
    netPrice48to75k: c.netPrice48to75k,
    netPrice75to110k: c.netPrice75to110k,
    netPrice110kPlus: c.netPrice110kPlus,
    medianEarnings10yr: c.medianEarnings10yr,
    medianDebt: c.medianDebt,
    pellPercent: c.pellPercent,
    federalLoanPercent: c.federalLoanPercent,
    endowmentUsd: c.endowmentUsd,
    rentStudioMonthly: c.rentStudioMonthly,
    rentOneBedMonthly: c.rentOneBedMonthly,
    rentTwoBedMonthly: c.rentTwoBedMonthly,
    rentThreeBedMonthly: c.rentThreeBedMonthly,
    rentAreaName: c.rentAreaName,
    isSample: false,
  };
}
