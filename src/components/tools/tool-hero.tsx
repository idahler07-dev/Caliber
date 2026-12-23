import { EditorialArt, type ArtId } from "@/components/landing3/art";

const illustrations: Record<string, ArtId> = {
  "Free SAT check": "sat",
  "GPA converter": "gpa",
  "Essay grader": "grader",
  "English converter": "english",
  "Round checker": "rounds",
};

export function ToolHero({ title, lede, aside }: { title: string; lede: string; facts?: string[]; aside?: React.ReactNode; signedIn?: boolean }) {
  const drawing = illustrations[title];
  return (
    <header className="@container pt-6 md:pt-10">
      <div className="flex items-center justify-between gap-2 @min-[520px]:gap-6">
        <div className="min-w-0">
          <h1 className="text-[clamp(26px,7.5cqw,40px)] leading-[1.12] font-semibold tracking-[-0.035em] text-balance text-ink">{title}</h1>
          <p className="mt-2 max-w-[46ch] text-base leading-6 text-pretty text-ink-2 md:text-lead">{lede}</p>
          {aside && <div className="mt-4 flex flex-wrap items-center gap-2">{aside}</div>}
        </div>
        {drawing && <EditorialArt id={drawing} className="hidden w-[28%] max-w-[228px] @min-[310px]:block" />}
      </div>
    </header>
  );
}
