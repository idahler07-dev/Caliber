import type {
  CampusSetting,
  CollegeControl,
  CollegeSize,
  TestPolicy,
} from "@/generated/prisma/client";

export const SCORECARD_FIELDS = [
  "id",
  "school.name",
  "school.city",
  "school.state",
  "school.school_url",
  "school.ownership",
  "school.locale",
  "latest.student.size",
  "latest.admissions.admission_rate.overall",
  "latest.admissions.sat_scores.25th_percentile.critical_reading",
  "latest.admissions.sat_scores.75th_percentile.critical_reading",
  "latest.admissions.sat_scores.25th_percentile.math",
  "latest.admissions.sat_scores.75th_percentile.math",
  "latest.cost.attendance.academic_year",
  "latest.cost.tuition.out_of_state",
  "latest.student.demographics.race_ethnicity.non_resident_alien",
  "latest.student.retention_rate.four_year.full_time",
  "latest.completion.completion_rate_4yr_150nt",
] as const;

export type ScorecardMappedCollege = {
  scorecardId: number | null;
  slug: string;
  name: string;
  city: string;
  state: string;
  region: string;
  control: CollegeControl;
  setting: CampusSetting;
  size: CollegeSize;
  undergradCount: number | null;
  admitRate: number | null;
  sat25: number | null;
  sat75: number | null;
  costOfAttendance: number | null;
  tuition: number | null;
  intlPercent: number | null;
  retentionRate: number | null;
  graduationRate: number | null;
  testPolicy: TestPolicy;
  websiteUrl: string | null;
};

const STATE_REGIONS: Record<string, string> = {
  // Northeast
  CT: "Northeast",
  ME: "Northeast",
  MA: "Northeast",
  NH: "Northeast",
  NJ: "Northeast",
  NY: "Northeast",
  PA: "Northeast",
  RI: "Northeast",
  VT: "Northeast",
  // Midwest
  IL: "Midwest",
  IN: "Midwest",
  IA: "Midwest",
  KS: "Midwest",
  MI: "Midwest",
  MN: "Midwest",
  MO: "Midwest",
  NE: "Midwest",
  ND: "Midwest",
  OH: "Midwest",
  SD: "Midwest",
  WI: "Midwest",
  // South
  AL: "South",
  AR: "South",
  DE: "South",
  DC: "South",
  FL: "South",
  GA: "South",
  KY: "South",
  LA: "South",
  MD: "South",
  MS: "South",
  NC: "South",
  OK: "South",
  SC: "South",
  TN: "South",
  TX: "South",
  VA: "South",
  WV: "South",
  // West
  AK: "West",
  AZ: "West",
  CA: "West",
  CO: "West",
  HI: "West",
  ID: "West",
  MT: "West",
  NV: "West",
  NM: "West",
  OR: "West",
  UT: "West",
  WA: "West",
  WY: "West",
  // Territories
  AS: "Territories",
  GU: "Territories",
  MP: "Territories",
  PR: "Territories",
  VI: "Territories",
};

export function regionFromState(state: string): string {
  return STATE_REGIONS[state.trim().toUpperCase()] ?? "Other";
}

export function slugifyCollegeName(name: string): string {
  return name
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function num(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function intOrNull(value: unknown): number | null {
  const n = num(value);
  return n !== null ? Math.round(n) : null;
}

function clampSatSum(a: unknown, b: unknown): number | null {
  const x = num(a);
  const y = num(b);
  if (x === null || y === null) return null;
  const sum = Math.round(x + y);
  if (sum < 400 || sum > 1600) return null;
  return sum;
}

function normalizeUrl(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function mapSetting(locale: number | null): CampusSetting {
  if (locale === null) return "SUBURBAN";
  if (locale >= 11 && locale <= 13) return "URBAN";
  if (locale >= 21 && locale <= 23) return "SUBURBAN";
  return "RURAL";
}

function mapSize(sizeCount: number | null): CollegeSize {
  if (sizeCount === null) return "MEDIUM";
  if (sizeCount < 3000) return "SMALL";
  if (sizeCount <= 12000) return "MEDIUM";
  return "LARGE";
}

/**
 * Normalizes a flattened US College Scorecard `/v1/schools.json` record into
 * Caliber's `College` schema columns.
 */
export function mapScorecardSchool(
  raw: Record<string, unknown>,
): ScorecardMappedCollege | null {
  const nameRaw = raw["school.name"];
  const cityRaw = raw["school.city"];
  const stateRaw = raw["school.state"];
  if (
    typeof nameRaw !== "string" ||
    !nameRaw.trim() ||
    typeof cityRaw !== "string" ||
    !cityRaw.trim() ||
    typeof stateRaw !== "string" ||
    !stateRaw.trim()
  ) {
    return null;
  }

  const name = nameRaw.trim();
  const slug = slugifyCollegeName(name);
  if (!slug) return null;

  const state = stateRaw.trim().toUpperCase().slice(0, 8);
  const ownership = num(raw["school.ownership"]);
  const control: CollegeControl = ownership === 1 ? "PUBLIC" : "PRIVATE";
  const undergradCount = intOrNull(raw["latest.student.size"]);

  const sat25 = clampSatSum(
    raw["latest.admissions.sat_scores.25th_percentile.critical_reading"],
    raw["latest.admissions.sat_scores.25th_percentile.math"],
  );
  const sat75 = clampSatSum(
    raw["latest.admissions.sat_scores.75th_percentile.critical_reading"],
    raw["latest.admissions.sat_scores.75th_percentile.math"],
  );

  return {
    scorecardId: intOrNull(raw.id),
    slug,
    name,
    city: cityRaw.trim(),
    state,
    region: regionFromState(state),
    control,
    setting: mapSetting(num(raw["school.locale"])),
    size: mapSize(undergradCount),
    undergradCount,
    admitRate: num(raw["latest.admissions.admission_rate.overall"]),
    sat25,
    sat75,
    costOfAttendance: intOrNull(raw["latest.cost.attendance.academic_year"]),
    tuition: intOrNull(raw["latest.cost.tuition.out_of_state"]),
    intlPercent: num(
      raw["latest.student.demographics.race_ethnicity.non_resident_alien"],
    ),
    retentionRate: num(raw["latest.student.retention_rate.four_year.full_time"]),
    graduationRate: num(raw["latest.completion.completion_rate_4yr_150nt"]),
    testPolicy: sat25 !== null && sat75 !== null ? "TEST_OPTIONAL" : "UNKNOWN",
    websiteUrl: normalizeUrl(raw["school.school_url"]),
  };
}
