import { COLLEGE_LOGO_SLUGS } from "@/lib/college-logo-index";

/*
 * College logos (PLAN 13). Each logo is a small PNG in public/college-logos,
 * named by the college's slug, fetched from Wikimedia Commons by
 * scripts/fetch-college-logos.ts (the college's Wikidata logo, icon, coat of
 * arms or seal, picked by which fits a small square best). Where each file
 * came from, with its licence, is in public/college-logos/sources.json.
 * Colleges without a file keep the grey initials.
 */

export const COLLEGE_LOGO_SOURCE_LABEL = "Wikimedia Commons";

/** Same rule as slugifyCollegeName in src/lib/admissions/scorecard.ts. */
export function collegeLogoSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/** Path of the college's logo file, or undefined when Caliber has none. */
export function collegeLogoPath(name: string, slugs: ReadonlySet<string> = COLLEGE_LOGO_SLUGS): string | undefined {
  const slug = collegeLogoSlug(name);
  return slug && slugs.has(slug) ? `/college-logos/${slug}.png` : undefined;
}

/** Path of the logo file for a college slug, or undefined when Caliber has none. */
export function collegeLogoPathBySlug(slug: string, slugs: ReadonlySet<string> = COLLEGE_LOGO_SLUGS): string | undefined {
  return slugs.has(slug) ? `/college-logos/${slug}.png` : undefined;
}
