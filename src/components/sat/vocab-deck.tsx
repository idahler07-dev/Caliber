"use client";
import * as React from "react";
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Kbd, NativeSelect } from "@/components/ui/controls";
import { EmptyState } from "@/components/ui/feedback";
import { ArrowLeft, ArrowRight } from "@/components/ui/icons";
import { SAT_VOCAB_DECK, type VocabCategory, type VocabCard } from "@/lib/sat/vocab";
import Link from "next/link";
import { StudyArt } from "@/components/icons/study-art";

const vocabKey = (userId?: string) => (userId ? `caliber:sat:vocab:${userId}` : "caliber:sat:vocab");
const EASE = [0.16, 1, 0.3, 1] as const;

type MasteryMap = Record<string, "mastered" | "learning">;
type StatusFilter = "all" | "learning" | "mastered";

const CATEGORIES: VocabCategory[] = ["Academic", "Contrast & Logic", "Tone & Attitude", "Research & Evidence"];

function loadMastery(key: string): MasteryMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as MasteryMap) : {};
  } catch {
    return {};
  }
}

function saveMastery(key: string, map: MasteryMap) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors in private mode.
  }
}

/* The sentence with the card's word (or its form, like "refuted") set in ink and medium weight. */
function Context({ card }: { card: VocabCard }) {
  const stem = card.word.toLowerCase().slice(0, Math.max(4, card.word.length - 2));
  const parts = card.contextSentence.split(/(\s+)/);
  return (
    <>
      {parts.map((p, k) =>
        p.toLowerCase().replace(/^[^a-z]+/, "").startsWith(stem) ? (
          <span key={k} className="font-semibold text-ink">
            {p}
          </span>
        ) : (
          <React.Fragment key={k}>{p}</React.Fragment>
        ),
      )}
    </>
  );
}

const DeckCard = React.forwardRef<HTMLButtonElement, {
  card: VocabCard;
  idx: number;
  count: number;
  flipped: boolean;
  onFlip: () => void;
}>(function DeckCard({ card, idx, count, flipped, onFlip }, ref) {
  // Only the incoming card is interactive during the outgoing slide.
  const present = useIsPresent();
  return (
    <motion.button
      ref={ref}
      inert={!present}
      type="button"
      data-testid={present ? "vocab-card" : undefined}
      data-vocab-card
      onClick={onFlip}
      variants={{ leave: (slide: number) => ({
        x: slide * 48, rotate: slide * 4, opacity: 0, zIndex: 1, pointerEvents: "none",
        transition: { duration: slide ? 0.2 : 0, ease: EASE },
      }) }}
      exit="leave"
      aria-label={flipped ? [card.word, card.definition, card.contextSentence, card.synonyms.join(", "), "Show word"].join(". ") : [card.word, card.partOfSpeech, "Show meaning"].join(". ")}
      className="relative block w-full cursor-pointer text-left [perspective:1200px]"
    >
      {count > 1 && <span className="absolute inset-x-2 top-4 -bottom-2 rounded-[20px] border border-line bg-white shadow-sm" />}
      <span
        className="relative grid min-h-[300px] [transform-style:preserve-3d] motion-safe:transition-transform motion-safe:duration-[240ms] sm:min-h-[340px]"
        style={{ transform: flipped ? "rotateY(180deg)" : "none" }}
      >
        <span aria-hidden={flipped} className="col-start-1 row-start-1 flex flex-col items-center justify-between rounded-[20px] border border-line bg-white p-5 text-center backface-hidden sm:p-7">
          <span className="flex w-full justify-between gap-2 text-label text-ink-muted">
            <span>{card.category}</span>
            <span className="shrink-0 tabular-nums">{idx + 1} of {count}</span>
          </span>
          <span>
            <span className="block text-[32px] leading-10 font-medium tracking-tight text-ink [overflow-wrap:anywhere]">{card.word}</span>
            <span className="mt-1 block text-sm text-ink-muted">{card.partOfSpeech}</span>
          </span>
          <span className="text-label text-ink-muted">Show meaning</span>
        </span>
        <span aria-hidden={!flipped} className="col-start-1 row-start-1 flex flex-col justify-center gap-3 rounded-[20px] border border-line bg-white p-5 text-ink-muted backface-hidden [transform:rotateY(180deg)] sm:gap-4 sm:p-7">
          <span className="text-sm"><span className="font-medium text-ink">{card.word}</span> · {card.partOfSpeech}</span>
          <span className="text-lead font-semibold tracking-tight text-ink">{card.definition}</span>
          <span className="text-body"><Context card={card} /></span>
          <span className="text-label">Also: {card.synonyms.join(", ")}</span>
        </span>
      </span>
    </motion.button>
  );
});

export function VocabDeck({ userId }: { userId?: string }) {
  const storageKey = vocabKey(userId);
  const [mastery, setMastery] = React.useState<MasteryMap>({});
  const [category, setCategory] = React.useState<"" | VocabCategory>("");
  const [filter, setFilter] = React.useState<StatusFilter>("all");
  // Freeze membership for each round. Updating a grade must never shift the next word.
  const [cards, setCards] = React.useState(SAT_VOCAB_DECK);
  const [grades, setGrades] = React.useState<MasteryMap>({});
  const [idx, setIdx] = React.useState(0);
  const [flipped, setFlipped] = React.useState(false);
  const [direction, setDirection] = React.useState(0);
  const [hint, setHint] = React.useState(true);
  const reduced = useReducedMotion();

  const masteryRef = React.useRef<MasteryMap>(mastery);
  const gradesRef = React.useRef<MasteryMap>(grades);
  const idxRef = React.useRef<number>(idx);
  const cardsRef = React.useRef<VocabCard[]>(cards);
  masteryRef.current = mastery;
  gradesRef.current = grades;
  idxRef.current = idx;
  cardsRef.current = cards;

  React.useEffect(() => {
    const loaded = loadMastery(storageKey);
    masteryRef.current = loaded;
    setMastery(loaded);
  }, [storageKey]);

  const topic = SAT_VOCAB_DECK.filter(c => !category || c.category === category);
  const known = topic.filter(c => mastery[c.id] === "mastered").length;
  const learning = topic.filter(c => mastery[c.id] === "learning").length;
  const answered = Object.keys(grades).length;
  const done = cards.length > 0 && answered === cards.length;
  const misses = cards.filter(c => grades[c.id] === "learning");
  const card = done ? undefined : cards[idx];

  function move(index: number, slide = 0) {
    idxRef.current = index;
    setDirection(slide);
    setIdx(index);
    setFlipped(false);
    setHint(false);
  }

  function start(deck: VocabCard[], status: StatusFilter) {
    cardsRef.current = deck;
    gradesRef.current = {};
    setCards(deck);
    setFilter(status);
    setGrades({});
    move(0);
  }

  function select(nextTopic: typeof category, status: StatusFilter) {
    setCategory(nextTopic);
    const currentMastery = masteryRef.current;
    start(SAT_VOCAB_DECK.filter(c =>
      (!nextTopic || c.category === nextTopic) && (status === "all" || currentMastery[c.id] === status)
    ), status);
  }

  function shuffle() {
    const copy = [...cards];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    cardsRef.current = copy;
    setCards(copy);
    move(copy.findIndex(c => !gradesRef.current[c.id]));
  }

  const mark = React.useCallback((state: MasteryMap[string]) => {
    const list = cardsRef.current;
    const curIdx = idxRef.current;
    const curGrades = gradesRef.current;
    const activeCard = curGrades && Object.keys(curGrades).length === list.length ? undefined : list[curIdx];
    if (!activeCard) return;
    const next = { ...masteryRef.current, [activeCard.id]: state };
    masteryRef.current = next;
    setMastery(next);
    saveMastery(storageKey, next);
    const round = { ...curGrades, [activeCard.id]: state };
    gradesRef.current = round;
    setGrades(round);
    // Return to skipped words before finishing, even if the last card was graded first.
    const unseen = (c: VocabCard) => !round[c.id];
    const ahead = list.findIndex((c, i) => i > curIdx && unseen(c));
    move(ahead >= 0 ? ahead : list.findIndex(unseen), state === "mastered" ? 1 : -1);
  }, [storageKey]);

  React.useEffect(() => {
    if (!card) return;
    function onKey(e: KeyboardEvent) {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const el = e.target instanceof HTMLElement ? e.target : null;
      if (el?.closest('input, textarea, select, [contenteditable=true], [role=dialog], [role=radio], a, button:not([data-vocab-card])')) return;
      if (e.code === "Space" && el?.closest("[data-vocab-card]")) return;
      if (e.code !== "Space" && e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      if (e.repeat) return;
      if (e.code === "Space") setFlipped(f => !f);
      else mark(e.key === "ArrowRight" ? "mastered" : "learning");
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [card, mark]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1 sm:max-w-60">
          <NativeSelect aria-label="Topic" id="v-topic" value={category} onChange={e => select(e.target.value as typeof category, filter)}>
            <option value="">All topics</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </NativeSelect>
        </div>
        <Button variant="ghost" className="ml-auto min-h-11 px-3" disabled={!card || cards.length < 2} onClick={shuffle}>Shuffle</Button>
      </div>
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-surface-2 p-1" role="group" aria-label="Show cards">
        {(["all", "learning", "mastered"] as const).map((key, i) => (
          <button key={key} aria-pressed={filter === key} onClick={() => select(category, key)}
            className="flex min-h-11 flex-wrap items-center justify-center gap-x-1 rounded-lg py-1 text-sm font-medium text-ink-2 aria-pressed:bg-white aria-pressed:text-ink aria-pressed:shadow-xs sm:gap-x-2">
            {["All", "Learning", "Known"][i]}
            <span className="num text-xs text-ink-muted" data-testid={i === 2 ? "vocab-mastered" : undefined}>{[topic.length, learning, known][i]}</span>
          </button>
        ))}
      </div>

      <div className="relative">
        <AnimatePresence initial={false} mode="popLayout" custom={reduced ? 0 : direction}>
          {card && (
            <DeckCard key={card.id} card={card} count={cards.length} idx={idx} flipped={flipped} onFlip={() => setFlipped(f => !f)} />
          )}
        </AnimatePresence>
        {done ? (
          <section className="relative overflow-hidden rounded-[20px] bg-surface-2 p-5 sm:p-7">
            <StudyArt name="cards" className="absolute top-4 right-3 w-16 sm:top-6 sm:right-6 sm:w-24" />
            <div className="pr-16 sm:pr-28" role="status">
              <h2 className="text-title font-semibold tracking-tight">Deck done</h2>
              <p className="mt-1 text-sm text-ink-2">{cards.length - misses.length} known, {misses.length} to learn</p>
            </div>
            <Button
              size="lg"
              className="mt-6"
              onClick={() => (misses.length ? start(misses, "learning") : select(category, filter === "all" ? "all" : filter))}
            >
              {misses.length ? (misses.length === 1 ? "Practice this word" : "Practice these " + misses.length) : filter === "all" ? "Restart deck" : "Done"}
            </Button>
            <Link className="mt-3 flex min-h-11 items-center text-sm text-ink-2 underline underline-offset-4" href="/sat/practice?skill=craft-structure">Practice Craft and Structure</Link>
          </section>
        ) : !card && (
          <EmptyState art="book"
            title={filter === "mastered" ? "No known words yet" : "No words to practice yet"}
            line={filter === "mastered" ? "Choose Got it to add a word here." : "Choose Still learning to practice a word again."}
            action={<Button variant="secondary" onClick={() => select(category, "all")}>Show all cards</Button>}
          />
        )}
      </div>
      {card && (
        <>
          <div className="flex items-center justify-between gap-1 pt-2">
            <button className="grid size-11 shrink-0 place-items-center rounded-full border border-line hover:bg-surface-2 disabled:opacity-50" aria-label="Previous card" disabled={cards.length < 2} onClick={() => move((idx + cards.length - 1) % cards.length)}><ArrowLeft /></button>
            <Button size="lg" variant="secondary" className="flex-1 px-2 max-sm:text-[13px] sm:ml-4" onClick={() => mark("learning")}>Still learning</Button>
            <Button size="lg" className="flex-1 px-2 max-sm:text-[13px] sm:mr-4" onClick={() => mark("mastered")}>Got it</Button>
            <button className="grid size-11 shrink-0 place-items-center rounded-full border border-line hover:bg-surface-2 disabled:opacity-50" aria-label="Next card" disabled={cards.length < 2} onClick={() => move((idx + 1) % cards.length)}><ArrowRight /></button>
          </div>
          <section aria-label="Your progress">
            <p className="mb-2 flex justify-between text-sm text-ink-muted" aria-live="polite">
              <span>{answered} of {cards.length} reviewed</span><span>{known} known</span>
            </p>
            <div className="h-1.5 overflow-hidden rounded-full bg-track">
              <div className="h-full bg-ink motion-safe:transition-[width]" style={{ width: (answered / cards.length) * 100 + "%" }} />
            </div>
          </section>
          {hint && <p className="hidden justify-center gap-2 text-label text-ink-muted md:flex"><Kbd>Space</Kbd> Flip <Kbd>←</Kbd> Still learning <Kbd>→</Kbd> Got it</p>}
        </>
      )}
    </div>
  );
}
