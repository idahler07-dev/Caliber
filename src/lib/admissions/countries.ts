import type { BudgetBand } from "@/generated/prisma/client";

export type CountryMeta = {
  code: string;
  name: string;
  currencyCode: string;
  currencySymbol: string;
  usdRate: number;
  aidTip: string;
};

export const GLOBAL_COUNTRIES: CountryMeta[] = [
  {
    code: "IN",
    name: "India",
    currencyCode: "INR",
    currencySymbol: "₹",
    usdRate: 84,
    aidTip: "Many US colleges accept ISFAA or CSS fee waivers for applicants from India.",
  },
  {
    code: "CN",
    name: "China",
    currencyCode: "CNY",
    currencySymbol: "¥",
    usdRate: 7.2,
    aidTip: "We highlight need-blind and merit-aid US colleges open to applicants from China.",
  },
  {
    code: "BR",
    name: "Brazil",
    currencyCode: "BRL",
    currencySymbol: "R$",
    usdRate: 5.8,
    aidTip: "Look closely at EducationUSA advising and CSS Profile fee waivers in Brazil.",
  },
  {
    code: "NG",
    name: "Nigeria",
    currencyCode: "NGN",
    currencySymbol: "₦",
    usdRate: 1600,
    aidTip: "We prioritize colleges that meet full need or accept ISFAA for Nigerian applicants.",
  },
  {
    code: "ID",
    name: "Indonesia",
    currencyCode: "IDR",
    currencySymbol: "Rp",
    usdRate: 15800,
    aidTip: "We flag need-blind schools and English waivers alongside your budget band.",
  },
  {
    code: "VN",
    name: "Vietnam",
    currencyCode: "VND",
    currencySymbol: "₫",
    usdRate: 25400,
    aidTip: "Many US liberal arts colleges offer strong aid packages to students from Vietnam.",
  },
  {
    code: "KR",
    name: "South Korea",
    currencyCode: "KRW",
    currencySymbol: "₩",
    usdRate: 1390,
    aidTip: "We surface both need-based international aid and merit scholarships.",
  },
  {
    code: "TR",
    name: "Turkey",
    currencyCode: "TRY",
    currencySymbol: "₺",
    usdRate: 35,
    aidTip: "Need-aware policies matter when budgeting—we adjust your Reach/Match tags for aid.",
  },
  {
    code: "PK",
    name: "Pakistan",
    currencyCode: "PKR",
    currencySymbol: "Rs",
    usdRate: 278,
    aidTip: "We highlight schools that accept ISFAA and waive application and CSS fees.",
  },
  {
    code: "KZ",
    name: "Kazakhstan",
    currencyCode: "KZT",
    currencySymbol: "₸",
    usdRate: 500,
    aidTip: "Deadlines automatically adjust between US Eastern, college local, and your time zone.",
  },
  {
    code: "PH",
    name: "Philippines",
    currencyCode: "PHP",
    currencySymbol: "₱",
    usdRate: 58,
    aidTip: "English-medium schooling may qualify for an English test waiver at select colleges.",
  },
  {
    code: "BD",
    name: "Bangladesh",
    currencyCode: "BDT",
    currencySymbol: "৳",
    usdRate: 120,
    aidTip: "We show which full-need colleges accept ISFAA to avoid CSS Profile costs.",
  },
  {
    code: "MX",
    name: "Mexico",
    currencyCode: "MXN",
    currencySymbol: "MX$",
    usdRate: 20,
    aidTip: "Several US colleges match need or offer merit awards to applicants from Mexico.",
  },
  {
    code: "CO",
    name: "Colombia",
    currencyCode: "COP",
    currencySymbol: "CO$",
    usdRate: 4350,
    aidTip: "We track deadlines in your local time zone and flag CSS Profile fee waivers.",
  },
  {
    code: "KE",
    name: "Kenya",
    currencyCode: "KES",
    currencySymbol: "KSh",
    usdRate: 129,
    aidTip: "Many Kenyan high schools qualify for English proficiency waivers—we track each policy.",
  },
  {
    code: "GH",
    name: "Ghana",
    currencyCode: "GHS",
    currencySymbol: "₵",
    usdRate: 15.5,
    aidTip: "We show full-need colleges, ISFAA options, and English waiver eligibility.",
  },
  {
    code: "EG",
    name: "Egypt",
    currencyCode: "EGP",
    currencySymbol: "E£",
    usdRate: 50,
    aidTip: "We highlight need-blind and full-need international colleges matched to your budget.",
  },
  {
    code: "MA",
    name: "Morocco",
    currencyCode: "MAD",
    currencySymbol: "MAD ",
    usdRate: 10,
    aidTip: "We convert deadlines accurately and surface international need and merit aid.",
  },
  {
    code: "MY",
    name: "Malaysia",
    currencyCode: "MYR",
    currencySymbol: "RM",
    usdRate: 4.4,
    aidTip: "We track IB, A-Levels, and national scales alongside international aid policies.",
  },
  {
    code: "TH",
    name: "Thailand",
    currencyCode: "THB",
    currencySymbol: "฿",
    usdRate: 34.5,
    aidTip: "Every college card marks international aid policy and verified data sources.",
  },
  {
    code: "NP",
    name: "Nepal",
    currencyCode: "NPR",
    currencySymbol: "Rs",
    usdRate: 135,
    aidTip: "We flag ISFAA-friendly and high-merit public universities for students from Nepal.",
  },
  {
    code: "SG",
    name: "Singapore",
    currencyCode: "SGD",
    currencySymbol: "S$",
    usdRate: 1.34,
    aidTip: "We support IB and A-Levels conversion alongside direct, UC, and Common App tracking.",
  },
  {
    code: "AE",
    name: "United Arab Emirates",
    currencyCode: "AED",
    currencySymbol: "AED ",
    usdRate: 3.67,
    aidTip: "Aid eligibility depends on citizenship as well as residence—we keep numbers transparent.",
  },
  {
    code: "SA",
    name: "Saudi Arabia",
    currencyCode: "SAR",
    currencySymbol: "SAR ",
    usdRate: 3.75,
    aidTip: "We track scholarship-friendly universities and direct application platforms.",
  },
  {
    code: "GB",
    name: "United Kingdom",
    currencyCode: "GBP",
    currencySymbol: "£",
    usdRate: 0.79,
    aidTip: "We handle A-Levels and IB scales plus English-medium proficiency waivers.",
  },
  {
    code: "CA",
    name: "Canada",
    currencyCode: "CAD",
    currencySymbol: "CA$",
    usdRate: 1.41,
    aidTip: "Remember to check whether a college treats Canadian applicants as need-blind.",
  },
  {
    code: "DE",
    name: "Germany",
    currencyCode: "EUR",
    currencySymbol: "€",
    usdRate: 0.94,
    aidTip: "We convert deadlines across time zones and highlight verified international aid.",
  },
  {
    code: "FR",
    name: "France",
    currencyCode: "EUR",
    currencySymbol: "€",
    usdRate: 0.94,
    aidTip: "We track national and IB grades alongside international aid policies.",
  },
  {
    code: "PL",
    name: "Poland",
    currencyCode: "PLN",
    currencySymbol: "zł",
    usdRate: 4.05,
    aidTip: "We flag international need-based aid, merit scholarships, and CSS fee waivers.",
  },
  {
    code: "UA",
    name: "Ukraine",
    currencyCode: "UAH",
    currencySymbol: "₴",
    usdRate: 41.5,
    aidTip: "We highlight fee waivers, ISFAA options, and need-blind colleges for Ukraine.",
  },
  {
    code: "RO",
    name: "Romania",
    currencyCode: "RON",
    currencySymbol: "RON ",
    usdRate: 4.7,
    aidTip: "We help balance selective full-need US schools with strong-aid safeties.",
  },
  {
    code: "ES",
    name: "Spain",
    currencyCode: "EUR",
    currencySymbol: "€",
    usdRate: 0.94,
    aidTip: "We factor affordability and international aid directly into your fit score.",
  },
  {
    code: "IT",
    name: "Italy",
    currencyCode: "EUR",
    currencySymbol: "€",
    usdRate: 0.94,
    aidTip: "Every college page tracks international requirements and verified aid sources.",
  },
  {
    code: "JP",
    name: "Japan",
    currencyCode: "JPY",
    currencySymbol: "¥",
    usdRate: 153,
    aidTip: "We adjust every US deadline to your local clock, including US DST shifts.",
  },
  {
    code: "AU",
    name: "Australia",
    currencyCode: "AUD",
    currencySymbol: "A$",
    usdRate: 1.54,
    aidTip: "We check both academic fit and international financial aid policies.",
  },
  {
    code: "TW",
    name: "Taiwan",
    currencyCode: "TWD",
    currencySymbol: "NT$",
    usdRate: 32.5,
    aidTip: "We surface SAT middle-50% bands and verified aid facts per college.",
  },
  {
    code: "HK",
    name: "Hong Kong",
    currencyCode: "HKD",
    currencySymbol: "HK$",
    usdRate: 7.78,
    aidTip: "We support IB, A-Levels, and Hong Kong scales with non-Common-App tracking.",
  },
  {
    code: "AR",
    name: "Argentina",
    currencyCode: "ARS",
    currencySymbol: "ARS ",
    usdRate: 1015,
    aidTip: "We track ISFAA and CSS fee waivers so financial forms stay manageable.",
  },
  {
    code: "PE",
    name: "Peru",
    currencyCode: "PEN",
    currencySymbol: "S/",
    usdRate: 3.75,
    aidTip: "We help you balance full-need reaches with realistic merit options.",
  },
  {
    code: "CL",
    name: "Chile",
    currencyCode: "CLP",
    currencySymbol: "CLP ",
    usdRate: 970,
    aidTip: "We convert deadlines cleanly and track both Common App and UC applications.",
  },
  {
    code: "ET",
    name: "Ethiopia",
    currencyCode: "ETB",
    currencySymbol: "ETB ",
    usdRate: 124,
    aidTip: "We highlight full-need and ISFAA-accepting colleges open to international students.",
  },
  {
    code: "ZA",
    name: "South Africa",
    currencyCode: "ZAR",
    currencySymbol: "R",
    usdRate: 18,
    aidTip: "We check English waivers alongside need-blind and merit aid options.",
  },
  {
    code: "UZ",
    name: "Uzbekistan",
    currencyCode: "UZS",
    currencySymbol: "UZS ",
    usdRate: 12850,
    aidTip: "We match you with full-need and merit-aid US colleges and track every deadline.",
  },
  {
    code: "LK",
    name: "Sri Lanka",
    currencyCode: "LKR",
    currencySymbol: "Rs",
    usdRate: 290,
    aidTip: "We convert Cambridge/national grades and highlight fee-waiver-friendly schools.",
  },
  {
    code: "OTHER",
    name: "Another country",
    currencyCode: "USD",
    currencySymbol: "$",
    usdRate: 1,
    aidTip: "All US college aid policies and international deadlines work the same worldwide.",
  },
];

export const POPULAR_MAJORS = [
  "Computer Science",
  "Engineering",
  "Business",
  "Economics",
  "Biology",
  "Mathematics",
  "Data Science",
  "Psychology",
  "Political Science",
  "Physics",
  "Design",
  "Not sure yet",
] as const;

export const BUDGET_BAND_META: Record<
  BudgetBand,
  { label: string; shortLabel: string; maxUsd: number | null; minUsd: number | null }
> = {
  UNDER_10K: {
    label: "Under $10,000 / year",
    shortLabel: "Under $10k/yr",
    minUsd: 0,
    maxUsd: 10000,
  },
  BAND_10K_20K: {
    label: "$10,000 – $20,000 / year",
    shortLabel: "$10k–$20k/yr",
    minUsd: 10000,
    maxUsd: 20000,
  },
  BAND_20K_35K: {
    label: "$20,000 – $35,000 / year",
    shortLabel: "$20k–$35k/yr",
    minUsd: 20000,
    maxUsd: 35000,
  },
  BAND_35K_55K: {
    label: "$35,000 – $55,000 / year",
    shortLabel: "$35k–$55k/yr",
    minUsd: 35000,
    maxUsd: 55000,
  },
  FULL_PAY: {
    label: "$55,000+ / year (Full pay)",
    shortLabel: "$55k+/yr",
    minUsd: 55000,
    maxUsd: 100000,
  },
  PREFER_NOT_TO_SAY: {
    label: "Prefer not to say",
    shortLabel: "Not shared",
    minUsd: null,
    maxUsd: null,
  },
};

export function findCountryMeta(countryNameOrCode?: string | null): CountryMeta | null {
  if (!countryNameOrCode) return null;
  const q = countryNameOrCode.trim().toLowerCase();
  return (
    GLOBAL_COUNTRIES.find(
      (c) => c.name.toLowerCase() === q || c.code.toLowerCase() === q,
    ) ?? null
  );
}

function formatCompactLocal(amountUsd: number, meta: CountryMeta): string {
  const local = Math.round(amountUsd * meta.usdRate);
  const formatted = new Intl.NumberFormat("en-US", {
    notation: local >= 100000 ? "compact" : "standard",
    maximumFractionDigits: local >= 100000 ? 1 : 0,
  }).format(local);
  return `${meta.currencySymbol}${formatted}`;
}

export function formatLocalBudgetRange(
  band: BudgetBand,
  countryName?: string | null,
): string | null {
  if (band === "PREFER_NOT_TO_SAY") return null;
  const country = findCountryMeta(countryName);
  if (!country || country.currencyCode === "USD") return null;

  const meta = BUDGET_BAND_META[band];
  if (band === "UNDER_10K" && meta.maxUsd !== null) {
    return `≈ up to ${formatCompactLocal(meta.maxUsd, country)} ${country.currencyCode}`;
  }
  if (band === "FULL_PAY" && meta.minUsd !== null) {
    return `≈ ${formatCompactLocal(meta.minUsd, country)}+ ${country.currencyCode}`;
  }
  if (meta.minUsd !== null && meta.maxUsd !== null) {
    return `≈ ${formatCompactLocal(meta.minUsd, country)}–${formatCompactLocal(meta.maxUsd, country)} ${country.currencyCode}`;
  }
  return null;
}
