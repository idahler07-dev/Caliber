/*
 * Second logo pass, after scripts/fetch-college-logos.ts: for each college
 * that still has no logo, take the icon its own website publishes for
 * itself (apple-touch-icon or a large <link rel="icon">), from the domain in
 * Scorecard's website field. Same rules as the first pass: used only to
 * identify the college, source recorded per file, grey initials otherwise.
 *
 *   pnpm colleges:site-icons     (needs open internet; runs in the "College logos" workflow)
 *
 * Skips icons smaller than 64px (they blur at tile size), icons that are
 * white on transparent (invisible on the white tile) and any image that
 * several colleges share (a website builder's default icon, not the college's).
 *
 *   pnpm colleges:site-icons --prune   re-checks saved site icons offline and drops invisible ones
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { isDefaultImport, loadCollegeRecords } from "../src/lib/admissions/college-data";
import { BOX, INDEX_FILE, OUT_DIR, SOURCES_FILE, type SourceEntry } from "./fetch-college-logos";

const UA = "CaliberCollegeLogos/1.2 (college directory; one-time fetch of each college's own site icon)";
const MIN_PX = 64;
const POOL = 12;
const DEADLINE_MS = 30 * 60_000;
const STARTED = Date.now();

type Sources = { generatedAt: string; notice?: string; counts?: Record<string, number>; logos: Record<string, SourceEntry> } & Record<string, unknown>;

async function get(url: string, ms = 12_000): Promise<Response | null> {
  try {
    const res = await fetch(url, { headers: { "User-Agent": UA }, redirect: "follow", signal: AbortSignal.timeout(ms) });
    return res.ok ? res : null;
  } catch {
    return null;
  }
}

/** Icon links in the page head, best first: apple-touch-icon, then the largest declared size. */
export function iconCandidates(html: string, base: string): string[] {
  const out: { href: string; score: number }[] = [];
  for (const tag of html.match(/<link\b[^>]*>/gi) ?? []) {
    const rel = /rel=["']?([^"'>]+)/i.exec(tag)?.[1]?.toLowerCase() ?? "";
    if (!/\bicon\b|apple-touch-icon/.test(rel)) continue;
    const href = /href=["']?([^"'\s>]+)/i.exec(tag)?.[1];
    if (!href || href.startsWith("data:")) continue;
    const size = Number(/sizes=["']?(\d+)x\d+/i.exec(tag)?.[1] ?? 0);
    const isSvg = /\.svg(\?|$)/i.test(href) || /image\/svg/i.test(tag);
    const score = rel.includes("apple-touch-icon") ? 1000 + size : isSvg ? 900 : size;
    try {
      out.push({ href: new URL(href, base).toString(), score });
    } catch {
      /* bad href */
    }
  }
  out.sort((a, b) => b.score - a.score);
  const urls = out.map((o) => o.href);
  urls.push(new URL("/apple-touch-icon.png", base).toString());
  return [...new Set(urls)];
}

/** Share of pixels that show on a white tile (not near-white once composited). */
export async function visibleShare(png: Buffer): Promise<number> {
  const { data, info } = await sharp(png).flatten({ background: "#ffffff" }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  let shown = 0;
  for (let i = 0; i < data.length; i += info.channels) {
    if (Math.min(data[i], data[i + 1], data[i + 2]) < 225) shown++;
  }
  return shown / (info.width * info.height);
}

const MIN_VISIBLE = 0.04;

async function siteIcon(site: string): Promise<{ png: Buffer; src: string } | null> {
  const page = await get(site);
  const html = page ? (await page.text()).slice(0, 200_000) : "";
  const base = page?.url ?? site;
  for (const src of iconCandidates(html, base).slice(0, 4)) {
    const res = await get(src, 10_000);
    if (!res) continue;
    try {
      const img = sharp(Buffer.from(await res.arrayBuffer()), { density: 300 });
      const meta = await img.metadata();
      if (!meta.width || !meta.height || Math.min(meta.width, meta.height) < MIN_PX) continue;
      const png = await img
        .resize(BOX, BOX, { fit: "inside", withoutEnlargement: true })
        .png({ palette: true, quality: 90, compressionLevel: 9 })
        .toBuffer();
      if ((await visibleShare(png)) < MIN_VISIBLE) continue;
      return { png, src };
    } catch {
      /* not an image */
    }
  }
  return null;
}

function writeOut(sources: Sources) {
  const slugs = Object.keys(sources.logos).sort();
  sources.logos = Object.fromEntries(slugs.map((s) => [s, sources.logos[s]]));
  sources.counts = { ...(sources.counts ?? {}), withLogo: slugs.length, siteIcons: slugs.filter((s) => sources.logos[s].kind === "site-icon").length };
  sources.notice =
    "College logos, seals and crests are the property of each college and are used only to identify it. Caliber is not affiliated with these colleges. Most files come from Wikimedia Commons (file page, licence and author per entry); entries of kind site-icon are the icon the college's own website publishes.";
  fs.writeFileSync(SOURCES_FILE, JSON.stringify(sources, null, 2) + "\n");
  const index = fs.readFileSync(INDEX_FILE, "utf8").replace(/^  ".*"\.split\("\|"\)\.filter\(Boolean\),$/m, `  ${JSON.stringify(slugs.join("|"))}.split("|").filter(Boolean),`);
  fs.writeFileSync(INDEX_FILE, index);
  return slugs.length;
}

async function prune() {
  const sources = JSON.parse(fs.readFileSync(SOURCES_FILE, "utf8")) as Sources;
  let dropped = 0;
  for (const [slug, entry] of Object.entries(sources.logos)) {
    if (entry.kind !== "site-icon") continue;
    const file = path.join(OUT_DIR, `${slug}.png`);
    if (!fs.existsSync(file) || (await visibleShare(fs.readFileSync(file))) < MIN_VISIBLE) {
      if (fs.existsSync(file)) fs.unlinkSync(file);
      delete sources.logos[slug];
      dropped++;
    }
  }
  console.log(`Dropped ${dropped} site icons that don't show on white. Colleges with a logo now: ${writeOut(sources)}.`);
}

async function main() {
  if (process.argv.includes("--prune")) return prune();
  const sources = JSON.parse(fs.readFileSync(SOURCES_FILE, "utf8")) as Sources;
  const todo = loadCollegeRecords()
    .filter(isDefaultImport)
    .filter((c) => c.websiteUrl && !sources.logos[c.slug]);
  console.log(`Site icons: ${todo.length} colleges without a logo.`);

  const found: { slug: string; name: string; ipeds: string; png: Buffer; src: string; hash: string }[] = [];
  let next = 0;
  let done = 0;
  await Promise.all(
    Array.from({ length: POOL }, async () => {
      while (next < todo.length && Date.now() - STARTED < DEADLINE_MS) {
        const c = todo[next++];
        const icon = await siteIcon(c.websiteUrl!);
        if (icon) {
          found.push({ slug: c.slug, name: c.name, ipeds: String(c.scorecardId), ...icon, hash: crypto.createHash("sha1").update(icon.png).digest("hex") });
        }
        if (++done % 200 === 0) console.log(`  ${done}/${todo.length}, ${found.length} icons`);
      }
    }),
  );

  // An image used by 3 or more colleges is a platform default, not a college mark.
  const uses = new Map<string, number>();
  for (const f of found) uses.set(f.hash, (uses.get(f.hash) ?? 0) + 1);
  let written = 0;
  for (const f of found) {
    if ((uses.get(f.hash) ?? 0) >= 3) continue;
    fs.writeFileSync(path.join(OUT_DIR, `${f.slug}.png`), f.png);
    sources.logos[f.slug] = {
      name: f.name,
      ipeds: f.ipeds,
      wikidata: "",
      kind: "site-icon",
      file: f.src,
      page: f.src,
      license: null,
      author: f.name,
    };
    written++;
  }

  const total = writeOut(sources);
  console.log(`Site icons written: ${written}. Colleges with a logo now: ${total}.`);
}

if (require.main === module) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
