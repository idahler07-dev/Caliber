import { ChevronRight, GraduationCap, Target, Users, GoalFlag } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import type { ProfileEditorInitialProps } from "./profile-editor";

function CampusIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M2 8 12 2l10 6v2H2zM4 11h3v8H4zm6.5 0h3v8h-3zm6.5 0h3v8h-3zM2 20h20v2H2z" />
    </svg>
  );
}
const sections = [
  ["academics", "Academics", "Add GPA", "Add your grades", GraduationCap],
  ["testing", "Tests", "Add your SAT plan", "Plan your SAT", Target],
  ["activities", "Activities", "Add an activity", "Share what you do", Users],
  ["honors", "Awards", "Add an award", "Highlight your achievements", GoalFlag],
  ["preferences", "Campus", "Choose campus preferences", "Find your campus fit", CampusIcon],
] as const;

export function StudentCard({
  initial,
  name,
  country,
  year,
}: {
  initial: ProfileEditorInitialProps;
  name: string;
  country?: string | null;
  year?: number | null;
}) {
  const { academics: a, preferences: p, activities, honors } = initial;
  const sat =
    (a.satStatus !== "NOT_YET" ? a.satTakenScore : "") ||
    (a.satTargetScore
      ? "Goal " + a.satTargetScore
      : { TAKEN: "Taken", BOOKED: "Booked", NOT_YET: "Not yet", "": "" }[a.satStatus]);
  const english =
    a.englishTestType === "NONE"
      ? ""
      : [a.englishTestType === "WAIVER" ? "Waiver" : a.englishTestType, a.englishTestScore]
          .filter(Boolean)
          .join(" ");
  const campus = [
    p.preferredSize,
    p.preferredSetting,
    ...p.preferredRegions,
    p.testOptionalOnly ? "Test optional" : "",
    p.earlyInterest ? "Early interest" : "",
    !p.needAid ? "No aid needed" : "",
  ]
    .filter(Boolean)
    .map((x) => x[0] + x.slice(1).toLowerCase())
    .join(" · ");
  // Onboarding can create a preference row without any explicit campus choices.
  const hasGpa = Boolean((a.gpaRaw && a.gpaScale) || a.gpaNormalized4 != null);
  const missing = [hasGpa, a.satStatus, activities.length, honors.length, campus].findIndex(
    (value) => !value,
  );
  const next = sections[missing];
  const details = [
    [a.curriculum, a.schoolName].filter(Boolean).join(" · ") || "School, grades and budget",
    [sat && "SAT " + sat, a.satTestDate, english].filter(Boolean).join(" · ") || "SAT and English tests",
    activities[0]?.title || "Roles and experience",
    honors[0]?.title || "Honors and recognition",
    campus || "Size, setting and regions",
  ];
  const scale = { GPA_4: 4, GPA_5: 5, PERCENT_100: 100, IB_45: 45, A_LEVELS: "", OTHER: "", "": "" }[
    a.gpaScale
  ];
  const gpaDisplay = a.gpaRaw
    ? scale
      ? `${a.gpaRaw} / ${scale}`
      : a.gpaRaw
    : a.gpaNormalized4 != null
      ? `${a.gpaNormalized4.toFixed(2)} / 4`
      : "";
  const facts = [
    ["GPA", gpaDisplay, "academics", "prof-gpa-raw"],
    ["SAT", sat, "testing", "prof-sat-status"],
    ["English", english, "testing", "prof-eng-type"],
    ["Major", a.intendedMajor, "academics", "prof-major"],
    ["Activities", activities.length, "activities", "add-activity"],
    ["Awards", honors.length, "honors", "add-honor"],
  ] as const;
  return (
    <div className="min-w-0 space-y-5">
      <section
        aria-label="Student card"
        className="relative isolate overflow-hidden rounded-[20px] border border-line bg-surface"
      >
        <svg aria-hidden="true" viewBox="0 0 86 17" className="absolute left-1/2 top-0 w-20 -translate-x-1/2">
          <path d="M1 0Q6 0 9 6T19 12H67Q74 12 77 6T85 0" fill="var(--surface-2)" stroke="var(--line)" />
          <rect x="29" y="3" width="28" height="3" rx="1.5" fill="var(--ink)" opacity=".22" />
        </svg>
        <div className="grid gap-5 px-4 pb-4 pt-6 sm:grid-cols-[minmax(0,1fr)_2.1fr] sm:items-center sm:px-6">
          <div className="flex items-center gap-3 sm:flex-col sm:text-center">
            <span
              aria-hidden="true"
              className="grid size-16 shrink-0 place-items-center rounded-full border-2 border-white bg-[linear-gradient(145deg,#eef6ff,#b5d4ff)] text-xl font-semibold tracking-tight text-ink ring-1 ring-line sm:size-[72px]"
            >
              {name
                .split(/\s+/)
                .slice(0, 2)
                .map((n) => n[0])
                .join("")
                .toUpperCase()}
            </span>
            <div className="min-w-0 [overflow-wrap:anywhere]">
              <h2 className="text-xl font-semibold tracking-tight">{name}</h2>
              <p className="text-sm text-ink-2">
                {[country, year && "Class of " + year].filter(Boolean).join(" · ")}
              </p>
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3">
            {facts.map(([key, value, section, id]) => (
              <div key={key} className="min-w-0">
                <dt className="text-sm text-ink-2">{key}</dt>
                <dd className="flex min-h-11 items-center text-base font-semibold [overflow-wrap:anywhere]">
                  {value || (
                    <a
                      href={"#" + section}
                      data-field={id}
                      aria-label={"Add " + key + " to your profile"}
                      className="flex min-h-11 w-full max-w-24 items-center gap-2 text-sm font-medium no-underline after:h-px after:flex-1 after:bg-line"
                    >
                      Add
                    </a>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 sm:px-6">
          <p className="text-sm font-medium">{next ? next[3] : "Your profile is complete"}</p>
          <Button asChild className="min-h-11">
            <a data-step-link href={next ? "#" + next[0] : "/colleges/list"}>
              {next ? next[2] : "See your colleges"}
            </a>
          </Button>
        </div>
      </section>
      <nav
        aria-label="Profile sections"
        className="divide-y overflow-hidden rounded-[20px] border border-line"
      >
        {sections.map(([id, title, , , Icon], i) => (
          <a
            key={id}
            href={"#" + id}
            className="flex min-h-16 items-center gap-3 px-4 py-2 no-underline hover:bg-surface-2 focus-visible:outline-offset-[-3px] sm:px-6"
          >
            <span className="grid size-7 shrink-0 place-items-center">
              <Icon className="size-6" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="font-medium">{title}</h2>
              <p className="truncate text-sm text-ink-2">{details[i]}</p>
            </div>
            <ChevronRight aria-hidden="true" className="size-4 shrink-0" />
          </a>
        ))}
      </nav>
      <p className="text-sm text-ink-2">Your budget is never shown on parent links.</p>
    </div>
  );
}
