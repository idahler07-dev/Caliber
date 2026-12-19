import { cn } from "@/lib/utils";

/*
 * Header for the free tools: the title in the editorial serif (every page H1
 * uses it; UI and cards stay in the sans), one line, and an optional action.
 * Round 6 design audit: the header and the workbench below share one 1080px
 * measure, so nothing stretches across a wide screen.
 */
export function ToolHero({ title, lede, aside }: { title: string; lede: string; facts?: string[]; aside?: React.ReactNode; signedIn?: boolean }) {
  return (
    <div className="mx-auto flex max-w-[1080px] items-end justify-between gap-6 pt-14 pb-10 max-md:flex-col max-md:items-start max-md:gap-5 max-md:pt-8 max-md:pb-6">
      <div className="min-w-0">
        <h1 className="font-display text-[44px] leading-[1.05] font-semibold tracking-[-0.025em] text-balance text-ink max-md:text-[32px]">{title}</h1>
        <p className="mt-3 max-w-[52ch] text-lead text-ink-2">{lede}</p>
      </div>
      {aside && <div className="flex shrink-0 items-center gap-2">{aside}</div>}
    </div>
  );
}

/*
 * The two-column workbench every tool uses from tablet width up: inputs in a
 * compact card on one side, the live result (sticky) on the other, so a change
 * on the left shows on the right with no scrolling. `wide` says which side gets
 * seven of the twelve columns.
 */
export function Workbench({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("mx-auto grid max-w-[1080px] grid-cols-1 gap-5 md:grid-cols-12 md:items-start lg:gap-6", className)}>{children}</div>;
}

export function Pane({ span, sticky, className, children, ...rest }: { span: 5 | 7; sticky?: boolean; className?: string; children: React.ReactNode } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div {...rest} className={cn("min-w-0 space-y-5", span === 5 ? "md:col-span-5" : "md:col-span-7", sticky && "md:sticky md:top-24", className)}>
      {children}
    </div>
  );
}
