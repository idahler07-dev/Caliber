import { Colleges } from "@/components/icons/navigation";
import { Cal } from "@/components/ui/cal";

const marks = {
  roadmap: <><path d="M5 3h3v27H5zM10 6q4-3 10-1t9-1v12q-4 3-10 1t-9 1Z"/><path fill="var(--brand)" d="M2 27h13v3H2Z"/></>,
};

export function HomeMark({ name }: { name: keyof typeof marks | "colleges" | "cal" }) {
  const className = "size-8 shrink-0 text-ink";
  if (name === "colleges") return <Colleges className={className} />;
  if (name === "cal") return <Cal size={32} shadow={false} />;
  return <svg aria-hidden="true" viewBox="0 0 32 32" fill="currentColor" className={className}>{marks[name]}</svg>;
}
