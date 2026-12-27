"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Tabs } from "radix-ui";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/controls";
import { Sheet } from "@/components/ui/overlays";
import { TaskArt } from "@/components/ui/task-art";
import { BUILD_TRACKS } from "@/lib/essays/prompts";

const KEY = "caliber:build-notes:v1";
const POSITION = "caliber:build-position:v1";

// Topic titles, examples and reflection cues follow the original question order.
const ideas = [
  ["A piece of home", "The chipped blue bowl we pass around on Sundays.", "Which detail brings you back to this place or ritual?"],
  ["A tradition in my community", "We set an extra place for anyone who drops by.", "Explain what someone seeing this for the first time might miss."],
  ["A voice I carry", "My uncle always asked who else a decision would affect.", "Describe one choice you made differently because of this person."],
  ["A belief I outgrew", "I thought adults never had to ask for help.", "Contrast what you believed then with what you do today."],
  ["What I learned by watching", "My sister taught me to patch a tire by listening for a hiss.", "Show how the lesson changed your relationship with your teacher."],
  ["Changing my mind", "Our quietest teammate spotted a flaw in my design.", "What did you do once you realized you were wrong?"],
  ["The second attempt", "After the audition, I asked a friend to rehearse with me.", "Start with the setback and follow the next small decision."],
  ["A conversation that stayed with me", "A neighbor explained why the new bus route mattered.", "Which words shifted how you saw the situation?"],
  ["A choice of my own", "I spent my lunch break learning sign language.", "Show what made you act without being asked."],
  ["Finding my place", "I was the only beginner at the chess club.", "How did you respond to feeling out of place?"],
  ["The question I keep asking", "Why do tides change so much between two nearby beaches?", "Trace the steps you took to find an answer."],
  ["Losing track of time", "I missed dinner while fixing the gears on a clock.", "Find the moment that made you want to keep going."],
  ["A problem in plain sight", "The school map leaves out the accessible entrances.", "What helped you notice this, and what could you do about it?"],
  ["Something I started", "I set up a shelf where neighbors could trade tools.", "Show what changed between the first idea and the result."],
  ["Learning beyond school", "I borrow field guides to identify the birds on my walk.", "Describe how you found a way to learn on your own."],
];

const questions = BUILD_TRACKS.flatMap(track =>
  track.questions.map((prompt, index) => ({ track, prompt, key: `${track.id}:${index}` })),
).map((q, index) => {
  const [title, example, cue] = ideas[index];
  return { ...q, index, title, example, cue };
});
type Question = typeof questions[number];

export function BuildTracks() {
  const router = useRouter();
  const [notes, setNotes] = React.useState<Record<string, string>>({});
  const [position, setPosition] = React.useState(0);
  const [ready, setReady] = React.useState(false);
  const [temporary, setTemporary] = React.useState(false);
  const [loadFailed, setLoadFailed] = React.useState(false);
  const notesRef = React.useRef<Record<string, string>>({});
  const [sheet, setSheet] = React.useState<"Notes" | "My topics" | null>(null);
  const [starting, setStarting] = React.useState("");
  const field = React.useRef<HTMLTextAreaElement>(null);

  React.useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw !== null) {
        const saved = JSON.parse(raw);
        if (!saved || typeof saved !== "object" || Array.isArray(saved)) {
          throw new Error("invalid_notes");
        }
        const valid = questions.filter(q => typeof saved[q.key] === "string");
        const loaded = Object.fromEntries(valid.map(q => [q.key, saved[q.key]]));
        notesRef.current = loaded;
        setNotes(loaded);
      }
      const last = questions.find(q => q.key === localStorage.getItem(POSITION));
      if (last) setPosition(last.index);
    } catch {
      setLoadFailed(true);
      setTemporary(true);
    } finally {
      setReady(true);
    }
  }, []);

  const current = questions[position];
  const value = notes[current.key] ?? "";
  const answered = questions.filter(q => notes[q.key]?.trim());
  // Give each answered track a place before taking a second idea from one track.
  const firsts = BUILD_TRACKS.flatMap(t => answered.filter(q => q.track === t).slice(0, 1));
  const topics = [...firsts, ...answered.filter(q => !firsts.includes(q))].slice(0, 3);

  function move(next: number) {
    const index = (next + questions.length) % questions.length;
    setPosition(index);
    try { localStorage.setItem(POSITION, questions[index].key); } catch { /* optional cursor */ }
  }

  function edit(q: Question) {
    move(q.index);
    setSheet(null);
    requestAnimationFrame(() => field.current?.focus());
  }

  function update(text: string) {
    const next = { ...notesRef.current, [current.key]: text };
    notesRef.current = next;
    setNotes(next);
    if (loadFailed) {
      setTemporary(true);
      return;
    }
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
      setTemporary(false);
    } catch {
      setTemporary(true);
    }
  }

  async function start(q: Question) {
    if (starting) return;
    setStarting(q.key);
    try {
      // The editor receives the chosen question, never the student's private notes.
      const res = await fetch("/api/essays", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: q.title, prompt: q.prompt }),
      });
      const result = await res.json();
      if (!res.ok || !result.id) {
        toast.error(result.error === "limit_reached" ? "You’ve reached the essay limit." : "Could not start this essay.");
        setStarting("");
        return;
      }
      router.push(`/essays/${result.id}`);
    } catch {
      toast.error("Could not start this essay.");
      setStarting("");
    }
  }

  const previews = answered.length ? (
    <ul className="space-y-2">
      {answered.map(q => <li key={q.key}>
        <button type="button" onClick={() => edit(q)}
          className="w-full cursor-pointer rounded-xl border border-line bg-surface p-4 text-left shadow-xs transition-colors hover:border-line-strong">
          <span className="flex items-center justify-between gap-2 text-xs text-ink-2">
            {q.track.title} · {q.index + 1}<span className="font-medium text-ink">Edit</span>
          </span>
          <span className="mt-2 line-clamp-3 font-passage text-sm leading-5 [overflow-wrap:anywhere]">{notes[q.key]}</span>
        </button>
      </li>)}
    </ul>
  ) : (
    <div className="relative isolate overflow-hidden rounded-2xl border border-line bg-linear-to-br from-surface via-surface to-brand-tint px-5 pt-5 pb-28">
      <p className="text-base font-semibold">Collect four memories</p>
      <p className="mt-1 text-sm leading-5 text-ink-2">Answer any four questions to explore three essay topics.</p>
      <TaskArt name="essay" className="pointer-events-none absolute right-0 bottom-0 -z-10 w-[85%] max-w-[260px]" />
    </div>
  );

  return (
    <div className="mx-auto max-w-[1000px] space-y-4 sm:space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-1">
        <h1 className="text-[22px] font-semibold tracking-tight sm:text-3xl">Build my essay</h1>
        <Button className="px-3 lg:hidden" variant="secondary" size="sm" onClick={() => setSheet("Notes")}>
          Notes{answered.length > 0 && ` (${answered.length})`}
        </Button>
      </header>
      <div inert={!ready} className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <Tabs.Root value={current.track.id} onValueChange={id => move(questions.findIndex(q => q.track.id === id))} className="min-w-0">
          <Tabs.List aria-label="Tracks" className="grid grid-cols-[1fr_1.65fr_1fr] rounded-xl bg-surface-2 p-1 sm:grid-cols-3">
            {BUILD_TRACKS.map(track => {
              const count = answered.filter(q => q.track === track).length;
              return <Tabs.Trigger key={track.id} value={track.id} aria-label={track.title}
                className="flex min-h-11 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-lg text-xs font-medium text-ink-2 motion-safe:transition-colors data-[state=active]:bg-surface data-[state=active]:text-ink data-[state=active]:shadow-xs sm:flex-row sm:gap-2 sm:text-sm">
                {track.title}<span className="text-xs text-ink-2 tabular-nums">{count}/{track.questions.length}</span>
              </Tabs.Trigger>;
            })}
          </Tabs.List>
          <Tabs.Content value={current.track.id} key={current.track.id} className="mt-5 outline-none sm:mt-7">
            <div className="mb-4 flex items-center gap-4 text-xs text-ink-2 tabular-nums">
              Question {position + 1} of {questions.length}
              <div className="flex flex-1 gap-1" aria-hidden>
                {questions.map(q => <span key={q.key} className={`h-1 flex-1 rounded-full motion-safe:transition-colors ${q === current ? "bg-brand" : notes[q.key]?.trim() ? "bg-ink" : "bg-line"}`} />)}
              </div>
            </div>
            <div aria-live="polite">
              <h2 className="text-xl leading-snug font-semibold tracking-tight sm:text-2xl">
                <label htmlFor="memory">{current.prompt}</label>
              </h2>
              <p className="mt-2 mb-4 text-sm leading-5 text-ink-2">“{current.example}”</p>
            </div>
            <Textarea id="memory" ref={field} value={value} maxLength={3000} onChange={e => update(e.target.value)}
              className="min-h-32 resize-none rounded-xl p-4 text-base leading-6 sm:min-h-44" placeholder="Jot down what you remember." />
            <p className="mt-2 text-xs text-ink-2" role="status">
              {loadFailed
                ? "Saved notes could not be loaded. New notes stay in this tab until you copy them."
                : temporary
                  ? "Storage unavailable. Copy your notes before leaving."
                  : "Notes stay on this device."}
            </p>
            <div className="mt-4 flex items-center justify-between gap-1">
              <Button variant="ghost" className="px-2" onClick={() => move(position - 1)}>Previous</Button>
              <div className="flex gap-1">
                <Button variant="ghost" className="px-3" onClick={() => move(position + 1)}>Skip</Button>
                <Button disabled={!value.trim()} onClick={() => move(position + 1)}>Next</Button>
              </div>
            </div>
          </Tabs.Content>
          {answered.length >= 4 && <Button variant="secondary" className="mt-4 w-full" onClick={() => setSheet("My topics")}>See my topics</Button>}
        </Tabs.Root>
        <aside className="hidden min-w-0 space-y-4 lg:block">
          <h2 className="flex h-[52px] items-center justify-between text-lg font-semibold">Notes <span className="text-sm font-normal text-ink-2">{answered.length} of {questions.length} answered</span></h2>
          {previews}
        </aside>
      </div>
      <Sheet title={sheet ?? "Notes"} open={!!sheet} onOpenChange={open => { if (!open) setSheet(null); }}>
        {sheet === "Notes" ? previews : <div className="space-y-4">
          <p className="text-sm text-ink-2">Only the title and question go to the editor. Your notes stay here.</p>
          {topics.map(q => <section key={q.key} className="space-y-3 rounded-xl border border-line p-4">
            <h3 className="text-lg font-semibold">{q.title}</h3>
            <blockquote className="line-clamp-3 border-l-2 border-brand pl-3 font-passage text-sm leading-6 [overflow-wrap:anywhere]">{notes[q.key]}</blockquote>
            <p className="text-sm text-ink-2">{q.cue}</p>
            <Button onClick={() => start(q)} loading={starting === q.key} disabled={!!starting}>Start this essay</Button>
          </section>)}
        </div>}
      </Sheet>
    </div>
  );
}
