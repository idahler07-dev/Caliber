"use client";
/*
 * /design: every shared component in every state (spec 02, "How to work" step 2).
 * Check at 1440 and 390. Pages may only compose what is shown here.
 */
import * as React from "react";
import { toast } from "sonner";
import { Button, ButtonArrow } from "@/components/ui/button";
import {
  AnswerChoice,
  AnswerGroup,
  Card,
  CardHeader,
  Checkbox,
  Field,
  FilterChip,
  Input,
  Kbd,
  LabeledProgress,
  ListRow,
  NativeSelect,
  Radio,
  RadioGroup,
  RoundChip,
  SearchField,
  Segmented,
  StatCard,
  StatusChip,
  Switch,
  Textarea,
  TintPanel,
} from "@/components/ui/controls";
import {
  AskCalBar,
  Avatar,
  AvatarStack,
  BackLink,
  BarChart,
  Breadcrumb,
  CountdownCard,
  DataTable,
  DateTile,
  Drawer,
  Empty,
  IconButton,
  InlineError,
  Logo,
  Menu,
  MenuContent,
  MenuItem,
  MenuLabel,
  MenuSeparator,
  MenuTrigger,
  MiniBar,
  Modal,
  Pagination,
  Popover,
  PopoverContent,
  PopoverTrigger,
  RangeBar,
  ScoreRing,
  SegmentedProgress,
  Skel,
  TextSkeleton,
  Tip,
  TooltipProvider,
  UnderlineTabs,
} from "@/components/ui/kit";
import { Cal, type CalMood } from "@/components/ui/cal";
import { CaliberLogo, CaliberMark } from "@/components/ui/logo";
import { Bookmark, Calendar, ChevronRight, Copy, Edit, Export, Search, Settings, Trash } from "./glyphs";

const COLOURS: { group: string; tokens: string[] }[] = [
  { group: "Paper and surfaces", tokens: ["paper", "surface", "surface-2", "surface-3"] },
  { group: "Lines", tokens: ["line-subtle", "line", "line-strong"] },
  { group: "Ink", tokens: ["ink", "ink-2", "ink-muted", "ink-faint"] },
  { group: "Action", tokens: ["action", "action-hover", "action-press", "action-tint", "action-line", "on-action"] },
  { group: "Brand and win", tokens: ["brand", "brand-deep", "win", "win-tint", "win-ink"] },
  { group: "Ok", tokens: ["ok", "ok-ink", "ok-bg", "ok-line"] },
  { group: "Warn", tokens: ["warn", "warn-ink", "warn-bg", "warn-line"] },
  { group: "Bad", tokens: ["bad", "bad-ink", "bad-bg", "bad-line"] },
  { group: "Tints", tokens: ["tint-sage", "tint-sand", "tint-mist", "tint-blush", "tint-stone"] },
  { group: "Night", tokens: ["night", "night-2", "on-night", "on-night-muted"] },
  { group: "Charts", tokens: ["viz-1", "viz-2", "viz-3", "viz-4", "viz-5"] },
];

const TYPE: { name: string; cls: string; sample: string }[] = [
  { name: "display-xl", cls: "text-display-xl", sample: "Get into the right college" },
  { name: "display", cls: "text-display", sample: "Every deadline, one calendar" },
  { name: "h1", cls: "text-h1", sample: "Colleges" },
  { name: "h2", cls: "text-h2", sample: "Your list" },
  { name: "h3", cls: "text-h3", sample: "Early Action at Rice" },
  { name: "title", cls: "text-title", sample: "Brown University" },
  { name: "body-lg", cls: "text-body-lg", sample: "Find colleges that fit your scores and your budget." },
  { name: "body", cls: "text-body", sample: "Your saved colleges show up here." },
  { name: "body-sm", cls: "text-body-sm", sample: "Providence, RI · 5% admit" },
  { name: "label", cls: "text-label", sample: "Add college" },
  { name: "caption", cls: "text-caption", sample: "Updated 2 days ago" },
  { name: "kicker", cls: "text-kicker text-action", sample: "Colleges" },
  { name: "num-xl", cls: "num text-num-xl", sample: "1520" },
  { name: "num-l", cls: "num text-num-l", sample: "18,279" },
  { name: "num-m", cls: "num text-num-m", sample: "42%" },
  { name: "num-s", cls: "num text-num-s", sample: "12" },
  { name: "mono", cls: "font-mono text-mono", sample: "b7f2c1a9" },
  { name: "passage", cls: "sat-passage", sample: "The committee's report, released in 1923, argued that the reforms had limited effects." },
];

const MOODS: CalMood[] = ["calm", "thinking", "happy", "wow", "oops", "focused", "wave", "wink", "sleepy", "sad", "excited", "love"];

type College = { slug: string; name: string; city: string; round: string; due: string; admit: string; sat: string; logo?: string };
const COLLEGES: College[] = [
  { slug: "rice", name: "Rice University", city: "Houston, TX", round: "EA", due: "Nov 1", admit: "8%", sat: "1500–1560", logo: "/college-logos/rice-university.png" },
  { slug: "brown", name: "Brown University", city: "Providence, RI", round: "ED", due: "Nov 1", admit: "5%", sat: "1510–1570", logo: "/college-logos/brown-university.png" },
  { slug: "uchicago", name: "University of Chicago", city: "Chicago, IL", round: "EA", due: "Nov 1", admit: "5%", sat: "1510–1560", logo: "/college-logos/university-of-chicago.png" },
  { slug: "amherst", name: "Amherst College", city: "Amherst, MA", round: "RD", due: "Jan 3", admit: "9%", sat: "1470–1550", logo: "/college-logos/amherst-college.png" },
  { slug: "stanford", name: "Stanford University", city: "Stanford, CA", round: "REA", due: "Nov 1", admit: "4%", sat: "1510–1570", logo: "/college-logos/stanford-university.png" },
];

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-line py-12 first:border-t-0 md:py-16">
      <h2 className="text-h2 text-ink">{title}</h2>
      <div className="mt-6 md:mt-8">{children}</div>
    </section>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-3 border-t border-line-subtle py-5 first:border-t-0 first:pt-0 md:grid-cols-[160px_1fr] md:gap-6">
      <p className="text-label text-ink-muted md:pt-2">{label}</p>
      <div className="flex min-w-0 flex-wrap items-center gap-3">{children}</div>
    </div>
  );
}

const NAV = [
  ["colour", "Colour"],
  ["type", "Type"],
  ["brand", "Logo and Cal"],
  ["buttons", "Buttons"],
  ["fields", "Fields"],
  ["toggles", "Toggles"],
  ["chips", "Chips"],
  ["cards", "Cards"],
  ["lists", "Lists and tables"],
  ["data", "Data"],
  ["dates", "Dates"],
  ["overlays", "Overlays"],
  ["states", "Empty, loading, error"],
  ["navigation", "Navigation"],
  ["practice", "Practice"],
] as const;

export function DesignBoard() {
  const [seg, setSeg] = React.useState<"rw" | "math">("rw");
  const [tab, setTab] = React.useState("overview");
  const [diff, setDiff] = React.useState<string | null>("Hard");
  const [checked, setChecked] = React.useState(true);
  const [sw, setSw] = React.useState(true);
  const [modal, setModal] = React.useState(false);
  const [drawer, setDrawer] = React.useState(false);
  const [answer, setAnswer] = React.useState("B");
  const [sort, setSort] = React.useState<{ key: string; dir: "asc" | "desc" }>({ key: "name", dir: "asc" });
  const [loading, setLoading] = React.useState(false);

  const rows = [...COLLEGES].sort((a, b) => (sort.dir === "asc" ? 1 : -1) * (a[sort.key as keyof College] ?? "").toString().localeCompare((b[sort.key as keyof College] ?? "").toString()));

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-paper">
        <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur-sm">
          <div className="mx-auto flex h-14 max-w-[1120px] items-center gap-6 px-5 md:px-10 xl:px-0">
            <CaliberLogo size={24} />
            <span className="text-body-sm text-ink-muted">Design system</span>
          </div>
          <nav aria-label="Sections" className="no-scrollbar fade-right mx-auto flex max-w-[1120px] gap-5 overflow-x-auto px-5 pb-3 md:px-10 xl:px-0">
            {NAV.map(([id, label]) => (
              <a key={id} href={`#${id}`} className="shrink-0 text-label text-ink-muted hover:text-ink">
                {label}
              </a>
            ))}
          </nav>
        </header>

        <main className="mx-auto max-w-[1120px] px-5 pb-24 md:px-10 xl:px-0">
          <Section id="colour" title="Colour">
            <div className="grid gap-8">
              {COLOURS.map((g) => (
                <div key={g.group}>
                  <p className="mb-3 text-label text-ink-muted">{g.group}</p>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                    {g.tokens.map((t) => (
                      <div key={t} className="overflow-hidden rounded-md border border-line bg-surface">
                        <div className="h-14" style={{ background: `var(--${t})` }} />
                        <p className="px-3 py-2 font-mono text-caption text-ink-2">--{t}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Section>

          <Section id="type" title="Type">
            <div className="flex flex-col">
              {TYPE.map((t) => (
                <div key={t.name} className="grid gap-1 border-t border-line-subtle py-4 first:border-t-0 md:grid-cols-[160px_1fr] md:items-baseline md:gap-6">
                  <p className="font-mono text-caption text-ink-muted">{t.name}</p>
                  <p className={`${t.cls} min-w-0 text-ink`}>{t.sample}</p>
                </div>
              ))}
            </div>
          </Section>

          <Section id="brand" title="Logo and Cal">
            <Row label="Logo">
              <CaliberLogo size={28} />
              <CaliberLogo size={24} />
              <CaliberMark size={48} />
              <CaliberMark size={32} variant="tile" />
              <span className="inline-flex items-center rounded-md bg-night p-4">
                <CaliberLogo size={28} variant="dark" />
              </span>
            </Row>
            <Row label="Cal sizes">
              <Cal size={24} />
              <Cal size={40} />
              <Cal size={64} />
              <Cal size={120} />
              <span className="hidden md:inline-block">
                <Cal size={200} follow />
              </span>
            </Row>
            <Row label="Cal poses">
              <div className="grid w-full grid-cols-3 gap-4 sm:grid-cols-4 lg:grid-cols-6">
                {MOODS.map((m) => (
                  <div key={m} className="flex flex-col items-center gap-2 rounded-lg bg-surface py-4">
                    <Cal size={64} mood={m} alive={m === "calm"} />
                    <span className="text-caption text-ink-muted">{m}</span>
                  </div>
                ))}
              </div>
            </Row>
            <Row label="Ask Cal">
              <Button variant="secondary">
                <Cal size={20} alive={false} />
                Ask Cal
              </Button>
              <div className="w-full max-w-[560px]">
                <AskCalBar />
              </div>
            </Row>
          </Section>

          <Section id="buttons" title="Buttons">
            <Row label="Primary">
              <Button size="sm">Add college</Button>
              <Button>Add college</Button>
              <Button size="lg">Start practice</Button>
              <Button size="xl">
                Start free
                <ButtonArrow />
              </Button>
            </Row>
            <Row label="Secondary">
              <Button variant="secondary" size="sm">
                Export
              </Button>
              <Button variant="secondary">
                <Export />
                Export list
              </Button>
              <Button variant="secondary" size="lg">
                Review mistakes
              </Button>
            </Row>
            <Row label="Ghost, link, danger">
              <Button variant="ghost">Cancel</Button>
              <Button variant="link">See all deadlines</Button>
              <Button variant="danger">
                <Trash />
                Delete essay
              </Button>
            </Row>
            <Row label="Loading, disabled">
              <Button
                loading={loading}
                onClick={() => {
                  setLoading(true);
                  setTimeout(() => setLoading(false), 1600);
                }}
              >
                Save changes
              </Button>
              <Button disabled>Check</Button>
              <Button variant="secondary" disabled>
                Export
              </Button>
              <Button variant="ghost" disabled>
                Back
              </Button>
            </Row>
            <Row label="On night">
              <div className="flex flex-wrap gap-3 rounded-lg bg-night p-6 on-night">
                <Button variant="night" size="xl">
                  Start free
                  <ButtonArrow />
                </Button>
                <Button variant="night" disabled>
                  Start free
                </Button>
              </div>
            </Row>
            <Row label="Icon buttons">
              <IconButton label="Search" size="sm">
                <Search />
              </IconButton>
              <IconButton label="Settings">
                <Settings />
              </IconButton>
              <IconButton label="Copy link" size="lg">
                <Copy />
              </IconButton>
              <IconButton label="Mark for review" disabled>
                <Bookmark />
              </IconButton>
            </Row>
          </Section>

          <Section id="fields" title="Fields">
            <div className="grid gap-6 md:grid-cols-2">
              <Field label="Full name" htmlFor="d-name" helper="As it appears on your passport.">
                <Input id="d-name" placeholder="Your name" defaultValue="Amara Okafor" />
              </Field>
              <Field label="Email" htmlFor="d-email" error="Enter an email like name@example.com.">
                <Input id="d-email" aria-invalid defaultValue="amara@" />
              </Field>
              <Field label="Family budget per year" htmlFor="d-budget">
                <Input id="d-budget" defaultValue="$20,000" inputMode="numeric" />
              </Field>
              <Field label="Graduation year" htmlFor="d-year">
                <NativeSelect id="d-year" defaultValue="2027">
                  <option>2026</option>
                  <option>2027</option>
                  <option>2028</option>
                </NativeSelect>
              </Field>
              <Field label="Intended major" htmlFor="d-dis" helper="Set from your profile.">
                <Input id="d-dis" disabled defaultValue="Computer science" />
              </Field>
              <Field label="Search" htmlFor="d-search">
                <SearchField id="d-search" placeholder="Search colleges" />
              </Field>
              <div className="md:col-span-2">
                <Field label="Why this college" htmlFor="d-why" helper="Most supplements ask for 150 to 250 words.">
                  <Textarea id="d-why" maxLength={250} showCount defaultValue="Rice's residential colleges would give me a small community inside a research university." />
                </Field>
              </div>
            </div>
          </Section>

          <Section id="toggles" title="Toggles">
            <Row label="Checkbox">
              <label className="inline-flex min-h-10 items-center gap-2.5 text-body-sm text-ink">
                <Checkbox checked={checked} onCheckedChange={(v) => setChecked(v === true)} />
                Send me deadline reminders
              </label>
              <label className="inline-flex min-h-10 items-center gap-2.5 text-body-sm text-ink">
                <Checkbox checked="indeterminate" />
                Some selected
              </label>
              <label className="inline-flex min-h-10 items-center gap-2.5 text-body-sm text-ink-faint">
                <Checkbox disabled />
                Disabled
              </label>
            </Row>
            <Row label="Radio">
              <RadioGroup defaultValue="sat" className="flex flex-wrap gap-6">
                <Radio value="sat">SAT</Radio>
                <Radio value="act">ACT</Radio>
                <Radio value="none">Not yet</Radio>
              </RadioGroup>
            </Row>
            <Row label="Switch">
              <label className="flex w-full max-w-[360px] items-center justify-between gap-4 text-body-sm text-ink">
                Email reminders
                <Switch checked={sw} onCheckedChange={setSw} />
              </label>
            </Row>
            <Row label="Segmented">
              <Segmented
                label="Section"
                value={seg}
                onChange={setSeg}
                options={[
                  { value: "rw", label: "Reading and Writing" },
                  { value: "math", label: "Math" },
                ]}
              />
            </Row>
          </Section>

          <Section id="chips" title="Chips">
            <Row label="Filter">
              <FilterChip label="Difficulty" value={diff} onClick={() => setDiff(diff ? null : "Hard")} onClear={() => setDiff(null)} />
              <FilterChip label="Status" />
              <FilterChip label="Skill" />
              <FilterChip label="Order" />
            </Row>
            <Row label="Status">
              <StatusChip>Reach</StatusChip>
              <StatusChip tone="ok" dot>
                Submitted
              </StatusChip>
              <StatusChip tone="warn" dot>
                Due in 3 days
              </StatusChip>
              <StatusChip tone="bad" dot>
                3 days late
              </StatusChip>
              <StatusChip tone="action">In progress</StatusChip>
              <StatusChip tone="win">Admitted</StatusChip>
            </Row>
            <Row label="Rounds">
              {["ED", "EA", "REA", "RD", "ED2", "Rolling"].map((r) => (
                <RoundChip key={r} round={r} />
              ))}
            </Row>
            <Row label="Kbd">
              <Kbd>⌘K</Kbd>
              <Kbd>Esc</Kbd>
              <Kbd>↵</Kbd>
            </Row>
          </Section>

          <Section id="cards" title="Cards">
            <div className="grid gap-3 md:grid-cols-3 md:gap-4">
              <StatCard label="Best score" value="1450" context="Target 1550" delta={{ text: "+40", tone: "ok" }} />
              <StatCard label="Questions done" value="412" context="71% correct" />
              <StatCard label="Colleges on your list" value="12" context="4 reach · 5 match · 3 likely" />
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader title="Next deadlines" action={<Button variant="link">See all</Button>} />
                <p className="text-body text-ink-2">Three applications are due in the next 14 days.</p>
              </Card>
              <a href="#cards" className="press block rounded-lg border border-line bg-surface p-5 transition-colors hover:border-line-strong md:p-6">
                <div className="flex items-center gap-3">
                  <Logo name="Rice University" src="/college-logos/rice-university.png" size={48} />
                  <div>
                    <p className="text-h3 text-ink">Rice University</p>
                    <p className="text-body-sm text-ink-muted">Houston, TX</p>
                  </div>
                </div>
              </a>
            </div>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {(["sage", "sand", "mist"] as const).map((t) => (
                <TintPanel key={t} tint={t}>
                  <div className="rounded-lg border border-[rgba(20,20,20,0.06)] bg-surface p-4 shadow-sm">
                    <p className="text-body-sm text-ink-muted">{t} panel</p>
                    <p className="num mt-1 text-num-m text-ink">1450</p>
                  </div>
                </TintPanel>
              ))}
            </div>
          </Section>

          <Section id="lists" title="Lists and tables">
            <Card className="gap-0 p-0 md:p-0">
              <div className="p-5 pb-4 md:p-6 md:pb-4">
                <CardHeader title="Your colleges" dense />
              </div>
              {COLLEGES.slice(0, 3).map((c, i) => (
                <ListRow key={c.slug} className="mx-1 md:mx-2">
                  <Logo name={c.name} src={c.logo} size={32} />
                  <div className={`min-w-0 flex-1 py-2.5 ${i > 0 ? "" : ""}`}>
                    <p className="truncate text-[15px] leading-[22px] font-medium text-ink">{c.name}</p>
                    <p className="truncate text-body-sm text-ink-muted">{c.city}</p>
                  </div>
                  <RoundChip round={c.round} />
                  <span className="num w-14 text-right text-body-sm text-ink-2">{c.due}</span>
                  <ChevronRight className="size-4 text-ink-faint" />
                </ListRow>
              ))}
              <ListRow className="mx-1 mb-2 md:mx-2">
                <svg viewBox="0 0 20 20" className="size-4 shrink-0 text-ok" aria-hidden="true">
                  <circle cx="10" cy="10" r="9" fill="currentColor" />
                  <path d="m6.3 10.2 2.5 2.5 5-5.2" fill="none" stroke="#fff" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <div className="min-w-0 flex-1 py-2.5">
                  <p className="truncate text-[15px] leading-[22px] font-medium text-ink-muted">Request teacher recommendation</p>
                  <p className="truncate text-body-sm text-ink-muted">Done</p>
                </div>
              </ListRow>
            </Card>
            <div className="mt-6">
              <DataTable
                caption="Colleges"
                columns={[
                  {
                    key: "name",
                    header: "College",
                    sortable: true,
                    cell: (c) => (
                      <span className="flex items-center gap-3">
                        <Logo name={c.name} src={c.logo} size={28} />
                        {c.name}
                      </span>
                    ),
                  },
                  { key: "round", header: "Round", cell: (c) => <RoundChip round={c.round} /> },
                  { key: "due", header: "Due", sortable: true, cell: (c) => c.due },
                  { key: "admit", header: "Admit rate", align: "right", sortable: true, cell: (c) => c.admit },
                  { key: "sat", header: "SAT middle 50%", align: "right", cell: (c) => c.sat },
                ]}
                rows={rows}
                rowKey={(c) => c.slug}
                sort={sort}
                onSort={(key) => setSort((s) => ({ key, dir: s.key === key && s.dir === "asc" ? "desc" : "asc" }))}
                addRow={{ label: "Add college", onClick: () => toast("Opened college search") }}
              />
            </div>
            <div className="mt-6">
              <Pagination from={1} to={25} total={412} onPrev={() => {}} onNext={() => {}} />
            </div>
          </Section>

          <Section id="data" title="Data">
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader title="Score" dense />
                <div className="flex flex-wrap items-center gap-8">
                  <ScoreRing value={1450} max={1600} label="of 1600" />
                  <div className="hidden lg:block">
                    <ScoreRing value={1450} max={1600} size={200} label="Latest practice test" />
                  </div>
                </div>
              </Card>
              <Card>
                <CardHeader title="Your SAT at Rice" dense />
                <RangeBar low={1500} high={1560} you={1450} />
                <LabeledProgress label="Supplements" done={3} total={5} />
              </Card>
              <Card className="md:col-span-2">
                <CardHeader title="Accuracy by skill" dense />
                <BarChart
                  highlight="Inferences"
                  format={(v) => `${v}%`}
                  max={100}
                  rows={[
                    { label: "Words in context", value: 82 },
                    { label: "Inferences", value: 64 },
                    { label: "Command of evidence", value: 71 },
                    { label: "Transitions", value: 88 },
                    { label: "Benchmark", value: 75, tone: "bench" },
                  ]}
                />
              </Card>
            </div>
            <Row label="Mini bar">
              <MiniBar value={1} max={55} />
              <MiniBar value={34} max={55} />
            </Row>
            <Row label="Segmented progress">
              <div className="w-full max-w-[480px]">
                <SegmentedProgress states={["done", "done", "done", "marked", "done", "current", "todo", "todo", "todo", "todo", "todo", "todo"]} />
              </div>
            </Row>
            <Row label="Avatars">
              <Avatar name="Amara Okafor" size={24} />
              <Avatar name="Amara Okafor" size={32} />
              <Avatar name="Amara Okafor" size={40} />
              <Avatar name="Amara Okafor" size={64} />
              <AvatarStack people={[{ name: "Amara Okafor" }, { name: "Lin Wei" }, { name: "Diego Ruiz" }]} />
            </Row>
            <Row label="College logos">
              {([20, 28, 32, 48, 64] as const).map((s) => (
                <Logo key={s} name="Brown University" src="/college-logos/brown-university.png" size={s} />
              ))}
              <Logo name="Harmon College" size={48} />
              <Logo name="Harmon College" size={32} />
            </Row>
          </Section>

          <Section id="dates" title="Dates">
            <Row label="Date tiles">
              <DateTile date={new Date(2027, 0, 3)} />
              <DateTile date={new Date(Date.now() + 3 * 86400000)} state="soon" />
              <DateTile date={new Date(Date.now() - 2 * 86400000)} state="overdue" />
              <span className="inline-flex items-center gap-2 text-body-sm text-ink-2">
                <Calendar className="size-4 text-ink-muted" />
                Fri, Jan 1
              </span>
            </Row>
            <div className="mt-2 grid gap-4 md:grid-cols-2">
              <CountdownCard label="Regular Decision at Rice" date={new Date(Date.now() + 12 * 86400000)} parts={{ done: 3, total: 5 }} />
            </div>
          </Section>

          <Section id="overlays" title="Overlays">
            <Row label="Menu">
              <Menu>
                <MenuTrigger asChild>
                  <Button variant="secondary">Options</Button>
                </MenuTrigger>
                <MenuContent>
                  <MenuLabel>Essay</MenuLabel>
                  <MenuItem icon={<Edit />} shortcut="E">
                    Rename
                  </MenuItem>
                  <MenuItem icon={<Copy />} shortcut="⌘D">
                    Duplicate
                  </MenuItem>
                  <MenuSeparator />
                  <MenuItem icon={<Trash />} danger>
                    Delete
                  </MenuItem>
                </MenuContent>
              </Menu>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="secondary">Fit</Button>
                </PopoverTrigger>
                <PopoverContent>
                  <p className="text-title text-ink">How fit works</p>
                  <p className="mt-2 text-body-sm text-ink-2">Fit compares your SAT with each college&apos;s middle 50% and your budget with its net price.</p>
                </PopoverContent>
              </Popover>
              <Tip label="Saved to your list">
                <Button variant="ghost">Hover for tooltip</Button>
              </Tip>
            </Row>
            <Row label="Modal, drawer">
              <Button variant="secondary" onClick={() => setModal(true)}>
                Open modal
              </Button>
              <Button variant="secondary" onClick={() => setDrawer(true)}>
                Open drawer
              </Button>
              <Button variant="secondary" onClick={() => toast.success("Saved to your list", { action: { label: "Undo", onClick: () => {} } })}>
                Show toast
              </Button>
              <Button variant="secondary" onClick={() => toast.error("Couldn't save. Check your connection and try again.")}>
                Show error toast
              </Button>
            </Row>
            <Modal
              open={modal}
              onOpenChange={setModal}
              title="Delete this essay?"
              description="Your draft and its feedback will be removed. This can't be undone."
              footer={
                <>
                  <Button variant="ghost" onClick={() => setModal(false)}>
                    Cancel
                  </Button>
                  <Button variant="danger" onClick={() => setModal(false)}>
                    Delete essay
                  </Button>
                </>
              }
            />
            <Drawer
              open={drawer}
              onOpenChange={setDrawer}
              title="Explanation"
              footer={
                <Button variant="secondary" onClick={() => setDrawer(false)}>
                  Close
                </Button>
              }
            >
              <div className="rounded-lg border border-ok-line bg-ok-bg p-4">
                <p className="text-caption font-semibold text-ok-ink">Correct answer</p>
                <p className="mt-1 text-body font-medium text-ink">C. It suggests that the policy had limited effects.</p>
              </div>
              <div className="mt-6">
                <AskCalBar />
              </div>
            </Drawer>
          </Section>

          <Section id="states" title="Empty, loading, error">
            <div className="grid gap-4 md:grid-cols-2">
              <Card className="items-center justify-center py-10">
                <Empty title="Your saved colleges show up here." line="Add colleges from Explore to compare fit, cost and deadlines." action={<Button variant="secondary">Explore colleges</Button>} />
              </Card>
              <div className="flex flex-col gap-4">
                <Card>
                  <Empty inCard tint="sand" title="No deadlines yet" line="Add a college to see its deadlines here." action={<Button variant="secondary" size="sm">Add college</Button>} />
                </Card>
                <Card>
                  <TextSkeleton lines={3} delay={0} />
                  <div className="flex gap-3">
                    <Skel delay={0} className="size-8 rounded-sm" />
                    <Skel delay={0} className="h-8 flex-1 rounded-sm" />
                  </div>
                </Card>
                <Card>
                  <InlineError what="deadlines" onRetry={() => {}} />
                </Card>
              </div>
            </div>
          </Section>

          <Section id="navigation" title="Navigation">
            <Row label="Tabs">
              <div className="w-full">
                <UnderlineTabs
                  label="College"
                  value={tab}
                  onChange={setTab}
                  tabs={[
                    { value: "overview", label: "Overview" },
                    { value: "admissions", label: "Admissions" },
                    { value: "cost", label: "Cost" },
                    { value: "deadlines", label: "Deadlines", count: 3 },
                    { value: "essays", label: "Essays" },
                  ]}
                />
              </div>
            </Row>
            <Row label="Breadcrumb">
              <Breadcrumb items={[{ label: "Colleges", href: "/colleges" }, { label: "Explore", href: "/colleges/explore" }, { label: "Rice University" }]} />
            </Row>
            <Row label="Back link">
              <BackLink href="/design" label="SAT" />
            </Row>
          </Section>

          <Section id="practice" title="Practice">
            <div className="max-w-[640px]">
              <p className="text-body-lg text-ink">Which choice best states the main purpose of the text?</p>
              <AnswerGroup className="mt-6" value={answer} onValueChange={setAnswer}>
                <AnswerChoice value="A" letter="A">
                  To explain how the reforms were funded
                </AnswerChoice>
                <AnswerChoice value="B" letter="B">
                  To argue that the reforms had limited effects
                </AnswerChoice>
                <AnswerChoice value="C" letter="C" crossed>
                  To describe the committee&apos;s members
                </AnswerChoice>
              </AnswerGroup>
              <p className="mt-8 mb-3 text-label text-ink-muted">After checking</p>
              <AnswerGroup value="A" disabled>
                <AnswerChoice value="A" letter="A" result="wrong">
                  To explain how the reforms were funded
                </AnswerChoice>
                <AnswerChoice value="B" letter="B" result="right">
                  To argue that the reforms had limited effects
                </AnswerChoice>
                <AnswerChoice value="C" letter="C" dimmed>
                  To describe the committee&apos;s members
                </AnswerChoice>
              </AnswerGroup>
            </div>
          </Section>
        </main>
      </div>
    </TooltipProvider>
  );
}
