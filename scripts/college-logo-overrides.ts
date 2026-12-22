/*
 * Hand-picked college logo files, for colleges whose Wikidata pick is a wide
 * wordmark or missing (Amherst, Dartmouth, Williams...) and for the landing
 * ribbon, which shows the marks larger. Each entry names the college (its
 * Scorecard name), its English Wikipedia article, and once chosen the
 * Wikimedia Commons file to use. Files are saved larger (fit 192px) and marked
 * kind "override" in public/college-logos/sources.json, so the full importer
 * (scripts/fetch-college-logos.ts) keeps them.
 *
 *   pnpm colleges:logo-overrides --candidates   list the Commons images on each article
 *   pnpm colleges:logo-overrides                download the chosen files
 *
 * Needs open internet (runs on GitHub Actions).
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { slugifyCollegeName } from "../src/lib/admissions/scorecard";
import { commonsFilePage } from "../src/lib/college-logo-pick";
import {
  INDEX_FILE,
  OUT_DIR,
  SOURCES_FILE,
  fetchWithRetry,
  loadCommonsInfo,
  type SourceEntry,
} from "./fetch-college-logos";

type Override = { name: string; article: string; file?: string };

/* Crests, seals and shields without words where the college has one on Commons. */
export const OVERRIDES: Override[] = [
  { name: "Harvard University", article: "Harvard University", file: "Harvard University coat of arms.svg" },
  { name: "Massachusetts Institute of Technology", article: "Massachusetts Institute of Technology", file: "MIT 2023 red logo.svg" },
  { name: "Stanford University", article: "Stanford University", file: "Seal of Leland Stanford Junior University.svg" },
  { name: "Yale University", article: "Yale University", file: "Yale University Shield 1.svg" },
  { name: "Princeton University", article: "Princeton University", file: "Princeton seal.svg" },
  { name: "Columbia University in the City of New York", article: "Columbia University", file: "Coat of Arms of Columbia University.svg" },
  { name: "University of Pennsylvania", article: "University of Pennsylvania", file: "Shield of the University of Pennsylvania.svg" },
  { name: "Duke University", article: "Duke University", file: "Duke Athletics logo.svg" },
  // Brown University uses its official red-and-white shield crest from brown.edu (site-icon) instead of the monochrome Commons Latin seal.
  { name: "Cornell University", article: "Cornell University", file: "Cornell University No White Background Logo.svg" },
  { name: "Johns Hopkins University", article: "Johns Hopkins University", file: "185px-JHU seal.png" },
  { name: "Northwestern University", article: "Northwestern University", file: "Northwestern University seal.svg" },
  { name: "University of Chicago", article: "University of Chicago", file: "University of Chicago Coat of arms.png" },
  { name: "University of Rochester", article: "University of Rochester" },
  { name: "Georgia Institute of Technology-Main Campus", article: "Georgia Tech", file: "Georgia Tech seal.svg" },
  { name: "Dartmouth College", article: "Dartmouth College", file: "Dartmouth College Big Green logo.svg" },
  { name: "Amherst College", article: "Amherst College", file: "Amherst Mammoths Logo.png" },
  { name: "Williams College", article: "Williams College", file: "Seal Williams College.png" },
  // Grinnell College uses its official scarlet open-book mark from grinnell.edu (site-icon) instead of the NCAA cross-G.
  { name: "Purdue University-Main Campus", article: "Purdue University", file: "Purdue Coat of Arms.png" },
  { name: "DePauw University", article: "DePauw University" },
  // Elite privates, LACs, major publics & wide-wordmark upgrades verified from Wikimedia Commons (Dec 22, 2026)
  { name: "American University", article: "American University", file: "American Eagles logo.svg" },
  { name: "Auburn University", article: "Auburn University", file: "Auburn Tigers logo.svg" },
  { name: "Babson College", article: "Babson College", file: "Babson-logo.png" },
  { name: "Baylor College of Medicine", article: "Baylor College of Medicine", file: "Baylor College of Medicine Logo.png" },
  { name: "California State University-Fresno", article: "California State University, Fresno", file: "Fresno State Bulldogs baseball logo.svg" },
  { name: "Carleton College", article: "Carleton College", file: "Carleton College symbol.svg" },
  { name: "Chapman University", article: "Chapman University", file: "Chapman athletics monogram.png" },
  { name: "Clarkson University", article: "Clarkson University", file: "Clarkson University Shield green and gold.png" },
  { name: "Clemson University", article: "Clemson University", file: "Clemson Tigers logo.svg" },
  { name: "DePaul University", article: "DePaul University", file: "DePaul Athletics Logo NEW2025.png" },
  { name: "Dickinson College", article: "Dickinson College", file: "Dickinson Red Devils D logo.svg" },
  { name: "Florida International University", article: "Florida International University", file: "FIULogo Vertical.png" },
  { name: "Florida State University", article: "Florida State University", file: "Florida State Seminoles alternate logo.svg" },
  { name: "Fordham University", article: "Fordham University", file: "Seal of Fordham University.png" },
  { name: "Georgetown University", article: "Georgetown University", file: "Georgetown University seal.svg" },
  { name: "Indiana University-Bloomington", article: "Indiana University Bloomington", file: "Indiana Hoosiers logo.svg" },
  { name: "Marquette University", article: "Marquette University", file: "Marquette mu small.png" },
  { name: "Morehouse College", article: "Morehouse College", file: "Morehouse collegiate logo.png" },
  { name: "Occidental College", article: "Occidental College", file: "Occidental college athletics logo.svg" },
  { name: "Pepperdine University", article: "Pepperdine University", file: "Pepperdine logo from NCAA.svg" },
  { name: "Rice University", article: "Rice University", file: "Academic Seal Rice University.svg" },
  { name: "San Jose State University", article: "San Jose State University", file: "SJSU Seal.svg" },
  { name: "Soka University of America", article: "Soka University of America", file: "Soka University of America logo (cropped).png" },
  { name: "Swarthmore College", article: "Swarthmore College", file: "Swarthmore logo from NCAA.svg" },
  { name: "Texas Tech University", article: "Texas Tech University", file: "Texas Tech University beveled logo.svg" },
  { name: "The New School", article: "The New School", file: "The New School seal.svg" },
  { name: "University of California-Riverside", article: "University of California, Riverside", file: "UC Riverside Athletics Logo 2020.png" },
  { name: "University of Florida", article: "University of Florida", file: "UF Monogram.svg" },
  { name: "University of Georgia", article: "University of Georgia", file: "University of Georgia seal 1801.svg" },
  { name: "University of Houston", article: "University of Houston", file: "University of Houston Logo.svg" },
  { name: "University of Illinois Urbana-Champaign", article: "University of Illinois Urbana-Champaign", file: "Illinois Fighting Illini logo.svg" },
  { name: "University of Kansas", article: "University of Kansas", file: "Kansas Jayhawks 1946 logo.svg" },
  { name: "University of Miami", article: "University of Miami", file: "Miami Hurricanes logo.svg" },
  { name: "University of Minnesota-Twin Cities", article: "University of Minnesota", file: "Minnesota Golden Gophers logo.svg" },
  { name: "University of North Florida", article: "University of North Florida", file: "UNF Ospreys logo.png" },
  { name: "University of South Florida", article: "University of South Florida", file: "Official USF Bulls Athletic Logo.png" },
  { name: "University of Utah", article: "University of Utah", file: "Utah Utes primary logo.svg" },
  { name: "University of Washington-Seattle Campus", article: "University of Washington", file: "Washington Huskies logo.svg" },
  { name: "Vanderbilt University", article: "Vanderbilt University", file: "Vanderbilt Athletics logo.svg" },
  { name: "Vassar College", article: "Vassar College", file: "Vassar college monogram.png" },
  { name: "Villanova University", article: "Villanova University", file: "Villanova Wildcats logo.svg" },
];

const BIG_BOX = 192;

async function listCandidates() {
  for (const o of OVERRIDES.filter((x) => !x.file)) {
    const params = new URLSearchParams({
      action: "query",
      format: "json",
      formatversion: "2",
      titles: o.article,
      generator: "images",
      gimlimit: "60",
      prop: "imageinfo",
      iiprop: "size",
    });
    const res = await fetchWithRetry(`https://en.wikipedia.org/w/api.php?${params}`);
    const body = (await res.json()) as {
      query?: { pages: { title: string; imagerepository?: string; imageinfo?: { width: number; height: number }[] }[] };
    };
    const rows = (body.query?.pages ?? [])
      .filter((p) => p.imagerepository === "shared" && p.imageinfo?.[0])
      .filter((p) => /seal|shield|arms|crest|logo|emblem|mark|insignia/i.test(p.title))
      .map((p) => `    ${p.title.replace(/^File:/, "")}  ${p.imageinfo![0].width}x${p.imageinfo![0].height}`);
    const phrase = o.article.replace(/ University$| College$/, "");
    const titles = new Set<string>();
    for (const word of ["seal", "shield", "crest", "arms", "logo", "emblem"]) {
      const search = new URLSearchParams({
        action: "query",
        format: "json",
        formatversion: "2",
        list: "search",
        srnamespace: "6",
        srlimit: "8",
        srsearch: `intitle:"${phrase}" intitle:${word}`,
      });
      const found = (await (await fetchWithRetry(`https://commons.wikimedia.org/w/api.php?${search}`)).json()) as {
        query?: { search: { title: string }[] };
      };
      for (const h of found.query?.search ?? []) titles.add(h.title.replace(/^File:/, ""));
      await new Promise((r) => setTimeout(r, 400));
    }
    const hits = [...titles].map((t) => `    ? ${t}`);
    console.log(`${o.name} (${o.article}):\n${rows.join("\n") || "    (none on the article)"}\n${hits.join("\n")}`);
    await new Promise((r) => setTimeout(r, 800));
  }
}

async function apply() {
  const sources = JSON.parse(fs.readFileSync(SOURCES_FILE, "utf8")) as {
    logos: Record<string, SourceEntry>;
    noLogo: string[];
    onlyWideWordmarks: string[];
    counts: Record<string, number>;
  } & Record<string, unknown>;
  const chosen = OVERRIDES.filter((o): o is Required<Override> => Boolean(o.file));
  const info = await loadCommonsInfo(chosen.map((o) => o.file), 512);
  for (const o of chosen) {
    const slug = slugifyCollegeName(o.name);
    const fi = info.get(o.file);
    if (!fi) {
      console.warn(`No Commons file "${o.file}" for ${o.name}`);
      continue;
    }
    const res = await fetchWithRetry(fi.thumb);
    if (!res.ok) {
      console.warn(`${o.name}: HTTP ${res.status}`);
      continue;
    }
    const png = await sharp(Buffer.from(await res.arrayBuffer()))
      .trim({ threshold: 4 })
      .resize(BIG_BOX, BIG_BOX, { fit: "inside", withoutEnlargement: true })
      .png({ palette: true, quality: 92, compressionLevel: 9 })
      .toBuffer();
    fs.writeFileSync(path.join(OUT_DIR, `${slug}.png`), png);
    const prev = sources.logos[slug];
    sources.logos[slug] = {
      name: o.name,
      ipeds: prev?.ipeds ?? "",
      wikidata: prev?.wikidata ?? "",
      kind: "override",
      file: o.file,
      page: fi.page || commonsFilePage(o.file),
      license: fi.license ?? null,
      author: fi.author ?? null,
    };
    console.log(`Saved ${o.name}: ${o.file}`);
    await new Promise((r) => setTimeout(r, 1500));
  }
  sources.noLogo = sources.noLogo.filter((n) => !sources.logos[slugifyCollegeName(n)]);
  sources.onlyWideWordmarks = sources.onlyWideWordmarks.filter((n) => !sources.logos[slugifyCollegeName(n)]);
  const slugs = Object.keys(sources.logos).sort();
  sources.logos = Object.fromEntries(slugs.map((s) => [s, sources.logos[s]]));
  sources.counts = { ...sources.counts, withLogo: slugs.length, noLogo: sources.noLogo.length, onlyWideWordmarks: sources.onlyWideWordmarks.length };
  fs.writeFileSync(SOURCES_FILE, JSON.stringify(sources, null, 2) + "\n");
  const generatedAt = new Date().toISOString().slice(0, 10);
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
}

(process.argv.includes("--candidates") ? listCandidates() : apply()).catch((err) => {
  console.error(err);
  process.exit(1);
});
