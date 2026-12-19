import { COLLEGE_LOGO_SOURCE_LABEL, collegeLogoPath } from "@/lib/college-logos";

/*
 * Ribbon of college marks under the landing hero (design/PUBLIC-PAGES-PLAN.md):
 * each college's own crest, seal or logo alone (no name beside it, Daler Dec 17),
 * shown whole and large, in one still row that swipes sideways. Only colleges that have a real logo
 * file are shown, never initials as decoration. Names are Scorecard names, so
 * they match the logo files.
 */
const COLLEGES: [name: string, short: string][] = [
  ["Harvard University", "Harvard"],
  ["Massachusetts Institute of Technology", "MIT"],
  ["Stanford University", "Stanford"],
  ["Yale University", "Yale"],
  ["Princeton University", "Princeton"],
  ["Columbia University in the City of New York", "Columbia"],
  ["University of Pennsylvania", "Penn"],
  ["Duke University", "Duke"],
  ["Brown University", "Brown"],
  ["Cornell University", "Cornell"],
  ["Dartmouth College", "Dartmouth"],
  ["Johns Hopkins University", "Johns Hopkins"],
  ["Northwestern University", "Northwestern"],
  ["University of Chicago", "UChicago"],
  ["Amherst College", "Amherst"],
  ["Williams College", "Williams"],
  ["Grinnell College", "Grinnell"],
  ["Purdue University-Main Campus", "Purdue"],
  ["Georgia Institute of Technology-Main Campus", "Georgia Tech"],
];

/* Width / height of each mark's file, so marks are sized by optical area, not by height alone. */
const RATIO: Record<string, number> = { "Massachusetts Institute of Technology": 1.88 };

/*
 * Round 6 audit: the ribbon is calm and monochrome. Every mark shows in muted
 * ink (grayscale, 55% opacity) and takes its own colour on hover. Marks are
 * normalised by optical area: a square crest is 40px tall (48 on laptops), a
 * wide wordmark like MIT's is shorter so it never reads twice as big.
 */
function Mark({ name, short, logo }: { name: string; short: string; logo: boolean }) {
  const src = logo ? collegeLogoPath(name) : undefined;
  const r = RATIO[name] ?? 1;
  const h = r > 1.2 ? Math.round(44 / Math.sqrt(r)) : 44;
  return (
    <li className="flex shrink-0 items-center px-5 sm:px-8">
      {src ? (
        <img
          src={src}
          alt={name}
          title={`${name} logo · ${COLLEGE_LOGO_SOURCE_LABEL}`}
          loading="lazy"
          decoding="async"
          style={{ height: h, maxWidth: r > 1.2 ? 96 : 56 }}
          className="w-auto object-contain opacity-55 grayscale transition-[filter,opacity] duration-200 hover:opacity-100 hover:grayscale-0"
        />
      ) : (
        <span className="text-[20px] font-semibold tracking-[-0.03em] whitespace-nowrap text-muted-foreground">{short}</span>
      )}
    </li>
  );
}

export function CollegeRibbon({ count }: { count: string }) {
  // with enough real logo files, crests and names; until then the names alone, set large like wordmarks (never initials)
  const marks = COLLEGES.filter(([name]) => collegeLogoPath(name));
  const logo = marks.length >= 6;
  const shown = logo ? marks : COLLEGES;
  return (
    <section aria-labelledby="ribbon-title" className="border-y bg-white/50 py-9 sm:py-11">
      <h2 id="ribbon-title" className="sr-only">
        Colleges in Caliber
      </h2>
      <p className="mx-auto mb-7 max-w-xl px-4 text-center text-label font-medium text-muted-foreground">
        {count} US colleges, from official admissions pages
      </p>
      <div className="ribbon-mask overflow-x-auto overscroll-x-contain outline-2 -outline-offset-2 outline-transparent focus-visible:outline-ring" tabIndex={0} aria-label="College logos, scroll sideways">
        <ul className="mx-auto flex w-max px-4">
          {shown.map(([name, short]) => (
            <Mark key={name} name={name} short={short} logo={logo} />
          ))}
        </ul>
      </div>
    </section>
  );
}
