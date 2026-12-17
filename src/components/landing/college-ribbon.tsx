import { COLLEGE_LOGO_SOURCE_LABEL, collegeLogoPath } from "@/lib/college-logos";

/*
 * Ribbon of college marks under the landing hero (design/PUBLIC-PAGES-PLAN.md):
 * each college's own crest, seal or logo alone (no name beside it, Daler Dec 17),
 * shown whole and large, in one row that drifts left and
 * stops on hover, focus or reduced motion. Only colleges that have a real logo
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
  ["University of Rochester", "Rochester"],
  ["Purdue University-Main Campus", "Purdue"],
  ["Georgia Institute of Technology-Main Campus", "Georgia Tech"],
];

function Mark({ name, short, logo }: { name: string; short: string; logo: boolean }) {
  const src = logo ? collegeLogoPath(name) : undefined;
  return (
    <li className="flex shrink-0 items-center px-6 sm:px-10">
      {src ? (
        // the college's own mark alone, no name beside it; whole file shown, never cropped
        <img
          src={src}
          alt={name}
          title={`${name} logo · ${COLLEGE_LOGO_SOURCE_LABEL}`}
          loading="lazy"
          decoding="async"
          className="h-12 w-auto max-w-24 object-contain sm:h-16 sm:max-w-32"
        />
      ) : (
        <span className="text-[22px] font-semibold tracking-[-0.03em] whitespace-nowrap text-muted-foreground">{short}</span>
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
    <section aria-labelledby="ribbon-title" className="border-y bg-subtle py-10 sm:py-12">
      <h2 id="ribbon-title" className="sr-only">
        Colleges in Caliber
      </h2>
      <div className="ribbon-mask overflow-hidden" tabIndex={-1}>
        {/* the list twice, so the drift loops without a seam; the copy is hidden from screen readers */}
        <div className="ribbon-track flex w-max">
          <ul className="flex">
            {shown.map(([name, short]) => (
              <Mark key={name} name={name} short={short} logo={logo} />
            ))}
          </ul>
          <ul className="flex" aria-hidden="true">
            {shown.map(([name, short]) => (
              <Mark key={name} name={name} short={short} logo={logo} />
            ))}
          </ul>
        </div>
      </div>
      <p className="mx-auto mt-8 max-w-xl px-4 text-center text-body text-ink-2">
        Aid rules, SAT ranges and deadlines for {count} US colleges, taken from each college&apos;s own pages.
      </p>
    </section>
  );
}
