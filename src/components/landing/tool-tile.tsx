import type { ToolId } from "@/lib/free-tools";
import { ToolIcon, type CaliberIconName } from "@/components/icons/CaliberIcons";

/* Each free tool's icon from the Caliber set, on the one warm-stone tile (Dec 18 icon system). */
const ICON: Record<ToolId, CaliberIconName> = {
  "sat-check": "sat-check",
  gpa: "gpa",
  english: "english",
  rounds: "rounds",
  essay: "essay",
};

export function ToolTile({ id, size = "md", className }: { id: ToolId; size?: "sm" | "md" | "lg"; className?: string }) {
  return <ToolIcon name={ICON[id]} size={size} className={className} />;
}
