import { CollegeLogo } from "@/components/ui/data";

export type CollegePreviewRow = { name: string; slug: string; reason: string };

export function CollegePreview({ colleges }: { colleges: CollegePreviewRow[] }) {
  if (!colleges.length) return null;
  return (
    <ul className="w-full divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface text-left">
      {colleges.map(({ name, slug, reason }) => (
        <li key={slug} className="flex items-center gap-3 px-3 py-3 sm:px-4">
          <CollegeLogo name={name} slug={slug} size={34} />
          <div className="min-w-0 [overflow-wrap:anywhere]">
            <p className="text-sm font-semibold leading-snug text-ink">{name}</p>
            <p className="mt-0.5 text-[13px] leading-snug text-ink-2">{reason}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
