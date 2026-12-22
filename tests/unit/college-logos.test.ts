import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { slugifyCollegeName } from "@/lib/admissions/scorecard";
import { COLLEGE_LOGO_SLUGS } from "@/lib/college-logo-index";
import { collegeLogoPath, collegeLogoSlug } from "@/lib/college-logos";
import {
  aspect,
  commonsFileFromWikidataValue,
  commonsFilePage,
  pickLogo,
  plainText,
  uniqueBySlug,
  type LogoCandidate,
} from "@/lib/college-logo-pick";

describe("college logo slugs", () => {
  it("match the Scorecard importer's slugs, so a logo file lines up with its college", () => {
    for (const name of [
      "Massachusetts Institute of Technology",
      "University of California-Davis",
      "Texas A & M University-College Station",
      "Washington University in St Louis",
      "St. John's College",
    ]) {
      expect(collegeLogoSlug(name)).toBe(slugifyCollegeName(name));
    }
  });

  it("treat punctuation variants of one name as the same college", () => {
    expect(collegeLogoSlug("University of California, Davis")).toBe(collegeLogoSlug("University of California-Davis"));
  });

  it("give a path only for colleges that have a logo file", () => {
    const slugs = new Set(["amherst-college"]);
    expect(collegeLogoPath("Amherst College", slugs)).toBe("/college-logos/amherst-college.png");
    expect(collegeLogoPath("Nowhere College", slugs)).toBeUndefined();
    expect(collegeLogoPath("", slugs)).toBeUndefined();
  });
});

describe("picking the logo that fits a small square", () => {
  const c = (kind: LogoCandidate["kind"], width: number, height: number): LogoCandidate => ({ kind, file: `${kind}-${width}x${height}.svg`, width, height });

  it("prefers the squarest file", () => {
    expect(pickLogo([c("logo", 1200, 300), c("seal", 500, 500)])?.kind).toBe("seal");
  });

  it("prefers a logo or icon over a seal when both are square", () => {
    expect(pickLogo([c("seal", 500, 500), c("logo", 400, 400)])?.kind).toBe("logo");
    expect(pickLogo([c("logo", 400, 400), c("icon", 256, 256)])?.kind).toBe("icon");
  });

  it("skips marks too wide to read in a small tile, and broken sizes", () => {
    expect(pickLogo([c("logo", 2000, 300)])).toBeNull();
    expect(pickLogo([c("logo", 0, 0)])).toBeNull();
    expect(pickLogo([])).toBeNull();
    expect(aspect({ width: 300, height: 900 })).toBe(3);
  });
});

describe("reading Wikidata and Commons", () => {
  it("turns a Wikidata file value into a Commons file name and page", () => {
    const file = commonsFileFromWikidataValue("http://commons.wikimedia.org/wiki/Special:FilePath/MIT%20logo.svg");
    expect(file).toBe("MIT logo.svg");
    expect(commonsFilePage(file!)).toBe("https://commons.wikimedia.org/wiki/File:MIT_logo.svg");
    expect(commonsFileFromWikidataValue("https://example.com/x.svg")).toBeNull();
  });

  it("skips names two colleges share, since a name can't tell them apart", () => {
    const { unique, ambiguous } = uniqueBySlug([{ slug: "a" }, { slug: "b" }, { slug: "b" }]);
    expect(unique).toEqual([{ slug: "a" }]);
    expect(ambiguous).toEqual(["b"]);
  });

  it("strips HTML from author and licence text", () => {
    expect(plainText('<a href="x">Jane &amp; Co</a>')).toBe("Jane & Co");
    expect(plainText("")).toBeUndefined();
  });
});

describe("logo files in the repo", () => {
  const dir = path.resolve(__dirname, "../../public/college-logos");
  const sourcesFile = path.join(dir, "sources.json");

  it("every listed logo has its PNG and a source entry with its page", () => {
    if (COLLEGE_LOGO_SLUGS.size === 0) return; // before the first import
    const sources = JSON.parse(fs.readFileSync(sourcesFile, "utf8")) as {
      notice: string;
      logos: Record<string, { page: string; file: string; kind: string }>;
    };
    expect(sources.notice).toMatch(/not affiliated/i);
    for (const slug of COLLEGE_LOGO_SLUGS) {
      expect(fs.existsSync(path.join(dir, `${slug}.png`)), slug).toBe(true);
      // Commons files link their file page; site icons link the icon on the college's own site.
      const entry = sources.logos[slug];
      expect(entry?.page, slug).toMatch(entry?.kind === "site-icon" ? /^https?:\/\// : /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    }
  });

  it("has no stray PNGs without a listed slug, and keeps each file small", () => {
    if (!fs.existsSync(dir)) return;
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".png"))) {
      expect(COLLEGE_LOGO_SLUGS.has(f.slice(0, -4)), f).toBe(true);
      expect(fs.statSync(path.join(dir, f)).size, f).toBeLessThan(60_000);
    }
  });

  it("includes landing-ribbon, reported, and major elite/public colleges", () => {
    for (const slug of [
      "harvard-university",
      "massachusetts-institute-of-technology",
      "stanford-university",
      "yale-university",
      "princeton-university",
      "columbia-university-in-the-city-of-new-york",
      "university-of-pennsylvania",
      "duke-university",
      "brown-university",
      "cornell-university",
      "dartmouth-college",
      "johns-hopkins-university",
      "northwestern-university",
      "university-of-chicago",
      "amherst-college",
      "williams-college",
      "grinnell-college",
      "purdue-university-main-campus",
      "georgia-institute-of-technology-main-campus",
      "bowdoin-college",
      "vanderbilt-university",
      "carnegie-mellon-university",
      "swarthmore-college",
      "wesleyan-university",
      "carleton-college",
      "case-western-reserve-university",
      "haverford-college",
      "vassar-college",
      "university-of-florida",
      "university-of-illinois-urbana-champaign",
      "university-of-washington-seattle-campus",
      "university-of-georgia",
      "university-of-california-riverside",
      "northeastern-university-oakland",
    ]) {
      expect(COLLEGE_LOGO_SLUGS.has(slug), slug).toBe(true);
      expect(fs.existsSync(path.join(dir, `${slug}.png`)), slug).toBe(true);
    }
  });

  it("does not keep known non-logo campus photos, plaques, or obsolete pre-merger marks", () => {
    const sources = JSON.parse(fs.readFileSync(sourcesFile, "utf8")) as {
      logos: Record<string, { file: string }>;
    };
    const banned = [
      "Brown seal.svg",
      "Mills College wordmark.svg",
      "Welch Clock Tower",
      "IMG 2031",
      "Osprey Statue",
      "Campus Sign",
      "SRCSign",
      "RRC sign",
      "Fremont College Building",
      "UD Seal in Haggar",
      "Saint Joseph's College Crest",
      "Seal of Weill Cornell",
      "Wingate univ flag",
    ];
    for (const [slug, entry] of Object.entries(sources.logos)) {
      for (const bad of banned) {
        expect(entry.file.includes(bad), `${slug}: ${entry.file}`).toBe(false);
      }
    }
  });
});
