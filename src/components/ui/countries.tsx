"use client";
import * as React from "react";
import { cn } from "@/lib/utils";

/*
 * Every country a student can pick, with real flag pictures (country-flag-icons, MIT; emoji flags
 * don't draw on Windows). Names come from the browser in English, so there is no name list to keep.
 * The ~250 flags load as one small chunk the first time a flag is drawn, not with the page.
 */

// ISO 3166-1 codes: UN members and observers, plus places students commonly apply from
const CODES =
  "AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI CV KH CM CA CF TD CL CN CO KM CG CD CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HK HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI XK KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG KP MK NO OM PK PW PS PA PG PY PE PH PL PT PR QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA KR SS ES LK SD SR SE CH SY TW TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VA VE VN YE ZM ZW".split(" ");

// other names people type
const ALSO: Record<string, string> = {
  US: "USA America United States", GB: "UK Britain England Scotland Wales", AE: "UAE Emirates Dubai Abu Dhabi", KR: "Korea South Korea", KP: "North Korea DPRK",
  CN: "PRC Mainland", TW: "ROC", HK: "Hong Kong SAR", MO: "Macao Macau", CZ: "Czech Republic", CI: "Ivory Coast Cote d'Ivoire", CD: "DRC Congo Kinshasa",
  CG: "Congo Brazzaville", MM: "Burma", SZ: "Swaziland", MK: "Macedonia", TL: "East Timor", NL: "Holland", RU: "Russia", VA: "Vatican", PS: "Palestine",
  TR: "Turkey Turkiye", CV: "Cape Verde", FM: "Micronesia", LA: "Laos", VN: "Viet Nam", IR: "Persia", SA: "KSA", DO: "Dominican Republic",
};

export type Country = { code: string; name: string; also: string };

let cache: Country[] | undefined;
export function allCountries(): Country[] {
  if (cache) return cache;
  let dn: Intl.DisplayNames | undefined;
  try {
    dn = new Intl.DisplayNames(["en"], { type: "region" });
  } catch {
    /* very old browsers: fall back to the code */
  }
  cache = CODES.map((code) => ({ code, name: dn?.of(code) ?? code, also: ALSO[code] ?? "" })).sort((a, b) => a.name.localeCompare(b.name, "en"));
  return cache;
}
export const countryName = (code: string) => allCountries().find((c) => c.code === code)?.name ?? code;

const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
/** Best matches first: names that start with what you typed, then any word that does, then anywhere. */
export function searchCountries(q: string, limit = 6): Country[] {
  const t = fold(q.trim());
  if (!t) return [];
  const rank = (c: Country) => {
    const n = fold(c.name);
    const a = fold(c.also);
    if (n.startsWith(t) || c.code.toLowerCase() === t) return 0;
    if (n.split(/[\s,()-]+/).some((w) => w.startsWith(t)) || a.split(/\s+/).some((w) => w.startsWith(t)) || a.startsWith(t)) return 1;
    if (n.includes(t) || a.includes(t)) return 2;
    return 9;
  };
  return allCountries()
    .map((c) => [rank(c), c] as const)
    .filter(([r]) => r < 9)
    .sort((x, y) => x[0] - y[0])
    .slice(0, limit)
    .map(([, c]) => c);
}

type FlagSet = Record<string, React.ComponentType<React.SVGProps<SVGSVGElement>>>;
let flags: FlagSet | undefined;
let loading: Promise<FlagSet | undefined> | undefined;
const load = () =>
  (loading ??= import("country-flag-icons/react/3x2")
    .then((m) => (flags = m as unknown as FlagSet))
    .catch(() => {
      loading = undefined;
      return undefined;
    }));

/** A country's flag, 3:2, with a hairline so white flags still read on white. */
export function Flag({ code, className }: { code: string; className?: string }) {
  const [, redraw] = React.useReducer((n: number) => n + 1, 0);
  React.useEffect(() => {
    if (!flags) void load().then((loaded) => loaded && redraw());
  }, []);
  const F = flags?.[code.replace("-", "_")];
  const box = cn("h-[18px] w-[27px] shrink-0 rounded-[3px] shadow-[0_0_0_1px_rgba(23,23,23,.12)]", className);
  return F ? <F aria-hidden className={box} /> : <span aria-hidden className={cn(box, "block bg-muted")} />;
}
