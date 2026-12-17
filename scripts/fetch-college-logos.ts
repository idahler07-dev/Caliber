/*
 * Fetch a small square logo for every college Caliber imports from College
 * Scorecard (same filter as scripts/import-scorecard.ts: mainly bachelor's
 * colleges with 500+ undergraduates).
 *
 *   pnpm colleges:logos
 *
 * 1. College Scorecard: each college's government ID (IPEDS unit ID) and name.
 * 2. Wikidata: the college item with that IPEDS ID (property P1771) and its
 *    logo (P154), icon (P2910), coat of arms (P94) and seal (P158) files.
 * 3. Wikimedia Commons: each file's size and licence; we keep the one that
 *    fits a small square best (src/lib/college-logo-pick.ts).
 * 4. Writes public/college-logos/<slug>.png (fits 96x96, 2x the largest tile),
 *    public/college-logos/sources.json (file page, licence, author per logo)
 *    and src/lib/college-logo-index.ts (which slugs have a logo).
 *
 * Needs open internet. Set COLLEGE_SCORECARD_API_KEY for a higher Scorecard
 * rate limit (falls back to DEMO_KEY).
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { slugifyCollegeName } from "../src/lib/admissions/scorecard";
import {
  commonsFileFromWikidataValue,
  commonsFilePage,
  pickLogo,
  plainText,
  uniqueBySlug,
  type LogoCandidate,
  type LogoKind,
} from "../src/lib/college-logo-pick";

const UA = "CaliberCollegeLogos/1.1 (one-time import of college logos for a college directory; runs on GitHub Actions) node/22";
const STARTED = Date.now();
/* Stop downloading after this long and write what we have, inside the job timeout. */
const DEADLINE_MS = 70 * 60_000;
const ROOT = path.resolve(__dirname, "..");
export const OUT_DIR = path.join(ROOT, "public/college-logos");
export const INDEX_FILE = path.join(ROOT, "src/lib/college-logo-index.ts");
export const SOURCES_FILE = path.join(OUT_DIR, "sources.json");
export const BOX = 96;

type College = { ipeds: string; name: string; state: string; slug: string };

const collegeSlug = (name: string) => slugifyCollegeName(name);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const MAX_WAIT_MS = 60_000;

export async function fetchWithRetry(url: string, init: RequestInit = {}, tries = 5): Promise<Response> {
  let last: unknown;
  for (let attempt = 1; attempt <= tries; attempt++) {
    try {
      const res = await fetch(url, {
        ...init,
        headers: { "User-Agent": UA, ...(init.headers ?? {}) },
        signal: AbortSignal.timeout(45_000),
      });
      if (res.status === 429 || res.status >= 500) {
        const retryAfter = Number(res.headers.get("retry-after") || "0");
        last = new Error(`HTTP ${res.status} for ${url.slice(0, 120)}`);
        await res.body?.cancel().catch(() => {});
        console.warn(`  ${res.status} from ${new URL(url).host}, retry ${attempt}/${tries}`);
        await sleep(Math.min(MAX_WAIT_MS, Math.max(retryAfter * 1000, attempt * 5000)));
        continue;
      }
      return res;
    } catch (err) {
      last = err;
      await sleep(attempt * 2000);
    }
  }
  throw last instanceof Error ? last : new Error(String(last));
}

async function loadScorecardApi(out: College[]): Promise<College[]> {
  const key = process.env.COLLEGE_SCORECARD_API_KEY || "DEMO_KEY";
  for (let page = 0; ; page++) {
    const params = new URLSearchParams({
      api_key: key,
      "school.degrees_awarded.predominant": "3",
      "latest.student.size__range": "500..",
      sort: "latest.student.size:desc",
      per_page: "100",
      page: String(page),
      fields: "id,school.name,school.state",
    });
    const res = await fetchWithRetry(`https://api.data.gov/ed/collegescorecard/v1/schools.json?${params}`);
    if (!res.ok) throw new Error(`Scorecard HTTP ${res.status} on page ${page}`);
    const body = (await res.json()) as {
      metadata: { total: number; per_page: number };
      results: { id: number | null; "school.name": string | null; "school.state": string | null }[];
    };
    for (const r of body.results) {
      const name = (r["school.name"] ?? "").trim();
      if (!r.id || !name) continue;
      out.push({ ipeds: String(r.id), name, state: (r["school.state"] ?? "").trim(), slug: slugifyCollegeName(name) });
    }
    console.log(`  Scorecard page ${page + 1}: ${out.length} colleges so far`);
    if ((page + 1) * body.metadata.per_page >= body.metadata.total || body.results.length === 0) break;
  }
  return out;
}

/*
 * Fallback when the Scorecard API is rate limited (DEMO_KEY is shared): the
 * Urban Institute's copy of the IPEDS directory, which carries the same
 * institution names Scorecard uses. It has every institution, so the logo set
 * is wider than Caliber's 1,520; extra files are simply never shown.
 */
async function loadIpedsDirectory(): Promise<College[]> {
  for (const year of [2023, 2022, 2021]) {
    const out: College[] = [];
    let url: string | null = `https://educationdata.urban.org/api/v1/college-university/ipeds/directory/${year}/`;
    try {
      while (url) {
        const res = await fetchWithRetry(url);
        if (!res.ok) throw new Error(`Urban HTTP ${res.status}`);
        const body = (await res.json()) as {
          next: string | null;
          results: { unitid: number; inst_name: string | null; state_abbr: string | number | null; degree_granting?: number | null }[];
        };
        for (const r of body.results) {
          const name = (r.inst_name ?? "").trim();
          if (!r.unitid || !name || r.degree_granting === 0) continue;
          out.push({ ipeds: String(r.unitid), name, state: String(r.state_abbr ?? ""), slug: slugifyCollegeName(name) });
        }
        console.log(`  IPEDS ${year}: ${out.length} institutions so far`);
        url = body.next;
      }
      if (out.length > 0) return out;
    } catch (err) {
      console.warn(`  IPEDS directory ${year} failed: ${err instanceof Error ? err.message : String(err)}`);
    }
  }
  throw new Error("No college list: Scorecard and the IPEDS directory both failed");
}

/** The college list, and the IPEDS IDs Scorecard confirmed (Caliber's own colleges, fetched first). */
async function loadScorecard(): Promise<{ colleges: College[]; caliber: Set<string> }> {
  const partial: College[] = [];
  try {
    const colleges = await loadScorecardApi(partial);
    return { colleges, caliber: new Set(colleges.map((c) => c.ipeds)) };
  } catch (err) {
    console.warn(`Scorecard API failed after ${partial.length} colleges (${err instanceof Error ? err.message : String(err)}); using the IPEDS directory.`);
    return { colleges: await loadIpedsDirectory(), caliber: new Set(partial.map((c) => c.ipeds)) };
  }
}

export type SourceEntry = { name: string; ipeds: string; wikidata: string; kind: string; file: string; page: string; license: string | null; author: string | null };

function loadPreviousSources(): Record<string, SourceEntry> {
  try {
    const prev = JSON.parse(fs.readFileSync(SOURCES_FILE, "utf8")) as { logos?: Record<string, SourceEntry> };
    return prev.logos ?? {};
  } catch {
    return {};
  }
}

type Files = Record<LogoKind, Set<string>>;

async function loadWikidata(ipedsIds: string[]): Promise<Map<string, { item: string; files: Files }>> {
  const out = new Map<string, { item: string; files: Files }>();
  const props: [LogoKind, string][] = [["logo", "P154"], ["icon", "P2910"], ["coat_of_arms", "P94"], ["seal", "P158"]];
  for (let i = 0; i < ipedsIds.length; i += 150) {
    const batch = ipedsIds.slice(i, i + 150);
    const query = `SELECT ?ipeds ?item ?kind ?file WHERE {
      VALUES ?ipeds { ${batch.map((id) => `"${id.replace(/\D/g, "")}"`).join(" ")} }
      ?item wdt:P1771 ?ipeds .
      VALUES (?kind ?prop) { ${props.map(([k, p]) => `("${k}" wdt:${p})`).join(" ")} }
      ?item ?prop ?file .
    }`;
    const res = await fetchWithRetry("https://query.wikidata.org/sparql", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/sparql-results+json" },
      body: new URLSearchParams({ query }).toString(),
    });
    if (!res.ok) throw new Error(`Wikidata HTTP ${res.status}`);
    const body = (await res.json()) as { results: { bindings: Record<string, { value: string }>[] } };
    for (const b of body.results.bindings) {
      const ipeds = b.ipeds.value;
      const file = commonsFileFromWikidataValue(b.file.value);
      if (!file) continue;
      const entry = out.get(ipeds) ?? {
        item: b.item.value,
        files: { logo: new Set(), icon: new Set(), coat_of_arms: new Set(), seal: new Set() },
      };
      entry.files[b.kind.value as LogoKind].add(file);
      out.set(ipeds, entry);
    }
    console.log(`  Wikidata: ${Math.min(i + 150, ipedsIds.length)}/${ipedsIds.length} checked, ${out.size} with files`);
    await sleep(1000);
  }
  return out;
}

type FileInfo = { width: number; height: number; thumb: string; page: string; license?: string; author?: string };

export async function loadCommonsInfo(files: string[], thumbWidth = 256): Promise<Map<string, FileInfo>> {
  const out = new Map<string, FileInfo>();
  for (let i = 0; i < files.length; i += 50) {
    const batch = files.slice(i, i + 50);
    const params = new URLSearchParams({
      action: "query",
      format: "json",
      formatversion: "2",
      prop: "imageinfo",
      iiprop: "size|url|extmetadata",
      iiurlwidth: String(thumbWidth),
      iiextmetadatafilter: "LicenseShortName|Artist",
      titles: batch.map((f) => `File:${f}`).join("|"),
    });
    let res: Response;
    try {
      res = await fetchWithRetry(`https://commons.wikimedia.org/w/api.php?${params}`);
      if (!res.ok) throw new Error(`Commons HTTP ${res.status}`);
    } catch (err) {
      console.warn(`  Commons batch ${i / 50 + 1} failed: ${err instanceof Error ? err.message : String(err)}`);
      continue;
    }
    const body = (await res.json()) as {
      query?: {
        normalized?: { from: string; to: string }[];
        pages: {
          title: string;
          missing?: boolean;
          imageinfo?: {
            width: number;
            height: number;
            thumburl?: string;
            descriptionurl?: string;
            extmetadata?: Record<string, { value: string }>;
          }[];
        }[];
      };
    };
    const back = new Map<string, string>();
    for (const n of body.query?.normalized ?? []) back.set(n.to, n.from);
    for (const p of body.query?.pages ?? []) {
      const info = p.imageinfo?.[0];
      if (p.missing || !info?.thumburl) continue;
      const asked = (back.get(p.title) ?? p.title).replace(/^File:/, "");
      const value: FileInfo = {
        width: info.width,
        height: info.height,
        thumb: info.thumburl,
        page: info.descriptionurl ?? commonsFilePage(asked),
        license: plainText(info.extmetadata?.LicenseShortName?.value),
        author: plainText(info.extmetadata?.Artist?.value),
      };
      out.set(asked, value);
      out.set(p.title.replace(/^File:/, ""), value);
    }
    console.log(`  Commons: ${Math.min(i + 50, files.length)}/${files.length} files checked`);
    await sleep(1500);
  }
  return out;
}

async function pool<T>(items: T[], size: number, fn: (item: T) => Promise<void>) {
  let next = 0;
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (next < items.length) await fn(items[next++]);
    }),
  );
}

async function main() {
  const { colleges: all, caliber } = await loadScorecard();
  const previous = loadPreviousSources();
  const { unique, ambiguous } = uniqueBySlug(all);
  console.log(`Scorecard: ${all.length} colleges, ${ambiguous.length} shared names skipped.`);

  const wikidata = await loadWikidata(unique.map((c) => c.ipeds));
  console.log(`Wikidata: ${wikidata.size} colleges with a logo, icon, coat of arms or seal.`);

  const allFiles = new Set<string>();
  for (const w of wikidata.values()) for (const set of Object.values(w.files)) for (const f of set) allFiles.add(f);
  const info = await loadCommonsInfo([...allFiles]);

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const sources: Record<string, SourceEntry> = {};
  const missing: string[] = [];
  const tooWide: string[] = [];
  const failed: string[] = [];

  const jobs = unique.flatMap((c) => {
    const w = wikidata.get(c.ipeds);
    const candidates: LogoCandidate[] = [];
    for (const [kind, set] of Object.entries(w?.files ?? {}) as [LogoKind, Set<string>][]) {
      for (const file of set) {
        const fi = info.get(file);
        if (fi) candidates.push({ kind, file, width: fi.width, height: fi.height });
      }
    }
    const pick = pickLogo(candidates);
    if (!w || !pick) {
      (candidates.length > 0 ? tooWide : missing).push(c.name);
      return [];
    }
    return [{ college: c, item: w.item, pick, fi: info.get(pick.file)! }];
  });

  // Caliber's own colleges first, so a run cut short by rate limits covers them.
  jobs.sort((a, b) => Number(caliber.has(b.college.ipeds)) - Number(caliber.has(a.college.ipeds)));
  // Keep logos an earlier run already saved for the same file.
  let kept = 0;
  const toFetch = jobs.filter(({ college, pick }) => {
    const prev = previous[college.slug];
    if (prev?.kind === "override") return false;
    if (prev && prev.file === pick.file && fs.existsSync(path.join(OUT_DIR, `${college.slug}.png`))) {
      sources[college.slug] = prev;
      kept++;
      return false;
    }
    return true;
  });
  console.log(`Kept ${kept} logos from earlier runs. Downloading ${toFetch.length} logos...`);
  jobs.length = 0;
  jobs.push(...toFetch);
  let done = 0;
  await pool(jobs, 1, async ({ college, item, pick, fi }) => {
    if (++done % 100 === 0) console.log(`  ${done}/${jobs.length}`);
    if (Date.now() - STARTED > DEADLINE_MS) {
      failed.push(`${college.name}: out of time this run`);
      return;
    }
    try {
      const res = await fetchWithRetry(fi.thumb);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const png = await sharp(Buffer.from(await res.arrayBuffer()))
        .resize(BOX, BOX, { fit: "inside", withoutEnlargement: true })
        .png({ palette: true, quality: 90, compressionLevel: 9 })
        .toBuffer();
      fs.writeFileSync(path.join(OUT_DIR, `${college.slug}.png`), png);
      sources[college.slug] = {
        name: college.name,
        ipeds: college.ipeds,
        wikidata: item.replace(/^http:/, "https:"),
        kind: pick.kind,
        file: pick.file,
        page: fi.page,
        license: fi.license ?? null,
        author: fi.author ?? null,
      };
    } catch (err) {
      failed.push(`${college.name}: ${err instanceof Error ? err.message : String(err)}`);
    }
    await sleep(1200);
  });

  // Hand-picked files (scripts/college-logo-overrides.ts) win over the Wikidata pick.
  for (const [slug, prev] of Object.entries(previous)) {
    if (prev.kind === "override" && fs.existsSync(path.join(OUT_DIR, `${slug}.png`))) sources[slug] = prev;
  }

  // Drop files from earlier runs that no longer have a logo.
  for (const f of fs.readdirSync(OUT_DIR)) {
    if (f.endsWith(".png") && !sources[f.slice(0, -4)]) fs.unlinkSync(path.join(OUT_DIR, f));
  }

  const slugs = Object.keys(sources).sort();
  const generatedAt = new Date().toISOString().slice(0, 10);
  const sorted = Object.fromEntries(slugs.map((s) => [s, sources[s]]));
  fs.writeFileSync(
    SOURCES_FILE,
    JSON.stringify(
      {
        generatedAt,
        notice:
          "College logos, seals and crests are the property of each college and are used only to identify it. Caliber is not affiliated with these colleges. Files come from Wikimedia Commons; each entry links its file page with licence and author.",
        counts: { colleges: all.length, withLogo: slugs.length, noLogo: missing.length, onlyWideWordmarks: tooWide.length, sharedNameSkipped: ambiguous.length, failed: failed.length },
        logos: sorted,
        noLogo: missing.filter((n) => !sources[collegeSlug(n)]).sort(),
        onlyWideWordmarks: tooWide.filter((n) => !sources[collegeSlug(n)]).sort(),
        sharedNameSkipped: ambiguous,
        failed: failed.sort(),
      },
      null,
      2,
    ) + "\n",
  );
  fs.writeFileSync(
    INDEX_FILE,
    [
      "// Generated by scripts/fetch-college-logos.ts. Do not edit by hand.",
      "// Slugs of colleges that have a logo file in public/college-logos.",
      `export const COLLEGE_LOGOS_GENERATED_AT = "${generatedAt}";`,
      "export const COLLEGE_LOGO_SLUGS: ReadonlySet<string> = new Set<string>(",
      `  ${JSON.stringify(slugs.join("|"))}.split("|").filter(Boolean),`,
      ");",
      "",
    ].join("\n"),
  );

  console.log(`Logos written: ${slugs.length}. No logo found: ${missing.length}. Failed: ${failed.length}.`);
  if (slugs.length === 0) process.exit(1);
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
