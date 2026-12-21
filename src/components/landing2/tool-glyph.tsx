import { CaliberGlyph, ToolIcon, type CaliberIconName } from "@/components/icons/CaliberIcons";

/* The free tools use Daler's solid icon set (components/icons/CaliberIcons.tsx), accent in the logo orange. */
const NAME: Record<string, CaliberIconName> = {
  "/tools/gpa-converter": "gpa",
  "/tools/english-converter": "english",
  "/tools/round-checker": "rounds",
  "/tools/essay-grader": "essay",
};
const nameFor = (href: string): CaliberIconName => NAME[href] ?? "gpa";

/** The bare glyph, for menus and lists. */
export function ToolGlyph({ href, size = 20 }: { href: string; size?: number }) {
  return <CaliberGlyph name={nameFor(href)} size={size} />;
}

/** The glyph on its white tile, for cards. */
export function ToolTile({ href, size = "md" }: { href: string; size?: "sm" | "md" | "lg" }) {
  return <ToolIcon name={nameFor(href)} size={size} />;
}
