/*
 * Writes the college directory as two plain JSON files, for anything that
 * needs the colleges without the database (other tools, static pages, other
 * assistants):
 *
 *   data/colleges/directory/colleges-index.json   one short row per college (search and lists)
 *   data/colleges/directory/colleges-all.json     every detail field per college
 *
 *   pnpm colleges:directory
 *
 * Reads only committed files: data/colleges/<STATE>.json, data/cds-intl-aid.json,
 * the curated list in scripts/import-scorecard.ts and the logo index. Same
 * colleges as the default import (open, degree-granting). Missing values stay
 * null: show them as "Not reported", never as 0.
 */
import fs from "node:fs";
import path from "node:path";
import { COLLEGE_LOGO_SLUGS } from "../src/lib/college-logo-index";
import { isDefaultImport, loadCollegeRecords, type CollegeRecord } from "../src/lib/admissions/college-data";
import { CURATED_OVERLAYS, isCaPublicTestBlind } from "./import-scorecard";

const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "data/colleges/directory");

type CdsRow = { scorecardName: string; state: string; policy: string; avgIntlAwardUsd: number | null; intlRecipientsCount: number | null };

function main() {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "data/colleges/manifest.json"), "utf8")) as {
    scorecardRelease: string | null;
    hudFmrYear: string;
  };
  const overlays = new Map<string, (typeof CURATED_OVERLAYS)[number]>();
  for (const o of CURATED_OVERLAYS) for (const n of o.matchNames) overlays.set(n.toLowerCase(), o);
  const cdsPath = path.join(ROOT, "data/cds-intl-aid.json");
  const cds = new Map<string, CdsRow>();
  if (fs.existsSync(cdsPath)) {
    for (const r of JSON.parse(fs.readFileSync(cdsPath, "utf8")) as CdsRow[]) {
      cds.set(`${r.scorecardName}|${r.state}`.toLowerCase(), r);
    }
  }

  const colleges = loadCollegeRecords()
    .filter(isDefaultImport)
    .sort((a, b) => a.name.localeCompare(b.name) || a.scorecardId - b.scorecardId);

  const index = [];
  const all = [];
  for (const c of colleges) {
    const overlay = overlays.get(c.name.toLowerCase());
    const h6 = cds.get(`${c.name}|${c.state}`.toLowerCase());
    const testing2027 = overlay?.testPolicy ?? (isCaPublicTestBlind(c.name) ? "TEST_BLIND" : null);
    const row = {
      unitid: c.scorecardId,
      slug: c.slug,
      name: c.name,
      city: c.city,
      state: c.state,
      logoUrl: COLLEGE_LOGO_SLUGS.has(c.slug) ? `/college-logos/${c.slug}.png` : null,
      control: c.ownership === "PUBLIC" ? "public" : c.ownership ? "private" : null,
      forProfit: c.ownership === "PRIVATE_FOR_PROFIT",
      ugEnrollment: c.undergradCount,
      admitRate: c.admitRate,
      satAvg: c.satAverage,
      tuitionOut: c.tuitionOutOfState,
      earnings10Yr: c.medianEarnings10yr,
      needBlindIntl: overlay ? overlay.aid.intlAidPolicy === "NEED_BLIND" : null,
      testing2027,
    };
    index.push(row);
    all.push({
      ...row,
      aliases: c.aliases,
      zip: c.zip,
      websiteUrl: c.websiteUrl,
      npcUrl: c.netPriceCalcUrl,
      lat: c.latitude,
      lng: c.longitude,
      intlPct: c.intlPercent,
      sat25: c.sat25,
      sat75: c.sat75,
      act25: c.act25,
      act75: c.act75,
      studentFacultyRatio: c.studentFacultyRatio,
      retentionRate: c.retentionRate,
      gradRate6Yr: c.graduationRate,
      pellPct: c.pellPercent,
      tuitionIn: c.tuitionInState,
      coa: c.costOfAttendance,
      netPriceAvg: c.netPriceUsFederalAid,
      netPriceIsInState: c.ownership === "PUBLIC",
      netPriceByIncome: {
        "0_30k": c.netPrice0to30k,
        "30_48k": c.netPrice30to48k,
        "48_75k": c.netPrice48to75k,
        "75_110k": c.netPrice75to110k,
        "110k_plus": c.netPrice110kPlus,
      },
      rent: rentBlock(c),
      topMajors: [] as { cip: string; name: string; earn: number | null; debt: number | null }[],
      policy2027:
        testing2027 || h6
          ? {
              testing: testing2027,
              superscore: null,
              freeTuitionCap: null,
              toefl1to6: null,
              h6IntlAid: h6
                ? { policy: h6.policy, avgAwardUsd: h6.avgIntlAwardUsd, recipients: h6.intlRecipientsCount }
                : null,
              cdsUrl: null,
            }
          : null,
    });
  }

  const meta = {
    sources: {
      scorecard: "US College Scorecard, institution file, most recent cohorts",
      scorecardRelease: manifest.scorecardRelease,
      rent: `HUD Fair Market Rents ${manifest.hudFmrYear}`,
      policy2027: "Caliber's checked list (scripts/import-scorecard.ts) and Common Data Set H6 (data/cds-intl-aid.json)",
      logos: "Wikimedia Commons via Wikidata, licence per file in public/college-logos/sources.json",
    },
    cohorts: COHORTS,
    rules: "null means Not reported, never 0. Public colleges' net prices are for in-state students on US federal aid.",
    count: index.length,
  };

  fs.mkdirSync(OUT, { recursive: true });
  const write = (file: string, rows: unknown[]) =>
    fs.writeFileSync(
      path.join(OUT, file),
      `{"meta":${JSON.stringify(meta)},\n"colleges":[\n${rows.map((r) => JSON.stringify(r)).join(",\n")}\n]}\n`,
    );
  write("colleges-index.json", index);
  write("colleges-all.json", all);
  console.log(`Wrote ${index.length} colleges to data/colleges/directory.`);
}

function rentBlock(c: CollegeRecord) {
  if (c.rentAreaName === null) return null;
  return {
    rentArea: c.rentAreaName,
    studio: c.rentStudioMonthly,
    oneBr: c.rentOneBedMonthly,
    twoBr: c.rentTwoBedMonthly,
    threeBr: c.rentThreeBedMonthly,
  };
}

/** What period each group of Scorecard numbers describes (College Scorecard data documentation). */
export const COHORTS = {
  admissions: "Fall admissions and test scores reported to IPEDS for the latest year in the release",
  enrollment: "Fall enrollment for the latest year in the release",
  cost: "Tuition and cost of attendance for the latest academic year in the release",
  netPrice: "Average net price for first-time, full-time students on US federal aid, latest year in the release",
  retention: "Students who started full time and came back for a second year",
  completion: "Students who started full time and finished within 150% of normal time (6 years at 4-year colleges)",
  earnings: "Median earnings of former students 10 years after they started, pooled cohorts",
  debt: "Median federal loan debt at completion, pooled cohorts",
  rent: "HUD Fair Market Rent for the fiscal year, by county (New England: town)",
};

if (require.main === module) main();
