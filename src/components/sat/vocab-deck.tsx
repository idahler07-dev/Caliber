"use client";
import * as React from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Kbd, NativeSelect } from "@/components/ui/controls";
import { EmptyState } from "@/components/ui/feedback";
import { ArrowLeft, ArrowRight, Check, Shuffle } from "@/components/ui/icons";
import { SAT_VOCAB_DECK, type VocabCategory, type VocabCard } from "@/lib/sat/vocab";
import { cn } from "@/lib/utils";

const VOCAB_KEY = "caliber:sat:vocab";
const EASE = [0.16, 1, 0.3, 1] as const;

type MasteryMap = Record<string, "mastered" | "learning">;
type StatusFilter = "all" | "learning" | "mastered";

const CATEGORIES: VocabCategory[] = ["Academic", "Contrast & Logic", "Tone & Attitude", "Research & Evidence"];

function loadMastery(): MasteryMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(VOCAB_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as MasteryMap) : {};
  } catch {
    return {};
  }
}

function saveMastery(map: MasteryMap) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(VOCAB_KEY, JSON.stringify(map));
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
          <span key={k} className="font-medium text-ink underline decoration-ink/25 decoration-[1.5px] underline-offset-4">
            {p}
          </span>
        ) : (
          <React.Fragment key={k}>{p}</React.Fragment>
        ),
      )}
    </>
  );
}

export function VocabDeck() {
  const reduced = useReducedMotion();
  const [mastery, setMastery] = React.useState<MasteryMap>({});
  const [category, setCategory] = React.useState<"" | VocabCategory>("");
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>("all");
  const [order, setOrder] = React.useState(() => SAT_VOCAB_DECK.map((c) => c.id));
  const [idx, setIdx] = React.useState(0);
  const [flipped, setFlipped] = React.useState(false);

  React.useEffect(() => {
    setMastery(loadMastery());
  }, []);

  const cards = React.useMemo(() => {
    const byId = new Map(SAT_VOCAB_DECK.map((c) => [c.id, c]));
    return order
      .map((id) => byId.get(id)!)
      .filter((c) => {
        if (category && c.category !== category) return false;
        if (statusFilter === "learning" && mastery[c.id] !== "learning") return false;
        if (statusFilter === "mastered" && mastery[c.id] !== "mastered") return false;
        return true;
      });
  }, [order, category, statusFilter, mastery]);

  React.useEffect(() => {
    setIdx(0);
    setFlipped(false);
  }, [category, statusFilter]);

  const safeIdx = cards.length ? Math.min(idx, cards.length - 1) : 0;
  const card = cards[safeIdx] ?? null;
  const topicCards = category ? SAT_VOCAB_DECK.filter(c => c.category === category) : SAT_VOCAB_DECK;
  const total = topicCards.length;
  const masteredCount = topicCards.filter((c) => mastery[c.id] === "mastered").length;
  const learningCount = topicCards.filter((c) => mastery[c.id] === "learning").length;
  const newCount = total - masteredCount - learningCount;

  const prev = React.useCallback(() => {
    if (cards.length === 0) return;
    setIdx((i) => (i - 1 + cards.length) % cards.length);
    setFlipped(false);
  }, [cards.length]);

  const next = React.useCallback(() => {
    if (cards.length === 0) return;
    setIdx((i) => (i + 1) % cards.length);
    setFlipped(false);
  }, [cards.length]);

  React.useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const el = e.target instanceof HTMLElement ? e.target : null;
      // Leave keys alone on fields and on other buttons; the card itself takes Space.
      if (el?.closest("input, textarea, select, [contenteditable=true]")) return;
      if (e.altKey || e.ctrlKey || e.metaKey || el?.closest("[role=dialog]")) return;
      if (e.code === "Space" && el?.closest("button, a, [role=radio]") && !el.closest("[data-vocab-card]")) return;
      // On the card, Space and Enter are the button's own click; flip only once.
      if (e.code === "Space" && el?.closest("[data-vocab-card]")) return;
      if (e.code === "Space") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        prev();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  function mark(state: "mastered" | "learning") {
    if (!card) return;
    const nextMap = { ...mastery, [card.id]: state };
    setMastery(nextMap);
    saveMastery(nextMap);
    // When a filter would hide this card now, the list shifts on its own; otherwise move on.
    const leaves = (statusFilter === "learning" && state === "mastered") || (statusFilter === "mastered" && state === "learning");
    if (!leaves && cards.length > 1) next();
    else {
      if (leaves) setIdx(Math.min(safeIdx, Math.max(cards.length - 2, 0)));
      setFlipped(false);
    }
  }

  function shuffleDeck() {
    const copy = [...order];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setOrder(copy);
    setIdx(0);
    setFlipped(false);
  }

  const share = (v: number) => `${(v / total) * 100}%`;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1 sm:max-w-60">
          <NativeSelect aria-label="Topic" id="v-topic" value={category} onChange={(e) => setCategory(e.target.value as "" | VocabCategory)}>
            <option value="">All topics</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </NativeSelect>
        </div>
        <button className="ml-auto inline-flex min-h-11 items-center gap-2 text-sm font-medium" aria-label="Shuffle the deck" onClick={shuffleDeck}><Shuffle size={16}/> Shuffle</button>
      </div>
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-surface-2 p-1" role="group" aria-label="Show cards">
        {(["all", "learning", "mastered"] as const).map((key,i) => (
          <button key={key} aria-pressed={statusFilter === key} onClick={() => setStatusFilter(key)}
            className="flex min-h-11 flex-wrap items-center justify-center gap-x-2 rounded-lg py-1 text-sm font-medium text-ink-2 transition-colors aria-pressed:bg-white aria-pressed:text-ink aria-pressed:shadow-xs max-sm:flex-col">
            {["All", "Learning", "Mastered"][i]}
            <span className="num text-xs text-ink-muted" data-testid={i === 2 ? "vocab-mastered" : undefined}>{[total,learningCount,masteredCount][i]}</span>
          </button>
        ))}
      </div>
      {!card ? (
        <div className="rounded-[12px] bg-white shadow-[0_0_0_1px_var(--border)]">
          <Image src="/review-art/cards.svg" width={400} height={240} alt="" className="mx-auto h-auto w-40 pt-6" />
          <EmptyState
            className="pt-0"
            title={statusFilter === "mastered" ? "No mastered words yet" : statusFilter === "learning" ? "Nothing marked to practice" : "No cards here"}
            line={statusFilter === "mastered" ? "Mark a word Got it and it moves here." : "Words you mark Still learning gather here for another look."}
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  setStatusFilter("all");
                  setCategory("");
                }}
              >
                Show all cards
              </Button>
            }
          />
        </div>
      ) : (
        <div className="space-y-4">
          <button
            type="button"
            data-testid="vocab-card"
            data-vocab-card
            onClick={() => setFlipped((f) => !f)}
            aria-label={flipped ? `${card.word}: ${card.definition}. Press to see the word only` : `${card.word}. Press to see the meaning`}
            className="relative isolate flex min-h-[clamp(230px,36svh,380px)] w-full cursor-pointer flex-col overflow-hidden rounded-[20px] border border-line bg-surface p-4 text-left shadow-[0_12px_0_-5px_var(--surface),0_13px_0_-5px_var(--line),0_18px_28px_-16px_#18181827] transition-colors hover:border-line-strong sm:p-7"
          >
            <span className="flex w-full items-center justify-between gap-3 text-label text-muted-foreground tabular-nums">
              <span>{card.category.replace("&", "and")}</span>
              <span className="shrink-0">
                {safeIdx + 1} of {cards.length}
              </span>
            </span>

            <AnimatePresence mode="wait" initial={false}>
              {!flipped ? (
                <motion.span
                  key={card.id + "-front"}
                  initial={reduced ? false : { opacity: 0, rotateX: -15, y: 5 }}
                  animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  exit={{ opacity: 0, y: reduced ? 0 : -4 }}
                  transition={{ duration: reduced ? 0 : 0.12, ease: EASE }}
                  className="flex w-full flex-1 flex-col items-center justify-center py-8 text-center"
                >
                  <span className="text-[36px] leading-[42px] font-semibold tracking-[-.035em] text-ink [overflow-wrap:anywhere] max-sm:text-[clamp(24px,7.8vw,34px)] max-sm:leading-10">{card.word}</span>
                  <span className="mt-2 text-sm text-muted-foreground">{card.partOfSpeech}</span>
                </motion.span>
              ) : (
                <motion.span
                  key={card.id + "-back"}
                  initial={reduced ? false : { opacity: 0, rotateX: -15, y: 5 }}
                  animate={{ opacity: 1, y: 0, rotateX: 0 }}
                  exit={{ opacity: 0, y: reduced ? 0 : -4 }}
                  transition={{ duration: reduced ? 0 : 0.12, ease: EASE }}
                  className="flex flex-1 flex-col justify-center gap-4 py-6"
                >
                  <span className="block">
                    <span className="text-title font-semibold tracking-[-.015em] text-ink">{card.word}</span>
                    <span className="ml-2 text-sm text-muted-foreground">{card.partOfSpeech}</span>
                  </span>
                  <span className="block text-lead text-ink">{card.definition}</span>
                  <span className="block border-l-2 border-input pl-4 text-body leading-[26px] text-ink-2">
                    <Context card={card} />
                  </span>
                  <span className="block text-label text-muted-foreground">Also: {card.synonyms.join(", ")}</span>
                </motion.span>
              )}
            </AnimatePresence>

            <span className="flex w-full items-center justify-center gap-1.5 text-label text-muted-foreground">
              <span className="max-sm:hidden">
                Press <Kbd>Space</Kbd> to {flipped ? "see the word" : "see the meaning"}
              </span>
              <span className="sm:hidden">{flipped ? "Tap to see the word" : "Tap to see the meaning"}</span>
            </span>
          </button>

          <div className="flex items-center justify-between gap-1 pt-2">
            <button className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-surface-2" aria-label="Previous card" onClick={prev}><ArrowLeft /></button>
            <div className="flex flex-wrap justify-center gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => mark("learning")}
                aria-pressed={mastery[card.id] === "learning"}
                className={cn("min-h-12 max-sm:px-3 max-sm:text-[13px] max-[370px]:px-2", mastery[card.id] === "learning" && "bg-soft")}
              >
                Still learning
              </Button>
              <Button type="button" onClick={() => mark("mastered")} aria-pressed={mastery[card.id] === "mastered"} className="min-h-12 max-sm:px-3 max-sm:text-[13px] max-[370px]:px-2">
                <Check aria-hidden="true" className="max-[370px]:hidden" />
                Got it
              </Button>
            </div>
            <button className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-surface-2" aria-label="Next card" onClick={next}><ArrowRight /></button>
          </div>
        </div>
      )}
      <section aria-label="Your progress" className="pt-2">
        <p className="mb-2 flex justify-between text-sm text-ink-muted"><span>{masteredCount} of {total} mastered</span><span>{newCount} new</span></p>
        <div className="flex h-1.5 overflow-hidden rounded-full bg-track">
          <span className="bg-ink transition-[width]" style={{width: share(masteredCount)}}/>
          <span className="bg-brand transition-[width]" style={{width: share(learningCount)}}/>
        </div>
      </section>
    </div>
  );
}
