// Chat starters use a 28px grid and broad silhouettes so the accent
// stays legible even without a separate background tile.
const ink = "var(--ci-ink)";
const accent = "var(--ci-accent)";

const topics = {
  week: (
    <>
      <rect x="2" y="4" width="24" height="22" rx="5" fill={accent} />
      <path d="M2 10V9a5 5 0 0 1 5-5h14a5 5 0 0 1 5 5v1Z" fill={ink} />
      <path d="M8 2.5V6m12-3.5V6" stroke={ink} strokeWidth="3" strokeLinecap="round" />
      <path d="m9 18 3.25 3L19 14.5" stroke="white" strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  college: (
    <>
      <path d="M5 13v6.5c0 1.5 5 4.5 9 4.5s9-3 9-4.5V13Z" fill={ink} />
      <path d="M25 11v8" stroke={accent} strokeWidth="2" strokeLinecap="round" />
      <path d="M13 3.7a2.5 2.5 0 0 1 2 0l11 5.2a1.3 1.3 0 0 1 0 2.4l-11 5.2a2.5 2.5 0 0 1-2 0L2 11.3a1.3 1.3 0 0 1 0-2.4Z" fill={accent} />
    </>
  ),
  practice: (
    <>
      <circle cx="13" cy="15" r="11.5" fill={accent} />
      <circle cx="13" cy="15" r="7.25" stroke="white" strokeWidth="2.5" />
      <circle cx="13" cy="15" r="3" fill={ink} />
      <path d="M13 15 23 5" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
      <path d="M19 9V5.5L24 .5V4h3.5l-5 5Z" fill={ink} />
    </>
  ),
  deadlines: (
    <>
      <circle cx="14" cy="14" r="12" fill={accent} />
      <path d="M14 7v7l5 3" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="14" cy="14" r="2.25" fill={ink} />
    </>
  ),
};

export function ChatTopicIcon({ topic }: { topic: keyof typeof topics }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 28 28" fill="none" className="size-7 shrink-0 sm:size-8">
      {topics[topic]}
    </svg>
  );
}
