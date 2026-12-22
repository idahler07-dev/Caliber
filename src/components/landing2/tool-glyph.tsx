import { ToolIcon, type CaliberIconName } from "@/components/icons/CaliberIcons";

/* The free tools use the shared icon family (components/icons/icon-art.tsx). */
const NAME: Record<string, CaliberIconName> = {
  "/tools/gpa-converter": "gpa",
  "/tools/english-converter": "english",
  "/tools/round-checker": "rounds",
  "/tools/essay-grader": "essay",
};
const nameFor = (href: string): CaliberIconName => NAME[href] ?? "gpa";

/** The icon on its tile, for menus, lists and cards. */
export function ToolTile({ href, size = "md", className }: { href: string; size?: "sm" | "md" | "lg"; className?: string }) {
  return <ToolIcon name={nameFor(href)} size={size} className={className} />;
}
