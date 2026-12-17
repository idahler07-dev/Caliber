import { Check } from "@/components/ui/icons";

/*
 * Header for the six free tools (design/PUBLIC-PAGES-PLAN.md, round 3): a
 * small pill, the title, one line, and three short facts as chips. The
 * action sits on the right on laptop, under the title on phone.
 */
export function ToolHero({ title, lede, facts, aside, signedIn = false }: { title: string; lede: string; facts: string[]; aside?: React.ReactNode; signedIn?: boolean }) {
  return (
    <div className="flex items-end justify-between gap-6 pt-10 pb-8 max-md:flex-col max-md:items-start max-md:gap-5 max-md:pt-6 max-md:pb-6">
      <div className="min-w-0">
        <div className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-sky-bg px-3 py-1 text-caption font-semibold text-sky-text shadow-[0_0_0_1px_var(--sky-line)]">
          {signedIn ? "Free tool" : "Free tool · No sign-in"}
        </div>
        <h1 className="text-[36px] leading-[42px] font-semibold tracking-[-0.03em] text-balance text-ink max-md:text-[28px] max-md:leading-9">{title}</h1>
        <p className="mt-3 max-w-[56ch] text-lead text-ink-2">{lede}</p>
        <ul className="mt-5 flex flex-wrap gap-2">
          {facts.map((f) => (
            <li key={f} className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-label font-medium text-ink shadow-[0_0_0_1px_var(--border)]">
              <Check className="size-3.5 text-ok" bold aria-hidden="true" />
              {f}
            </li>
          ))}
        </ul>
      </div>
      {aside && <div className="flex shrink-0 items-center gap-2">{aside}</div>}
    </div>
  );
}
