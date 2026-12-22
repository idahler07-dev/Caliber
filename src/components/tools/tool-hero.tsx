import { Print, type PrintName } from "@/components/icons/print";
const art: Record<string, PrintName> = {
  "Free SAT check": "book", "GPA converter": "tools", "Essay grader": "essay",
  "English converter": "talk", "Round checker": "date",
};

export function ToolHero({ title, lede, aside }: { title: string; lede: string; facts?: string[]; aside?: React.ReactNode; signedIn?: boolean }) {
  const icon = art[title];
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 pt-7 md:pt-12">
      <div className="min-w-0 flex-1 basis-full">
        {icon && <Print name={icon} className="float-right ml-3 w-[21%] max-w-36" />}
        <h1 className="text-[40px] leading-[44px] font-semibold tracking-[-0.035em] text-balance text-ink max-md:text-[30px] max-md:leading-9">{title}</h1>
        <p className="mt-3 max-w-[52ch] text-lead text-ink-2">{lede}</p>
      </div>
      {aside && <div className="flex shrink-0 items-center gap-2">{aside}</div>}
    </div>
  );
}
