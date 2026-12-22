import { cn } from "@/lib/utils";
import { IconArt, type IconArtName } from "./icon-art";

/** Tool and section meanings map to the same artwork everywhere. */
export const ART_FOR = {
  "sat-check": "book",
  gpa: "gpa",
  compare: "compare",
  deadlines: "calendar",
  english: "english",
  rounds: "calendar",
  honors: "trophy",
  essay: "essay",
  explore: "explore",
  aid: "cost",
  college: "campus",
  interviews: "chat",
  prompt: "prompt",
  activities: "flag",
  timed: "timer",
  desmos: "graph",
  reference: "ruler",
  bank: "layers",
  vocabulary: "cards",
  review: "review",
  scores: "grader",
  shortlist: "list",
} satisfies Record<string, IconArtName>;

export type CaliberIconName = keyof typeof ART_FOR;

export function ToolIcon({ name, size = "md", className }: { name: CaliberIconName; size?: "sm" | "md" | "lg"; className?: string }) {
  return <IconArt name={ART_FOR[name]} className={cn(size === "lg" ? "size-10" : size === "sm" ? "size-7" : "size-8", className)} />;
}
