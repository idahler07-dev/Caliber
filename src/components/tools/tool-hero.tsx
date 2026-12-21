import { ToolIcon, type CaliberIconName } from "@/components/icons/CaliberIcons";

/*
 * Header for the free tools: the title, one line, and the action on the
 * right (under the title on phone). Nothing else: the page itself shows what
 * the tool does (Dec 18 redesign, design/REDESIGN.md).
 */
const ICON: Record<string, CaliberIconName> = {
  "Free SAT check": "sat-check",
  "GPA converter": "gpa",
  "Essay grader": "essay",
  "English converter": "english",
  "Round checker": "rounds",
};

export function ToolHero({ title, lede, aside }: { title: string; lede: string; facts?: string[]; aside?: React.ReactNode; signedIn?: boolean }) {
  const icon = ICON[title];
  return (
    <div className="flex items-end justify-between gap-6 pt-14 pb-10 max-md:flex-col max-md:items-start max-md:gap-5 max-md:pt-8 max-md:pb-6">
      <div className="min-w-0">
        {/* The same icon tile the landing and the Free tools menu use for this tool. */}
        {icon ? <ToolIcon name={icon} size="lg" className="mb-5 border border-line bg-surface shadow-xs max-md:mb-4 max-md:size-12 max-md:rounded-[14px]" /> : null}
        <h1 className="text-[40px] leading-[44px] font-semibold tracking-[-0.035em] text-balance text-ink max-md:text-[30px] max-md:leading-9">{title}</h1>
        <p className="mt-3 max-w-[52ch] text-lead text-ink-2">{lede}</p>
      </div>
      {aside && <div className="flex shrink-0 items-center gap-2">{aside}</div>}
    </div>
  );
}
