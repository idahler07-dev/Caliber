"""Build Caliber's committed college dataset from public US government files.

Inputs (download them yourself, keep them out of git):
  1. College Scorecard "Most-Recent-Cohorts-Institution.csv"
     https://collegescorecard.ed.gov/data/  (Institution-level, most recent cohorts)
  2. HUD Fair Market Rents workbook, e.g. "FY27_FMRs.xlsx"
     https://www.huduser.gov/portal/datasets/fmr.html

Output: data/colleges/<STATE>.json (one file per state or territory) and
data/colleges/manifest.json. See data/colleges/README.md for every field.

Usage (from the repo root):
  python3 -m pip install openpyxl zipcodes
  python3 -I scripts/build-colleges-data.py --scorecard PATH.csv --fmr PATH.xlsx [--out data/colleges]

Pure function of its inputs: the same files always give the same JSON, so a
refresh shows up as a clean git diff.
"""

from __future__ import annotations

import argparse
import csv
import datetime as dt
import json
import os
import re
import sys
import unicodedata
from collections import Counter, defaultdict

csv.field_size_limit(sys.maxsize)

MISSING = {"", "NA", "NULL", "PS", "PrivacySuppressed", "NaN"}

DEGREE = {0: "NONE", 1: "CERTIFICATE", 2: "ASSOCIATE", 3: "BACHELOR", 4: "GRADUATE"}
OWNERSHIP = {1: "PUBLIC", 2: "PRIVATE_NONPROFIT", 3: "PRIVATE_FOR_PROFIT"}
# ADMCON7 = "test scores" admission consideration (IPEDS).
TEST_POLICY = {1: "REQUIRED", 2: "TEST_OPTIONAL", 3: "TEST_BLIND", 5: "TEST_OPTIONAL"}
DESIGNATIONS = [
    ("HBCU", "HBCU"),
    ("PBI", "PBI"),
    ("ANNHI", "ANNHI"),
    ("TRIBAL", "TRIBAL"),
    ("AANAPII", "AANAPII"),
    ("HSI", "HSI"),
    ("NANTI", "NANTI"),
    ("MENONLY", "MEN_ONLY"),
    ("WOMENONLY", "WOMEN_ONLY"),
]
NEW_ENGLAND = {"CT", "MA", "ME", "NH", "RI", "VT"}
STATE_REGIONS = {
    **{s: "Northeast" for s in "CT ME MA NH NJ NY PA RI VT".split()},
    **{s: "Midwest" for s in "IL IN IA KS MI MN MO NE ND OH SD WI".split()},
    **{s: "South" for s in "AL AR DE DC FL GA KY LA MD MS NC OK SC TN TX VA WV".split()},
    **{s: "West" for s in "AK AZ CA CO HI ID MT NV NM OR UT WA WY".split()},
    **{s: "Territories" for s in "PR GU VI AS MP FM MH PW".split()},
}


def raw(row: dict, key: str) -> str | None:
    v = row.get(key)
    if v is None:
        return None
    v = v.strip()
    return None if v in MISSING else v


def num(row: dict, *keys: str) -> float | None:
    """First usable number among keys (fallback order)."""
    for k in keys:
        v = raw(row, k)
        if v is None:
            continue
        try:
            n = float(v)
        except ValueError:
            continue
        if n == n:  # not NaN
            return n
    return None


def integer(row: dict, *keys: str) -> int | None:
    n = num(row, *keys)
    return None if n is None else int(round(n))


def rate(row: dict, *keys: str) -> float | None:
    n = num(row, *keys)
    if n is None or n < 0 or n > 1:
        return None
    return round(n, 4)


def flag(row: dict, key: str) -> bool:
    return raw(row, key) == "1"


def slugify(name: str) -> str:
    s = name.lower().replace("&", "and")
    s = re.sub(r"[^a-z0-9]+", "-", s).strip("-")
    return s[:80].strip("-") if len(s) > 80 else s


def url(v: str | None) -> str | None:
    if not v:
        return None
    v = v.strip()
    if not v or any(ch.isspace() for ch in v):
        return None
    candidate = v if re.match(r"^https?://", v, re.I) else f"https://{v}"
    m = re.match(r"^(https?://)([^/?#]+)(.*)$", candidate, re.I)
    if not m:
        return None
    scheme, host, rest = m.group(1).lower(), m.group(2).rstrip("."), m.group(3)
    # Reject email addresses (e.g. foo@gmail.com) or malformed hostnames.
    if "@" in host or not re.fullmatch(r"[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}(?::\d{1,5})?", host):
        return None
    return f"{scheme}{host}{rest}"


def compute_coa_out_of_state(
    ownership: str | None,
    coa: int | None,
    tuition_in: int | None,
    tuition_out: int | None,
    room_board: int | None,
    books: int | None,
) -> int | None:
    """Estimated out-of-state COA matching src/lib/money.ts intlCostOfAttendance."""
    is_public_or_higher = ownership == "PUBLIC" or (
        tuition_out is not None and tuition_in is not None and tuition_out > tuition_in
    )
    if is_public_or_higher:
        result = coa
        if tuition_in is not None and tuition_out is not None and coa is not None:
            result = coa + max(0, tuition_out - tuition_in)
        elif tuition_in is None and tuition_out is not None and (coa is None or tuition_out > coa):
            result = tuition_out + (room_board or 0) + (books or 0)
        if result is not None and tuition_out is not None and result < tuition_out:
            return tuition_out
        return result
    return coa


def sat_sum(a: int | None, b: int | None) -> int | None:
    if a is None or b is None:
        return None
    s = a + b
    return s if 400 <= s <= 1600 else None


def setting(locale: int | None) -> str | None:
    if locale is None:
        return None
    if 11 <= locale <= 13:
        return "URBAN"
    if 21 <= locale <= 23:
        return "SUBURBAN"
    return "RURAL"


def size(ugds: int | None) -> str | None:
    if ugds is None:
        return None
    if ugds < 3000:
        return "SMALL"
    if ugds <= 12000:
        return "MEDIUM"
    return "LARGE"


def ascii_lower(s: str) -> str:
    return unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode().lower()


def norm_place(s: str) -> str:
    s = ascii_lower(s)
    s = re.sub(r"\b(county|parish|borough|census area|municipio|municipality|city and borough)\b", "", s)
    s = s.replace("saint ", "st ").replace("st. ", "st ")
    return re.sub(r"[^a-z0-9]+", "", s)


def norm_town(s: str) -> str:
    s = ascii_lower(s)
    s = re.sub(r"\b(town|city)\b$", "", s.strip())
    return re.sub(r"[^a-z0-9]+", "", s)


def load_fmr(path: str):
    import openpyxl

    ws = openpyxl.load_workbook(path, read_only=True).worksheets[0]
    it = ws.iter_rows(values_only=True)
    header = [str(h).strip() for h in next(it)]
    idx = {h: i for i, h in enumerate(header)}
    by_county: dict[tuple[str, str], dict] = {}
    by_town: dict[tuple[str, str], dict] = {}
    by_state: dict[str, list[dict]] = defaultdict(list)
    for r in it:
        if not r or not r[idx["stusps"]]:
            continue
        st = str(r[idx["stusps"]]).strip()
        rec = {
            "fips": str(r[idx["fips"]]).strip(),
            "area": str(r[idx["hud_area_name"]]).strip(),
            "fmr0": r[idx["fmr_0"]],
            "fmr1": r[idx["fmr_1"]],
            "fmr2": r[idx["fmr_2"]],
            "fmr3": r[idx["fmr_3"]],
            "county": str(r[idx["countyname"]] or "").strip(),
        }
        by_state[st].append(rec)
        by_county.setdefault((st, norm_place(rec["county"])), rec)
        town = str(r[idx["county_town_name"]] or "").strip()
        if town:
            by_town.setdefault((st, norm_town(town)), rec)
    return by_county, by_town, by_state


def zip_info(zip5: str | None):
    if not zip5:
        return None
    try:
        import zipcodes

        m = zipcodes.matching(zip5)
    except Exception:
        return None
    return m[0] if m else None


def rent_for(state: str, city: str, zi, fmr) -> tuple[dict | None, str]:
    by_county, by_town, by_state = fmr
    if state in NEW_ENGLAND:
        rec = by_town.get((state, norm_town(city)))
        if rec:
            return rec, "town"
    county = (zi or {}).get("county") or ""
    if county:
        rec = by_county.get((state, norm_place(county)))
        if rec:
            return rec, "county"
    if state == "PR":  # PO-box ZIPs have no county; the city is the municipio
        rec = by_county.get((state, norm_place(city)))
        if rec:
            return rec, "county"
    rows = by_state.get(state, [])
    if len(rows) == 1:  # GU, AS, MP, DC: one area for the whole place
        return rows[0], "state"
    return None, "none"


def build(scorecard: str, fmr_path: str, out_dir: str, release: str | None) -> None:
    fmr = load_fmr(fmr_path)
    with open(scorecard, encoding="utf-8-sig", newline="") as f:
        rows = list(csv.DictReader(f))

    # Bigger schools claim the plain slug first (same order as the old importer).
    rows.sort(key=lambda r: (-(integer(r, "UGDS") or -1), integer(r, "UNITID") or 0))

    used: set[str] = set()
    colleges = []
    stats = Counter()
    for r in rows:
        name = (raw(r, "INSTNM") or "").strip()
        city = (raw(r, "CITY") or "").strip()
        state = (raw(r, "STABBR") or "").strip().upper()
        unitid = integer(r, "UNITID")
        if not name or not city or not state or unitid is None:
            stats["skipped_missing_core"] += 1
            continue

        base = slugify(name)
        if base.startswith("sample-"):
            base = f"us-{base}"
        slug = base
        if slug in used:
            slug = f"{base}-{state.lower()}"
        if slug in used:
            slug = f"{base}-{unitid}"
        used.add(slug)

        zip5 = (raw(r, "ZIP") or "")[:5] or None
        zi = zip_info(zip5)
        rent, rent_match = rent_for(state, city, zi, fmr)
        stats[f"rent_{rent_match}"] += 1

        sat_r25, sat_r75 = integer(r, "SATVR25"), integer(r, "SATVR75")
        sat_m25, sat_m75 = integer(r, "SATMT25"), integer(r, "SATMT75")
        ugds = integer(r, "UGDS")
        control = integer(r, "CONTROL")
        aliases = sorted({a.strip() for a in (raw(r, "ALIAS") or "").split("|") if a.strip() and a.strip() != name})
        admcon7 = integer(r, "ADMCON7")
        openadm = integer(r, "OPENADMP")

        ownership = OWNERSHIP.get(control) if control else None
        open_admission = True if openadm == 1 else (False if openadm == 2 else None)
        coa = integer(r, "COSTT4_A", "COSTT4_P")
        tuition_in = integer(r, "TUITIONFEE_IN")
        tuition_out = integer(r, "TUITIONFEE_OUT")
        room_board = integer(r, "ROOMBOARD_ON")
        books = integer(r, "BOOKSUPPLY")

        c = {
            "scorecardId": unitid,
            "slug": slug,
            "name": name,
            "aliases": aliases,
            "city": city,
            "state": state,
            "zip": zip5,
            "countyName": (zi or {}).get("county") or None,
            "countyFips": rent["fips"][:5] if rent and rent_match != "state" else None,
            "latitude": num(r, "LATITUDE"),
            "longitude": num(r, "LONGITUDE"),
            "timeZone": (zi or {}).get("timezone") or None,
            "region": STATE_REGIONS.get(state, "South"),
            "setting": setting(integer(r, "LOCALE")),
            "websiteUrl": url(raw(r, "INSTURL")),
            "netPriceCalcUrl": url(raw(r, "NPCURL")),
            "accreditor": raw(r, "ACCREDAGENCY"),
            "ownership": ownership,
            "predominantDegree": DEGREE.get(integer(r, "PREDDEG")),
            "highestDegree": DEGREE.get(integer(r, "HIGHDEG")),
            "isMainCampus": flag(r, "MAIN"),
            "branchCount": integer(r, "NUMBRANCH"),
            "currentlyOperating": flag(r, "CURROPER"),
            "distanceOnly": flag(r, "DISTANCEONLY"),
            "designations": [label for key, label in DESIGNATIONS if flag(r, key)],
            # Do not fall back to branch-combined ADM_RATE_ALL for open-admission schools.
            "admitRate": rate(r, "ADM_RATE") if open_admission else rate(r, "ADM_RATE", "ADM_RATE_ALL"),
            "openAdmission": open_admission,
            "testPolicy": TEST_POLICY.get(admcon7) if admcon7 else None,
            "sat25": sat_sum(sat_r25, sat_m25),
            "sat75": sat_sum(sat_r75, sat_m75),
            "satReading25": sat_r25,
            "satReading75": sat_r75,
            "satMath25": sat_m25,
            "satMath75": sat_m75,
            "satAverage": integer(r, "SAT_AVG"),
            "act25": integer(r, "ACTCM25"),
            "act75": integer(r, "ACTCM75"),
            "undergradCount": ugds,
            "graduateCount": integer(r, "GRADS"),
            "size": size(ugds),
            "intlPercent": rate(r, "UGDS_NRA"),
            "womenPercent": rate(r, "UGDS_WOMEN"),
            "studentFacultyRatio": integer(r, "STUFACR"),
            "costOfAttendance": coa,
            # Note: update src/lib/admissions/college-data.ts schema before committing regenerated JSON.
            "costOfAttendanceOutOfState": compute_coa_out_of_state(
                ownership, coa, tuition_in, tuition_out, room_board, books
            ),
            "tuitionInState": tuition_in,
            "tuitionOutOfState": tuition_out,
            "roomBoardOnCampus": room_board,
            "booksSupplies": books,
            "netPriceUsFederalAid": integer(r, "NPT4_PUB", "NPT4_PRIV", "NPT4_PROG", "NPT4_OTHER"),
            "netPrice0to30k": integer(r, "NPT41_PUB", "NPT41_PRIV"),
            "netPrice30to48k": integer(r, "NPT42_PUB", "NPT42_PRIV"),
            "netPrice48to75k": integer(r, "NPT43_PUB", "NPT43_PRIV"),
            "netPrice75to110k": integer(r, "NPT44_PUB", "NPT44_PRIV"),
            "netPrice110kPlus": integer(r, "NPT45_PUB", "NPT45_PRIV"),
            "retentionRate": rate(r, "RET_FT4", "RET_FTL4"),
            "graduationRate": rate(r, "C150_4", "C150_L4"),
            "medianEarnings10yr": integer(r, "MD_EARN_WNE_P10"),
            "medianDebt": integer(r, "GRAD_DEBT_MDN"),
            "pellPercent": rate(r, "PCTPELL"),
            "federalLoanPercent": rate(r, "PCTFLOAN"),
            "endowmentUsd": integer(r, "ENDOWEND"),
            "rentStudioMonthly": int(rent["fmr0"]) if rent and rent["fmr0"] is not None else None,
            "rentOneBedMonthly": int(rent["fmr1"]) if rent and rent["fmr1"] is not None else None,
            "rentTwoBedMonthly": int(rent["fmr2"]) if rent and rent["fmr2"] is not None else None,
            "rentThreeBedMonthly": int(rent["fmr3"]) if rent and rent["fmr3"] is not None else None,
            "rentAreaName": rent["area"] if rent else None,
        }
        colleges.append(c)

    os.makedirs(out_dir, exist_ok=True)
    for name in os.listdir(out_dir):
        if re.fullmatch(r"[A-Z]{2}\.json", name):
            os.remove(os.path.join(out_dir, name))

    by_state: dict[str, list[dict]] = defaultdict(list)
    for c in colleges:
        by_state[c["state"]].append(c)
    for st, items in sorted(by_state.items()):
        items.sort(key=lambda c: (c["name"].lower(), c["scorecardId"]))
        with open(os.path.join(out_dir, f"{st}.json"), "w", encoding="utf-8") as f:
            f.write("[\n")
            f.write(",\n".join(json.dumps(c, ensure_ascii=False, separators=(",", ":")) for c in items))
            f.write("\n]\n")

    deg = Counter(c["highestDegree"] for c in colleges)
    manifest = {
        "sources": {
            "scorecard": os.path.basename(scorecard),
            "fmr": os.path.basename(fmr_path),
        },
        "builtOn": dt.date.today().isoformat(),
        # Date of the Scorecard file (its release); cohort years per metric are in README.md.
        "scorecardRelease": release,
        "hudFmrYear": "FY2027",
        "total": len(colleges),
        "byHighestDegree": dict(sorted(deg.items(), key=lambda kv: str(kv[0]))),
        "currentlyOperating": sum(c["currentlyOperating"] for c in colleges),
        "defaultImportCount": sum(
            1 for c in colleges if c["currentlyOperating"] and c["highestDegree"] in ("ASSOCIATE", "BACHELOR", "GRADUATE")
        ),
        "withSatRange": sum(c["sat25"] is not None for c in colleges),
        "withAdmitRate": sum(c["admitRate"] is not None for c in colleges),
        "withRent": sum(c["rentOneBedMonthly"] is not None for c in colleges),
        "rentMatch": {k[5:]: v for k, v in sorted(stats.items()) if k.startswith("rent_")},
        "skipped": stats["skipped_missing_core"],
        "states": {st: len(v) for st, v in sorted(by_state.items())},
        "fields": list(colleges[0].keys()) if colleges else [],
    }
    with open(os.path.join(out_dir, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)
        f.write("\n")
    print(json.dumps({k: v for k, v in manifest.items() if k not in ("states", "fields")}, indent=2))


def main() -> None:
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--scorecard", required=True, help="Most-Recent-Cohorts-Institution.csv")
    p.add_argument("--fmr", required=True, help="HUD FMR workbook (.xlsx)")
    p.add_argument("--out", default="data/colleges")
    p.add_argument("--release", help="Scorecard file date, YYYY-MM-DD (shown as the data's age)")
    a = p.parse_args()
    build(a.scorecard, a.fmr, a.out, a.release)


if __name__ == "__main__":
    main()
