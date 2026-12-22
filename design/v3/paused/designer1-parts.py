import re
def sub(p,pairs):
    s=open(p).read()
    for a,b in pairs:
        if a not in s: print('MISSING',p,a[:90]); continue
        s=s.replace(a,b)
    open(p,'w').write(s)
sub('src/app/tokens.css',[('  --color-card: var(--surface);\n  --color-card-foreground: var(--ink);\n','')])
p='src/components/ui/layout.tsx'; s=open(p).read()
i=s.index('/* Page header (PLAN 11.3)'); j=s.index('/* Content section (PLAN 11.3)')
s=s[:i]+'''/*
 * Page title block (SYS-06): the title, one optional line, actions on the right
 * (below the title at full width on phone). No artwork beside the title.
 * On phones each area shows its section tabs under the title.
 */
const SECTION_TABS = [
  [
    { href: "/colleges/explore", label: "Explore" },
    { href: "/colleges/list", label: "My list" },
    { href: "/colleges/compare", label: "Compare" },
  ],
  [
    { href: "/applications", label: "Tracker" },
    { href: "/deadlines", label: "Deadlines" },
    { href: "/essays", label: "Essays" },
    { href: "/money", label: "Money" },
  ],
  [
    { href: "/sat", label: "Overview" },
    { href: "/sat/bank", label: "Bank" },
    { href: "/sat/tests", label: "Tests" },
    { href: "/sat/review", label: "Review" },
    { href: "/sat/vocab", label: "Vocab" },
    { href: "/sat/progress", label: "Progress" },
  ],
];
const within = (path: string, href: string) => path === href || path.startsWith(`${href}/`);

export function SectionTabs({ className }: { className?: string }) {
  const path = usePathname() ?? "";
  const tabs = SECTION_TABS.find((set) => set.some((t) => within(path, t.href)));
  if (!tabs) return null;
  const current = tabs.filter((t) => within(path, t.href)).sort((x, y) => y.href.length - x.href.length)[0]?.href;
  return (
    <nav
      aria-label="Section"
      className={cn(
        "no-scrollbar -mx-5 mt-3 flex h-11 gap-6 overflow-x-auto border-b border-line px-5 md:hidden",
        tabs.length > 4 && "[mask-image:linear-gradient(to_right,#000_calc(100%-32px),transparent)]",
        className,
      )}
    >
      {tabs.map((t) => (
        <a
          key={t.href}
          href={t.href}
          aria-current={current === t.href ? "page" : undefined}
          ref={current === t.href ? (el) => { const nav = el?.parentElement; if (el && nav) nav.scrollLeft = el.offsetLeft - nav.offsetLeft - (nav.clientWidth - el.clientWidth) / 2; } : undefined}
          className={cn("relative flex shrink-0 items-center text-ui whitespace-nowrap no-underline last:mr-5", current === t.href ? "text-ink" : "text-ink-muted")}
        >
          {t.label}
          {current === t.href ? <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-ink" aria-hidden="true" /> : null}
        </a>
      ))}
    </nav>
  );
}

export function PageHeader({
  title,
  lede,
  aside,
}: {
  /** @deprecated Kickers are gone. Ignored. */
  kicker?: string;
  title: React.ReactNode;
  /** One line, 60 characters at most. */
  lede?: React.ReactNode;
  /** Actions, right of the title. */
  aside?: React.ReactNode;
}) {
  return (
    <div className="pt-3 pb-2 md:pt-8">
      <div className="flex items-end justify-between gap-6 max-md:flex-col max-md:items-stretch max-md:gap-4">
        <div className="min-w-0 flex-1">
          <h1 className="text-page text-balance text-ink">{title}</h1>
          {lede && <p className="mt-1.5 max-w-[640px] text-body text-ink-muted">{lede}</p>}
        </div>
        {aside && <div className="flex shrink-0 items-center gap-2 max-md:[&>*]:flex-1">{aside}</div>}
      </div>
      <SectionTabs />
    </div>
  );
}

/*
 * The one page frame (SYS-05): 1040 wide, centred, title always in the same place.
 * "full" gives the content all of it; "aside" gives 712 + 40 + 288, the aside
 * goes below on phones. Children stack with 40px between sections (32 on phone).
 */
export function PageFrame({
  title,
  lede,
  actions,
  layout = "full",
  aside,
  className,
  children,
}: {
  title?: React.ReactNode;
  lede?: React.ReactNode;
  actions?: React.ReactNode;
  layout?: "full" | "aside";
  aside?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  const split = layout === "aside";
  return (
    <div className="mx-auto w-full max-w-[1040px] pb-10">
      {title ? <PageHeader title={title} lede={lede} aside={actions} /> : null}
      <div className={cn(title && "mt-5", split && "grid grid-cols-1 items-start gap-8 min-[1080px]:grid-cols-[minmax(0,712fr)_minmax(0,288fr)] min-[1080px]:gap-10")}>
        <div className={cn("flex min-w-0 flex-col gap-8 md:gap-10", className)}>{children}</div>
        {split && aside ? <aside className="flex min-w-0 flex-col gap-5">{aside}</aside> : null}
      </div>
    </div>
  );
}

/** Section heading inside a page: 20/28, an optional count, one quiet link on the right. */
export function SectionTitle({ title, count, id, action, className }: { title: string; count?: React.ReactNode; id?: string; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("mb-3 flex min-h-8 items-center justify-between gap-4", className)}>
      <h2 id={id} className="flex min-w-0 items-baseline gap-2 text-section text-ink">
        {title}
        {count != null ? <span className="num text-small text-ink-muted">{count}</span> : null}
      </h2>
      {action}
    </div>
  );
}

'''+s[j:]
s=s.replace('import { Print, type PrintName } from "@/components/icons/print";\n','')
open(p,'w').write(s)
sub('src/components/ui/button.tsx',[
('''        secondary:
          "border''','''        /* The page's one main action (SYS-10): tangerine, at most one per screen. */
        main: "bg-brand-deep text-white hover:bg-brand-deep-hover active:bg-brand-deep-hover disabled:bg-surface-3 disabled:text-ink-faint",
        secondary:
          "border'''),
(' shadow-button',''),(' shadow-xs',''),(' disabled:shadow-none',''),
('px-3.5 text-label"','px-3.5 text-[13px] leading-[18px] after:absolute after:-inset-y-1.5 after:inset-x-0"'),
('icon: "size-11 rounded-md md:size-10','icon: "size-11 rounded-full md:size-10'),
('"icon-md": "size-11 rounded-sm md:size-9','"icon-md": "size-11 rounded-full md:size-10'),
('"icon-sm": "size-8 rounded-sm','"icon-sm": "size-8 rounded-full'),
(' * Variants: default (primary, one per screen), secondary, ghost, link, danger, night.',' * Variants: main (tangerine, the one action that starts the page\'s work), default\n * (graphite: save, add, dialogs), secondary, ghost (quiet), link, danger, night.'),
])
sub('src/components/ui/controls.tsx',[
('"num h-11 px-3 md:h-10 file','"num h-11 px-3.5 file'),
('"h-11 cursor-pointer appearance-none pr-9 pl-3 md:h-10"','"h-11 cursor-pointer appearance-none pr-10 pl-3.5"'),
('right-3 size-4 -translate','right-3.5 size-4 -translate'),
('len >= maxLength * 0.9 ? "text-warn-ink" : ',''),
('''  const tone = len''','''  const near = len >= maxLength * 0.8;
  const tone = len'''),
('''      <span className={cn("num pointer-events-none absolute right-3 bottom-2 text-caption", tone)}>
        {len}/{maxLength}
      </span>''','''      {near ? (
        <span className={cn("num pointer-events-none absolute right-3 bottom-2 text-caption", tone)}>
          {len}/{maxLength}
        </span>
      ) : null}'''),
('grid size-[18px] shrink-0 cursor-pointer place-items-center rounded-[5px]','grid size-5 shrink-0 cursor-pointer place-items-center rounded-[5px]'),
('border-[1.5px] border-line-strong bg-surface text-on-action','border-[1.5px] border-ink-faint bg-surface text-on-action'),
('"size-[18px] shrink-0 rounded-full border-[1.5px] border-line-strong','"size-5 shrink-0 rounded-full border-[1.5px] border-ink-faint'),
('track 36 x 20, thumb 16','track 44 x 26, thumb 22'),
('inline-flex h-5 w-9 shrink-0','inline-flex h-[26px] w-11 shrink-0'),
('rounded-full bg-line-strong p-0.5','rounded-full bg-ink-faint p-0.5'),
('block size-4 rounded-full bg-surface shadow','block size-[22px] rounded-full bg-surface shadow'),
('tone = "ink", ...props }: React.ComponentProps<typeof ProgressPrimitive.Root> & { tone?: "ink" | "action" }','tone = "brand", ...props }: React.ComponentProps<typeof ProgressPrimitive.Root> & { tone?: "brand" | "ink" | "action" }'),
('tone === "action" ? "bg-action" : "bg-ink")','tone === "brand" ? "bg-brand" : tone === "action" ? "bg-action" : "bg-ink")'),
('tone?: "ink" | "action" })','tone?: "brand" | "ink" | "action" })'),
('"inline-flex h-10 rounded-md bg-surface-2 p-[3px] md:h-9"','"inline-flex h-11 rounded-full bg-surface-2 p-[3px] md:h-10"'),
('justify-center gap-1.5 rounded-sm px-3.5 text-label whitespace-nowrap','justify-center gap-1.5 rounded-full px-4 text-ui whitespace-nowrap'),
('"absolute inset-0 rounded-sm bg-surface shadow','"absolute inset-0 rounded-full bg-surface shadow'),
('track 36 (40 phone), thumb slides with snappy','track 40 (44 phone), thumb slides'),
('inline-flex h-8 shrink-0 items-center rounded-full border text-label','inline-flex h-11 shrink-0 items-center rounded-full border text-ui md:h-9'),
('active ? "border-action-line bg-action-tint text-ink" : "border-line bg-surface text-ink-2','active ? "border-line-strong bg-surface-2 text-ink" : "border-line bg-surface text-ink-2'),
('rounded-full after:absolute after:-inset-y-1.5 after:inset-x-0", icon ? "pl-2.5" : "pl-3", active && onClear ? "pr-1" : "pr-2.5"','rounded-full", icon ? "pl-3" : "pl-4", active && onClear ? "pr-1" : "pr-3"'),
('<span>{active ? `${label}: ${value}` : label}</span>','<span>{active ? <><span className="sr-only">{label}: </span>{value}</> : label}</span>'),
('mr-1.5 grid size-5 place-items-center','mr-1.5 grid size-6 place-items-center after:absolute after:-inset-1.5'),
('inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-label after:absolute after:-inset-y-1.5 after:inset-x-0 transition','inline-flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-ui md:h-9 transition'),
('pressed ? "border-action-line bg-action-tint text-ink"','pressed ? "border-ink bg-surface-2 text-ink"'),
('gap-4 rounded-2xl border border-line-subtle bg-surface shadow-[0_2px_4px_#132d5405,0_10px_26px_#132d5409] p-5','gap-4 rounded-lg border border-line bg-surface p-5'),
('ac:border-ok group-data-[result=right]/ac:bg-ok group','ac:border-ok-ink group-data-[result=right]/ac:bg-ok-ink group'),
])
sub('src/components/ui/SelectSheet.tsx',[
('flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-[8px] bg-white px-3 text-left text-sm font-medium text-ink','flex h-11 w-full cursor-pointer items-center justify-between gap-2 rounded-md bg-white px-3.5 text-left text-[16px] leading-6 text-ink'),
('!current && "text-dis"','!current && "text-ink-muted"'),
('"h-11 text-base", className','className'),
])
sub('src/components/ui/kit.tsx',[('bg-tint-sage font-semibold text-ink-2','bg-surface-3 font-semibold text-ink'),
('sm: "size-8 rounded-sm','sm: "size-8 rounded-full'),('md: "size-11 rounded-sm md:size-9','md: "size-11 rounded-full md:size-10'),('lg: "size-11 rounded-md','lg: "size-11 rounded-full'),
('"flex h-9 cursor-pointer items-center gap-2.5 rounded-sm px-2.5 text-body-sm','"flex h-11 cursor-pointer items-center gap-2.5 rounded-sm px-2.5 text-body-sm md:h-10')])
sub('src/components/ui/data.tsx',[
('''  const radius = Math.max(6, Math.round(size * 0.22));''','''  const radius = size >= 36 ? 12 : 8;'''),
('object-contain p-[11%]','object-contain p-[14%]'),
('grid size-full place-items-center font-semibold tracking-[-.01em] text-ink-2"','grid size-full place-items-center bg-surface-2 font-semibold tracking-[-.01em] text-ink-2"'),
('  reach: { word: "Reach", on: 1 },\n  match: { word: "Match", on: 2 },\n  safety: { word: "Safety", on: 3 },','  reach: { word: "Reach", dot: "bg-bad" },\n  match: { word: "Match", dot: "bg-warn" },\n  safety: { word: "Safety", dot: "bg-ok" },'),
('whitespace-nowrap text-label font-medium leading-5 text-ink", className','whitespace-nowrap text-small text-ink-2", className'),
('''      <span aria-hidden="true" className="flex items-end gap-[2px]">
        {[0, 1, 2].map((n) => (
          <span key={n} className={cn("w-[3px] rounded-full", n < c.on ? "bg-ink" : "bg-input")} style={{ height: 5 + n * 2.5 }} />
        ))}
      </span>''','''      <span aria-hidden="true" className={cn("size-2 rounded-full", c.dot)} />'''),
('/* Reach / Match / Safety: plain text with a small 3-step chance mark (no pill, Quiet style), so a category never reads as a warning and never needs colour. */','/* Reach / Match / Safety: one dot and the word, everywhere (SYS-21). */'),
])
sub('src/components/ui/states.tsx',[
('"inline-flex h-6 shrink-0 items-center gap-1.5 rounded-[8px] bg-white px-2 text-label leading-5 font-semibold whitespace-nowrap text-ink shadow-[0_0_0_1px_var(--border)]"','"inline-flex shrink-0 items-center gap-1.5 text-small whitespace-nowrap text-ink-2"'),
('/* Fit as a compact muted chip: neutral fill, one small warm dot, a short label. */','/* Reach, Match, Safety: one dot and the word, no pill (SYS-21). */'),
(' pill: "bg-tile text-ink-2",',''),(' pill: string;',''),
(' on: 1,',''),(' on: 2,',''),(' on: 3,',''),(' on: number;',''),
('''    <Card
      className={cn(
        "items-center justify-center rounded-[16px] bg-white py-12 text-center",
        className,
      )}
    >
      {art ?''','''    <div data-slot="empty" className={cn("flex flex-col items-start gap-4 py-2", className)}>
      {art ?'''),
('''      <div className="max-w-md space-y-1.5">
        <h2 className="text-base font-semibold tracking-[-0.01em] text-ink">{title}</h2>
        <p className="text-sm leading-relaxed text-ink-2">{description}</p>
      </div>
      {action ? <div className="pt-1">{action}</div> : null}
    </Card>''','''      <div className="max-w-md">
        <h2 className="text-section text-ink">{title}</h2>
        <p className="mt-1 text-body text-ink-muted">{description}</p>
      </div>
      {action ? <div>{action}</div> : null}
    </div>'''),
('''"items-center justify-center rounded-[16px] bg-white py-12 text-center",''','''"items-start gap-4",'''),
('''<h2 className="text-base font-semibold tracking-[-0.01em] text-ink">{title}</h2>
        <p className="text-sm leading-relaxed text-ink-2">{description}</p>''','''<h2 className="text-section text-ink">{title}</h2>
        <p className="text-body text-ink-muted">{description}</p>'''),
('rounded-[12px] border border-line bg-white p-5','rounded-lg border border-line bg-white p-5'),
])
sub('src/components/ui/section-head.tsx',[('text-[17px] leading-6 font-semibold tracking-tight text-ink','text-section text-ink')])
