# College data

Every US college in the federal College Scorecard (6,272 schools, all 50 states, DC and the territories), cleaned into one JSON file per state, plus local rent from HUD.

- `XX.json`: one array per state or territory (`CA.json`, `NY.json`, `PR.json` ...), one college per line.
- `manifest.json`: counts, source file names, Scorecard release date, build date and the field list.
- `directory/colleges-index.json` (one short row per college, for search and lists) and `directory/colleges-all.json` (every detail field), for the 3,856 open, degree-granting colleges. Plain JSON, no database needed. Built by `pnpm colleges:directory`.
- Schema check: `src/lib/admissions/college-data.ts` (`collegeRecordSchema`, `loadCollegeRecords()`). `tests/unit/college-data.test.ts` validates every record.

## Load it into the database

```
pnpm db:push
pnpm colleges:import          # open, degree-granting colleges (about 3,850)
pnpm colleges:import --all    # also certificate-only and closed schools (all 6,272)
```

Every deploy runs `colleges:import --if-changed`, so the live database picks up new college data by itself and skips the import when nothing changed.

The import matches rows by Scorecard ID (`College.scorecardId`, indexed, kept unique by the import), so it is safe to run again. Curated aid, requirements and deadlines for top colleges (in `scripts/import-scorecard.ts`) and `data/cds-intl-aid.json` are layered on top. An aid or test policy set by hand on the Manage screen is kept unless the curated list covers that college.

The default skips schools whose highest award is a certificate (beauty, trade, nursing-aide schools and similar). They stay in the JSON with `highestDegree: "CERTIFICATE"` or `"NONE"`.

## Sources

| Source | File | Where |
|---|---|---|
| US College Scorecard, institution level, most recent cohorts (US Department of Education) | `Most-Recent-Cohorts-Institution.csv` | https://collegescorecard.ed.gov/data/ |
| HUD Fair Market Rents FY2027 | `FY27_FMRs.xlsx` | https://www.huduser.gov/portal/datasets/fmr.html |
| ZIP to county and time zone | `zipcodes` Python package | PyPI |

Both are US government data and free to use. Show "Source: US College Scorecard" (and "HUD Fair Market Rents" for rent) wherever the numbers appear.

## Refresh

1. Download the newest two files into `data/raw/` (ignored by git).
2. `python3 -m pip install openpyxl zipcodes`
3. `pnpm colleges:build -- --release YYYY-MM-DD` with the Scorecard file's date (or `python3 -I scripts/build-colleges-data.py --scorecard data/raw/Most-Recent-Cohorts-Institution.csv --fmr data/raw/FY27_FMRs.xlsx`)
4. `pnpm colleges:directory`, check the git diff and run `pnpm test`. The next deploy loads the new data.
5. Logos: run the "College logos" workflow in GitHub Actions on your branch. It takes the Wikimedia Commons logo (via Wikidata, by IPEDS ID) where there is one, else the icon the college's own website publishes; sources per file in `public/college-logos/sources.json`. Dec 2026: 2,189 of 3,856 colleges have one (830 Commons, 1,359 site icons); the rest show grey initials.

## Fields

Rates are 0 to 1. Money is US dollars per year unless the name says `Monthly`. Missing values are `null`. That includes Scorecard's `PrivacySuppressed` (too few students to publish) and `NULL`.

| Field | Meaning | Scorecard column |
|---|---|---|
| `scorecardId` | IPEDS unit ID, stable across years | UNITID |
| `slug` | URL name, unique; bigger school gets the plain name, others get `-state` or `-id` | from INSTNM |
| `name`, `aliases` | Official name and other names (search) | INSTNM, ALIAS |
| `city`, `state`, `zip`, `latitude`, `longitude` | Location | CITY, STABBR, ZIP, LATITUDE, LONGITUDE |
| `countyName`, `countyFips`, `timeZone` | From ZIP (`zipcodes`) and the HUD row | |
| `region` | Northeast, Midwest, South, West, Territories | from state |
| `setting` | URBAN, SUBURBAN, RURAL | LOCALE |
| `websiteUrl`, `netPriceCalcUrl`, `accreditor` | | INSTURL, NPCURL, ACCREDAGENCY |
| `ownership` | PUBLIC, PRIVATE_NONPROFIT, PRIVATE_FOR_PROFIT | CONTROL |
| `predominantDegree`, `highestDegree` | NONE, CERTIFICATE, ASSOCIATE, BACHELOR, GRADUATE | PREDDEG, HIGHDEG |
| `isMainCampus`, `branchCount`, `currentlyOperating`, `distanceOnly` | | MAIN, NUMBRANCH, CURROPER, DISTANCEONLY |
| `designations` | HBCU, HSI, TRIBAL, WOMEN_ONLY, MEN_ONLY, PBI, AANAPII, ANNHI, NANTI | flag columns |
| `admitRate` | Overall admission rate | ADM_RATE, else ADM_RATE_ALL |
| `openAdmission` | Admits everyone who applies | OPENADMP |
| `testPolicy` | REQUIRED, TEST_OPTIONAL (recommended or considered), TEST_BLIND (neither). As reported to IPEDS, can lag a year or two behind a college's own page | ADMCON7 |
| `sat25`, `sat75` | Total SAT 25th and 75th percentile (reading + math) | SATVR25+SATMT25, SATVR75+SATMT75 |
| `satReading25/75`, `satMath25/75`, `satAverage` | Section ranges and average | SATVR*, SATMT*, SAT_AVG |
| `act25`, `act75` | ACT composite range | ACTCM25, ACTCM75 |
| `undergradCount`, `graduateCount`, `size` | Size: SMALL under 3,000, MEDIUM to 12,000, LARGE above | UGDS, GRADS |
| `intlPercent` | Share of undergrads who are international | UGDS_NRA |
| `womenPercent`, `studentFacultyRatio` | | UGDS_WOMEN, STUFACR |
| `costOfAttendance` | Full yearly cost (tuition, housing, food, books, other) | COSTT4_A, else COSTT4_P |
| `tuitionInState`, `tuitionOutOfState` | Tuition and fees. International students pay out-of-state | TUITIONFEE_IN, TUITIONFEE_OUT |
| `roomBoardOnCampus`, `booksSupplies` | | ROOMBOARD_ON, BOOKSUPPLY |
| `netPriceUsFederalAid` | Average net price for US students on federal aid. Not what an international student pays. Public colleges: in-state students | NPT4_PUB / NPT4_PRIV |
| `netPrice0to30k` ... `netPrice110kPlus` | Same, by family income: $0-30k, $30-48k, $48-75k, $75-110k, $110k+ | NPT41-45_PUB / _PRIV |
| `retentionRate`, `graduationRate` | First-year return rate; finish within 150% of normal time | RET_FT4 / RET_FTL4, C150_4 / C150_L4 |
| `medianEarnings10yr`, `medianDebt` | Graduates' median earnings 10 years after entry; median federal debt | MD_EARN_WNE_P10, GRAD_DEBT_MDN |
| `pellPercent`, `federalLoanPercent` | | PCTPELL, PCTFLOAN |
| `endowmentUsd` | End-of-year endowment (stored as Float in Postgres) | ENDOWEND |
| `rentStudioMonthly`, `rentOneBedMonthly`, `rentTwoBedMonthly`, `rentThreeBedMonthly`, `rentAreaName` | HUD Fair Market Rent for the college's county (New England: town) | FY27 FMR fmr_0/1/2/3, hud_area_name |

In the database, `ownership` becomes `control` (PUBLIC or PRIVATE) plus `forProfit`, and `tuitionOutOfState` fills the existing `tuition` column.

## Not included

- 13 colleges have no rent match (Pacific islands and the Virgin Islands with several HUD areas, and a few ZIPs with no county in the lookup).
- Only 949 colleges report SAT ranges and 2,172 an admission rate; the rest are open-admission or did not report.
- Field-of-study data (majors, earnings per major) is a separate Scorecard file and is not in this set yet; `topMajors` is empty until it is added.
- 2026-27 policies: testing comes only from Caliber's checked list (about 130 colleges); superscore, free-tuition income cap, TOEFL 1-6 minimum and Common Data Set links are empty for now.

## Cohort years

Scorecard's "most recent cohorts" file mixes years by measure. Pages show the release date and say what each number covers: admissions, enrollment, cost and net price are the latest year in the release; retention and 6-year graduation follow students who started full time; earnings are 10 years after starting; debt is at completion. Exact years per measure are in the Scorecard data documentation for the release.
