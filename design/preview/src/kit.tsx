import * as React from "react";
import { ArrowRight, Bookmark, Calendar, GraduationCap, ListPlus, Plus, Search, Sliders, Trash } from "../../components/icons";
import { Button } from "../../components/button";
import { ConfirmButton, PlayButton } from "../../components/confirm-button";
import { AnswerChoice, AnswerGroup, Badge, Card, Checkbox, Chip, FieldError, Input, Kbd, Label, ListRow, Overline, Progress, Segmented, Switch, Textarea, Tile } from "../../components/controls";
import { CRing, Spinner } from "../../components/c-ring";
import { Cal, CalHero, setCalFinish, useCalFinish, type CalFinish, type CalMood, type CalReaction } from "../../components/cal";
import { cn } from "@/lib/utils";
import { CAL_JOURNEYS, CAL_REACTS, CalStage, useCalStage, type CalJourney, type CalReact } from "../../components/cal-stage";
import { CalPeek } from "../../components/cal-peek";
import { AskCal, CalChat, QuickReplies, type ChatMessage } from "../../components/cal-chat";
import { CaliberAppIcon, CaliberLogo, CaliberMark } from "../../components/logo";
import { LogoExplorations } from "./logo-explore";
import { Dialog, Sheet, Tooltip } from "../../components/overlays";
import { EmptyState, ErrorState, Loading, OfflineBanner, Skeleton, toast } from "../../components/feedback";
import { CategoryTag, CollegeHeader, CollegeLogo, DeadlinePill, DueIn, FactRow, FocusStat, MeterBar, ScoreRange, SourceNote, StatGroup, StepsBar, TabPanel, Tabs } from "../../components/data";
import { CodeInput } from "../../components/code-input";
import { PreviewBar } from "./preview-bar";

const LOOKS = [
  { name: "Look up left", arrow: "↖", v: { x: -1, y: 1 } },
  { name: "Look up", arrow: "↑", v: { x: 0, y: 1 } },
  { name: "Look up right", arrow: "↗", v: { x: 1, y: 1 } },
  { name: "Look left", arrow: "←", v: { x: -1, y: 0 } },
  { name: "Look ahead", arrow: "•", v: { x: 0, y: 0 } },
  { name: "Look right", arrow: "→", v: { x: 1, y: 0 } },
  { name: "Look down left", arrow: "↙", v: { x: -1, y: -1 } },
  { name: "Look down", arrow: "↓", v: { x: 0, y: -1 } },
  { name: "Look down right", arrow: "↘", v: { x: 1, y: -1 } },
];

function Block({ id, title, lede, children }: { id: string; title: string; lede?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20 border-b py-12 last:border-b-0 max-md:py-8">
      <h2 className="text-2xl font-bold leading-8 tracking-[-.02em]">{title}</h2>
      {lede && <p className="mt-2 max-w-[62ch] text-body leading-6 text-ink-2">{lede}</p>}
      <div className="mt-6 flex flex-col gap-6">{children}</div>
    </section>
  );
}

function Demo({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div>
      <Overline>{label}</Overline>
      <div className={"dots flex flex-wrap items-center gap-3 rounded-[20px] p-6 shadow-[inset_0_0_0_1px_var(--border)] max-md:p-4 " + (className ?? "")}>{children}</div>
    </div>
  );
}

const SWATCHES = [
  ["ink", "Text, main button"],
  ["ink-2", "Body copy"],
  ["muted-foreground", "Hints, captions"],
  ["border", "Hairlines"],
  ["tile", "Tiles, inputs"],
  ["subtle", "Sidebar, hover"],
  ["cal", "Cal, progress only"],
  ["ok", "Right, done"],
  ["bad", "Wrong answer, due in 3 days or less"],
] as const;

const TYPE = [
  ["Display", "text-[44px] leading-[48px] font-extrabold tracking-[-.03em] max-md:text-[34px] max-md:leading-10", "Get into the right US college"],
  ["Heading 1", "text-[32px] leading-10 font-bold tracking-[-.025em]", "Your college list"],
  ["Heading 2", "text-2xl leading-8 font-semibold tracking-[-.02em]", "Upcoming deadlines"],
  ["Heading 3", "text-lg leading-[26px] font-semibold tracking-[-.01em]", "How your fit is built"],
  ["Body", "text-base leading-[26px] text-ink-2", "Fit is how well a college matches you, not your chance of getting in."],
  ["Label", "text-sm leading-5 font-medium", "Add to list"],
  ["Small", "text-label leading-5 font-medium text-muted-foreground", "Admission rate 17% (2024)"],
  ["Group label", "text-label leading-5 font-medium text-muted-foreground", "Apply"],
] as const;

export function Kit() {
  const [seg, setSeg] = React.useState<"math" | "rw">("math");
  const [chips, setChips] = React.useState({ need: true, merit: false, testopt: false });
  const [email, setEmail] = React.useState("priya@");
  const [touched, setTouched] = React.useState(true);
  const [code, setCode] = React.useState("482");
  const [answer, setAnswer] = React.useState("b");
  const [checked, setChecked] = React.useState(false);
  const [dialog, setDialog] = React.useState(false);
  const [sheet, setSheet] = React.useState(false);
  const [tab, setTab] = React.useState("fit");
  const [mood, setMood] = React.useState<CalMood>("calm");
  const [reaction, setReaction] = React.useState<CalReaction>(null);
  const [gaze, setGaze] = React.useState(4);
  const checks = React.useRef(0); // the demo answer alternates: right, then wrong
  const [msgs, setMsgs] = React.useState<ChatMessage[]>([
    { id: 1, from: "cal", text: "Hi, I'm Cal. Which year do you want to start university?" },
  ]);
  const [typing, setTyping] = React.useState(false);
  const emailBad = touched && !/^\S+@\S+\.\S+$/.test(email);

  const reply = (text: string) => {
    setMsgs((m) => [...m, { id: Date.now(), from: "me", text }]);
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMsgs((m) => [...m, { id: Date.now() + 1, from: "cal", text: `Great, ${text} it is. I'll plan your deadlines around that.` }]);
    }, 1100);
  };

  return (
    <div className="min-h-dvh">
      <PreviewBar current="kit" />
      <main className="mx-auto max-w-[1080px] px-14 pb-24 max-lg:px-10 max-md:px-4.5">
        <header className="border-b pt-12 pb-8 max-md:pt-6 max-md:pb-6">
          <div className="mb-2 text-label font-medium text-muted-foreground">Design kit</div>
          <h1 className="text-[32px] font-bold leading-10 tracking-[-.025em] max-md:text-[28px] max-md:leading-9">Caliber components</h1>
          <p className="mt-2 max-w-[60ch] text-base leading-[26px] text-ink-2">
            Every part of the kit in every state, on laptop and phone. Built with shadcn/ui on Radix, Tailwind CSS v4, Motion, Lucide, Sonner and input-otp.
          </p>
        </header>

        <Block id="brand" title="Brand" lede="The cyan C with ink eyes, the wordmark with the coral dot, and Cal the tutor.">
          <Demo label="Logo">
            <CaliberLogo className="h-8" />
            <CaliberMark className="h-9" />
            <CaliberAppIcon className="size-12" />
            <div className="rounded-xl bg-ink px-4 py-3">
              <CaliberLogo tone="dark" className="h-7" />
            </div>
          </Demo>
          <Demo label="Logo at real sizes: top bar (24), page header (32), large (56), app icon (60, 40), favicon (32, 16)" className="flex-col items-start gap-5">
            <CaliberLogo className="h-6" />
            <CaliberLogo className="h-8" />
            <CaliberLogo className="h-14" />
            <div className="flex items-end gap-4">
              <CaliberAppIcon className="size-[60px]" />
              <CaliberAppIcon className="size-10" />
              <img src="./brand-favicon-32.png" alt="Favicon, 32 px" width={32} height={32} />
              <img src="./brand-favicon-16.png" alt="Favicon, 16 px" width={16} height={16} />
            </div>
          </Demo>
          <Demo label="Wordmark directions (pick one)" className="block">
            <LogoExplorations />
          </Demo>
          <Demo label="Before and after: the wordmark is now Plus Jakarta Sans (the app's own font), tighter, with a round coral dot and a normal r; the mark is flat; the word sits centred on the C at a fixed gap" className="flex-col items-start gap-4">
            <div className="flex flex-wrap items-center gap-6">
              <span className="w-14 text-label text-muted-foreground">Before</span>
              <img src="./logo-before.svg" alt="The logo before" className="h-10 w-auto" />
            </div>
            <div className="flex flex-wrap items-center gap-6">
              <span className="w-14 text-label text-muted-foreground">After</span>
              <CaliberLogo className="h-10" />
            </div>
          </Demo>
          <Demo label="Cal: blinks, glances now and then, turns gently toward your pointer" className="justify-center gap-10 py-10 max-md:gap-6">
            <CalHero size={120} />
            <div className="flex flex-col items-center gap-3">
              <Cal size={72} look={LOOKS[gaze]!.v} alive />
              <div role="group" aria-label="Where Cal looks" className="grid grid-cols-3 gap-1">
                {LOOKS.map((l, i) => (
                  <button
                    key={l.name}
                    type="button"
                    aria-label={l.name}
                    aria-pressed={gaze === i}
                    onClick={() => setGaze(i)}
                    className={"grid size-9 cursor-pointer place-items-center rounded-lg text-sm outline-2 outline-offset-2 outline-transparent transition-colors focus-visible:outline-ring " + (gaze === i ? "bg-ink text-white" : "bg-white text-ink-2 shadow-[inset_0_0_0_1px_var(--border)] hover:bg-subtle")}
                  >
                    {l.arrow}
                  </button>
                ))}
              </div>
            </div>
          </Demo>
          <Demo label="Moods (tap one)">
            {(["calm", "happy", "excited", "content", "giggle", "wink", "love", "wow", "thinking", "focused", "sad", "oops"] as CalMood[]).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMood(m)}
                aria-pressed={mood === m}
                className={"flex cursor-pointer flex-col items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold outline-2 outline-offset-2 outline-transparent focus-visible:outline-ring " + (mood === m ? "bg-white shadow-[0_0_0_1px_var(--border),var(--sh-sm)] text-ink" : "text-muted-foreground hover:bg-white/60")}
              >
                <Cal mood={m} size={44} alive={false} />
                {m}
              </button>
            ))}
          </Demo>
          <Demo label="Cal reacts to an answer" className="gap-6">
            <Cal size={64} react={reaction} alive />
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" size="sm" onClick={() => { setReaction(null); requestAnimationFrame(() => setReaction("right")); }}>Right answer</Button>
                <Button variant="secondary" size="sm" onClick={() => { setReaction(null); requestAnimationFrame(() => setReaction("wrong")); }}>Wrong answer</Button>
                <Button variant="ghost" size="sm" onClick={() => setReaction(null)}>Reset</Button>
              </div>
              <span className="text-label text-muted-foreground">{reaction === "right" ? "Hops once and smiles." : reaction === "wrong" ? "Worried brows, eyes down, one small wobble." : "Calm, waiting for an answer."}</span>
            </div>
          </Demo>
          <CalMoves />
        </Block>

        <Block id="foundations" title="Colour and type" lede="Named roles only. Every text pair passes WCAG AA, checked in CI.">
          <div className="grid grid-cols-4 gap-3 max-lg:grid-cols-3 max-sm:grid-cols-2">
            {SWATCHES.map(([name, use]) => (
              <div key={name} className="overflow-hidden rounded-[14px] bg-white shadow-[0_0_0_1px_var(--border)]">
                <div className="h-14" style={{ background: `var(--${name})` }} />
                <div className="px-3 py-2.5">
                  <div className="text-label font-semibold">--{name}</div>
                  <div className="text-xs text-muted-foreground">{use}</div>
                </div>
              </div>
            ))}
          </div>
          <Card className="gap-0 p-0">
            {TYPE.map(([name, cls, sample]) => (
              <div key={name} className="flex items-baseline gap-6 border-b px-5 py-4 last:border-b-0 max-md:flex-col max-md:gap-1">
                <div className="w-24 shrink-0 text-xs font-semibold text-muted-foreground">{name}</div>
                <div className={cls}>{sample}</div>
              </div>
            ))}
          </Card>
        </Block>

        <Block id="buttons" title="Buttons" lede="One primary per screen. Labels start with a verb. Every button keeps a 44×44 tap area.">
          <Demo label="Variants">
            <Button>Start practice</Button>
            <Button variant="secondary">Add to list</Button>
            <Button variant="soft">Preview</Button>
            <Button variant="ghost">Skip for now</Button>
            <Button variant="destructive"><Trash />Delete essay</Button>
            <Button variant="link">See sources</Button>
          </Demo>
          <Demo label="Sizes, icons and keys">
            <Button size="sm"><Plus />Add</Button>
            <Button>Continue<ArrowRight /></Button>
            <Button size="lg">Show my colleges</Button>
            <Tooltip content="Search colleges">
              <Button variant="secondary" size="icon" aria-label="Search colleges"><Search /></Button>
            </Tooltip>
            <Button variant="secondary">Search<Kbd>⌘K</Kbd></Button>
            <Button disabled>Disabled</Button>
          </Demo>
          <Demo label="Each button has its own motion: a tick only when an answer is right (press Check answer twice)">
            <Button variant="tactile" size="lg">Check answer</Button>
            <ConfirmButton variant="tactile" size="lg" label="Check answer" kind="check" doneLabel="Correct" verify={() => (checks.current = (checks.current + 1) % 2) === 1} />
            <ConfirmButton variant="secondary" label="Save" leadKind="bookmark" kind="bookmark" doneLabel="Saved" />
            <ConfirmButton variant="soft" label="Reset" leadKind="reset" kind="reset" doneLabel="Reset" />
            <ConfirmButton label="Start practice" loads trail={<ArrowRight />} />
            <PlayButton label="Practise Algebra" />
            <PlayButton small label="Practise Transitions" />
          </Demo>
        </Block>

        <Block id="forms" title="Forms" lede="Label above the field. Errors show when you leave a field and clear the moment it is fixed.">
          <div className="grid grid-cols-2 gap-6 max-md:grid-cols-1">
            <Demo label="Text" className="flex-col items-stretch">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="k-email">Email address</Label>
                <Input id="k-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} onBlur={() => setTouched(true)} aria-invalid={emailBad || undefined} aria-describedby="k-email-err" placeholder="name@example.com" />
                <FieldError id="k-email-err" msg={emailBad ? "Enter a valid email address." : undefined} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="k-act">Activity</Label>
                <Textarea id="k-act" placeholder="e.g. Robotics club captain" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="k-dis">Country</Label>
                <Input id="k-dis" disabled value="Uzbekistan" readOnly />
                <span className="text-label text-muted-foreground">Change your country in Settings.</span>
              </div>
            </Demo>
            <Demo label="Sign-in code" className="flex-col items-start">
              <CodeInput value={code} onChange={setCode} />
              <span className="text-label text-muted-foreground">Type or paste the code.</span>
              <CodeInput value="481920" onChange={() => {}} invalid aria-describedby="k-code-err" />
              <span id="k-code-err" className="text-label font-medium text-bad">Incorrect code. Try again or request a new one.</span>
            </Demo>
          </div>
          <Demo label="Choices">
            <label className="flex items-center gap-2.5 text-sm font-medium">
              <Checkbox checked={checked} onCheckedChange={(v) => setChecked(v === true)} />
              Remind me about deadlines
            </label>
            <label className="flex items-center gap-2.5 text-sm font-medium">
              <Switch defaultChecked />
              Weekly email
            </label>
            <Segmented label="Section" value={seg} onChange={setSeg} options={[{ value: "math", label: "Math" }, { value: "rw", label: "Reading and Writing" }]} />
          </Demo>
          <Demo label="Filter chips">
            <Chip pressed={chips.need} onPressedChange={(p) => setChips({ ...chips, need: p })} count={42}>Meets full need</Chip>
            <Chip pressed={chips.merit} onPressedChange={(p) => setChips({ ...chips, merit: p })}>Merit aid</Chip>
            <Chip pressed={chips.testopt} onPressedChange={(p) => setChips({ ...chips, testopt: p })}>Test-optional</Chip>
            <Button variant="secondary" size="sm" onClick={() => setSheet(true)}><Sliders />Filters</Button>
          </Demo>
          <Demo label="Answer choices (arrow keys move)" className="block">
            <AnswerGroup value={answer} onValueChange={setAnswer} aria-label="Answer" className="max-w-[520px]">
              <AnswerChoice value="a" letter="A">x = 3</AnswerChoice>
              <AnswerChoice value="b" letter="B" result="right">x = 4</AnswerChoice>
              <AnswerChoice value="c" letter="C" result="wrong">x = 6</AnswerChoice>
              <AnswerChoice value="d" letter="D">x = 8</AnswerChoice>
            </AnswerGroup>
          </Demo>
          <Demo label="After checking: the button keeps its colour, a small MacBook-colour mark says how it went">
            <ConfirmButton variant="tactile" size="lg" label="Check answer" kind="check" doneLabel="Correct" state="done" />
            <ConfirmButton variant="tactile" size="lg" label="Check answer" kind="check" doneLabel="Correct" state="wrong" />
          </Demo>
        </Block>

        <Block id="status" title="Status and progress" lede="Status never by colour alone. Graphite fills progress; the MacBook red, yellow and green mark status.">
          <Demo label="Badges and tags">
            <Badge variant="ok" dot>Meets full need</Badge>
            <Badge>Need-aware</Badge>
            <Badge variant="bad" dot>No aid for internationals</Badge>
            <Badge variant="cal" dot>Cal's pick</Badge>
            
            <Badge dot>Not started</Badge>
          </Demo>
          <Demo label="College category: a neutral pill with a 3-step chance mark, no colour">
            <CategoryTag category="reach" />
            <CategoryTag category="match" />
            <CategoryTag category="safety" />
          </Demo>
          <Demo label="Deadlines">
            <DeadlinePill daysLeft={32} />
            <DeadlinePill daysLeft={9} />
            <DeadlinePill daysLeft={1} />
            <DeadlinePill daysLeft={0} />
            <DeadlinePill daysLeft={-2} />
            <DeadlinePill daysLeft={4} done />
          </Demo>
          <Demo label="Time left at the end of a row: a countdown within 14 days, the date after that; red only in the last 3 days">
            <DueIn days={23} date="Nov 15" />
            <DueIn days={9} date="Nov 1" />
            <DueIn days={2} date="Oct 25" />
            <DueIn days={1} date="Oct 24" />
            <DueIn days={-2} date="Oct 21" />
          </Demo>
          <Demo label="Numbers in a focus card, a score range on its scale, and steps done" className="items-stretch">
            <div className="grid w-full grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)] gap-4 max-lg:grid-cols-1">
              <div className="grid grid-cols-2 gap-6 rounded-[20px] bg-ink p-5">
                <FocusStat dark label="Words" value="120" unit="of 250" progress={0.48} line="130 to go" />
                <FocusStat dark label="Due" value="9" unit="days" line="Brown ED · Nov 1" className="border-l border-white/12 pl-6" />
              </div>
              <div className="rounded-[20px] bg-white p-5 shadow-[0_0_0_1px_var(--border)]"><ScoreRange low={1310} high={1380} /></div>
              <div className="rounded-[20px] bg-white p-5 shadow-[0_0_0_1px_var(--border)]"><StepsBar done={2} total={5} line="2 of 5 done · about 25 min left" /></div>
            </div>
          </Demo>
          <Demo label="Rings and bars">
            <CRing value={0} size={40} />
            <CRing value={0.35} size={40} label title="35% mastered" />
            <CRing value={0.72} size={56} label title="72% mastered" />
            <CRing done size={40} title="Mastered" />
            <span className="text-cal"><Spinner className="size-6" /></span>
            <div className="w-56">
              <div className="mb-1.5 flex justify-between text-label font-medium"><span>Profile</span><span className="tabular-nums text-muted-foreground">60%</span></div>
              <Progress value={60} aria-label="Profile 60% complete" />
            </div>
          </Demo>
        </Block>

        <Block id="data" title="Data" lede="Numbers are tabular. Missing facts say Not verified, never a guess.">
          <Card className="gap-5">
            <CollegeHeader
              name="Halden University"
              meta="Sample college · Private · 6,800 undergraduates"
              aside={<Button variant="secondary" size="sm" className="max-sm:hidden"><Plus />Add to list</Button>}
            />
            <StatGroup
              stats={[
                { label: "Your fit", value: "71%", extra: <div className="flex flex-col gap-2"><MeterBar value={71} label="Fit 71%" /><div className="flex flex-wrap items-center gap-1.5"><CategoryTag category="match" /><Badge>Possibly affordable</Badge></div></div> },
                { label: "Admission rate", value: "17%", line: "2024 · sample" },
                { label: "SAT middle 50%", value: "1420–1540", line: "Test-optional" },
                { label: "Cost per year", value: "$84,200", line: "Before aid · Meets full need" },
              ]}
            />
            <Tabs label="College details" value={tab} onValueChange={setTab} tabs={[{ value: "fit", label: "Fit" }, { value: "applying", label: "Applying" }, { value: "aid", label: "Costs & aid" }, { value: "academics", label: "Academics" }, { value: "students", label: "Students" }]}>
              {["fit", "applying", "aid", "academics", "students"].map((t) => (
                <TabPanel key={t} value={t} className="pt-1 outline-none">
                  <dl>
                    <FactRow label="Meets full need for internationals" value="Yes" hint="The college covers the full gap between cost and what your family can pay." />
                    <FactRow label="Internationals on aid" value="61%" />
                    <FactRow label="English minimum (IELTS)" />
                    <FactRow label="CSS Profile due" value="Nov 1, 2027" hint="A form many private colleges use to work out aid." />
                  </dl>
                  <SourceNote>Sample figures for this preview. Real pages name each source and the date it was checked.</SourceNote>
                </TabPanel>
              ))}
            </Tabs>
          </Card>
          <Demo label="College logos: official logo in a tile, or a monogram when there is none">
            <CollegeLogo name="Brown University" size={48} />
            <CollegeLogo name="University of Rochester" size={48} />
            <CollegeLogo name="Tufts University" size={48} />
            <CollegeLogo name="Massachusetts Institute of Technology" size={40} />
            <CollegeLogo name="New York University" size={32} />
            <span className="text-label text-muted-foreground">Official logos show here once their source is chosen.</span>
          </Demo>
          <Card className="gap-1 p-2">
            {[
              ["Write 'Why Brown'", "Essay · Brown ED", 9, "Nov 1"],
              ["Ask Ms. Karimova for a recommendation letter", "Recommendation · Rochester EA", 2, "Oct 25"],
              ["Submit CSS Profile", "Aid form · Tufts ED", 31, "Nov 23"],
              ["Pay the application fee", "Application · Tufts ED", -2, "Oct 21"],
            ].map(([t, m, d, date]) => (
              <ListRow key={t as string} className="items-start">
                <div className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-tile text-ink-2"><Calendar className="size-[18px]" /></div>
                <div className="min-w-0 flex-1 pt-px">
                  <div className="line-clamp-2 text-sm font-semibold leading-5">{t}</div>
                  <div className="truncate text-label leading-5 text-muted-foreground">{m}</div>
                </div>
                <DueIn days={d as number} date={date as string} className="pt-2" />
              </ListRow>
            ))}
          </Card>
        </Block>

        <Block id="states" title="Loading, empty and error" lede="Every page has all three. Skeletons are shaped like the content; empty states give one next step.">
          <div className="grid grid-cols-3 gap-3 max-lg:grid-cols-1">
            <Card>
              <Loading label="Loading deadlines">
                <div className="flex flex-col gap-4">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="flex items-center gap-3">
                      <Skeleton className="size-9 rounded-[10px]" />
                      <div className="flex flex-1 flex-col gap-2">
                        <Skeleton className="h-3.5 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                      </div>
                    </div>
                  ))}
                </div>
              </Loading>
            </Card>
            <Card className="p-0">
              <EmptyState icon={GraduationCap} title="No colleges yet" line="Add a few and we'll sort them into reach, match and safety." action={<Button variant="secondary"><ListPlus />Build your list</Button>} />
            </Card>
            <Card className="p-0">
              <ErrorState onRetry={() => toast("Loaded again")} />
            </Card>
          </div>
          <OfflineBanner />
        </Block>

        <Block id="overlays" title="Dialogs, sheets, tooltips and toasts" lede="Sheets slide from the right on laptop and up from the bottom on phone. Toasts offer Undo.">
          <Demo label="Open one">
            <Button variant="destructive" onClick={() => setDialog(true)}><Trash />Delete essay</Button>
            <Button variant="secondary" onClick={() => setSheet(true)}><Sliders />Filters</Button>
            <Button variant="secondary" onClick={() => toast("Added to your list", { action: { label: "Undo", onClick: () => toast("Removed") } })}><Bookmark />Add to list</Button>
            <Tooltip content="Early Decision: you apply early and promise to attend if admitted.">
              <Button variant="link">What is ED?</Button>
            </Tooltip>
          </Demo>
        </Block>

        <Block id="cal" title="Cal" lede="Ask Cal opens the chat. During onboarding, answers are chips under Cal's question.">
          <CalFinishes />
          <div className="mt-6 grid grid-cols-[auto_1fr] items-start gap-8 max-md:grid-cols-1">
            <CalChat messages={msgs} typing={typing} onSend={reply} />
            <div className="flex flex-col gap-6">
              <Demo label="Ask Cal (press it: Cal rolls across, wipes the label, and the button grows into the chat)">
                <AskCal chat={{ messages: msgs, typing, onSend: reply }} />
                <AskCal size="default" chat={{ messages: msgs, typing, onSend: reply }} />
              </Demo>
              <Demo label="Cal peeking over a card (tap him)" className="block">
                <CalPeek size={60}>
                  <Card className="gap-1.5">
                    <div data-cal-point className="text-body font-bold">Finish your Why Brown essay</div>
                    <div className="text-label text-muted-foreground">120 of 250 words · due in 9 days</div>
                  </Card>
                </CalPeek>
              </Demo>
              <Demo label="Quick replies" className="flex-col items-start">
                <QuickReplies label="Start year" options={["2027", "2028", "2029", "Not sure yet"]} onPick={reply} />
              </Demo>
            </div>
          </div>
        </Block>

        <Block id="tiles" title="Cards and tiles" lede="20px corners, a hairline and a small shadow. Prefer rows in one card over many small cards.">
          <div className="grid grid-cols-3 gap-3 max-md:grid-cols-1">
            {["Algebra", "Transitions", "Inferences"].map((s, i) => (
              <Tile key={s} className="flex cursor-pointer items-center gap-3 p-4">
                <CRing value={[0.62, 0.3, 0.85][i]} size={40} label title={`${s} ${[62, 30, 85][i]}% mastered`} />
                <div className="flex-1">
                  <div className="text-sm font-semibold">{s}</div>
                  <div className="text-label text-muted-foreground">12 questions · 15 min</div>
                </div>
                <PlayButton small label={`Practise ${s}`} />
              </Tile>
            ))}
          </div>
        </Block>
      </main>

      <Dialog
        open={dialog}
        onOpenChange={setDialog}
        title="Delete 'Why Brown'?"
        description="This removes the essay and its 4 versions. You can undo for 7 days."
        footer={
          <>
            <Button variant="secondary" onClick={() => setDialog(false)}>Keep essay</Button>
            <Button variant="destructive" onClick={() => { setDialog(false); toast("Essay deleted", { action: { label: "Undo", onClick: () => toast("Essay restored") } }); }}>Delete essay</Button>
          </>
        }
      />
      <Sheet
        open={sheet}
        onOpenChange={setSheet}
        title="Filters"
        description="42 colleges match"
        footer={
          <>
            <Button variant="ghost" onClick={() => setChips({ need: false, merit: false, testopt: false })}>Clear all</Button>
            <Button onClick={() => setSheet(false)}>Show 42 colleges</Button>
          </>
        }
      >
        <div className="flex flex-col gap-6">
          <div>
            <Overline>Aid for internationals</Overline>
            <div className="flex flex-col gap-3.5">
              {["Meets full need", "Need-blind", "Merit aid"].map((x) => (
                <label key={x} className="flex items-center gap-2.5 text-sm font-medium"><Checkbox defaultChecked={x === "Meets full need"} />{x}</label>
              ))}
            </div>
          </div>
          <div>
            <Overline>Test policy</Overline>
            <div className="flex flex-wrap gap-2">
              <Chip pressed={chips.testopt} onPressedChange={(p) => setChips({ ...chips, testopt: p })}>Test-optional</Chip>
              <Chip pressed={false} onPressedChange={() => {}}>Test-required</Chip>
            </div>
          </div>
          <label className="flex items-center justify-between gap-2.5 text-sm font-medium">Only colleges with my major<Switch defaultChecked /></label>
        </div>
      </Sheet>
    </div>
  );
}

/* Cal's moves: each plays once, on an event, then Cal settles. */
const REACT_NOTES: Record<CalReact, string> = {
  hop: "A small hop with a smile.",
  nod: "Two \"got it\" nods with content eyes, the body dipping with the head.",
  wiggle: "A jelly wiggle with giggling > < eyes and warm cheeks.",
  spin: "The face turns once round the ball, with a little lift.",
  lean: "Leans to one side, winks, then springs back.",
  peek: "Sinks, pops up wide-eyed and looks up.",
  bounce: "Two bounces, each lower than the last.",
  lookAround: "Looks one way, the other, up, then back at you.",
  shimmy: "A quick side-to-side, the face a beat behind.",
  stretch: "A slow stretch up with content eyes, a hang, a soft settle.",
  bow: "A small bow, then a happy pop: nice to meet you.",
  ready: "Narrows the eyes, crouches and holds, then springs up: set to go.",
  excited: "Bigger eager eyes, a tall stretch and a happy shimmy.",
};
const JOURNEY_NOTES: Record<CalJourney, string> = {
  leap: "One high arc, a landing squash, one small bounce.",
  skip: "Two low hops to get there.",
  drop: "A small hop off, then falls and bounces twice.",
  flip: "A high arc with a somersault of the face.",
};

function CalMoves() {
  const cal = useCalStage(72);
  const box = React.useRef<HTMLDivElement>(null);
  const spots = React.useRef<(HTMLDivElement | null)[]>([]);
  const [at, setAt] = React.useState(0);
  const [note, setNote] = React.useState("Calm at rest. Pick a move.");
  const trip = async (k?: CalJourney) => {
    await cal.unpeek();
    const pool = [0, 1, 2].filter((n) => n !== at);
    const to = pool[Math.floor(Math.random() * pool.length)]!;
    const target = to === 0 ? { x: 0, y: 0 } : cal.offsetBeside(spots.current[to] ?? null);
    if (!target) return;
    setNote(k ? JOURNEY_NOTES[k] : "Picks the jump from the distance: far below drops, above or far sideways leaps, near skips.");
    await cal.jumpTo(target, k);
    setAt(to);
  };
  const react = async (k?: CalReact) => {
    setNote(k ? REACT_NOTES[k] : "A random reaction, never the same twice in a row.");
    await cal.play(k ?? "react");
  };
  return (
    <Demo label="Cal's moves: reactions, jumps around the page, rolls, dizzy, loader" className="flex-col items-stretch gap-5 overflow-x-clip">
      <div ref={box} className="relative grid h-[280px] grid-cols-[1fr_auto_1fr] grid-rows-[auto_1fr_auto] max-sm:h-[300px]">
        <div className="col-start-1 row-start-1 flex items-end">
          <CalStage stage={cal} follow={false} />
        </div>
        <div ref={(e) => void (spots.current[1] = e)} className="col-start-2 row-start-2 self-center justify-self-center rounded-2xl bg-white px-5 py-3 text-label font-semibold text-ink-2 shadow-[0_0_0_1px_var(--border),var(--sh-sm)]">
          A card
        </div>
        <div ref={(e) => void (spots.current[2] = e)} className="col-span-2 row-start-3 h-11 w-[70%] rounded-2xl bg-white shadow-[0_0_0_1px_var(--border),var(--sh-sm)] max-sm:w-[55%]" />
      </div>
      <div className="flex flex-col gap-3">
        <MoveRow title="Jump to another spot">
          <Button size="sm" onClick={() => trip()}>Planned jump</Button>
          {CAL_JOURNEYS.map((k) => (
            <Button key={k} variant="secondary" size="sm" onClick={() => trip(k)}>{k[0]!.toUpperCase() + k.slice(1)}</Button>
          ))}
        </MoveRow>
        <MoveRow title="React in place">
          <Button size="sm" onClick={() => react()}>Any reaction</Button>
          {CAL_REACTS.map((k) => (
            <Button key={k} variant="secondary" size="sm" onClick={() => react(k)}>{({ lookAround: "Look around" } as Record<string, string>)[k] ?? k[0]!.toUpperCase() + k.slice(1)}</Button>
          ))}
        </MoveRow>
        <MoveRow title="Poses">
          <Button size="sm" onClick={async () => { setNote("Big leap: a tall arc down onto the card (a high arc, a spinning flip or a tall dive, never the same twice), a landing, and a leap home. Onboarding plays it after the SAT question."); await cal.leaveTo({ x: 0, y: 0 }); setAt(0); await cal.bounceOn(spots.current[2] ?? null); }}>Big leap</Button>
          <Button variant="secondary" size="sm" onClick={async () => { setNote("A different spot, way in and pose each time: leap in, dive and rise, or roll along the edge; two hands, one hand and a tilt, or chin on the edge."); await cal.leaveTo({ x: 0, y: 0 }); setAt(0); await cal.peekOver(spots.current[2] ?? null); }}>Peek (varied)</Button>
          <Button variant="secondary" size="sm" onClick={async () => { setNote("Peeks, then the nearer hand lets go and points at the card with one finger."); await cal.leaveTo({ x: 0, y: 0 }); setAt(0); await cal.peekOver(spots.current[2] ?? null, { point: spots.current[1] }); }}>Peek and point</Button>
          {(["leap", "dive", "roll"] as const).map((k) => (
            <Button key={k} variant="secondary" size="sm" onClick={async () => { setNote({ leap: "Over the top and down in behind the edge.", dive: "A dive in behind the bar, then a slow rise, eyes first.", roll: "Lands on the edge further along, rolls along it and sinks in." }[k]); await cal.leaveTo({ x: 0, y: 0 }); setAt(0); await cal.peekOver(spots.current[2] ?? null, { entry: k }); }}>{{ leap: "Leap in", dive: "Dive in", roll: "Roll in" }[k]}</Button>
          ))}
          <Button variant="secondary" size="sm" onClick={async () => { setNote("Hands press on the edge, he pushes off and leaps home in one move."); await cal.leaveTo({ x: 0, y: 0 }); setAt(0); }}>Leave the peek</Button>
          <Button variant="secondary" size="sm" onClick={async () => { setNote("From his own row, when there is no free room over a card: a hand comes out beside him and points."); await cal.leaveTo({ x: 0, y: 0 }); setAt(0); await cal.pointAt(spots.current[1] ?? null); await new Promise((r) => setTimeout(r, 900)); await cal.unpoint(); cal.lookAt(null); }}>Point from his row</Button>
          <Button variant="secondary" size="sm" onClick={() => { setNote("A wave, from wherever he is."); void cal.wave(Math.random() < 0.5 ? -1 : 1); }}>Wave</Button>
        </MoveRow>
        <MoveRow title="Rolls, dizzy and loading">
          <Button variant="secondary" size="sm" onClick={() => { setNote("Back a page. Three quick ones in a row and Cal gets dizzy without stopping."); void cal.play("rollBack"); }}>Roll back</Button>
          <Button variant="secondary" size="sm" onClick={() => { setNote("Off the right edge, in from the left, rocks to a stop and turns dizzy on the way."); void cal.play("rollAcross", { away: (box.current?.offsetWidth ?? 600) + 80 }); }}>Roll across</Button>
          <Button variant="secondary" size="sm" onClick={() => { setNote("Cheer: one big leap straight up with the face spinning round."); void cal.play("cheer"); }}>Cheer</Button>
          <Button variant="secondary" size="sm" onClick={() => { setNote("Oops: worried brows and one small shake."); void cal.play("oops"); }}>Oops</Button>
          <Button variant="secondary" size="sm" onClick={async () => { setNote("The eyes melt into the C and spin, then melt back."); cal.setLoading(true); await new Promise((r) => setTimeout(r, 3200)); cal.setLoading(false); }}>Loader</Button>
        </MoveRow>
      </div>
      <p className="text-center text-label text-muted-foreground" aria-live="polite">{note}</p>
    </Demo>
  );
}

/* Cal's three finishes at real sizes; the switch changes every Cal in the preview. */
function CalFinishes() {
  const finish = useCalFinish();
  const NOTE: Record<CalFinish, string> = {
    soft: "Soft (default): matte like a vinyl toy, shaded into a real sphere, a broad sheen, no glint",
    satin: "Satin: two cyan tones, one soft highlight, no glint or rim glow",
    flat: "Flat: drawn, one cyan with a darker crescent, no shine",
    glass: "Glass: the original shiny finish, kept to compare",
  };
  return (
    <Demo label="Cal's finish (the switch changes every Cal in the preview)" className="flex-col items-start gap-5">
      <Segmented label="Cal's finish" value={finish} onChange={setCalFinish} options={[{ value: "soft", label: "Soft" }, { value: "satin", label: "Satin" }, { value: "flat", label: "Flat" }, { value: "glass", label: "Glass" }]} />
      <div className="grid w-full grid-cols-4 gap-4 max-lg:grid-cols-2 max-sm:grid-cols-1">
        {(["soft", "satin", "flat", "glass"] as const).map((f) => (
          <div key={f} className={cn("flex flex-col gap-3 rounded-2xl p-4 shadow-[inset_0_0_0_1px_var(--border)]", f === finish && "shadow-[inset_0_0_0_2px_var(--ink)]")}>
            <div className="flex items-end gap-4">
              <Cal size={96} finish={f} alive={false} />
              <Cal size={60} finish={f} alive={false} />
              <Cal size={30} finish={f} alive={false} />
            </div>
            <p className="text-label text-ink-2">{NOTE[f]}</p>
          </div>
        ))}
      </div>
    </Demo>
  );
}

function MoveRow({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="w-full text-label font-medium text-muted-foreground">{title}</span>
      {children}
    </div>
  );
}
