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

function Mark({ name, short, logo }: { name: string; short: string; logo: boolean }) {
  const src = logo ? collegeLogoPath(name) : undefined;
  return (
    <li className="flex shrink-0 items-center px-5 sm:px-7">
      {src ? (
        // the college's own mark alone, no name beside it; whole file shown, never cropped
        <img
          src={src}
          alt={name}
          title={`${name} logo · ${COLLEGE_LOGO_SOURCE_LABEL}`}
          loading="lazy"
          decoding="async"
          className="h-6 w-auto max-w-[84px] object-contain opacity-60 contrast-[1.1] grayscale"
        />
      ) : (
        <span className="text-[15px] font-semibold tracking-[-0.02em] whitespace-nowrap text-ink-muted">{short}</span>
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
    <section aria-labelledby="ribbon-title" className="border-y border-line py-8">
      <h2 id="ribbon-title" className="sr-only">
        Colleges in Caliber
      </h2>
      <div className="ribbon-mask overflow-x-auto overscroll-x-contain outline-2 -outline-offset-2 outline-transparent focus-visible:outline-ring" tabIndex={0} aria-label="College logos, scroll sideways">
        <ul className="flex w-max px-4">
          {shown.map(([name, short]) => (
            <Mark key={name} name={name} short={short} logo={logo} />
          ))}
        </ul>
      </div>
      <p className="num mx-auto mt-5 max-w-xl px-4 text-center text-[13px] text-muted-foreground">
        {count} US colleges, from official admissions pages.
      </p>
    </section>
  );
}
