import Image from "next/image";
import { ScoreGoal } from "./score-goal";
import styles from "./tool-cards.module.css";

const tools = [
  [
    "campus",
    "Explore colleges",
    "Find schools that fit your goals and budget.",
    "Explore",
    "/colleges/explore",
  ],
  [
    "reading",
    "Reading and Writing",
    "Practice with short SAT passages.",
    "Practice",
    "/sat/bank/caliber/reading-writing",
  ],
  [
    "essay",
    "Personal statement",
    "Start a draft or keep writing.",
    "Write",
    "/essays",
  ],
  [
    "dates",
    "Deadlines",
    "Check dates in your time zone.",
    "View dates",
    "/deadlines",
  ],
  ["aid", "College costs", "Compare costs after aid.", "Estimate", "/money"],
] as const;

export function ToolCards({
  target,
  testDate,
}: {
  target: number | null;
  testDate: string;
}) {
  return (
    <section aria-label="Quick tools" className={styles.grid}>
      {tools.map(([art, title, description, action, href]) => (
        <a
          key={art}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.card}
        >
          <h2>{title}</h2>
          <p>{description}</p>
          <span className={styles.pill}>{action}</span>
          <span className="sr-only">Opens in a new tab</span>
          <Image
            className={styles[art]}
            src={`/home-tools/${art}.svg`}
            alt=""
            width={420}
            height={210}
            unoptimized
          />
        </a>
      ))}
      <ScoreGoal
        key={`${target}-${testDate}`}
        target={target}
        testDate={testDate}
      />
    </section>
  );
}
