/* Placeholder line glyphs for the four free tools until the Nano Banana tile art (image-prompts.md section 4) is traced. */
const PATHS: Record<string, string> = {
  "/tools/gpa-converter": "M5 19V9M10 19V5M15 19v-7M20 19H4",
  "/tools/english-converter": "M4 6h8M8 4v2M5 10c1.5 3 4 5 7 6M11 6c-.5 3-2.5 6-6 8M14 20l3.5-8 3.5 8M15 17.5h5",
  "/tools/round-checker": "M6.5 4.5h11a1.5 1.5 0 0 1 1.5 1.5v12.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 18.5V6a1.5 1.5 0 0 1 1.5-1.5ZM5 9h14M9 3v3M15 3v3M9 14l2 2 4-4",
  "/tools/essay-grader": "M15.5 4.75l3.75 3.75L8.5 19.25l-4.75 1 1-4.75zM13 7.25 16.75 11",
};
export function ToolGlyph({ href, size = 20 }: { href: string; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[href] ?? PATHS["/tools/gpa-converter"]} />
    </svg>
  );
}
