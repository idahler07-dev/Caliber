import { StudyArt } from "@/components/icons/study-art";
import { Campus, Chat } from "@/components/icons/navigation";

const marks = {
  practice: <><path d="M4 8h14v3H4zm0 6h11v3H4zm0 6h7v3H4zM20 21l7-12 4 2-7 12-5 3Z"/><path fill="var(--brand)" d="M3 2h20v3H3z"/></>,
  scores: <><path d="M2 24a14 14 0 1 1 28 0h-5a9 9 0 1 0-18 0Z"/><path fill="var(--brand)" d="M13 22q0-2 2-3l10-6-6 10a3.2 3.2 0 0 1-6-1Z"/></>,
  deadlines: <><path d="M3 12h26v13q0 4-4 4H7q-4 0-4-4Zm5 4v3h8v-3zm0 6v3h14v-3z" fillRule="evenodd"/><path fill="var(--brand)" d="M3 10V8q0-3 4-3h1V2h3v3h10V2h3v3h1q4 0 4 3v2Z"/></>,
  roadmap: <><path d="M5 3h3v27H5zM10 6q4-3 10-1t9-1v12q-4 3-10 1t-9 1Z"/><path fill="var(--brand)" d="M2 27h13v3H2Z"/></>,
};

export function HomeMark({ name }: { name: keyof typeof marks | "analytics" | "colleges" | "cal" }) {
  const className = "size-8 shrink-0 text-ink";
  if (name === "analytics") return <StudyArt name="progress" className={className} />;
  if (name === "colleges") return <Campus className={className} filled />;
  if (name === "cal") return <Chat className={className} />;
  return <svg aria-hidden="true" viewBox="0 0 32 32" fill="currentColor" className={className}>{marks[name]}</svg>;
}
